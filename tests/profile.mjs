import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../web/profile.js',import.meta.url),'utf8');
const api=vm.runInNewContext(source+'\n({emptyProfile,validateProfile,parseProfile,encodeProfile,createProfileStore})',{TextEncoder});
const {emptyProfile,validateProfile,parseProfile,encodeProfile,createProfileStore}=api;
const p=emptyProfile();p.phrases=['你好 🌻','My words','<script>'];p.display.large=true;
const serialized=encodeProfile(p);
assert.equal(encodeProfile(parseProfile(serialized)),serialized);
const bad=[{...p,schema:2},{...p,message:'private'},{...p,display:{...p.display,voice:'x'}},
 {...p,phrases:['']},{...p,phrases:[' x']},{...p,phrases:['x','x']},{...p,phrases:['\ud800']},
 {...p,phrases:['a\nb']},{...p,phrases:['é'.repeat(129)]},{...p,phrases:Array.from({length:49},(_,i)=>String(i))},
 {...p,display:{large:'true',contrast:false}}];
for(const input of bad)assert.throws(()=>validateProfile(input));
assert.throws(()=>parseProfile('{broken'));
assert.throws(()=>parseProfile(' '.repeat(65537)));
assert.throws(()=>parseProfile(JSON.stringify({...p,__proto__:null,extra:true})));
assert.equal(validateProfile({...p,phrases:['é'.repeat(128)]}).phrases[0].length,128);
let calls=[],data=new Map();
const store=createProfileStore(()=>({setItem(k,v){calls.push('save');data.set(k,v);},getItem(k){calls.push('load');return data.get(k)??null;},removeItem(k){calls.push('remove');data.delete(k);}}));
assert.equal(calls.length,0);
assert.equal(store.load(),null);
store.save(p);
assert.equal(encodeProfile(store.load()),serialized);
assert.equal(data.size,1);
assert.ok(![...data.values()][0].includes('"message"'));
store.remove();assert.equal(store.load(),null);
const blocked=createProfileStore(()=>{throw Error('storage blocked');});
assert.throws(()=>blocked.save(p));assert.throws(()=>blocked.load());assert.throws(()=>blocked.remove());
console.log('Profile validation, bounds, explicit persistence and portability checks passed.');
