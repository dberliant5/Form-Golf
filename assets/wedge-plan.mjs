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
export function scopeForm(plan){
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
  const options=fit&&!loft?targets(plan,k):[];
  const choices=fit?lofts.filter(n=>n>=44&&n<=64&&n%2===0):lofts;
  return `<fieldset class="wSlot"><legend>${slots[k]} wedge · ${k}</legend>
  <div class="wActions">${Object.entries(actions).map(([value,label])=>`<button type="button" data-slot="${k}" value="${value}" aria-pressed="${state===value}">${label}</button>`).join("")}</div>
  ${state==="Skip"?"":`<label>${fit?"Target loft (optional)":"Current loft"}<select data-loft="${k}" aria-label="${k} ${fit?"target":"current"} loft" ${options.length?`aria-describedby="loftHint${k}"`:""}><option value="0">Not sure</option>${choices.map(n=>'<option value="'+n+'"'+(loft===n?' selected':'')+'>'+n+'°</option>').join("")}</select></label>`}
  ${options.length?`<p class="fine" id="loftHint${k}">FORM will check ${options.map(n=>n+"°").join(", ")} based on the wedge type and any lofts you entered.</p>`:""}</fieldset>`;
 }).join("")}
 <p role="status">${problem(plan)||(count?brief(plan):"Choose at least one wedge to fit.")}</p>`;
}
export function planBar(plan,active){
 const keys=fitting(plan);
 const gap=roles.flatMap((k,i)=>{
   if(!i||plan[k].state==="Skip"||!plan[k].loft)return [];
   const prior=roles.slice(0,i).reverse().find(x=>plan[x].state!=="Skip");
   return prior&&plan[prior].loft?[prior+" → "+k+" "+(plan[k].loft-plan[prior].loft)+"°"]:[];
 });
 return `<div style="margin-bottom:12px"><div class="eyebrow">Your wedge setup</div>
 <p class="fine">${brief(plan)}</p>
 ${!plan[active].loft?'<p class="fine">The '+active+' lofts below are starting points. Compare carry distances with your neighboring clubs before choosing one.</p>':""}
 ${gap.length?'<p class="fine">Loft gaps · '+gap.join(" / ")+'</p>':""}
 <div role="group" aria-label="Wedge reports" style="display:flex;flex-wrap:wrap;gap:6px">${keys.map(k=>`<button type="button" class="btn ${active===k?"primary":"ghost"}" style="padding:10px 15px;min-height:44px" data-report-slot="${k}" aria-pressed="${active===k}">${k}</button>`).join("")}</div></div>`;
}
