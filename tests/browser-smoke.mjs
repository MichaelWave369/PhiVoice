import {readFile,writeFile} from 'node:fs/promises';
const url=new URL('../dist/PhiVoice.html',import.meta.url);
const html=await readFile(url,'utf8');
const mock=`<script>
const localVoice={voiceURI:'local',name:'Local test voice',lang:'en-US',localService:true};
const remoteVoice={voiceURI:'remote',name:'Remote test voice',lang:'en-US',localService:false};
let testVoices=[remoteVoice,localVoice],testSpoken=[],testCancelled=0;
const testSynth=new EventTarget();
testSynth.getVoices=()=>testVoices;
testSynth.speak=u=>testSpoken.push(u);
testSynth.cancel=()=>{testCancelled++;};
Object.defineProperty(window,'speechSynthesis',{value:testSynth,configurable:true});
Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text;}},configurable:true});
</script>`;
const harness=`<script>
document.addEventListener('phivoice-ready',()=>{
 const check=(ok,msg)=>{if(!ok)throw new Error(msg);};
 const by=id=>document.getElementById(id);
 try{
  const buttons=by('board').querySelectorAll('button');
  check(buttons.length===12,'board count');
  buttons[1].click();buttons[2].click();
  check(by('message').value==='No Please stop','compose');
  check(by('preview').hidden,'no automatic preview');
  check(testSpoken.length===0,'no automatic speech');
  check(by('voice').options.length===2,'only local voice exposed');
  by('speak').click();
  check(testSpoken.length===0,'no implicit voice selection');
  check(by('preview').textContent==='No Please stop'&&!by('preview').hidden,'text fallback');
  by('voice').selectedIndex=1;by('voice').dispatchEvent(new Event('change'));
  by('speak').click();
  check(testSpoken.length===1&&testSpoken[0].text==='No Please stop'&&testSpoken[0].voice===localVoice,'explicit local speech');
  by('stop').click();check(by('preview').hidden&&testCancelled===1,'stop');
  testSpoken[0].onend();check(by('status').textContent==='Stopped.','stale callback ignored');
  by('speak').click();check(testSpoken.length===2,'repeat explicit speech');
  testVoices=[remoteVoice];testSynth.dispatchEvent(new Event('voiceschanged'));
  check(by('voice').value===''&&testCancelled===2,'removed local voice cancels');
  by('speak').click();check(testSpoken.length===2,'no remote fallback');
  testVoices=[localVoice];testSynth.dispatchEvent(new Event('voiceschanged'));
  check(by('voice').value==='','no automatic reselection');
  by('clear').click();check(by('message').value==='','clear');
  by('undo').click();check(by('message').value==='No Please stop','undo');
  by('message').value='你好 🌻';by('message').dispatchEvent(new Event('input'));
  by('show').click();check(by('preview').textContent==='你好 🌻','unicode');
  by('message').value='x'.repeat(8193);by('message').dispatchEvent(new Event('input'));
  check(by('message').value==='你好 🌻','reject overflow');
  by('large').click();check(document.body.classList.contains('large'),'large');
  by('contrast').click();check(document.body.classList.contains('contrast'),'contrast');
  document.documentElement.dataset.smoke='pass';
 }catch(e){document.documentElement.dataset.smoke='fail';document.body.append(String(e));}
});
</script>`;
await writeFile(new URL('../dist/smoke.html',import.meta.url),html.replace('<script>',mock+'<script>').replace('</body>',harness+'</body>'));
