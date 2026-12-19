import {catalog,brands,compare,eligible} from "./iron-comparison-v1.mjs";

const clubs=catalog(historicalEquipmentDB.irons);
const priorityLabels={dispersion:"Tighter dispersion",forgiveness:"Mishit forgiveness",stopping:"Stopping power",distance:"Distance"};
const strikeZones=[["high_heel","High heel"],["high_center","High center"],["high_toe","High toe"],["mid_heel","Heel"],["mid_center","Center"],["mid_toe","Toe"],["low_heel","Low heel"],["low_center","Low center"],["low_toe","Low toe"]];

const root=document.querySelector("#ironRoot");
const initial=()=>({brandMode:"all",brands:[],priorities:[]});
let S=initial(), step=0;
const choice=(field,items)=>`<div class="options" data-field="${field}">${items.map(([v,l])=>
  `<button class="opt" data-v="${v}">${l}</button>`).join("")}</div>`;
const options=(items,current)=>`<option value="">Select…</option>${items.map(v=>
  `<option ${v===current?"selected":""}>${v}</option>`).join("")}`;
const question=(title,lead="")=>`<h1 tabindex="-1">${title}</h1><p class="lead">${lead}</p>`;
const unknown=["unknown","Not sure"];
const pages=[
 ["Golfer DNA",()=>question("Are you right- or left-handed?","FORM uses this to orient the iron face.")+
 choice("handedness",[["right","Right-handed"],["left","Left-handed"]]),()=>S.handedness],

 ["Brand scope",()=>`<div id="ironBrandScope">
 ${question("Which brands should FORM consider?","Choose from the brands with iron test data. You can enter any current set on the next screen.")}
 <div class="brandModeGrid" data-field="brandMode">
 ${[["all","All brands","Compare every available brand."],["choose","Only selected brands","Compare the brands you choose."],["exclude","Exclude selected brands","Leave out the brands you choose."]].map(([v,l,d])=>`<button class="brandMode" data-v="${v}"><b>${l}</b><span>${d}</span></button>`).join("")}</div>
 <div id="ironBrandPicker" hidden>${choice("brands",brands.map(b=>[b,b]))}</div>
 <p id="scope" aria-live="polite"></p></div>`,
 ()=>eligible(S).length && (S.brandMode==="all"||S.brands.length)],

 ["Current equipment",()=>`${question("Which irons do you play?","For a combo set, choose your 7-iron. This is your baseline for testing.")}
 <div class="fields"><label>Brand<select id="currentBrand">${options([...Object.keys(clubs),"Not sure","No current set"],S.currentBrand)}</select></label>
 <label>Model<select id="ironCurrentIrons"></select></label></div>
 <h2>How is your set built?</h2>
 ${choice("currentSetMakeup",[["traditional","Mostly irons"],["combo","Combo set"],["hybrid_heavy","Hybrids replace long irons"],unknown])}`,
 ()=>S.currentBrand && (!clubs[S.currentBrand]||S.currentIrons)],

 ["7-iron carry",()=>`${question("Do you have launch monitor data for your 7-iron?","Use the distance to first landing. We’ll use it as a baseline for your test.")}
 ${choice("launchMonitorDetail",[["range","Yes — I know my typical ranges"],["general","I know my typical tendencies"],["none","No — I don’t know my launch-monitor data"]])}
 <div id="numbers" hidden><h2 id="carryTitle"></h2><div class="fields">
 <label><span id="lowLabel"></span><input type="number" required min="1" max="350" step="any" inputmode="decimal" id="ironCarry" value="${S.ironCarry??""}"></label>
 <label id="upper">High (yd)<input type="number" required min="1" max="350" step="any" inputmode="decimal" id="high" value="${S.high??""}"></label></div>
 <p id="carryError" role="status"></p></div>`,
 ()=>S.launchMonitorDetail==="none" || (S.launchMonitorDetail && S.ironCarry>0 && S.ironCarry<=350 &&
 (S.launchMonitorDetail==="general" || (S.high>=S.ironCarry && S.high<=350)))],

 ["Contact",()=>`${question("Where do you tend to strike the face?","Tap your usual impact spot or choose Not sure.")}
 <div class="ironFaceWrap" data-field="strike" role="group" aria-label="Iron face strike location">
   <div class="ironFace" aria-hidden="true"><div class="ironGrooves"></div><span class="axis high">HIGH</span><span class="axis low">LOW</span><span class="axis heel">HEEL</span><span class="axis toe">TOE</span></div>
   <div class="strikeTargets">${strikeZones.map(([v,l])=>`<button data-v="${v}" aria-label="${l}" title="${l}"><span>${l}</span></button>`).join("")}</div>
   
 </div>
 <p class="strikeReadout" id="ironStrikeReadout">No strike selected</p>
 
 ${choice("strike",[unknown])}
 <div id="source"><h2>How do you know your strike location?</h2>
 ${choice("strikeSource",[["confirmed","Impact tape, spray or face marks"],["repeated","Repeated observation"],["guess","Feel or ball flight"],unknown])}
 <h2>How repeatable is it?</h2>${choice("strikeConsistency",[["consistent","Usually the same area"],["mixed","Moves around the face"],unknown])}</div>`,
 ()=>S.strike==="unknown" || (S.strike && S.strikeSource && S.strikeConsistency)],

 ["Ball flight",()=>`${question("Where do you struggle with your irons, if anywhere?","Choose your usual miss as you face the target.")}
 ${choice("direction",[["left","Misses left"],["both","Both directions"],["right","Misses right"],["none","No consistent directional miss"]])}
 <h2>How is your ball flight?</h2>${choice("trajectory",[["too_low","Too low"],["good","About right"],["too_high","Too high"],unknown])}
 <h2>How consistent is your carry?</h2>${choice("carryConsistency",[["consistent","Pretty consistent"],["variable","Varies noticeably"],unknown])}
 <h2>What kind of divot do you take?</h2>${choice("turf",[["shallow","Shallow or none"],["medium","Medium"],["deep","Deep"],unknown])}`,
 ()=>S.direction && S.trajectory && S.carryConsistency && S.turf],

 ["Priorities",()=>`${question("What matters most in your next irons?","Tap at least two goals in order. Tap again to remove one. Your order sets the order of comparisons.")}
 <div class="choiceRow priorityRank" data-field="priorities">${Object.entries(priorityLabels).map(([v,l])=>`<button class="opt" data-v="${v}"><span class="priorityNumber"></span>${l}</button>`).join("")}</div>`,
 ()=>S.priorities.length>=2],
 ["Iron fitting · Preview",results,()=>true]
];
function results(){
 const range=S.launchMonitorDetail==="range";
 const baseline=S.ironCarry ? `${range?"Monitor range":"Estimated carry"} · ${S.ironCarry}${range?"–"+S.high:""} yd` : "Record your current carry first";
 const gamer=[S.currentBrand,S.currentIrons].filter(Boolean).join(" ");
 const location=strikeZones.find(([v])=>v===S.strike)?.[1];
 const notes={
  carryYd:"Longer carry led this comparison. Check the gap to your 6- and 8-iron.",
  lateralWidthYd:"A smaller spread means a narrower pattern. Check whether the center of that pattern is on target.",
  dispersion95SqFt:"A smaller area means a tighter overall pattern. It gives only an indirect indication of forgiveness.",
  descentDeg:"A steeper landing may help hold greens. Check spin and rollout on your own shots.",
  zoneCarry:`Smaller carry differences mean your ${location?.toLowerCase()} strike finished closer in distance to a center strike.`
 };
 return `<div id="ironReviewPanel">${question("Your iron test list","Each comparison uses one measurement from the same 82 mph robot test. These numbers can’t predict your yardage or establish an upgrade.")}
 <div class="baseline"><b>${gamer}</b><p>${baseline}</p>
 <p>${S.direction==="left"||S.direction==="right"?`Track how often you miss ${S.direction}.`:"Compare both sides of the target."}
 ${S.trajectory==="too_low"?"Check landing angle and rollout.":S.trajectory==="too_high"?"Check peak height into the wind.":""}
 ${S.carryConsistency==="variable"?"Keep short shots in your carry range.":""}
 ${S.turf==="deep"?"Check for digging on grass.":S.turf==="shallow"?"Try tight lies on grass.":""}
 ${S.currentSetMakeup==="combo"||S.currentSetMakeup==="hybrid_heavy"?"Check the gap where your set changes.":""}</p></div>
 ${S.priorities.map((goal,i)=>{
   const {rows,key,label,total,unit}=compare(S,goal);
   return `<article><div class="eyebrow">Priority ${i+1} · ${priorityLabels[goal]}</div><h2>${label}</h2>
   <p>${rows.length} of ${total} models in your selection have this measurement.</p>
   ${rows.length?rows.slice(0,3).map(x=>`<div class="model"><b>${x.model}</b><a target="_blank" rel="noopener noreferrer" href="${x.url}" aria-label="Source for ${x.model} · ${x.value} ${unit}">${x.value} ${unit} ↗</a></div>`).join(""):"<p>Go back and include more brands to compare this goal.</p>"}
   <p>${rows.length>1?notes[key]:rows.length?"Only one measurement is available, so there’s no head-to-head comparison.":""}</p>
   ${goal==="forgiveness"&&key!=="zoneCarry"?`<p>${!location||S.strikeSource!=="confirmed"||S.strikeConsistency!=="consistent"?"Confirm a repeatable off-center strike with tape or spray before comparing individual impact locations.":"Too few comparable measurements for this location. Try your usual strike in person."}</p>`:""}</article>`;
 }).join("")}
 <p>Tap a number to see its source. Check availability for your playing hand. Keep your current irons if the difference doesn’t hold up on the course.</p></div>`;
}

