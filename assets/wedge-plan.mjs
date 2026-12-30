// Role windows are editable starting points, never inferred current specs.
export const slots={PW:"Pitching",GW:"Gap",SW:"Sand",LW:"Lob"};
const ranges={PW:[44,46,48],GW:[50,52],SW:[54,56],LW:[58,60,62,64]};
const roles=Object.keys(slots);
const actions={Fit:"Fit a new one",Keep:"Keep mine",Skip:"Don’t carry"};
const lofts=Array.from({length:31},(_,i)=>i+36);
export function cleanPlan(raw){
 return Object.fromEntries(roles.map(k=>{
  const {state:old,loft}=raw?.[k]||{};
  // Both legacy choices kept the same loft in the bag.
  const state=["Keep from set","Keep other"].includes(old)?"Keep":old;
  return [k,{state:Object.hasOwn(actions,state)&&typeof state==="string"?state:"Skip",loft:lofts.includes(loft)?loft:0}];
 }));
}
export const fitting=plan=>roles.filter(k=>plan?.[k]?.state==="Fit");
export function targets(plan,k){
 const n=plan[k].loft;
 if(n)return [n];
 const other=roles.map(x=>plan[x].state==="Skip"?0:plan[x].loft);
 const i=roles.indexOf(k);
 return ranges[k].filter(v=>other.every((x,j)=>!x||(j<i?x<v:x>v)));
}
export function problem(plan){
 let prev=0;
 for(const k of roles){
  const {state,loft}=plan[k];
  if(state==="Skip"||!loft)continue;
  if(prev>=loft)return "Lofts should increase from pitching to lob. Check the lofts or leave one open.";
  prev=loft;
 }
 const blocked=fitting(plan).find(k=>!targets(plan,k).length);
 return blocked?"No standard "+blocked+" loft fits between your entries. Check nearby lofts or set an uncertain one to “Not sure”.":"";
}
export function brief(plan){
 return roles.filter(k=>plan[k].state!=="Skip").map(k=>k+(plan[k].loft?" "+plan[k].loft+"°":"")+" · "+(plan[k].state==="Keep"?"Keeping":plan[k].loft?"Fitting":"Loft open")).join(" / ");
}
export function scopeWarning(plan,available){
 const blocked=fitting(plan).filter(k=>!targets(plan,k).some(n=>available.has(n)));
 return blocked.length?"No graded option for "+blocked.join(" or ")+" with this hand, loft and brand selection. Review your loft or brands.":"";
}
export function scopeForm(plan,available=new Set(lofts)){
 const count=fitting(plan).length;
 return `<h1 tabindex="-1">Which wedges do you want to fit?</h1>
 <p class="lead">Choose “Fit a new one” to add or replace a wedge. Choose “Keep mine” to use its loft when checking gaps. Leave out any wedge you won’t carry.</p>
 <style>
 #ironRoot .wSlot{border:0;margin:16px 0;padding:0;min-width:0}
 #ironRoot .wSlot legend{padding:0;margin:0 0 7px;font:600 16px system-ui;color:#1c4034}
 #ironRoot .wActions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
 #ironRoot .wActions button{cursor:pointer;min-height:46px;padding:7px 3px;font:600 14px/1.25 system-ui;border:1px solid #b8c9bf;background:white;border-radius:7px;color:#214437}
 #ironRoot .wActions button[aria-pressed=true]{background:#204537;color:white;border-color:#204537}
 #ironRoot .wSlot label{display:flex;align-items:center;justify-content:space-between;gap:8px;font:500 14px system-ui;margin-top:7px}
 #ironRoot .wSlot select{width:48%;margin:0;min-height:44px;padding:8px;font-size:16px}
 </style>
 ${roles.map(k=>{
  const {state,loft}=plan[k],fit=state==="Fit";
  const options=fit&&!loft?targets(plan,k).filter(n=>available.has(n)):[];
  const choices=fit?lofts.filter(n=>available.has(n)||n===loft):lofts;
  return `<fieldset class="wSlot"><legend>${slots[k]} wedge · ${k}</legend>
  <div class="wActions">${Object.entries(actions).map(([value,label])=>`<button type="button" data-slot="${k}" value="${value}" aria-pressed="${state===value}">${label}</button>`).join("")}</div>
  ${state==="Skip"?"":`<label>${fit?"Target loft (optional)":"Current loft"}<select data-loft="${k}" aria-label="${k} ${fit?"target":"current"} loft" ${options.length?`aria-describedby="loftHint${k}"`:""}><option value="0">Not sure</option>${choices.map(n=>'<option value="'+n+'"'+(loft===n?' selected':'')+'>'+n+'°'+(fit&&!available.has(n)?' · unavailable':'')+'</option>').join("")}</select></label>`}
  ${options.length?`<p class="fine" id="loftHint${k}">FORM will check ${options.map(n=>n+"°").join(", ")} for your selected brands, hand and setup.</p>`:""}</fieldset>`;
 }).join("")}
 <p role="status">${problem(plan)||scopeWarning(plan,available)||(count?brief(plan):"Choose at least one wedge to fit.")}</p>`;
}
export function setRead(plan,reads,pairs){
 const blocked=fitting(plan).filter(k=>reads[k].blocked);
 const overlap=pairs.find(p=>p.gap<=0);
 const uneven=pairs.find((p,i)=>i&&pairs[i-1].right===p.left&&Math.max(p.gap,pairs[i-1].gap)>15&&Math.min(p.gap,pairs[i-1].gap)<10);
 if(overlap)return "Recheck "+overlap.left+" and "+overlap.right+" first. Their carries "+(overlap.gap?"run in reverse order.":"overlap.");
 if(uneven)return "Check spacing around "+uneven.left+" first. Test whether a partial swing covers the wider gap.";
 if(blocked.length)return "Review "+blocked.join(" and ")+" loft or brand filters before choosing a set.";
 const keep=roles.filter(k=>plan[k].state==="Keep"||reads[k]?.title==="Keep your "+k);
 const aim=fitting(plan).filter(k=>reads[k].title==="Check your start line");
 const test=fitting(plan).filter(k=>!keep.includes(k)&&!aim.includes(k));
 return [aim.length?"Check the start line with "+aim.join(" + "):"",keep.length?"Keep "+keep.join(" + "):"",test.length?"Test "+test.join(" + "):"No clear reason to switch"].filter(Boolean).join(". ")+".";
}
export function carryHeadline(pairs){
 const problem=pairs.find(p=>p.gap<=0);
 if(problem)return problem.left+" and "+problem.right+(problem.gap?" carry in reverse order":" carry the same distance");
 if(!pairs.length)return "Add carry distances to check spacing";
 if(pairs.length===1)return pairs[0].left+" to "+pairs[0].right+" · "+pairs[0].gap+" yd carry gap";
 const gaps=pairs.map(p=>p.gap),low=Math.min(...gaps),high=Math.max(...gaps);
 if(low===high)return "Even carry gaps of "+low+" yd";
 return "Recorded carry gaps span "+low+"–"+high+" yd";
}
export function planBar(plan,active,reads,pairs=[]){
 const keys=fitting(plan);
 const gap=roles.flatMap((k,i)=>{
   if(!i||plan[k].state==="Skip"||!plan[k].loft)return [];
   const prior=roles.slice(0,i).reverse().find(x=>plan[x].state!=="Skip");
   return prior&&plan[prior].loft?[prior+" → "+k+" "+(plan[k].loft-plan[prior].loft)+"°"]:[];
 });
 if(reads){
  const retained=roles.filter(k=>plan[k].state==="Keep").map(k=>k+(plan[k].loft?" "+plan[k].loft+"°":""));
  return `<div class="wBoard"><div class="eyebrow">Your wedge setup</div>
   <strong>${setRead(plan,reads,pairs)}</strong>
   ${pairs.length?'<div class="wRange">'+carryHeadline(pairs)+'</div>':""}
   ${retained.length||gap.length?`<details class="wSetup"><summary>View lofts and spacing</summary>
   ${retained.length?"<b>Keeping</b> · "+retained.join(" · "):""}
   ${gap.length?'<div><b>Planned loft gaps</b></div><ul>'+gap.map(x=>"<li>"+x+"</li>").join("")+'</ul>':""}</details>`:""}
   <div role="group" aria-label="Wedge reports">${keys.map(k=>{
    const r=reads[k],keep=r.title==="Keep your "+k;
    return `<button type="button" data-report-slot="${k}" aria-pressed="${active===k}">
     <b>${k}${plan[k].loft?" "+plan[k].loft+"°":" · Loft open"}</b>
     <span>${r.blocked?r.test:keep?"Keep yours":r.title==="Check your start line"?"Check start line":r.title==="Recheck your carry gaps"?"Recheck carry":r.title==="Establish a baseline"?"Establish a baseline":"Test · "+r.test}</span>
     <span aria-hidden="true">›</span></button>`;
   }).join("")}</div>
   ${!plan[active].loft?"Compare carry with neighboring clubs before settling on a loft.":""}
  </div>`;
 }
 return `<div style="margin-bottom:12px"><div class="eyebrow">Your wedge setup</div>
 <p class="fine">${brief(plan)}</p>
 ${!plan[active].loft?'<p class="fine">The '+active+' lofts below are starting points. Compare carry distances with your neighboring clubs before choosing one.</p>':""}
 ${gap.length?'<p class="fine">Loft gaps · '+gap.join(" / ")+'</p>':""}
 <div role="group" aria-label="Wedge reports" style="display:flex;flex-wrap:wrap;gap:6px">${keys.map(k=>`<button type="button" class="wSlotTab" data-report-slot="${k}" aria-pressed="${active===k}">${k}</button>`).join("")}</div></div>`;
}

export function modelStep(plan,models,entries,k,editing=false,copy=""){
 const keys=fitting(plan),index=keys.indexOf(k),next=keys[index+1];
 return `<h1 tabindex="-1">Which ${slots[k].toLowerCase()} wedge do you play now?</h1>
 <p class="lead">${!editing&&keys.length>1?"Wedge "+(index+1)+" of "+keys.length+" · "+(next?"Next up, your "+next+".":"Next, choose your shot priorities.")+" ":""}Adding a club? Choose “I don’t have one”.</p>
 <style>
 #ironRoot .wModels{min-width:0;padding:14px;border:1px solid #cedbd1;border-radius:10px}
 #ironRoot .wModels label{font:600 16px system-ui}
 #ironRoot .wModels select{width:100%;min-width:0;text-overflow:ellipsis;font-size:16px;min-height:46px}
 #ironRoot .wModels .modelFinder{margin:0 0 8px}
 </style>
 ${copy}<div class="wModels"><label>Current ${k} model<select data-current-wedge="${k}"><option value="">Select a model</option>${models.map(v=>`<option ${entries[k].baseline===v?"selected":""}>${v}</option>`).join("")}</select></label></div>`;
}
