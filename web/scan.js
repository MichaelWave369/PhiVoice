// Optional visual single-switch scanning. Timers only highlight; never activate.
const SCAN_INTERVALS = [500, 750, 1000, 1500, 2000, 3000, 4000, 5000];
function createScanner({targets, highlight, activate, schedule, cancel, onStop}) {
  let running=false, current=null, timer=null, generation=0, interval=1500;
  function invalidate(){
    generation++;
    if(timer!==null){cancel(timer);timer=null;}
  }
  function arm(){
    invalidate();
    const token=generation;
    timer=schedule(()=>{
      if(!running||token!==generation)return;
      timer=null;
      advance();
    },interval);
  }
  function stop(){
    const wasRunning=running;
    running=false;invalidate();current=null;highlight(null);
    if(wasRunning)onStop();
  }
  function advance(){
    if(!running)return false;
    const items=targets();
    if(!items.length){stop();return false;}
    const index=items.indexOf(current);
    current=items[(index+1)%items.length];
    highlight(current);arm();return true;
  }
  function start(ms){
    if(!SCAN_INTERVALS.includes(ms))return false;
    stop();interval=ms;running=true;
    return advance();
  }
  function select(){
    if(!running||current===null)return false;
    if(!targets().includes(current)){
      // Never substitute another target for a stale highlighted choice.
      advance();return false;
    }
    const chosen=current;
    invalidate();
    activate(chosen);
    if(running){
      if(!targets().includes(current))advance();
      else {highlight(current);arm();}
    }
    return true;
  }
  return {start,stop,advance,select,isRunning:()=>running};
}
