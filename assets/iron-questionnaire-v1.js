import {catalog,brands,compare,eligible} from "./iron-comparison-v1.mjs";

const clubs=catalog(historicalEquipmentDB.irons);
const priorityLabels={dispersion:"Tighter dispersion",forgiveness:"Mishit forgiveness",stopping:"Stopping power",distance:"Distance"};
const strikeZones=[["high_heel","High heel"],["high_center","High center"],["high_toe","High toe"],["mid_heel","Heel"],["mid_center","Center"],["mid_toe","Toe"],["low_heel","Low heel"],["low_center","Low center"],["low_toe","Low toe"]];

// Share the site header and the live fitting styles, isolating Driver's global
// event handlers, answer state and repeated control IDs from the iron session.
export function mountIron(host){
 const mount=document.createElement("div");
 host.replaceChildren(mount);
 const shadow=mount.attachShadow({mode:"open"});
 for(const link of document.querySelectorAll('link[rel="stylesheet"][href^="assets/"]')){
   shadow.append(link.cloneNode());
 }
 const css=document.createElement("link");
 css.rel="stylesheet";
 css.href="assets/iron-questionnaire-v1.css";
 shadow.append(css);
 const page=document.createElement("div");
 page.id="driverExperience";
 page.className="page active";
 page.innerHTML='<div id="ironRoot" class="shell"></div>';
 shadow.append(page);
 interview(page.firstChild);
}
const standalone=document.getElementById("ironRoot");
if(standalone)interview(standalone);

