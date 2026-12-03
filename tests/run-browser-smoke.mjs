import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';

const pageUrl=new URL('../dist/smoke.html',import.meta.url).href;
const chrome=process.env.CHROME_BIN || 'google-chrome';
const evidence=process.env.PHIVOICE_BROWSER_EVIDENCE || '/tmp/phivoice-dom.html';
const deadlineMs=60000;
const dir=await mkdtemp(join(tmpdir(),'phivoice-chrome-'));
let child, socket, browserError, stderr='', lastState=null, lastDom='';
let serial=0;
const pending=new Map();
const deadline=Date.now()+deadlineMs;
function rejectPending(error) {
  for(const p of pending.values()){clearTimeout(p.timer);p.reject(error);}
  pending.clear();
}
function ensureAlive(){
  if(browserError)throw browserError;
  if(child.exitCode!==null || child.signalCode!==null)throw Error('Chrome exited before smoke completed');
}
function command(method,params={}){
  return new Promise((resolve,reject)=>{
    const id=++serial;
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},5000);
    pending.set(id,{resolve,reject,timer});
    try{socket.send(JSON.stringify({id,method,params}));}
    catch(e){clearTimeout(timer);pending.delete(id);reject(e);}
  });
}
async function evaluate(expression){
  const r=await command('Runtime.evaluate',{expression,returnByValue:true});
  if(r.exceptionDetails)throw Error('Browser evaluation exception: '+r.exceptionDetails.text);
  return r.result.value;
}
try{
  child=spawn(chrome,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage',
    '--disable-background-networking','--no-first-run','--no-default-browser-check',
    '--remote-debugging-port=0','--user-data-dir='+dir,pageUrl],{stdio:['ignore','ignore','pipe']});
  child.on('error',e=>{browserError=e;});
  child.stderr.on('data',chunk=>{stderr=(stderr+chunk.toString()).slice(-8000);});
  let port;
  while(Date.now()<deadline){
    ensureAlive();
    try{
      const first=(await readFile(join(dir,'DevToolsActivePort'),'utf8')).split('\n')[0];
      if(/^\d+$/.test(first)){port=Number(first);break;}
    }catch(e){if(e.code!=='ENOENT')throw e;}
    await sleep(100);
  }
  if(!port)throw Error('Chrome debugging endpoint did not start');
  let target;
  while(Date.now()<deadline){
    ensureAlive();
    try{
      const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(2000)})).json();
      target=pages.find(p=>p.type==='page'&&p.url===pageUrl&&p.webSocketDebuggerUrl);
      if(target)break;
    }catch{}
    await sleep(100);
  }
  if(!target)throw Error('Local smoke page not found');
  socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('CDP socket open timeout')),5000);
    socket.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});
    socket.addEventListener('error',()=>{clearTimeout(timer);reject(Error('CDP socket open failed'));},{once:true});
  });
  socket.addEventListener('message',event=>{
    const data=JSON.parse(event.data);
    const p=pending.get(data.id);
    if(!p)return;
    pending.delete(data.id);clearTimeout(p.timer);
    if(data.error)p.reject(Error(JSON.stringify(data.error)));else p.resolve(data.result);
  });
  socket.addEventListener('close',()=>rejectPending(Error('CDP socket closed')));
  socket.addEventListener('error',()=>rejectPending(Error('CDP socket error')));
  while(Date.now()<deadline){
    ensureAlive();
    try{
      lastState=await evaluate('({ready:document.documentElement?.dataset.ready||"",smoke:document.documentElement?.dataset.smoke||"",error:document.documentElement?.dataset.smokeError||"",boot:document.getElementById("boot")?.textContent||""})');
    }catch(e){
      if(!/context.*(?:destroyed|not found)|Cannot find context/i.test(e.message))throw e;
      await sleep(100);continue;
    }
    if(lastState.smoke==='fail')throw Error('Browser assertion failed: '+lastState.error);
    if(lastState.smoke==='pass'&&lastState.ready==='true'){
      console.log('Browser smoke passed: application ready and all assertions completed.');
      break;
    }
    if(lastState.boot.startsWith('Local engine could not start'))throw Error(lastState.boot);
    await sleep(100);
  }
  if(lastState?.smoke!=='pass'||lastState.ready!=='true')throw Error('Timed out awaiting application readiness and smoke assertions');
}catch(error){
  console.error('Browser smoke failure:',error.message);
  console.error('Last document state:',JSON.stringify(lastState));
  console.error('Chrome stderr tail:',stderr);
  process.exitCode=1;
}finally{
  if(socket?.readyState===WebSocket.OPEN){
    try{lastDom=await evaluate('document.documentElement.outerHTML');}catch(e){console.error('DOM capture failed:',e.message);}
  }
  if(lastDom)await writeFile(evidence,lastDom);
  if(socket)socket.close();
  rejectPending(Error('Browser cleanup'));
  if(child&&child.exitCode===null&&child.signalCode===null){
    child.kill('SIGTERM');
    for(let i=0;i<30&&child.exitCode===null&&child.signalCode===null;i++)await sleep(100);
    if(child.exitCode===null&&child.signalCode===null)child.kill('SIGKILL');
  }
  await rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100});
}
