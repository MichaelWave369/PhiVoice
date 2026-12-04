# Architecture
The Rust library is independent of UI, storage, speech, network and AI. It contains a bounded, reversible message composer and a starter vocabulary. The terminal adapter is a development tool. A speech request is an immutable copy of the composed text returned only by an explicit call; it is not a speech driver, a security token or evidence of consent outside the calling UI.

Future adapters: platform-local text-to-speech (with text display fallback), accessible web UI via WebAssembly, native UI, local vocabulary storage with explicit export/import, and switch/eye-gaze access. Do not add network services to the core. Persistent preferences must not silently persist conversations. Local speech availability depends on installed voices and platform behavior; verify offline operation before claiming it.

Text limits currently count UTF-8 bytes, not graphemes; messages are never truncated or silently corrected. Phrase insertion adds a space when neither boundary is whitespace. The composer keeps up to 32 previous states in process memory for undo; clearing the visible composition is not secure erasure. No history is saved to disk by this core. The starter board is deliberately small and English-only, not a validated language system.

Test strategy: deterministic Rust unit tests on Linux, Windows and macOS; future real-device witnesses for speech, screen readers, switches, eye gaze, offline behavior and multilingual usability. Engage AAC users before selecting a stable vocabulary layout or declaring release readiness.

R0.2 adds a separate dependency-free WASM adapter and a standalone HTML packaging step; see [WEB.md](WEB.md). Audio remains deferred to R0.3. The core's original API and tests are unchanged.

R0.3 adds a browser speech adapter outside Rust. It requires an explicitly selected voice whose localService flag is true, revalidates at each Speak action, cancels its active request on edit/stop/voice removal, and never retries with a remote or default voice. This is reliance on browser/OS declarations, not independent verification of speech-service locality. See [SPEECH.md](SPEECH.md).

R0.4 adds a browser profile adapter for user-curated vocabulary and display preferences, not conversations. Custom phrases use a bounded UTF-8 bridge to the Rust composer. Schema validation and explicit browser persistence live at the UI boundary. See [PROFILE.md](PROFILE.md).

R0.6 adds a Rust-owned language catalog with stable semantic slot ordering, selected-board state in the WASM adapter, and a language-filtered browser voice picker. Personal profiles are unchanged. See [LANGUAGES.md](LANGUAGES.md).
