// Role windows are editable starting points, never inferred current specs.
export const slots={PW:"Pitching",GW:"Gap",SW:"Sand",LW:"Lob"};
const ranges={PW:[44,46,48],GW:[50,52],SW:[54,56],LW:[58,60,62,64]};
const roles=Object.keys(slots);
const states=["Skip","Fit","Keep from set","Keep other"];
const lofts=Array.from({length:31},(_,i)=>i+36);
export function cleanPlan(raw){
 return Object.fromEntries(roles.map(k=>{
  const {state,loft}=raw?.[k]||{};
  return [k,{state:states.includes(state)?state:"Skip",loft:lofts.includes(loft)?loft:0}];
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
 return fitting(plan).some(k=>!targets(plan,k).length)?"Choose a target loft between the clubs you entered.":"";
}
export function brief(plan){
 return roles.filter(k=>plan[k].state!=="Skip").map(k=>k+(plan[k].loft?" "+plan[k].loft+"°":"")+" · "+plan[k].state).join(" / ");
}
export function scopeForm(plan){
 const count=fitting(plan).length;
 return `<h1 tabindex="-1">Which wedges are you fitting?</h1>
 <p class="lead">Choose Fit for one to four clubs. Keep any wedges from your iron set. Skip clubs you don’t carry.</p>
 <style>#ironRoot .wSlot{display:grid;grid-template-columns:1.5fr 1fr;gap:10px;margin:14px 0}#ironRoot .wSlot label{min-width:0}#ironRoot .wSlot select{width:100%;padding:9px;font-size:16px;min-height:46px}</style>
 ${roles.map(k=>{
  const {state,loft}=plan[k],fit=state==="Fit";
  const choices=fit?lofts.filter(n=>n>=44&&n<=64&&n%2===0):lofts;
  return `<div class="wSlot"><label>${slots[k]} · ${k}<select data-slot="${k}">${states.map(s=>'<option'+(s===state?' selected':'')+'>'+s+'</option>').join("")}</select></label>
  ${state==="Skip"?"":`<label>${fit?"Target":"Current"} loft<select data-loft="${k}"><option value="0">${fit?ranges[k].at(0)+"–"+ranges[k].at(-1)+"°":"Not sure"}</option>${choices.map(n=>'<option value="'+n+'"'+(loft===n?' selected':'')+'>'+n+'°</option>').join("")}</select></label>`}</div>`;
 }).join("")}
 <p role="status">${problem(plan)||("Fitting "+count+" of 4 wedges")}</p><p class="fine">Leave the suggested ranges open or pick a specific target. Check carry distances before changing lofts.</p>`;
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
 ${gap.length?'<p class="fine">Loft gaps · '+gap.join(" / ")+'</p>':""}
 <div role="group" aria-label="Wedge reports" style="display:flex;flex-wrap:wrap;gap:6px">${keys.map(k=>`<button type="button" class="btn ${active===k?"primary":"ghost"}" style="padding:10px 15px;min-height:44px" data-report-slot="${k}" aria-pressed="${active===k}">${k}</button>`).join("")}</div></div>`;
}
