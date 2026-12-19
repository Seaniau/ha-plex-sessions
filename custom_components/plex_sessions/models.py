"""Parse allowlisted fields only. No Home Assistant or network dependencies."""

from __future__ import annotations

import math
import re
from typing import Any

Row = dict[str, Any]
ART_PATH = re.compile(r"/library/metadata/[0-9]+/(?:thumb|art)(?:/[0-9]+)?")


def flag(value):
    return str(value).lower() in ("1", "true", "yes")


def number(value):
    try:
        n = float(value)
    except (ValueError, TypeError, OverflowError):
        return None
    return n if math.isfinite(n) and 0 <= n < 1e15 else None


def label(value):
    if not isinstance(value, (str, int, float)):
        return None
    value = str(value).strip()
    if not value or "://" in value or "x-plex-token" in value.lower():
        return None
    return value[:256]


def items(value):
    return [r for r in value if isinstance(r, dict)] if isinstance(value, list) else []


def selected(rows):
    return next((r for r in rows if flag(r.get("selected"))), rows[0] if rows else {})


def hardware(trans: Row, video_decision: str | None):
    if video_decision != "transcode":
        return None

    def active(key):
        return str(trans.get(key) or "").lower() not in (
            "",
            "0",
            "none",
            "false",
            "software",
        )

    decode, encode = active("transcodeHwDecoding"), active("transcodeHwEncoding")
    if flag(trans.get("transcodeHwFullPipeline")) or (decode and encode):
        return "hardware"
    if decode or encode:
        return "hw_decode" if decode else "hw_encode"
    if "transcodeHwRequested" in trans and str(
        trans["transcodeHwRequested"]
    ).lower() in ("false", "0"):
        return "software"
    return "unknown"


