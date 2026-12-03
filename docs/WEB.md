# Portable interface (R0.3)
Build with stable Rust, the wasm32-unknown-unknown target and Node 22:
```sh
rustup target add wasm32-unknown-unknown
cargo build --manifest-path web-core/Cargo.toml --locked --release --target wasm32-unknown-unknown
node tests/web-core.mjs
node scripts/build-web.mjs
```
Open dist/PhiVoice.html as a local file in a modern browser. The WASM bytes are embedded, not fetched; the UI has no network calls or persistent storage. Browser/OS features such as keyboard assistants, extensions or browser session recovery are outside application control. The CSP blocks ordinary application network connections. No runtime installation or server is required after packaging.

The Rust core remains the single owner of composition, undo, limits and starter phrases. The web adapter uses bounded byte-wise exports without raw pointers; rejected invalid UTF-8 or overflow transactions do not commit partial messages. The page uses native buttons, labels, focus outlines, a live status and responsive layout. These are design provisions, not verified screen reader or WCAG conformance.

Speak explicitly requests a browser-reported local voice selected by the user; Stop requests cancellation and closes the text display on success. Show message never requests speech. Actual audible offline operation is not yet independently witnessed; see [SPEECH.md](SPEECH.md). Keep an existing AAC method available. Undo retains prior messages in memory; clearing is not secure erasure. The starter board and settings are English-only and not personalized yet. Browser smoke covers scripted interactions, not human access evaluation. CI uploads the standalone preview for inspection; it is not a clinical release.
