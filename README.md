# PhiVoice
**Speech should not be SaaS. Every voice matters. Communication is a right, not a subscription.**

PhiVoice is a free, open-source, offline-first augmentative and alternative communication (AAC) project from PHI369 Labs. It supports human expression, including refusal, humor, questions, social connection and self-directed communication.

## R0.6: Every Language
The graphical board runs the Rust core in WebAssembly within a self-contained HTML file. Build instructions and limitations: [offline board](docs/WEB.md). The browser adapter requests speech only through an explicitly selected voice reported as local; no automatic or remote fallback. Actual offline audio is device-dependent and not yet witnessed. Experimental visual single-switch scanning supports Space/Enter on a dedicated selection control with adjustable timing. Optional pointer dwell adds phrases with adjustable hold time and never triggers speech. Physical switches, gaze hardware and clinical validation remain pending; see [access methods](docs/ACCESS.md). Add, edit and reorder personal phrases, explicitly save or load a local profile, and export/import a versioned JSON backup. See [profile format and privacy](docs/PROFILE.md). Nine experimental starter language boards are bundled in Rust, including Arabic and Hebrew RTL phrase rendering. Local voices are filtered by board language, with explicit other-language selection; the interface stays English. See [language limitations](docs/LANGUAGES.md). Obtain the experimental HTML artifact from a successful Offline board workflow or build it locally.

## R0.1: Rust foundation
The dependency-free core and terminal preview remain available:

```sh
cargo test --locked
cargo run --locked
```

Type a line to replace the composition, or use /help for commands. /speak displays the exact text that a future speech adapter would receive; it does not generate audio. No data is transmitted or saved by the preview. The program is not an emergency alerting system.

Read [the charter](docs/CHARTER.md), [architecture](docs/ARCHITECTURE.md), and [roadmap](docs/ROADMAP.md). We welcome feedback from AAC users, including people who communicate using AAC, and accessibility practitioners. Do not post private communication or clinical records in public issues.

## License and access
MIT, as established in LICENSE. The project commits to providing its official core and communication features at no charge, without ads, telemetry or mandatory accounts. The MIT license permits third-party commercial redistribution; the charter is a commitment of this project, not an additional legal restriction on downstream recipients.
