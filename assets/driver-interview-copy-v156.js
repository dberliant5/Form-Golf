// FORM 10.72 — canonical range-first technical-profile wording.
(function(){
'use strict';
function init(){
  if(window.FORM_DRIVER_INTERVIEW_COPY_V156)return true;
  const step=document.getElementById('step5');
  if(!step||typeof state==='undefined')return false;
  function apply(){
    const h=step.querySelector('h1'),lead=step.querySelector('.lead'),group=step.querySelector('[data-group="lm"]'),note=step.querySelector('.note');
    const write=(node,value)=>{if(node&&node.textContent!==value)node.textContent=value};
    write(h,'What driver numbers do you know?');
    write(lead,'Choose the level of detail you have. Use your typical ranges from a launch monitor, simulator or fitting.');
    write(group?.querySelector('[data-v="range"]'),'Yes — I know my typical ranges');
    write(group?.querySelector('[data-v="general"]'),'I know my typical tendencies');
    write(group?.querySelector('[data-v="none"]'),'No — I don’t know my launch-monitor data');
    write(note,'Choose “I don’t know” for any measurement you’re unsure of.');
    if(state.lm==='exact')state.lm='range';
    Object.keys(state.metrics||{}).forEach(function(id){if(state.metrics[id]?.mode==='exact'){state.metrics[id].mode='range';state.metrics[id].value=null;}});
  }
  apply();
  let queued=false;
  new MutationObserver(function(){if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;apply();});}).observe(step,{childList:true,subtree:true});
  window.FORM_DRIVER_INTERVIEW_COPY_V156={version:'10.72',apply:apply};
  return true;
}
let n=0,t=setInterval(function(){n++;if(init()||n>240)clearInterval(t);},50);
})();

