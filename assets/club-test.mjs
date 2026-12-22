// Observations belong to the player. Do not feed a ten-shot sample into model scores.
const goals={
 fairway:["Carry into the gap between your neighboring clubs","Finish on the green from your usual approach lie","Keep the tee shot inside a fairway-width target"],
 ball:["Finish inside a fairway-width target","Finish on the green with the same approach club","Finish a chip inside a chosen circle","Carry past a chosen landmark and stay in play"],
 driver:["Finish inside a fairway-width target","Carry past a chosen landmark and stay in play"],
 irons:["Land inside a target window with a 7-iron","Finish on the green after rollout"],
 wedges:["Finish inside a chosen circle from grass","Escape the bunker onto the green","Carry into a chosen landing zone"],
 putter:["Start through a gate from six feet","Finish within three feet from 25 feet","Hole a straight six-footer"]
};
const keyFor=(category,a,b,goal)=>JSON.stringify([category,a,b,goal]);
export function outcome(a,b){
 if(![a,b].every(v=>Number.isInteger(v)&&v>=0&&v<=10))return "";
 const gap=Math.abs(a-b);
 const score=a+" vs "+b+" out of 10. ";
 if(!gap)return score+"Even in this round. There’s no advantage here to justify a switch.";
 return score+(a>b?"Your reference":"The challenger")+" finished ahead by "+gap+". "+(gap===1?"One shot separates them. Repeat before deciding.":"Repeat on another day and check your other priorities before switching.");
}
// Retain the existing a/b/date fields for reports saved before repeat tests.
const valid=r=>!!r&&!!outcome(r.a,r.b);
export function comparison(record){
 if(!valid(record)||!valid(record.previous))return "";
 const {previous:p,a,b}=record;
 const first=p.b-p.a,last=b-a;
 const results="Previous round "+p.a+" vs "+p.b+". Latest round "+a+" vs "+b+". ";
 if(first===0&&last===0)return results+"Two ties. Keep the reference unless another goal gives you a reason to switch.";
 if(first*last<=0)return results+"No consistent winner. Keep the reference for now and repeat under similar conditions.";
 const lead=last>0?"The challenger":"The reference";
 if(Math.min(Math.abs(first),Math.abs(last))===1)
  return results+lead+" led twice, with just one shot separating them in at least one round. Test again before deciding.";
 return results+(last>0?"The challenger led both rounds on this goal. Consider switching only if it also preserves what you like about your current setup.":"The reference led both rounds on this goal. Keep it unless a different priority matters more.");
}
export function mountTest(host,id,current,models,preferred=0){
 if(!host||host.shadowRoot||!goals[id])return;
 const choices=[...new Set(models.filter(Boolean))];
 if(!choices.length)return;
 const root=host.attachShadow({mode:"open"});
 root.innerHTML=`<style>
 :host{display:block;clear:both;margin:22px 0;color:#213e33;font:16px/1.45 system-ui;min-width:0}
 *{box-sizing:border-box}details{background:#f2f5f1;border:1px solid #ccdbd0;padding:16px}
 summary{cursor:pointer;font:normal 23px/1.2 Georgia;padding:8px 0}p{margin:12px 0;font-size:15px}
 label{display:block;font-size:14px;font-weight:600;margin-top:12px}
 select,input,button{display:block;margin-top:6px;border:1px solid #879c91;border-radius:4px;background:white;color:inherit;font:16px system-ui;width:100%;height:46px;padding:8px}
 button{cursor:pointer;background:#284e3e;color:white;font-weight:600}button:disabled{opacity:.55;cursor:default}
 .scores{display:grid;grid-template-columns:1fr 1fr;gap:12px}
 .scores label{min-width:0}small{display:block;margin-top:10px}output{display:block;font-weight:600;margin:12px 0}
 </style><details><summary>Test two ${id==="ball"?"balls":"clubs"} side by side</summary>
 <p>Choose one goal.  ${id==="ball"?"Alternate balls for ten shots each with the same club, lie and target.":"Alternate clubs for ten shots each using the same ball and conditions."} Count every attempt, including misses.</p>
 <label>Reference<select id="reference"></select></label>
 <label>Challenger<select id="challenger"></select></label>
 <label>Count a success when you<select id="target"></select></label>
 <div id="history" hidden>
 <p id="repeat" aria-live="polite"></p>
 <label>Test round<select id="round"><option value="edit">Review or correct latest</option><option value="new">Start another round</option></select></label>
 <small style="margin-bottom:10px">This browser keeps the last two rounds for these clubs and goal. Use the same setup and target each time.</small>
 </div>
 <div class="scores"><label>Reference / 10<input id="left" type="number" inputmode="numeric" min="0" max="10" step="1"></label>
 <label>Challenger / 10<input id="right" type="number" inputmode="numeric" min="0" max="10" step="1"></label></div>
 <output aria-live="polite"></output><button type="button" disabled>Save this test</button><small role="status"></small>
 <small>Saved in this browser only. Your test stays separate from FORM’s rankings.</small></details>`;
 const el=s=>root.querySelector(s);
 const ref=el("#reference"),chall=el("#challenger"),goal=el("#target"),left=el("#left"),right=el("#right"),save=el("button"),status=el("small[role=status]");
 const fill=(select,values)=>select.replaceChildren(...values.map(v=>new Option(v,v)));
 fill(ref,[...new Set([current||(id==="ball"?"My current ball":"My current club"),...choices])]);
 fill(goal,goals[id]);goal.selectedIndex=goals[id][preferred]?preferred:0;
 const round=el("#round"),history=el("#history"),repeat=el("#repeat");
 // Drafts live only in this open report. Include the saved revision so
 // a correction cannot silently apply to a newer round from another tab.
 const drafts=new Map();
 const draftKey=()=>JSON.stringify([key(),round.value,saved]);
 let saved=null;
 const key=()=>keyFor(id,ref.value,chall.value,goal.value);
 function calculate(){
  const line=outcome(left.valueAsNumber,right.valueAsNumber);
  save.disabled=!line;
  el("output").textContent=line||([left,right].some(x=>x.validity.badInput||!x.validity.valid)?"Use whole numbers from 0 to 10.":"");
  status.textContent="";
 }
 function selectRound(){
  const editing=saved&&round.value==="edit";
  left.value=editing?saved.a:"";
  right.value=editing?saved.b:"";
  save.textContent=editing?"Save correction":saved?"Save new round":"Save this test";
  calculate();
  const draft=drafts.get(draftKey());
  if(draft){
   [left.value,right.value]=draft;
   calculate();
   status.textContent="Unsaved counts restored for this round.";
  }else if(editing)status.textContent="Last saved test for this pairing and goal.";
 }
 function restore(){
  saved=null;
  try{
   const old=formLoad().clubTests?.[key()];
   if(valid(old))saved=old;
  }catch{}
  history.hidden=!saved;
  round.value="edit";
  repeat.textContent=comparison(saved)||(saved?"Last saved round · "+saved.a+" vs "+saved.b+". Start another round to see if the result holds up.":"");
  selectRound();
 }
 round.onchange=selectRound;
 function pair(){
  fill(chall,choices.filter(x=>x!==ref.value));
  if(!chall.length)fill(chall,[id==="ball"?"Another ball":"Another demo club"]);
  restore();
 }
 ref.onchange=pair;chall.onchange=goal.onchange=restore;
 left.oninput=right.oninput=()=>{
  calculate();
  const edit=saved&&round.value==="edit";
  if(edit?left.value===String(saved.a)&&right.value===String(saved.b):!left.value&&!right.value){
   drafts.delete(draftKey());
  }else{
   drafts.set(draftKey(),[left.value,right.value]);
   status.textContent="Unsaved counts stay here while this report is open.";
  }
 };
 save.onclick=()=>{
  if(save.disabled)return;
  try{
   const data=formLoad();data.clubTests??={};
   const latest=data.clubTests[key()];
   if((valid(latest)?JSON.stringify(latest):null)!==(saved?JSON.stringify(saved):null)){
    status.textContent="This result changed in another tab. Reopen the pairing to review it before saving.";
    return;
   }
   const prior=round.value==="new"?saved:saved?.previous;
   const record={a:left.valueAsNumber,b:right.valueAsNumber,date:new Date().toISOString()};
   if(valid(prior))record.previous={a:prior.a,b:prior.b,date:prior.date};
   data.clubTests[key()]=record;
   formSave(data);
   drafts.delete(draftKey());
   restore();
   status.textContent="Saved on this browser.";
  }catch{status.textContent="Couldn’t save. Keep this page open to retain your counts."}
 };
 pair();
}
