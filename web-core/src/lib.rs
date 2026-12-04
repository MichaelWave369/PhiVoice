//! Byte-oriented bridge: no raw pointers, unsafe blocks or external packages.
//! Export names are unique within this standalone module.
use phivoice::{Composer, CORE_PHRASES, MAX_MESSAGE_BYTES};
use std::cell::RefCell;
use phivoice::languages::{board, BOARDS};

#[derive(Default)]
struct State {
    composer: Composer,
    language: usize,
    input: Vec<u8>,
    invalid: bool,
    output: Vec<u8>,
}
thread_local! {
    static STATE: RefCell<State> = RefCell::new(State::default());
}

// Status: 1 success; 0 rejected / unavailable. All rejected edits preserve composition.
#[no_mangle]
pub extern "C" fn input_reset() {
    STATE.with(|s| {
        let mut s = s.borrow_mut();
        s.input.clear();
        s.invalid = false;
    });
}
#[no_mangle]
pub extern "C" fn input_push(byte: u32) -> u32 {
    STATE.with(|s| {
        let mut s = s.borrow_mut();
        if s.invalid || byte > 255 || s.input.len() >= MAX_MESSAGE_BYTES {
            s.invalid = true;
            return 0;
        }
        s.input.push(byte as u8);
        1
    })
}
#[no_mangle]
pub extern "C" fn replace_message() -> u32 {
    STATE.with(|s| {
        let mut s = s.borrow_mut();
        let bytes = std::mem::take(&mut s.input);
        let invalid = std::mem::replace(&mut s.invalid, false);
        if invalid { return 0; }
        match std::str::from_utf8(&bytes) {
            Ok(text) => s.composer.replace(text).is_ok() as u32,
            Err(_) => 0,
        }
    })
}
// Append arbitrary user-chosen vocabulary through the same bounded UTF-8 transaction.
#[no_mangle]
pub extern "C" fn append_custom_phrase() -> u32 {
    STATE.with(|s| {
        let mut s = s.borrow_mut();
        let bytes = std::mem::take(&mut s.input);
        let invalid = std::mem::replace(&mut s.invalid, false);
        if invalid { return 0; }
        match std::str::from_utf8(&bytes) {
            Ok(text) => s.composer.append_phrase(text).is_ok() as u32,
            Err(_) => 0,
        }
    })
}
#[no_mangle]
pub extern "C" fn language_count() -> u32 { BOARDS.len() as u32 }
#[no_mangle]
pub extern "C" fn select_language(index: u32) -> u32 {
    if board(index as usize).is_none() { return 0; }
    STATE.with(|s| s.borrow_mut().language = index as usize);
    1
}
#[no_mangle]
pub extern "C" fn language_rtl(index: u32) -> u32 {
    board(index as usize).map(|b| b.rtl as u32).unwrap_or(0)
}
#[no_mangle]
pub extern "C" fn read_language_tag(index: u32) -> u32 {
    STATE.with(|s| {
        let mut s=s.borrow_mut();
        s.output=board(index as usize).map(|b| b.tag.as_bytes().to_vec()).unwrap_or_default();
        s.output.len() as u32
    })
}
#[no_mangle]
pub extern "C" fn read_language_name(index: u32) -> u32 {
    STATE.with(|s| {
        let mut s=s.borrow_mut();
        s.output=board(index as usize).map(|b| b.name.as_bytes().to_vec()).unwrap_or_default();
        s.output.len() as u32
    })
}
#[no_mangle]
pub extern "C" fn phrase_count() -> u32 {
    CORE_PHRASES.len() as u32
}
#[no_mangle]
pub extern "C" fn append_phrase(index: u32) -> u32 {
    STATE.with(|s| {
        let mut s=s.borrow_mut();
        board(s.language).and_then(|b| b.phrases.get(index as usize))
            .map(|p| s.composer.append_phrase(p).is_ok() as u32)
            .unwrap_or(0)
    })
}
#[no_mangle]
pub extern "C" fn undo_message() -> u32 {
    STATE.with(|s| s.borrow_mut().composer.undo() as u32)
}
#[no_mangle]
pub extern "C" fn clear_message() {
    STATE.with(|s| s.borrow_mut().composer.clear());
}
#[no_mangle]
pub extern "C" fn read_message() -> u32 {
    STATE.with(|s| {
        let mut s = s.borrow_mut();
        s.output = s.composer.text().as_bytes().to_vec();
        s.output.len() as u32
    })
}
#[no_mangle]
pub extern "C" fn read_phrase(index: u32) -> u32 {
    STATE.with(|s| {
        let mut s = s.borrow_mut();
        s.output = board(s.language).and_then(|b| b.phrases.get(index as usize)).unwrap_or(&"").as_bytes().to_vec();
        s.output.len() as u32
    })
}
#[no_mangle]
pub extern "C" fn speech_snapshot() -> u32 {
    STATE.with(|s| {
        let mut s = s.borrow_mut();
        s.output = s.composer.request_speech()
            .map(|r| r.text().as_bytes().to_vec()).unwrap_or_default();
        s.output.len() as u32
    })
}
#[no_mangle]
pub extern "C" fn output_byte(index: u32) -> u32 {
    STATE.with(|s| s.borrow().output.get(index as usize).copied().map(u32::from).unwrap_or(256))
}
