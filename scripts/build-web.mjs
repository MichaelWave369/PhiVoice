import {readFile,writeFile,mkdir} from 'node:fs/promises';
const wasm = await readFile(new URL('../web-core/target/wasm32-unknown-unknown/release/phivoice_web.wasm',import.meta.url));
const template = await readFile(new URL('../web/index.template.html',import.meta.url),'utf8');
const marker='/* PHIVOICE_WASM */';
if(template.split(marker).length!==2) throw new Error('Invalid template marker');
const html=template.replace(marker,'const WASM_BASE64 = '+JSON.stringify(wasm.toString('base64'))+';');
await mkdir(new URL('../dist/',import.meta.url),{recursive:true});
await writeFile(new URL('../dist/PhiVoice.html',import.meta.url),html);
console.log('Built dist/PhiVoice.html ('+Buffer.byteLength(html)+' bytes)');
