# R0.3 local speech adapter

The Rust core still owns composition and produces an exact speech snapshot. The browser adapter invokes the Web Speech API only after a Speak action and explicit selection of a voice reporting localService === true. Remote/unknown voices and ambiguous duplicate local identifiers are excluded. No default or remote retry. A voice list change never speaks or automatically selects a replacement. Stop and edits request cancellation; cancellation failures are reported and may require device audio controls. Late callbacks from cancelled/replaced utterances do not update current status. Show message remains independent of voice availability. No app conversation persistence or telemetry.

Reference: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService and https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/cancel.

The browser/OS is a trust boundary: localService is a platform report, not proof of offline behavior. CSP does not necessarily control native speech services. A device may have no local voice, may fail to pronounce text, may impose utterance length limits, or may share its synthesis queue across other contexts. No promise of guaranteed cancellation or audio delivery. Browser extensions, keyboard assistants, browser recovery and OS services are outside our control. Standalone native speech engines, language-specific validation and accessibility testing are future work. No automatic cloud fallback is permitted.

## Reproducible checks
- node tests/speech.mjs: mock adapter checks for selection, local-only filtering, absent voice, exact text, replacement/cancellation, stale events and failures.
- Build the standalone file per WEB.md; node tests/browser-smoke.mjs and run the local-file Chromium smoke in CI. This uses a fake speech backend; does not produce audible evidence.
- Existing Rust/WASM checks remain unchanged.

## Device witness checklist (pending; no real-device claims)
Record OS, browser/version, voice name/language, whether the voice reports localService, build commit and artifact hash. Use synthetic phrases, not private communications.
1. With the network disconnected before launching the packaged file, open it, select an available local voice, and speak a short synthetic phrase. Record audible output separately from API events.
2. Verify show, typing, phrase insertion, undo, voice selection and reload do not initiate speech. Verify Stop, clear, and edit during a long utterance; record actual interruption behavior.
3. Try no local voice, voice disappearance, device mute, long messages and speech errors. Confirm text remains available and no remote fallback is attempted.
4. Independently inspect network behavior, including browser/OS service traffic where practical. Do not infer network isolation from CSP or localService alone.
5. Test Windows, macOS, Linux, Android and iOS individually; distinguish unavailable features from successful offline output. Capture manual screen reader, keyboard and touch observations without declaring conformance.

Keep existing communication methods available. No clinical or emergency use claim.
