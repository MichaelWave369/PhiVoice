import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const create=vm.runInNewContext(await readFile(new URL('../web/dwell.js',import.meta.url),'utf8')+'\ncreateDwell');
let valid=true, shown=null, selected=[], n=0;
const timers=new Map(),old=new Map();
const d=create({eligible:()=>valid,highlight:x=>shown=x,activate:x=>selected.push(x),
 schedule:(fn,ms)=>{const id=++n;timers.set(id,{fn,ms});old.set(id,fn);return id;},cancel:id=>timers.delete(id)});
function tick(){assert.equal(timers.size,1);const [id,t]=timers.entries().next().value;timers.delete(id);t.fn();}
assert.equal(d.enter('yes',1),false);
assert.equal(d.configure(true,100),false);
assert.equal(d.configure(true,1500),true);
assert.equal(d.enter('yes',1),true);assert.equal(shown,'yes');
assert.equal(timers.values().next().value.ms,1500);
assert.equal(d.enter('yes',1),false);
assert.deepEqual(selected,[]);
tick();assert.deepEqual(selected,['yes']);assert.equal(shown,null);
assert.equal(d.enter('yes',1),false);
d.leave('yes',2);assert.equal(d.enter('yes',1),false);
d.leave('yes',1);assert.equal(d.enter('yes',1),true);
d.leave('yes',1);assert.equal(timers.size,0);
d.enter('no',1);const stale=n;d.reset();d.enter('stop',1);old.get(stale)();
assert.equal(shown,'stop');assert.deepEqual(selected,['yes']);
valid=false;tick();assert.deepEqual(selected,['yes']);
valid=true;d.leave('stop',1);d.enter('no',1);d.configure(false,1500);
assert.equal(timers.size,0);assert.equal(d.enter('no',1),false);
console.log('Dwell contract: opt-in, timing, one shot, leave, stale callback and eligibility passed.');
