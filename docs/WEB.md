# Portable interface (R0.5)
Build with stable Rust, the wasm32-unknown-unknown target and Node 22:
```sh
rustup target add wasm32-unknown-unknown
cargo build --manifest-path web-core/Cargo.toml --locked --release --target wasm32-unknown-unknown
node tests/web-core.mjs
node scripts/build-web.mjs
```
Open dist/PhiVoice.html as a local file in a modern browser. The WASM bytes are embedded, not fetched; the UI has no network calls; personal vocabulary and display settings can be explicitly saved to browser storage. No automatic profile load/save. Browser/OS features such as keyboard assistants, extensions or browser session recovery are outside application control. The CSP blocks ordinary application network connections. No runtime installation or server is required after packaging.

The Rust core remains the single owner of composition, undo, limits and starter phrases. The web adapter uses bounded byte-wise exports without raw pointers; rejected invalid UTF-8 or overflow transactions do not commit partial messages. The page uses native buttons, labels, focus outlines, a live status and responsive layout. These are design provisions, not verified screen reader or WCAG conformance.

Speak explicitly requests a browser-reported local voice selected by the user; Stop requests cancellation and closes the text display on success. Show message never requests speech. Actual audible offline operation is not yet independently witnessed; see [SPEECH.md](SPEECH.md). Keep an existing AAC method available. Undo retains prior messages in memory; clearing is not secure erasure. The fixed starter board and UI are English-only; the separate personal board accepts Unicode phrases. See [PROFILE.md](PROFILE.md) for privacy, limits and portability. Browser smoke covers scripted interactions, not human access evaluation. CI uploads the standalone preview for inspection; it is not a clinical release.

Browser CI uses a fresh Chromium profile and the DevTools protocol to wait up to 60 seconds of wall-clock time for both the app-ready and smoke-pass markers. The local-file page must actually finish every existing assertion; timeout, boot error, browser exception or missing markers fail the job. Set CHROME_BIN to a local Chromium executable to reproduce with Node 22. The runner uses a loopback-only browser debugging connection in the test environment, not a runtime dependency of PhiVoice. Failure output includes the last observed state and a DOM capture when available.

R0.5 adds optional visual single-switch scanning with a dedicated keyboard selection control. See [ACCESS.md](ACCESS.md). No scanning preferences are stored in schema 1.