def parse(row: Row):
    """Return internal identity, artwork path and public presentation data."""

    def obj(name):
        return row[name] if isinstance(row.get(name), dict) else {}

    user, player, session, trans = map(
        obj, ("User", "Player", "Session", "TranscodeSession")
    )
    media = selected(items(row.get("Media")))
    part = selected(items(media.get("Part")))
    streams = items(part.get("Stream"))

    def stream(kind):
        return selected(
            [
                s
                for s in streams
                if str(s.get("streamType")) == kind
                and (kind != "3" or flag(s.get("selected")) or s.get("decision"))
            ]
        )

    video, audio, sub = map(stream, ("1", "2", "3"))
    key = label(row.get("sessionKey")) or label(session.get("id"))
    if not key:
        raise ValueError("Missing session identity")
    kind = label(row.get("type"))
    tv = kind == "episode"
    art_keys = (
        ["grandparentThumb", "parentThumb", "thumb"]
        if tv
        else ["thumb", "parentThumb", "grandparentThumb"]
    )
    path = next(
        (
            row[k]
            for k in art_keys
            if isinstance(row.get(k), str) and ART_PATH.fullmatch(row[k])
        ),
        None,
    )
    vd = label(trans.get("videoDecision") or video.get("decision"))
    ad = label(trans.get("audioDecision") or audio.get("decision"))
    sd = label(trans.get("subtitleDecision") or sub.get("decision"))
    decisions = {vd, ad, sd, label(part.get("decision"))}
    if "transcode" in (vd, ad, sd) or "burn" in decisions:
        decision = "transcode"
    elif "copy" in (vd, ad):
        decision = "direct_stream"
    elif "transcode" in decisions:
        decision = "transcode"
    elif decisions & {"copy", "directstream", "directStream"}:
        decision = "direct_stream"
    elif (
        "directplay" in decisions
        or "directPlay" in decisions
        or (not trans and bool(media))
    ):
        decision = "direct_play"
    else:
        decision = "unknown"
    duration = number(row.get("duration"))
    offset = number(row.get("viewOffset"))
    data = {
        "type": kind,
        "live": flag(row.get("live")) or flag(session.get("live")),
        "title": label(row.get("title")) or "Untitled",
        "series": label(row.get("grandparentTitle")) if tv else None,
        "season": number(row.get("parentIndex")) if tv else None,
        "episode": number(row.get("index")) if tv else None,
        "artist": label(row.get("grandparentTitle")) if kind == "track" else None,
        "album": label(row.get("parentTitle")) if kind == "track" else None,
        "year": number(row.get("year")),
        "user": label(user.get("title")),
        "player": label(player.get("title")),
        "app": label(player.get("product")),
        "platform": label(player.get("platform")),
        "state": label(player.get("state")) or "unknown",
        "duration": duration / 1000 if duration else None,
        "position": offset / 1000 if offset is not None else None,
        "location": "relay"
        if flag(player.get("relayed"))
        else label(session.get("location")),
        "secure": flag(player["secure"]) if "secure" in player else None,
        "bandwidth": number(session.get("bandwidth")),
        "bitrate": number(media.get("bitrate")),
        "decision": decision,
        "video_decision": vd,
        "audio_decision": ad,
        "video": label(
            trans.get("sourceVideoCodec")
            or media.get("videoCodec")
            or video.get("codec")
        ),
        "resolution": label(media.get("videoResolution") or media.get("height")),
        "hdr": label(video.get("displayTitle"))
        if "HDR" in str(video.get("displayTitle", "")).upper()
        else None,
        "video_out": label(trans.get("videoCodec")),
        "height_out": number(trans.get("height")),
        "audio": label(
            trans.get("sourceAudioCodec")
            or media.get("audioCodec")
            or audio.get("codec")
        ),
        "channels": number(media.get("audioChannels") or audio.get("channels")),
        "language": label(audio.get("language")),
        "audio_out": label(trans.get("audioCodec")),
        "channels_out": number(trans.get("audioChannels")),
        "subtitle": label(sub.get("language") or sub.get("title")),
        "subtitle_codec": label(sub.get("codec")),
        "subtitle_decision": sd,
        "hardware": hardware(trans, vd),
        "decoder": label(
            trans.get("transcodeHwDecodingTitle") or trans.get("transcodeHwDecoding")
        ),
        "encoder": label(
            trans.get("transcodeHwEncodingTitle") or trans.get("transcodeHwEncoding")
        ),
        "speed": number(trans.get("speed")),
        "progress": number(trans.get("progress")),
        "throttled": flag(trans["throttled"]) if "throttled" in trans else None,
    }
    return (
        (key, label(row.get("ratingKey")), label(session.get("id"))),
        path,
        {k: v for k, v in data.items() if v is not None},
    )


def snapshot(payload):
    container = payload.get("MediaContainer") if isinstance(payload, dict) else None
    if not isinstance(container, dict):
        raise ValueError("Missing media container")
    rows = container.get("Metadata", [] if number(container.get("size")) == 0 else None)
    if (
        not isinstance(rows, list)
        or len(items(rows)) != len(rows)
        or (not rows and number(container.get("size")))
    ):
        raise ValueError("Invalid sessions")
    return [parse(r) for r in rows]


def aggregate(rows):
    counts = {"active": len(rows)}
    for field, values in (
        ("state", ("playing", "paused")),
        ("decision", ("direct_play", "direct_stream", "transcode")),
    ):
        counts.update({v: sum(r.get(field) == v for r in rows) for v in values})
    counts["bandwidth"] = (
        round(sum(r["bandwidth"] for r in rows) / 1000, 2)
        if all("bandwidth" in r for r in rows)
        else None
    )
    return counts


def structured(rows, mode):
    keys = {
        "type",
        "state",
        "decision",
        "hardware",
        "live",
        "video_decision",
        "audio_decision",
        "resolution",
    }
    if mode == "full":
        keys.update(
            {
                "title",
                "player",
                "series",
                "season",
                "episode",
                "artist",
                "album",
                "user",
                "position",
                "duration",
                "video",
                "audio",
            }
        )
    elif mode != "anonymous":
        return []
    return [{k: v for k, v in row.items() if k in keys} for row in rows]
