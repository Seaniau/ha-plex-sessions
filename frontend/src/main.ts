// Some HA versions replace the custom element registry during startup.
// Defer Lit itself as well as the two definitions until HA has installed it.
// esbuild keeps this dynamic import inside our single bundled resource.
void customElements.whenDefined("home-assistant").then(() => import("./card"));
