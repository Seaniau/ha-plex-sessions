import pytest

from custom_components.plex_sessions.api import origin
from custom_components.plex_sessions.models import (
    aggregate,
    hardware,
    parse,
    snapshot,
    structured,
)


def test_episode():
    raw = {
        "sessionKey": "123",
        "type": "episode",
        "grandparentTitle": "Sky",
        "title": "Wind",
        "index": 5,
        "parentIndex": 2,
        "duration": 720000,
        "viewOffset": 5000,
        "grandparentThumb": "/library/metadata/34/thumb/1234",
        "Player": {"state": "playing", "address": "private", "local": True},
        "User": {"title": "Viewer", "thumb": "https://private/"},
        "Session": {"id": "private", "location": "lan", "bandwidth": 2100},
        "Media": [
            {
                "selected": True,
                "videoResolution": "4k",
                "Part": [
                    {
                        "file": "/private",
                        "Stream": [
                            {
                                "streamType": 3,
                                "language": "French",
                                "selected": True,
                                "decision": "burn",
                            }
                        ],
                    }
                ],
            }
        ],
        "TranscodeSession": {
            "sourceVideoCodec": "hevc",
            "videoCodec": "h264",
            "videoDecision": "transcode",
            "transcodeHwRequested": 1,
            "transcodeHwEncoding": "nvenc",
            "transcodeHwDecoding": "nvdec",
            "progress": 73.6,
        },
    }
    _, path, row = parse(raw)
    assert path == raw["grandparentThumb"]
    assert (
        row["position"] == 5
        and row["duration"] == 720
        and row["hardware"] == "hardware"
    )
    assert row["subtitle"] == "French" and row["decision"] == "transcode"
    assert "private" not in repr(row)
    assert aggregate([row])["bandwidth"] == 2.1
    assert "user" not in structured([row], "anonymous")[0]
    assert structured([row], "full")[0]["title"] == "Wind"
    assert structured([row], "off") == []


@pytest.mark.parametrize(
    ("details", "status"),
    [
        ({"transcodeHwRequested": True}, "unknown"),
        ({"transcodeHwRequested": "0"}, "software"),
        ({"transcodeHwEncoding": "vaapi"}, "hw_encode"),
        ({"transcodeHwDecoding": "nvdec"}, "hw_decode"),
        ({}, "unknown"),
    ],
)
def test_acceleration(details, status):
    assert hardware(details, "transcode") == status
    assert hardware(details, "copy") is None


@pytest.mark.parametrize(
    "path",
    [
        "https://invalid.example/thumb",
        "//other",
        "/library/metadata/4/thumb?X-Plex-Token=secret",
        "/library/metadata/1/thumb/../2",
    ],
)
def test_untrusted_artwork(path):
    _, art, data = parse(
        {
            "sessionKey": 1,
            "thumb": path,
            "type": "track",
            "grandparentTitle": "Artist",
            "title": "Song",
            "Media": [{"Part": [{"decision": "copy"}]}],
        }
    )
    assert (
        art is None
        and data["artist"] == "Artist"
        and data["decision"] == "direct_stream"
    )


@pytest.mark.parametrize(
    "value",
    [
        "http://plex",
        "https://u:p@plex",
        "https://plex/a",
        "https://plex/?token=bad",
        "https://plex/#fragment",
    ],
)
def test_invalid_server(value):
    with pytest.raises(ValueError):
        origin(value)


def test_bad_responses_are_not_idle():
    assert snapshot({"MediaContainer": {"size": 0}}) == []
    for value in (
        {},
        {"MediaContainer": {"size": 1}},
        {"MediaContainer": {"Metadata": [None]}},
    ):
        with pytest.raises(ValueError):
            snapshot(value)


def test_remux_container_is_not_video_transcoding():
    _, _, row = parse(
        {
            "sessionKey": 4,
            "Media": [{"Part": [{"decision": "transcode"}]}],
            "TranscodeSession": {"videoDecision": "copy", "audioDecision": "copy"},
        }
    )
    assert row["decision"] == "direct_stream" and "hardware" not in row


def test_partial_sessions():
    _, _, row = parse({"sessionKey": 4, "duration": 0, "viewOffset": "nan"})
    assert row["decision"] == "unknown" and "position" not in row
    assert aggregate([row])["bandwidth"] is None
