import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const wasm=await readFile(new URL('../web-core/target/wasm32-unknown-unknown/release/phivoice_web.wasm',import.meta.url));
const {instance}=await WebAssembly.instantiate(wasm);
const w=instance.exports;
const read=n=>new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from({length:n},(_,i)=>w.output_byte(i)));
const message=()=>read(w.read_message());
const replace=text=>{
 w.input_reset();
 for(const b of new TextEncoder().encode(text)){if(!w.input_push(b))break;}
 return w.replace_message();
};
assert.equal(message(),'');
assert.equal(w.speech_snapshot(),0);
assert.equal(w.phrase_count(),12);
assert.equal(read(w.read_phrase(1)),'No');
assert.equal(read(w.read_phrase(99)),'');
assert.equal(w.append_phrase(1),1);
assert.equal(w.append_phrase(2),1);
assert.equal(message(),'No Please stop');
assert.equal(w.append_phrase(99),0);
assert.equal(w.undo_message(),1);
assert.equal(message(),'No');
const unicode='你好 🌻 e\u0301 مرحبا';
assert.equal(replace(unicode),1);
assert.equal(read(w.speech_snapshot()),unicode);
assert.equal(w.output_byte(99999),256);
w.input_reset();assert.equal(w.input_push(255),1);
assert.equal(w.replace_message(),0);
assert.equal(message(),unicode);
w.input_reset();assert.equal(w.input_push(256),0);
assert.equal(w.input_push(65),0);
assert.equal(w.replace_message(),0);
assert.equal(message(),unicode);
assert.equal(replace('x'.repeat(8193)),0);
assert.equal(message(),unicode);
assert.equal(replace('x'.repeat(8192)),1);
assert.equal(w.append_phrase(0),0);
assert.equal(message().length,8192);
w.clear_message();assert.equal(message(),'');
assert.equal(w.undo_message(),1);
assert.equal(message().length,8192);
assert.equal(replace('  '),1);
assert.equal(w.speech_snapshot(),0);
console.log('WASM boundary checks passed');

w.clear_message();
const appendCustom=text=>{
 w.input_reset();
 for(const b of new TextEncoder().encode(text)){if(!w.input_push(b))break;}
 return w.append_custom_phrase();
};
assert.equal(appendCustom('My words 🌻'),1);
assert.equal(appendCustom('你好'),1);
assert.equal(message(),'My words 🌻 你好');
assert.equal(appendCustom(' '),0);
assert.equal(appendCustom('x'.repeat(8193)),0);
w.input_reset();w.input_push(255);assert.equal(w.append_custom_phrase(),0);
assert.equal(message(),'My words 🌻 你好');
assert.equal(w.undo_message(),1);assert.equal(message(),'My words 🌻');
console.log('Custom phrase boundary checks passed');

const tags=['en','es','fr','de','pt','it','ar','he','zh'];
const refusal=['No','No','Non','Nein','Não','No','لا','לא','不'];
assert.equal(w.language_count(),9);
w.clear_message();
for(let i=0;i<tags.length;i++){
 assert.equal(read(w.read_language_tag(i)),tags[i]);
 assert.ok(read(w.read_language_name(i)));
 assert.equal(w.language_rtl(i),i===6||i===7?1:0);
 assert.equal(w.select_language(i),1);
 assert.equal(w.phrase_count(),12);
 assert.equal(read(w.read_phrase(1)),refusal[i]);
 assert.equal(w.append_phrase(1),1);
}
assert.equal(message(),refusal.join(' '));
assert.equal(w.select_language(99),0);
assert.equal(read(w.read_phrase(1)),'不');
assert.equal(read(w.read_language_tag(99)),'');
assert.equal(read(w.read_language_name(99)),'');
assert.equal(w.select_language(0),1);
assert.equal(message(),refusal.join(' '));
assert.equal(read(w.speech_snapshot()),refusal.join(' '));
assert.equal(w.undo_message(),1);
assert.equal(message(),refusal.slice(0,-1).join(' '));
console.log('Multilingual board catalog and Rust composition checks passed.');