const byId=id=>document.getElementById(id);
function render(){
 const [group,content]=pages[step];
 const last=step===pages.length-1;
 root.innerHTML=`<div class="topline"><b>FORM</b><div class="progressWrap"><div class="progress"><i style="width:${100*(step+1)/pages.length}%"></i></div><div class="stepCount">0${step+1} / 08</div></div><div class="headerMeta">Iron fitting</div></div>
 <div class="fitStage"><main class="mainPane"><section class="step"><div class="openingQuestion"><div class="eyebrow">${group}</div>${content()}</div></section>
 <div class="flowNav">${step?'<button class="btn ghost" id="back">← Back</button>':"<span></span>"}<button class="btn primary" id="ironReview">${last?"Start over":step===6?"See comparisons →":"Continue →"}</button></div></main></div>`;
 if(step===2){
   byId("currentBrand").onchange=e=>{S.currentBrand=e.target.value;S.currentIrons="";models()};
   byId("ironCurrentIrons").onchange=e=>{S.currentIrons=e.target.value;sync()};
   models();
 }
 if(step===3)for(const id of ["ironCarry","high"])byId(id).oninput=e=>{
    S[id]=Number.isFinite(e.target.valueAsNumber)?e.target.valueAsNumber:null;sync();
 };
 sync();
 root.querySelector("h1").focus({preventScroll:true});
 window.scrollTo(0,0);
}
function models(){
 const list=clubs[S.currentBrand];
 const el=byId("ironCurrentIrons");
 el.disabled=!list;
 el.innerHTML=options([...(list||[]),"Not sure"],S.currentIrons);
 sync();
}
function sync(){
 root.querySelectorAll("[data-field] button").forEach(b=>{
   const k=b.closest("[data-field]").dataset.field, v=b.dataset.v;
   const on=Array.isArray(S[k])?S[k].includes(v):S[k]===v;
   b.classList.toggle("on",on);
   b.setAttribute("aria-pressed",String(on));
   if(k==="priorities")b.firstElementChild.textContent=on?`#${S.priorities.indexOf(v)+1} `:"";
 });
 if(step===1){
   byId("ironBrandPicker").hidden=S.brandMode==="all";
   byId("scope").textContent=eligible(S).length?`${eligible(S).length} models available`:"Include at least one brand.";
 }
 if(step===3){
   const range=S.launchMonitorDetail==="range";
   byId("numbers").hidden=!range&&S.launchMonitorDetail!=="general";
   byId("upper").hidden=!range;
   byId("carryTitle").textContent=range?"What carry range do you see on the monitor?":"About how far do you carry your 7-iron?";
   byId("lowLabel").textContent=range?"Low (yd)":"Estimated carry (yd)";
   byId("carryError").textContent=[S.ironCarry,S.high].some(n=>n!=null&&(n<1||n>350))?"Enter 1 to 350 yards.":range&&S.high!=null&&S.high<S.ironCarry?"High must be at least as large as low.":"";
 }
 if(step===4){
   root.querySelector(".ironFaceWrap").classList.toggle("mirror",S.handedness==="left");
   byId("ironStrikeReadout").textContent=strikeZones.find(([v])=>v===S.strike)?.[1]||"No strike selected";
   byId("source").hidden=!S.strike||S.strike==="unknown";
 }
 byId("ironReview").disabled=!pages[step][2]();
}
root.onclick=e=>{
 const b=e.target.closest("button");
 if(!b||b.disabled)return;
 if(b.id==="back"){step--;render();return}
 if(b.id==="ironReview"){
   if(++step===pages.length){S=initial();step=0}
   render();return;
 }
 const k=b.closest("[data-field]").dataset.field,v=b.dataset.v;
 if(Array.isArray(S[k])){
   const i=S[k].indexOf(v);
   if(i>=0)S[k].splice(i,1);
   else S[k].push(v);
 }else if(S[k]!==v){
   S[k]=v;
   if(k==="brandMode")S.brands=[];
   if(k==="launchMonitorDetail"){
     S.ironCarry=S.high=null;
     byId("ironCarry").value=byId("high").value="";
   }
   if(k==="strike"&&v==="unknown")S.strikeSource=S.strikeConsistency=null;
 }
 sync();
};
render();
