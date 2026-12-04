# Nine development stages
- [x] 01 / Foundation: Rust core, starter board, reversible composition, consent boundary, CI. Merged in PR #1; main CI successful.
- [x] 02 / First interface: semantic controls, stable vocabulary layout, text display, explicit speech preview and stop controls, no silent speech. R0.2 implements a text-only preview; Merged in PR #2; main CI successful.
- [ ] 03 / Offline audio: R0.3 browser local-voice adapter, voice selection, explicit stop and failure feedback; no remote fallback. Merged in PR #3; main CI successful. Real-device offline audio witnesses and standalone native adapters remain pending.
- [x] 04 / Personal vocabulary: R0.4 separate editable personal board, explicit local save/load/delete and versioned text export/import; Merged in PR #4; post-merge CI repaired by PR #5 and verified green. Multi-board organization, future schema migration and human access testing remain pending.
- [ ] 05 / Access methods: R0.5 visual single-switch scanning merged in PR #6; main CI successful. R0.5.1 opt-in pointer dwell merged in PR #7; main CI successful; physical switch, gaze and broader access validation pending.
- [ ] 06 / Language: R0.6 nine experimental Rust-backed starter boards, RTL phrase direction and language-aware local voice filter. Native speaker/AAC review, interface localization, symbol sets and hardware validation remain pending.
- [ ] 07 / Platforms: web/WASM, desktop and mobile packaging; independent offline tests and low-resource devices.
- [ ] 08 / Optional SI: explicitly requested, local-first suggestions, never automatically spoken or required.
- [ ] 09 / Community validation: participatory design with AAC users, accessibility practitioners and independent reviewers; publish limitations and evidence.

No stage establishes clinical suitability or accessibility conformance by itself.