function interview(root){
const labels={};
function shared(field,group,fallback){
 const buttons=document.querySelectorAll('#driverExperience [data-group="'+group+'"] button[data-v]');
 return choice(field,buttons.length?Array.from(buttons,b=>[b.dataset.v,b.textContent.trim()]):fallback);
}
const initial=()=>({brandMode:null,brands:[],priorities:[]});
let S=initial(), step=0, editing=false;
const choice=(field,items)=>{
 labels[field]=Object.fromEntries(items);
 return `<div class="options${field==="curve"||field==="launchMonitorDetail"?" three":""}" data-field="${field}">${items.map(([v,l])=>
  `<button class="opt" data-v="${v}">${l}</button>`).join("")}</div>`;
};
const options=(items,current)=>`<option value="">Select…</option>${items.map(v=>
  `<option ${v===current?"selected":""}>${v}</option>`).join("")}`;
const question=(title,lead="")=>`<h1 tabindex="-1">${title}</h1><p class="lead">${lead}</p>`;
const unknown=["unknown","Not sure"];
const pages=[
 ["Golfer DNA",()=>question("Are you right- or left-handed?","FORM uses this to interpret shot direction throughout your fitting.")+
 choice("handedness",[["right","Right-handed"],["left","Left-handed"]]),()=>S.handedness],

 ["Brand scope",()=>`<div id="ironBrandScope">
 ${question("Which brands should FORM consider?","Choose from the brands with iron test data. Your current set can be from any brand.")}
 <div class="brandModeGrid" data-field="brandMode">
 ${[["all","All brands — recommended","Compare every available brand."],["choose","Only selected brands","Compare the brands you choose."],["exclude","Exclude selected brands","Leave out the brands you choose."],["single","One-brand fitting","Compare models from one brand."]].map(([v,l,d])=>`<button class="brandMode" data-v="${v}"><b>${l}</b><span>${d}</span></button>`).join("")}</div>
 <div id="ironBrandPicker" hidden>${choice("brands",brands.map(b=>[b,b]))}</div>
 <p id="scope" aria-live="polite"></p></div>`,
 ()=>S.brandMode && eligible(S).length && (S.brandMode==="all"||S.brands.length)],

 ["Ball flight",()=>question("Where does your normal iron shot begin?","Start direction and curvature tell different stories. Keeping them separate lets FORM understand the pattern instead of just the final miss.")+
 shared("start","start",[["left","Starts left"],["straight","Starts mostly straight"],["right","Starts right"],["varies","It varies / not sure"]]),()=>S.start],

 ["Ball flight",()=>question("Then what does it do?","Choose the shape you see most often with your irons.")+
 shared("curve","curve",[["hook","Hook"],["draw","Draw"],["straight","Straight"],["fade","Fade"],["slice","Slice"],["varies","Varies / unknown"]]),()=>S.curve],

 ["Strike & miss",()=>`${question("Where do you struggle with your irons, if anywhere?","Choose your usual miss as you face the target.")}
 ${choice("direction",[["left","Misses left"],["both","Both directions"],["right","Misses right"],["none","No consistent directional miss"]])}
 <h2>Where do you tend to strike the face?</h2><p>Tap your usual impact spot or choose Not sure.</p>
 <div class="ironFaceWrap" data-field="strike" role="group" aria-label="Iron face strike location">
   <div class="ironFace" aria-hidden="true"><div class="ironGrooves"></div><span class="axis high">HIGH</span><span class="axis low">LOW</span><span class="axis heel">HEEL</span><span class="axis toe">TOE</span></div>
   <div class="strikeTargets">${strikeZones.map(([v,l])=>`<button data-v="${v}" aria-label="${l}" title="${l}"><span>${l}</span></button>`).join("")}</div>
   
 </div>
 <p class="strikeReadout" id="ironStrikeReadout">No strike selected</p>
 
 ${choice("strike",[unknown])}
 <div id="source"><h2>How do you know the strike location?</h2>
 ${choice("strikeSource",[["confirmed","Confirmed with spray / tape / impact data"],["repeated","I think that’s what I’m feeling"],["guess","Mostly a guess"],unknown])}
 <h2>How repeatable is it?</h2>${choice("strikeConsistency",[["consistent","Usually the same area"],["mixed","Moves around the face"],unknown])}</div>`,
 ()=>S.direction && (S.strike==="unknown" || (S.strike && S.strikeSource && S.strikeConsistency))],

 ["Technical profile",()=>`${question("Do you have launch-monitor data?","For your 7-iron, use the distance to first landing. We’ll use it as a baseline for your test.")}
 ${choice("launchMonitorDetail",[["range","Yes — I know my typical ranges"],["general","I know my typical tendencies"],["none","No — I don’t know my launch-monitor data"]])}
 <div id="numbers" hidden><h2 id="carryTitle"></h2><div class="fields">
 <label><span id="lowLabel"></span><input type="number" required min="1" max="350" step="any" inputmode="decimal" id="ironCarry" value="${S.ironCarry??""}"></label>
 <label id="upper">High (yd)<input type="number" required min="1" max="350" step="any" inputmode="decimal" id="high" value="${S.high??""}"></label></div>
 <p id="carryError" role="status"></p></div>`,
 ()=>S.launchMonitorDetail==="none" || (S.launchMonitorDetail && S.ironCarry>0 && S.ironCarry<=350 &&
 (S.launchMonitorDetail==="general" || (S.high>=S.ironCarry && S.high<=350)))],

 ["Priorities",()=>`${question("What matters most in your next irons?","Tap at least two goals in order. Tap again to remove one. Your order sets the order of comparisons.")}
 <div class="choiceRow priorityRank" data-field="priorities">${Object.entries(priorityLabels).map(([v,l])=>`<button class="opt" data-v="${v}"><span class="priorityNumber"></span>${l}</button>`).join("")}</div>`,
 ()=>S.priorities.length>=2],
 ["Iron delivery",()=>`${question("How is your ball flight?","Think about your typical 7-iron shot.")}${choice("trajectory",[["too_low","Too low"],["good","About right"],["too_high","Too high"],unknown])}
 <h2>How consistent is your carry?</h2>${choice("carryConsistency",[["consistent","Pretty consistent"],["variable","Varies noticeably"],unknown])}
 <h2>What kind of divot do you take?</h2>${choice("turf",[["shallow","Shallow or none"],["medium","Medium"],["deep","Deep"],unknown])}`,
 ()=>S.trajectory && S.carryConsistency && S.turf],

 ["Current gamer baseline",()=>`${question("What irons are we trying to beat?","For a combo set, choose your 7-iron. This is your baseline for testing.")}
 <div class="fields techGrid"><label class="field">Brand<select id="currentBrand">${options([...Object.keys(clubs),"Not sure","No current set"],S.currentBrand)}</select></label>
 <label class="field">Model<select id="ironCurrentIrons"></select></label></div>
 <h2>How is your set built?</h2>
 ${choice("currentSetMakeup",[["traditional","Mostly irons"],["combo","Combo set"],["hybrid_heavy","Hybrids replace long irons"],unknown])}`,
 ()=>S.currentBrand && (!clubs[S.currentBrand]||S.currentIrons)],

 ["Review My Answers",review,()=>true],
 ["Iron fitting · Preview",results,()=>true]
];
const reviewStep=pages.length-2;
function review(){
 const answer=k=>labels[k]?.[S[k]]||"";
 const row=(label,value)=>value?`<div class="reviewRow"><span>${label}</span><b>${value}</b></div>`:"";
 const section=(index,title,body)=>`<div class="reviewGroup"><div class="reviewHead"><span>${title}</span><button class="edit" data-edit="${index}" aria-label="Edit ${title}">Edit</button></div><div class="reviewRows">${body}</div></div>`;
 const brandTitle={all:"All brands",choose:"Only",exclude:"Exclude",single:"One brand"}[S.brandMode];
 const location=strikeZones.find(([v])=>v===S.strike)?.[1]||"Not sure";
 return `<div class="reviewHero">${question("One last look before FORM builds your fit.","Tap Edit on any section if something looks wrong.")}</div>
 <div class="reviewGrid">
 ${section(0,"Handedness",row("Playing hand",answer("handedness")))}
 ${section(1,"Brand scope",row(brandTitle,S.brands.join(", ")||"All available models"))}
 ${section(2,"Start direction",row("Starts",answer("start")))}
 ${section(3,"Ball flight",row("Shape",answer("curve")))}
 ${section(4,"Strike & miss",row("Miss",answer("direction"))+row("Strike",location)+row("Source",answer("strikeSource"))+row("Repeatability",answer("strikeConsistency")))}
 ${section(5,"Technical profile",row("Launch monitor",answer("launchMonitorDetail"))+row("7-iron carry",S.ironCarry&&`${S.ironCarry}${S.high?"–"+S.high:""} yd`))}
 ${section(6,"Priorities",S.priorities.map((k,i)=>row("#"+(i+1),priorityLabels[k])).join(""))}
 ${section(7,"Iron delivery",row("Height",answer("trajectory"))+row("Carry",answer("carryConsistency"))+row("Divot",answer("turf")))}
 ${section(8,"Current gamer",row("Set",[S.currentBrand,S.currentIrons].filter(Boolean).join(" "))+row("Makeup",answer("currentSetMakeup")))}
 </div>`;
}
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
 <p>${labels.start[S.start]} · ${labels.curve[S.curve]}. ${["hook","draw","slice","fade"].includes(S.curve)?("Check how far the ball curves "+((["fade","slice"].includes(S.curve)===(S.handedness==="right"))?"right":"left")+" from its starting line."):""}
 ${S.direction==="left"||S.direction==="right"?`Track how often you miss ${S.direction}.`:"Compare both sides of the target."}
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

const byId=id=>root.querySelector("#"+id);
function render(){
 const [group,content]=pages[step];
 const last=step===pages.length-1;
 const number=Math.max(1,Math.min(step,reviewStep));
 const action=editing?"Save changes":last?"Start over":step===reviewStep?"Generate My Fit →":"Continue →";
 root.innerHTML=`<div class="topline"><div class="progressWrap"><div class="progress"><i style="width:${100*number/reviewStep}%"></i></div><div class="stepCount">${String(number).padStart(2,"0")} / 09</div></div><div class="headerMeta">Adaptive fitting interview</div></div>
 <div class="fitStage"><main class="mainPane"><section class="step" id="${last?"results":"step"+number}"><div class="openingQuestion"><div class="eyebrow">${group}</div>${content()}</div></section>
 <div class="flowNav">${step||editing?'<button class="btn ghost" id="back">← Back</button>':"<span></span>"}<button class="${step<2?"solidBtn":"btn primary"}" id="ironReview">${action}</button></div></main></div>`;
 if(step===8){
   byId("currentBrand").onchange=e=>{S.currentBrand=e.target.value;S.currentIrons="";models()};
   byId("ironCurrentIrons").onchange=e=>{S.currentIrons=e.target.value;sync()};
   models();
 }
 if(step===5)for(const id of ["ironCarry","high"])byId(id).oninput=e=>{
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
   if(k==="brandMode")b.classList.toggle("active",on);
   if(k==="priorities")b.firstElementChild.textContent=on?`#${S.priorities.indexOf(v)+1} `:"";
 });
 if(step===1){
   byId("ironBrandPicker").hidden=!S.brandMode||S.brandMode==="all";
   byId("scope").textContent=!S.brandMode||S.brandMode!=="all"&&!S.brands.length?"":eligible(S).length?`${eligible(S).length} models available`:"Include at least one brand.";
 }
 if(step===5){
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
let previous;
root.onclick=e=>{
 const b=e.target.closest("button");
 if(!b||b.disabled)return;
 if(b.dataset.edit){
   previous=structuredClone(S);editing=true;step=Number(b.dataset.edit);render();return;
 }
 if(b.id==="back"){
   if(editing){S=previous;editing=false;step=reviewStep}else step--;
   render();return;
 }
 if(b.id==="ironReview"){
   if(editing){editing=false;step=reviewStep}else if(++step===pages.length){S=initial();step=0}
   render();return;
 }
 const k=b.closest("[data-field]").dataset.field,v=b.dataset.v;
 if(Array.isArray(S[k])){
   const i=S[k].indexOf(v);
   if(i>=0)S[k].splice(i,1);
   else if(k==="brands"&&S.brandMode==="single")S.brands=[v];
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

}
