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
   ${retained.length?'<div>Keeping · '+retained.join(" / ")+'</div>':""}
   ${pairs.length?'<div>Current carry gaps · '+pairs.map(p=>p.left+" → "+p.right+" "+p.gap+" yd").join(" / ")+'</div>':""}
   ${gap.length?'<div>Planned loft gaps · '+gap.join(" / ")+'</div>':""}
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

export function modelGrid(plan,models,entries,details,selected){
 const keys=fitting(plan);
 return `<h1 tabindex="-1">What wedges do you play now?</h1>
 <p class="lead">Choose a model for each wedge you’re fitting. Adding a club? Choose “I don’t have one”.</p>
 <style>
 #ironRoot .wModels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}
 #ironRoot .wModels fieldset{min-width:0;margin:0;padding:14px;border:1px solid #cedbd1;border-radius:10px}
 #ironRoot .wModels legend{font:600 16px system-ui;padding:0 5px}
 #ironRoot .wModels select{width:100%;min-width:0;text-overflow:ellipsis;font-size:16px;min-height:46px}
 #ironRoot .wModels .modelFinder{margin:0 0 8px}
 #ironRoot .wDetail{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 0}
 #ironRoot .wDetail button{border:1px solid #b3c5ba;background:white;color:#1f4535;border-radius:7px;min-height:44px;padding:8px 14px;font:600 15px system-ui;cursor:pointer}
 #ironRoot .wDetail button[aria-pressed=true]{background:#204537;color:white}
 </style>
 <div class="wModels">${keys.map(k=>`<fieldset><legend>${slots[k]} wedge · ${k}</legend>
 <label>Current ${k} model<select data-current-wedge="${k}"><option value="">Select a model</option>${models.map(v=>`<option ${entries[k].baseline===v?"selected":""}>${v}</option>`).join("")}</select></label></fieldset>`).join("")}</div>
 ${details.length?`<div class="wDetail" role="group" aria-label="Optional wedge details">${details.map(k=>`<button type="button" data-detail="${k}" aria-pressed="${selected===k}">${k} details</button>`).join("")}</div>`:""}`;
}
