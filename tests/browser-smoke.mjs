import {readFile,writeFile} from 'node:fs/promises';
const url=new URL('../dist/PhiVoice.html',import.meta.url);
const html=await readFile(url,'utf8');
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
  by('speak').click();
  check(by('preview').textContent==='No Please stop'&&!by('preview').hidden,'explicit preview');
  by('stop').click();check(by('preview').hidden,'stop');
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
await writeFile(new URL('../dist/smoke.html',import.meta.url),html.replace('</body>',harness+'</body>'));
