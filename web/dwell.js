// A dwell is one explicit pointer hold on a vocabulary target. Never a speech action.
const DWELL_INTERVALS = [750,1000,1500,2000,2500,3000,4000,5000];
function createDwell({eligible,highlight,activate,schedule,cancel}) {
  let enabled=false, interval=1500, current=null, pointer=null, timer=null, generation=0;
  function reset(){
    generation++;
    if(timer!==null){cancel(timer);timer=null;}
    current=null;pointer=null;highlight(null);
  }
  function configure(on,ms){
    reset();
    enabled=on===true&&DWELL_INTERVALS.includes(ms);
    if(enabled)interval=ms;
    return enabled;
  }
  function enter(target,id){
    if(!enabled||!target||!eligible(target,id))return false;
    if(current===target&&pointer===id)return false;
    reset();current=target;pointer=id;highlight(target);
    const token=generation;
    timer=schedule(()=>{
      if(token!==generation||!enabled||current!==target||pointer!==id)return;
      timer=null;highlight(null);
      // Retain target until pointer leaves: no repeat while holding.
      if(eligible(target,id))activate(target);
    },interval);
    return true;
  }
  function leave(target,id){if(current===target&&pointer===id)reset();}
  return {configure,enter,leave,reset,isEnabled:()=>enabled};
}
