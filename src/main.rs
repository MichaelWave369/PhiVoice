#![forbid(unsafe_code)]

use phivoice::{Composer, CORE_PHRASES};
use std::io::{self, BufRead};

fn main() -> io::Result<()> {
    let mut composer = Composer::default();
    println!("PhiVoice R0.1 terminal preview. No audio. Type /help.");
    for line in io::stdin().lock().lines() {
        let line = line?;
        match line.as_str() {
            "/quit" => break,
            "/help" => println!(
                "/board | /add N | /undo | /clear | /speak | /quit | /text TEXT"
            ),
            "/board" => {
                for (i, phrase) in CORE_PHRASES.iter().enumerate() {
                    println!("{}: {}", i + 1, phrase);
                }
            }
            "/undo" => {
                if !composer.undo() {
                    println!("Nothing to undo.");
                }
            }
            "/clear" => composer.clear(),
            "/speak" => match composer.request_speech() {
                Some(request) => println!("Speech preview (no audio): {:?}", request.text()),
                None => println!("No message to speak."),
            },
            _ if line.starts_with("/add ") => {
                let phrase = line[5..]
                    .trim()
                    .parse::<usize>()
                    .ok()
                    .and_then(|n| n.checked_sub(1))
                    .and_then(|i| CORE_PHRASES.get(i));
                match phrase {
                    Some(phrase) => {
                        if let Err(error) = composer.append_phrase(phrase) {
                            println!("Message unchanged: {error:?}");
                        }
                    }
                    None => println!("Invalid phrase number."),
                }
            }
            _ if line.starts_with("/text ") => {
                if let Err(error) = composer.replace(&line[6..]) {
                    println!("Message unchanged: {error:?}");
                }
            }
            _ if line.starts_with('/') => println!("Unknown command; type /help."),
            _ => {
                if let Err(error) = composer.replace(&line) {
                    println!("Message unchanged: {error:?}");
                }
            }
        }
        println!("Message: {:?}", composer.text());
    }
    Ok(())
}
