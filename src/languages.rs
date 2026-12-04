//! Experimental starter translations, not a validated AAC language system.
//! The twelve semantic slots retain the order of CORE_PHRASES.
use crate::CORE_PHRASES;

pub struct LanguageBoard {
    pub tag: &'static str,
    pub name: &'static str,
    pub rtl: bool,
    pub phrases: &'static [&'static str],
}
pub const BOARDS: &[LanguageBoard] = &[
    LanguageBoard { tag: "en", name: "English", rtl: false, phrases: CORE_PHRASES },
    LanguageBoard { tag: "es", name: "Español", rtl: false, phrases: &["Sí", "No", "Por favor, para", "Necesito ayuda", "Dame tiempo", "No estoy de acuerdo", "Tengo una pregunta", "Quiero hablar", "He cambiado de opinión", "Por favor, escucha", "No entiendo", "Gracias"] },
    LanguageBoard { tag: "fr", name: "Français", rtl: false, phrases: &["Oui", "Non", "Arrête, s’il te plaît", "J’ai besoin d’aide", "Laisse-moi du temps", "Je ne suis pas d’accord", "J’ai une question", "Je veux parler", "J’ai changé d’avis", "Écoute-moi, s’il te plaît", "Je ne comprends pas", "Merci"] },
    LanguageBoard { tag: "de", name: "Deutsch", rtl: false, phrases: &["Ja", "Nein", "Bitte hör auf", "Ich brauche Hilfe", "Gib mir Zeit", "Ich bin anderer Meinung", "Ich habe eine Frage", "Ich möchte sprechen", "Ich habe meine Meinung geändert", "Bitte hör mir zu", "Ich verstehe nicht", "Danke"] },
    LanguageBoard { tag: "pt", name: "Português", rtl: false, phrases: &["Sim", "Não", "Pare, por favor", "Preciso de ajuda", "Preciso de tempo", "Não concordo", "Tenho uma pergunta", "Quero falar", "Mudei de ideia", "Por favor, escute", "Não entendo", "Obrigado(a)"] },
    LanguageBoard { tag: "it", name: "Italiano", rtl: false, phrases: &["Sì", "No", "Per favore, smetti", "Ho bisogno di aiuto", "Dammi tempo", "Non sono d’accordo", "Ho una domanda", "Voglio parlare", "Ho cambiato idea", "Per favore, ascoltami", "Non capisco", "Grazie"] },
    LanguageBoard { tag: "ar", name: "العربية", rtl: true, phrases: &["نعم", "لا", "توقف من فضلك", "أحتاج إلى مساعدة", "أحتاج إلى وقت", "أنا لا أوافق", "لدي سؤال", "أريد أن أتكلم", "لقد غيرت رأيي", "استمع إلي من فضلك", "لا أفهم", "شكرًا"] },
    LanguageBoard { tag: "he", name: "עברית", rtl: true, phrases: &["כן", "לא", "בבקשה להפסיק", "אני צריך/ה עזרה", "אני צריך/ה זמן", "אני לא מסכים/ה", "יש לי שאלה", "אני רוצה לדבר", "שיניתי את דעתי", "בבקשה להקשיב לי", "אני לא מבין/ה", "תודה"] },
    LanguageBoard { tag: "zh", name: "简体中文", rtl: false, phrases: &["是的", "不", "请停下", "我需要帮助", "请给我一点时间", "我不同意", "我有一个问题", "我想说话", "我改变主意了", "请听我说", "我不明白", "谢谢"] },
];
pub fn board(index: usize) -> Option<&'static LanguageBoard> {
    BOARDS.get(index)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn stable_catalog() {
        assert_eq!(BOARDS.len(), 9);
        assert_eq!(BOARDS[0].phrases, CORE_PHRASES);
        assert_eq!(BOARDS.iter().map(|b| b.tag).collect::<Vec<_>>(),
            vec!["en","es","fr","de","pt","it","ar","he","zh"]);
        for b in BOARDS {
            assert_eq!(b.phrases.len(), CORE_PHRASES.len());
            assert!(b.phrases.iter().all(|p| !p.trim().is_empty() && p.len() <= 256));
            assert_eq!(b.rtl, matches!(b.tag, "ar" | "he"));
        }
        assert!(board(99).is_none());
    }
    #[test]
    fn refusal_slots_are_present() {
        let expected = ["No","No","Non","Nein","Não","No","لا","לא","不"];
        for (b, no) in BOARDS.iter().zip(expected) {
            assert_eq!(b.phrases[1], no);
        }
    }
}
