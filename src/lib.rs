#![forbid(unsafe_code)]
//! Dependency-free message composition. No I/O, speech, or network access.

use std::collections::VecDeque;

pub mod languages;

pub const MAX_MESSAGE_BYTES: usize = 8192;
pub const MAX_UNDO: usize = 32;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum ComposeError {
    TooLong,
    EmptyPhrase,
}

#[derive(Clone, Debug, Eq, PartialEq)]
pub struct SpeechRequest {
    text: String,
}

impl SpeechRequest {
    pub fn text(&self) -> &str {
        &self.text
    }
}

#[derive(Default)]
pub struct Composer {
    text: String,
    undo: VecDeque<String>,
}

impl Composer {
    pub fn text(&self) -> &str {
        &self.text
    }

    pub fn replace(&mut self, text: &str) -> Result<(), ComposeError> {
        if text.len() > MAX_MESSAGE_BYTES {
            return Err(ComposeError::TooLong);
        }
        if self.text != text {
            if self.undo.len() == MAX_UNDO {
                self.undo.pop_front();
            }
            self.undo.push_back(std::mem::replace(&mut self.text, text.to_owned()));
        }
        Ok(())
    }

    pub fn append_phrase(&mut self, phrase: &str) -> Result<(), ComposeError> {
        if phrase.trim().is_empty() {
            return Err(ComposeError::EmptyPhrase);
        }
        let space = self.text.chars().last().is_some_and(|c| !c.is_whitespace())
            && phrase.chars().next().is_some_and(|c| !c.is_whitespace());
        if self.text.len().saturating_add(phrase.len()).saturating_add(space as usize)
            > MAX_MESSAGE_BYTES
        {
            return Err(ComposeError::TooLong);
        }
        let mut next = self.text.clone();
        if space {
            next.push(' ');
        }
        next.push_str(phrase);
        self.replace(&next)
    }

    pub fn clear(&mut self) {
        // The empty string is always within the length limit.
        let _ = self.replace("");
    }

    pub fn undo(&mut self) -> bool {
        if let Some(previous) = self.undo.pop_back() {
            self.text = previous;
            true
        } else {
            false
        }
    }

    /// The caller must connect this only to an explicit user action.
    /// Creating a request does not perform speech or modify the composition.
    pub fn request_speech(&self) -> Option<SpeechRequest> {
        if self.text.trim().is_empty() {
            None
        } else {
            Some(SpeechRequest {
                text: self.text.clone(),
            })
        }
    }
}

pub const CORE_PHRASES: &[&str] = &[
    "Yes",
    "No",
    "Please stop",
    "I need help",
    "Give me time",
    "I disagree",
    "I have a question",
    "I want to talk",
    "I changed my mind",
    "Please listen",
    "I don't understand",
    "Thank you",
];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn starts_empty() {
        let mut c = Composer::default();
        assert_eq!(c.text(), "");
        assert!(!c.undo());
        assert!(c.request_speech().is_none());
    }

    #[test]
    fn joins_phrases() {
        let mut c = Composer::default();
        c.append_phrase("I need").unwrap();
        c.append_phrase("help").unwrap();
        assert_eq!(c.text(), "I need help");
    }

    #[test]
    fn preserves_existing_whitespace() {
        let mut c = Composer::default();
        c.replace("Hello ").unwrap();
        c.append_phrase("world").unwrap();
        assert_eq!(c.text(), "Hello world");
    }

    #[test]
    fn undo_clear_and_append() {
        let mut c = Composer::default();
        c.append_phrase("No").unwrap();
        c.append_phrase("please stop").unwrap();
        c.clear();
        assert!(c.undo());
        assert_eq!(c.text(), "No please stop");
        assert!(c.undo());
        assert_eq!(c.text(), "No");
    }

    #[test]
    fn retains_exact_unicode() {
        let mut c = Composer::default();
        let text = "你好 🌻 e\u{301} مرحبا";
        c.replace(text).unwrap();
        assert_eq!(c.request_speech().unwrap().text(), text);
    }

    #[test]
    fn speech_is_a_snapshot() {
        let mut c = Composer::default();
        c.replace("No").unwrap();
        let request = c.request_speech().unwrap();
        c.replace("Yes").unwrap();
        assert_eq!(request.text(), "No");
        assert_eq!(c.text(), "Yes");
    }

    #[test]
    fn blank_text_does_not_request_speech() {
        let mut c = Composer::default();
        c.replace(" \n\t").unwrap();
        assert!(c.request_speech().is_none());
    }

    #[test]
    fn rejects_blank_phrase_without_mutation() {
        let mut c = Composer::default();
        c.replace("No").unwrap();
        assert_eq!(c.append_phrase(" "), Err(ComposeError::EmptyPhrase));
        assert_eq!(c.text(), "No");
        assert!(c.undo());
        assert_eq!(c.text(), "");
    }

    #[test]
    fn rejects_oversize_replacement_without_mutation() {
        let mut c = Composer::default();
        c.replace("No").unwrap();
        assert_eq!(
            c.replace(&"é".repeat(MAX_MESSAGE_BYTES)),
            Err(ComposeError::TooLong)
        );
        assert_eq!(c.text(), "No");
        assert!(c.undo());
        assert_eq!(c.text(), "");
    }

    #[test]
    fn exact_limit_and_overflow() {
        let mut c = Composer::default();
        let text = "x".repeat(MAX_MESSAGE_BYTES);
        c.replace(&text).unwrap();
        assert_eq!(c.append_phrase("y"), Err(ComposeError::TooLong));
        assert_eq!(c.text(), text);
    }

    #[test]
    fn undo_history_is_bounded() {
        let mut c = Composer::default();
        for i in 0..(MAX_UNDO + 5) {
            c.replace(&i.to_string()).unwrap();
        }
        for _ in 0..MAX_UNDO {
            assert!(c.undo());
        }
        assert_eq!(c.text(), "4");
        assert!(!c.undo());
    }

    #[test]
    fn identical_edits_do_not_consume_undo() {
        let mut c = Composer::default();
        c.replace("No").unwrap();
        c.replace("No").unwrap();
        assert!(c.undo());
        assert_eq!(c.text(), "");
        assert!(!c.undo());
    }

    #[test]
    fn starter_board_supports_refusal() {
        assert!(CORE_PHRASES.contains(&"No"));
        assert!(CORE_PHRASES.contains(&"Please stop"));
        assert!(CORE_PHRASES.contains(&"I disagree"));
    }
}
