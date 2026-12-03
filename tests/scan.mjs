import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const src=await readFile(new URL('../web/scan.js',import.meta.url),'utf8');
const create=vm.runInNewContext(src+'\ncreateScanner');
let items=['exit','yes','speak'], current=null, selected=[], stops=0, next=0;
const timers=new Map(), all=new Map();
const scanner=create({targets:()=>items,highlight:x=>{current=x;},
 activate:x=>{selected.push(x);if(x==='exit')scanner.stop();},
 schedule:(fn,ms)=>{const id=++next;timers.set(id,{fn,ms});all.set(id,fn);return id;},
 cancel:id=>timers.delete(id),onStop:()=>stops++});
function tick(){assert.equal(timers.size,1);const [id,t]=timers.entries().next().value;timers.delete(id);t.fn();}
assert.equal(scanner.select(),false);
assert.equal(scanner.start(100),false);
assert.equal(scanner.start(1500),true);assert.equal(current,'exit');
assert.equal(timers.values().next().value.ms,1500);
tick();assert.equal(current,'yes');tick();assert.equal(current,'speak');
assert.deepEqual(selected,[]); // timer never activates speech
assert.equal(scanner.select(),true);assert.deepEqual(selected,['speak']);
tick();assert.equal(current,'exit');
assert.equal(scanner.select(),true);assert.equal(scanner.isRunning(),false);assert.equal(timers.size,0);
assert.equal(stops,1);
scanner.start(500);tick();assert.equal(current,'yes');
items=['exit','speak'];assert.equal(scanner.select(),false);
assert.deepEqual(selected,['speak','exit']);assert.equal(current,'exit');
const old=next;scanner.stop();scanner.start(5000);all.get(old)();
assert.equal(current,'exit');assert.equal(timers.size,1);
items=[];tick();assert.equal(scanner.isRunning(),false);assert.equal(current,null);
assert.equal(scanner.start(750),false);
assert.equal(timers.size,0);
console.log('Single-switch scan timing, selection, stale target and cancellation checks passed.');
