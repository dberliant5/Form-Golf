import {mountField} from "./field-compare.mjs";
import {techniqueTrial,firstTest,isolateMiss} from "./fit-decisions.mjs";
import {mountTest} from "./club-test.mjs";
import {ownership,modelFinder,feedback,bindFeedback,clean,plan,summary} from "./current-equipment.mjs";
import {explorer} from "./fit-explorer.mjs";
import {catalog,brands,ironReport,eligible} from "./iron-comparison-v1.mjs";

const clubs=catalog(historicalEquipmentDB.irons);
const priorityLabels={dispersion:"Tighter dispersion",forgiveness:"Mishit forgiveness",stopping:"Stopping power",distance:"Distance"};
const strikeZones=[["high_heel","High heel"],["high_center","High center"],["high_toe","High toe"],["mid_heel","Heel"],["mid_center","Center"],["mid_toe","Toe"],["low_heel","Low heel"],["low_center","Low center"],["low_toe","Low toe"]];

import {fittingRoot,saveReport} from "./fit-shell.mjs";
import {bagEntry,plannedHand,trackDraft,clearDraft} from "./fit-continuity.mjs";
export function mountIron(host,saved,context){
 interview(fittingRoot(host),saved,context);
}
const standalone=document.getElementById("ironRoot");
if(standalone)interview(standalone);

function interview(root,saved,{bagIndex,draft}={}){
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
 <h2>Where do you tend to strike the face?</h2><p>Tap your usual impact spot or choose Not sure. The heel is next to the shaft.</p>
 <div class="ironFaceWrap" data-field="strike" role="group" aria-label="Iron face strike location">
   <svg class="ironFace" viewBox="0 0 640 340" aria-hidden="true">
  <defs>
   <linearGradient id="steel" x2="1" y2=".15"><stop stop-color="#4a5353"/><stop offset=".19" stop-color="#d4d9d7"/><stop offset=".32" stop-color="white"/><stop offset=".56" stop-color="#929b9b"/><stop offset=".8" stop-color="#f6f7f5"/><stop offset="1" stop-color="#56615f"/></linearGradient>
   <linearGradient id="blade" x2=".4" y2="1"><stop stop-color="#cdd4d2"/><stop offset=".5" stop-color="#909d9b"/><stop offset="1" stop-color="#596461"/></linearGradient>
   <linearGradient id="sole" x2="0" y2="1"><stop stop-color="#e9eeee"/><stop offset=".45" stop-color="#fff"/><stop offset=".8" stop-color="#586361"/><stop offset="1" stop-color="#283532"/></linearGradient>
   <pattern id="brush" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0 1H5" stroke="white" opacity=".16"/></pattern>
   <path id="bladePath" d="M113 212 Q115 145 171 125 Q334 73 492 41 Q578 24 606 92 Q633 160 605 256 Q591 303 530 308 Q327 320 182 306 Q107 299 113 212Z"/>
  </defs>
  <path d="M34 0H83L123 100L69 123Z" fill="url(#steel)"/>
  <path d="M49 46L97 28L111 67L65 87Z" fill="#23302f"/><path d="M57 67L104 49" stroke="#c4ceca" stroke-width="4"/>
  <path d="M58 91L115 66 Q144 141 176 115 Q342 62 490 30 Q605 7 624 120 Q636 185 612 264 Q598 317 529 322 Q300 334 169 317 Q109 308 99 234 Q91 167 58 91Z" fill="url(#steel)" stroke="#76807e" stroke-width="2"/>
  <path d="M115 274Q145 310 198 307L534 305Q594 301 614 252Q600 317 529 322Q292 335 168 317Q126 311 115 274" fill="url(#sole)"/>
  <use href="#bladePath" fill="url(#blade)" stroke="#f5f7f7" stroke-width="3"/>
  <use href="#bladePath" fill="url(#brush)"/>
  <g stroke-linecap="round">${Array.from({length:15},(_,i)=>{
    const x=Math.max(166,460-i*51),y=73+i*15;
    return `<path d="M${x} ${y+2}H559" stroke="#ebefec" stroke-width="2"/><path d="M${x} ${y}H559" stroke="#394643" stroke-width="3"/>`;
  }).join("")}</g>
  <path d="M298 104V297M438 74V297M158 184H579M158 242H579" stroke="#fff" stroke-dasharray="4 6" opacity=".65" stroke-width="2"/>
 </svg>
 <span class="axis heel">Heel</span><span class="axis toe">Toe</span>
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
 <div class="choiceRow priorityRank" data-field="priorities">${Object.entries(priorityLabels).map(([v,l])=>`<button class="opt" data-v="${v}"><span class="priorityNumber"></span>${l}</button>`).join("")}</div><p id="coverageNote" role="status"></p><button class="ghostBtn" id="adjustScope" hidden>Compare all brands</button>`,
 ()=>S.priorities.length>=2],
 ["Iron delivery",()=>`${question("How is your ball flight?","Think about your typical 7-iron shot.")}${choice("trajectory",[["too_low","Too low"],["good","About right"],["too_high","Too high"],unknown])}
 <h2>How consistent is your carry?</h2>${choice("carryConsistency",[["consistent","Pretty consistent"],["variable","Varies noticeably"],unknown])}
 <h2>What kind of divot do you take?</h2>${choice("turf",[["shallow","Shallow or none"],["medium","Medium"],["deep","Deep"],unknown])}`,
 ()=>S.trajectory && S.carryConsistency && S.turf],

 ["Current gamer baseline",()=>`${question("What irons do you play now?","For a combo set, choose your 7-iron. If you’re starting fresh, select No current set.")}
 <div class="fields techGrid"><label class="field">Brand<select id="currentBrand">${options([...Object.keys(clubs),"Not sure","No current set"],S.currentBrand)}</select></label>
 <label class="field">Model<select id="ironCurrentIrons"></select></label></div>
 <div id="makeup"><h2>How is your set built?</h2>
 ${choice("currentSetMakeup",[["traditional","Mostly irons"],["combo","Combo set"],["hybrid_heavy","Hybrids replace long irons"],unknown])}${feedback("irons",S.feedback)}</div>`,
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
 ${section(8,"Current gamer",row("Set",[S.currentBrand,S.currentIrons].filter(Boolean).join(" "))+(S.currentBrand==="No current set"?"":row("Makeup",answer("currentSetMakeup"))+row("Feedback",summary(S.feedback))))}
 </div>`;
}
function results(){
 const {metrics,primary,names,current,testOrder,first,alternative,comparisons,pair,protectedTrial}=ironReport(S);
 const location=strikeZones.find(([k])=>k===S.strike)?.[1].toLowerCase();
 const gamer=[S.currentBrand,S.currentIrons].filter(Boolean).join(" ");
 const baseline=S.ironCarry ? `${S.launchMonitorDetail==="range"?"Monitor range":"Estimated carry"} · ${S.ironCarry}${S.high?"–"+S.high:""} yd` : "Measure your usual 7-iron carry first.";
 const notes={
  carryYd:"Longest carry in the test. Check that the extra distance leaves useful gaps on both sides of your 7-iron.",
  lateralWidthYd:"Narrowest left-to-right spread. Check where the group lands relative to your target.",
  dispersion95SqFt:"Smallest overall shot pattern. This is an indirect measure of forgiveness.",
  descentDeg:"Steepest landing angle. Check spin and rollout to see how well it holds a green.",
  zoneCarry:`Smallest carry difference between center and your ${location} strike. Include that miss when you compare clubs.`
 };
 const value=(r,m)=>r?`${r.value}${m.unit==="°"?"":" "}${m.unit}`:"No data";
 const find=(m,n)=>m.rows.find(r=>r.model===n);
 const source=(r,m)=>r?`<a href="${r.url}" target="_blank" rel="noopener noreferrer" aria-label="${r.model} · ${m.label} · ${value(r,m)} · view source">${value(r,m)} ↗</a>`:"—";
 const test=S.direction==="left"||S.direction==="right"?`Count misses to the ${S.direction} as well as good shots.`:"Measure the full width of your misses.";
 const secondary=metrics.find(m=>m!==primary);
 const tradeoff=(model)=>{
   if(!secondary)return "";
   const r=find(secondary,model),best=secondary.rows[0];
   if(!r)return `Check ${secondary.label.toLowerCase()} in person. This model has no published value in our comparison.`;
   if(secondary.rows.length<2)return `${secondary.label} · ${value(r,secondary)}. No second model to compare.`;
   return r.value===best.value?`Also leads for ${priorityLabels[secondary.goal].toLowerCase()} at ${value(r,secondary)}.`:
   `${secondary.label} is ${value(r,secondary)}, compared with ${value(best,secondary)} for ${best.model}.`;
 };
 const measured=first?metrics.filter(m=>find(m,first.model)).length:0;
 const leaders=first?primary.rows.filter(row=>row.value===first.value):[];
 const tied=leaders.length>1;
 const leaderNames=leaders.map(r=>r.model);
 const keep=current&&leaderNames.includes(current);
 const control=comparisons.find(x=>x.metric===primary);
 const hold=keep||control?.advantage>=0;
 const trade=comparisons.some(x=>x.advantage>0)&&comparisons.some(x=>x.advantage<0);
 const noSet=S.currentBrand==="No current set";
 const comparingOnly=S.feedback?.change==="Nothing — just comparing";
 const gate=!noSet&&!comparingOnly&&!trade&&!hold&&control&&isolateMiss("irons",S);
 const call=gate?gate.title:noSet?"Compare before choosing":comparingOnly?"Keep your current set":trade?"Weigh the trade-off before switching":hold?"Keep your current set":control?"Test the advantage on grass":"Test before switching";
 const basis=gate?gate.basis:noSet?"Set a benchmark with one 7-iron and the same ball.":comparingOnly?
   ownership("irons",S,{}).basis:trade?"Each set leads on a different measure. Check both with your usual ball.":hold?
   "Yours already leads or ties on your first priority. Look for a repeatable gain before switching.":control?
   "The robot test favors the challenger. Check your own carry and dispersion, including mishits.":
   "A direct comparison on your first priority is missing. Start with your own 7-iron.";
 const faceNote=S.priorities.includes("forgiveness")&&metrics.find(m=>m.goal==="forgiveness").key!=="zoneCarry"?
   (S.strikeSource==="confirmed"&&S.strikeConsistency==="consistent"&&location?"There aren’t enough comparable off-center measurements for that spot.":"Confirm a repeatable off-center miss with face tape or spray.")+" Overall shot area stands in for forgiveness here.":"";
 return `<div id="ironReviewPanel">
 <div class="ironHero">
 <div class="eyebrow">${!first?"Limited evidence":tied?"Tied on your test metric":keep?"Start with your current set":"First to test"}</div>
 <h1 tabindex="-1">${first?.model||"Widen your search"}</h1>
 ${first?`<div class="heroMeasure">${value(first,primary)} <span>${primary.label}</span></div>
 <p>${primary!==metrics[0]?"Too few models have data for your first choice. Using "+priorityLabels[primary.goal].toLowerCase()+" instead. ":""}${notes[primary.key]} ${tied?"Also tied for first · "+leaderNames.slice(1).join(", ")+".":""}</p>
 <div class="coverage"><span><b>${primary.rows.length} / ${names.length}</b> models measured</span><span><b>${measured} / ${metrics.length}</b> priorities measured for this club</span></div>`:"<p>Fewer than two models have comparable data for any selected priority. Review your brand choices to include more irons.</p>"}
 </div>
 ${first?`<section class="reportBlock"><div class="eyebrow">Range session</div>
 <h2>${testOrder.slice(0,2).join(" vs. ")}</h2>
 ${protectedTrial?`<p><b>${protectedTrial.model}</b> improves your first measure in the robot test while matching or improving the others below.</p>
 <ul class="fitSteps">${protectedTrial.checks.map(x=>`<li>${x.label} · yours ${x.owned} → ${x.candidate} ${x.unit}</li>`).join("")}</ul>`:""}
 <p>${S.ironCarry?"Aim at "+(S.high?Math.round((S.ironCarry+S.high)/2):S.ironCarry)+" yards based on your 7-iron carry. ":"Establish a 7-iron target first. "}Alternate five shots per head with the same ball.${S.high?" Count shots outside your usual "+S.ironCarry+"–"+S.high+" yard window.":""} ${S.priorities.slice(0,2).map(k=>({distance:"Compare median carry.",stopping:"Mark where each shot lands and how far it rolls.",dispersion:"Measure the width of the group.",forgiveness:"Compare carry on centered strikes and mishits."})[k]).join(" ")}</p></section>`:""}
 <section class="reportBlock"><div class="eyebrow">Your fit story</div><h2>How FORM reads your fit</h2>
 <p>You put ${priorityLabels[S.priorities[0]].toLowerCase()} first, followed by ${priorityLabels[S.priorities[1]].toLowerCase()}. ${first?tradeoff(first.model):""}</p>
 <p>${labels.start[S.start]} · ${labels.curve[S.curve]}${location?" · "+location+" contact":""}. ${test} ${faceNote}</p>
 ${pair?`<div class="pair"><div class="eyebrow">Both priorities together</div><h2>${pair.tied.join(" and ")}</h2>
 <p>Of the ${pair.count} irons measured for both goals, ${pair.tied.length===1?"this head ranks":"these heads rank"} #${pair.ranks[0]} for ${priorityLabels[metrics[0].goal].toLowerCase()} and #${pair.ranks[1]} for ${priorityLabels[metrics[1].goal].toLowerCase()}. We picked the best result on the weaker of the two measures and used your first goal to break ties.</p></div>`:"<p>Fewer than three models have data for both of your top priorities. Compare each measurement separately.</p>"}
 <p class="fine">These are 82 mph robot measurements. ${metrics.some(m=>m.key==="zoneCarry")?"Strike comparisons use the absolute change from mid-center carry. Some source values are rounded to whole yards. Small differences can reflect rounding. ":""} The order reflects one measured priority at a time. Your distances and model order may differ.</p></section>
 <section class="reportBlock currentIron" data-decision="${call}" data-basis="${basis}"><div class="eyebrow">${noSet?"Your baseline":"Your current irons"}</div>
 <h2>${noSet?"Establish a baseline":gamer}</h2><p>${noSet?"":baseline}</p>
 <b>${call}</b>
 ${comparisons.length?`<p class="fine">82 mph robot test · ${current?"Same test for both heads.":"Your set is a reference only. Your brand filters still apply."} Your own distances may differ.</p>
 ${comparisons.map(({metric,club,candidate,advantage})=>`<p><b>${metric.label}</b> · ${advantage===0?"Tied":advantage>0?"Your set leads":candidate.model+" leads"}<br>Your set ${source(club,metric)} · ${candidate.model} ${source(candidate,metric)}</p>`).join("")}`:""}
 <p>${noSet?"Use the same ball and shaft setup across your test clubs.":first&&!primary.benchmark?"Your set has no published value in our data for "+primary.label.toLowerCase()+". Compare that first with your 7-iron.":control?trade?"Each set leads on one measure. Alternate clubs and check what you give up on your second goal.":"Alternate clubs using the same ball and target. Compare typical shots, including misses.":current?"Your model is in the test field. Compare it below, then check whether the difference holds up in your hands.":"We don’t have a matched comparison for your set in this selection. Bring your 7-iron and alternate shots with each candidate."}
 ${noSet?"":plan("irons",S.feedback)}
 ${S.carryConsistency==="variable"?"Include short shots in your carry range.":""}
 ${S.trajectory==="too_low"?"Check landing angle and rollout.":S.trajectory==="too_high"?"Check peak height into the wind.":""}
 ${S.turf==="deep"?"Check for digging on grass.":S.turf==="shallow"?"Try tight lies on grass.":""}
 ${["combo","hybrid_heavy"].includes(S.currentSetMakeup)?"Check the gap where your set changes.":""}</p></section>
 ${first?`<section class="reportBlock"><div class="eyebrow">Your iron test list</div><div data-explorer></div><p class="fine">Fit order follows ${primary.label.toLowerCase()}. Sort by another measure to compare. A dash means no measurement.</p></section>`:""}
 <section class="reportBlock"><div class="eyebrow">Compare irons</div><h2>Head-to-head</h2>
 <div class="fields">${[first?.model||names[0],current&&current!==first?.model?current:testOrder[1]||alternative||names[1]].map((name,i)=>`<label>Club ${i+1}<select id="compare${i}">${options(names,name)}</select></label>`).join("")}</div>
 <div id="comparison" aria-live="polite"></div><p class="fine">Tap a value for the source. A dash means the measurement is unavailable. Check availability for your playing hand.</p></section>
 </div>`;
}
function updateComparison(){
 const [a,b]=[byId("compare0").value,byId("compare1").value];
 byId("comparison").innerHTML=!a||!b||a===b?"<p>Choose two different models.</p>":
 `<div class="metricLine"><b>${a}</b><b>${b}</b></div>`+ironReport(S).metrics.map(m=>{
   const cell=name=>{
     const r=m.rows.find(x=>x.model===name);
     return r?`<a target="_blank" rel="noopener noreferrer" href="${r.url}">${r.value} ${m.unit} ↗</a>`:"—";
   };
   return `<div class="metricLine"><strong>${m.label}</strong><span>${cell(a)}</span><span>${cell(b)}</span></div>`;
 }).join("");
}
const byId=id=>root.querySelector("#"+id);
function render(){
 const [group,content]=pages[step];
 const last=step===pages.length-1;
 const number=Math.min(step+1,reviewStep+1);
 const action=editing?"Save changes":last?"Start over":step===reviewStep?"Generate My Fit →":"Continue →";
 root.innerHTML=`<div class="topline"><div class="progressWrap"><div class="progress"><i style="width:${100*number/(reviewStep+1)}%"></i></div><div class="stepCount">${String(number).padStart(2,"0")} / ${reviewStep+1}</div></div><div class="headerMeta">Adaptive fitting interview</div></div>
 <div class="fitStage"><main class="mainPane"><section class="step" id="${last?"results":"step"+number}"><div class="openingQuestion"><div class="eyebrow">${group}</div>${content()}</div></section>
 <div class="flowNav">${step||editing?'<button class="btn ghost" id="back">← Back</button>':root===standalone?"<span></span>":'<button class="btn ghost" id="back">← All fittings</button>'}<button class="${step<2?"solidBtn":"btn primary"}" id="ironReview">${action}</button></div></main></div>`;
 if(last){
   if(!saved&&root!==standalone)clearDraft("irons");
   byId("compare0").onchange=byId("compare1").onchange=updateComparison;
   updateComparison();
   const {primary,metrics,names,current,testOrder,first,trial}=ironReport(S);
   const testHost=document.createElement("div");
   testHost.dataset.clubTest="irons";
   root.querySelector(".currentIron").after(testHost);
   const available=[...new Set([...testOrder,...(primary?.rows||[]).map(m=>m.model),...names])];
   const reference=current||(S.currentBrand==="No current set"?available[0]:S.currentBrand==="Not sure"?"My current 7-iron":[S.currentBrand,S.currentIrons].filter(x=>x&&x!=="Not sure").join(" "));
   const task=firstTest("irons",{priorities:S.priorities,primary:primary?.label});
   root.querySelector(".ironHero").dataset.firstCheckText=isolateMiss("irons",S)?.check||task[1];
   root.querySelector(".ironHero").dataset.trial=techniqueTrial("irons",S);
   mountTest(testHost,"irons",reference,available,task[0]);
   mountField(testHost,"irons",[first?.model,reference,...testOrder.slice(1)],null,trial);
   if(primary)explorer(root.querySelector("[data-explorer]"),primary.rows.map(row=>{
     const factors={};
     for(const m of metrics){
       const match=m.rows.find(x=>x.model===row.model);
       if(match)factors[m.label]={value:match.value+" "+m.unit,weight:-m.rows.findIndex(x=>x.value===match.value)};
     }
     const other=metrics.find(m=>m!==primary),second=other?.rows.find(x=>x.model===row.model);
     const risk=second?other.label+" was "+second.value+" "+other.unit+". "+(second.value===other.rows[0].value?"This also leads the comparison. Check whether it holds up on grass.":"The leading result was "+other.rows[0].value+" "+other.unit+" from "+other.rows[0].model+"."):"We lack a second measurement for this head. Verify your next priority in person.";
     return {model:row.model,score:row.value,current:row.model===current,factors,url:row.url,why:"Your ranking uses "+primary.label.toLowerCase()+". This head measured "+row.value+" "+primary.unit+" against the leading "+primary.rows[0].value+" "+primary.unit+".",risk,drill:(S.currentBrand==="No current set"?"Alternate two demo 7-irons with the same ball.":"Alternate this 7-iron with your current club.")+" Include "+(strikeZones.find(([v])=>v===S.strike)?.[1]?.toLowerCase()||"off-center")+" strikes and compare carry gaps."};
   }),"irons",task);
   if(root!==standalone)saveReport(root,"irons","Iron Fit",S,first?.model||"Review brand choices",!saved,testOrder);
 }
 if(step===8){
   const sets=new Map();
   for(const [brand,names] of Object.entries(clubs))for(const model of names){
     if(!/^(Other|Not sure)/i.test(model))sets.set(brand+" "+model,[brand,model]);
   }
   modelFinder(byId("currentBrand").closest(".techGrid"),[...sets.keys()],name=>{
     const [brand,model]=sets.get(name);
     if(S.currentBrand!==brand||S.currentIrons!==model){
       S.currentBrand=brand;S.currentIrons=model;
       byId("currentBrand").value=brand;clearFeedback();models();
     }
     byId("ironCurrentIrons").focus({preventScroll:true});
   });
   byId("currentBrand").onchange=e=>{S.currentBrand=e.target.value;S.currentIrons="";clearFeedback();models()};
   byId("ironCurrentIrons").onchange=e=>{S.currentIrons=e.target.value;clearFeedback();sync()};
   bindFeedback(root,S.feedback??={});
   models();
 }
 if(step===5)for(const id of ["ironCarry","high"])byId(id).oninput=e=>{
    S[id]=Number.isFinite(e.target.valueAsNumber)?e.target.valueAsNumber:null;sync();
 };
 sync();
 if(step===reviewStep&&returnTo!=null){
   const link=root.querySelector('[data-edit="'+returnTo+'"]');
   returnTo=null;
   link.focus({preventScroll:true});
   link.closest(".reviewGroup").scrollIntoView({block:"center"});
   return;
 }
 root.querySelector("h1").focus({preventScroll:true});
 window.scrollTo(0,0);
}
function clearFeedback(){
 S.feedback={};
 bindFeedback(root,S.feedback);
}
function models(){
 const list=clubs[S.currentBrand];
 const el=byId("ironCurrentIrons");
 el.disabled=!list;
 el.closest("label").hidden=!list;
 byId("makeup").hidden=!S.currentBrand||S.currentBrand==="No current set";
 if(byId("makeup").hidden)delete S.currentSetMakeup;
 el.innerHTML=options([...(list||[]),"Not sure"],S.currentIrons);
 sync();
}
function sync(){
 root.querySelectorAll("[data-field] button").forEach(b=>{
   if(!b.closest("[data-field]"))return;
 const k=b.closest("[data-field]").dataset.field, v=b.dataset.v;
   const on=Array.isArray(S[k])?S[k].includes(v):S[k]===v;
   b.classList.toggle("on",on);
   b.setAttribute("aria-pressed",String(on));
   if(k==="brandMode")b.classList.toggle("active",on);
   if(k==="priorities")b.firstElementChild.textContent=on?`#${S.priorities.indexOf(v)+1} `:"";
 });
 if(step===6){
   const {metrics,primary}=ironReport(S);
   const limited=metrics.length>=2&&metrics.slice(0,2).some(m=>m.rows.length<2);
   byId("coverageNote").textContent=!limited?"":(primary?"Your brand selection limits the comparison. ":"No comparison yet. ")+metrics.slice(0,2).map(m=>priorityLabels[m.goal]+" · "+m.rows.length+" measured").join(" / ")+". Each goal needs at least two models.";
   byId("adjustScope").hidden=!limited||S.brandMode==="all";
 }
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
   root.querySelector(".ironFaceWrap").classList.toggle("mirror",S.handedness==="right");
   byId("ironStrikeReadout").textContent=strikeZones.find(([v])=>v===S.strike)?.[1]||"No strike selected";
   byId("source").hidden=!S.strike||S.strike==="unknown";
 }
 byId("ironReview").disabled=!pages[step][2]();
}
let previous,returnTo;
root.onclick=e=>{
 const b=e.target.closest("button");
 if(!b||b.disabled)return;
 if(b.dataset.edit){
   returnTo=b.dataset.edit;previous=structuredClone(S);editing=true;step=Number(b.dataset.edit);render();return;
 }
 if(b.id==="adjustScope"){S.brandMode="all";S.brands=[];sync();byId("ironReview").focus();return}
 if(b.id==="back"){
   if(!step&&!editing){showPage("fittings");return}
   if(editing){S=previous;editing=false;step=reviewStep}else step--;
   render();return;
 }
 if(b.id==="ironReview"){
   if(step===reviewStep)saved=null;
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
   if(k==="strike")S.strikeSource=S.strikeConsistency=null;
 }
 sync();
};
if(root!==standalone){
 trackDraft(root,"irons",()=>step>reviewStep||saved?null:{step,answers:S});
 if(!saved&&!draft){
   const data=formLoad();
   const club=bagEntry(data,"irons",bagIndex);
   const brand=Object.keys(clubs).find(x=>x.toLowerCase()===club?.brand?.toLowerCase());
   const model=clubs[brand]?.find(x=>x.toLowerCase()===club?.model?.toLowerCase());
   if(model){S.currentBrand=brand;S.currentIrons=model}
   S.handedness=plannedHand(readPlan(),data?.fits,"irons");
 }
}
if(saved||draft){
 S=structuredClone(saved||draft.answers);
 S.feedback=clean("irons",S.feedback);
 if(S.currentBrand==="No current set")delete S.currentSetMakeup;
 for(const [,content] of pages.slice(0,reviewStep))content();
 step=draft?Math.min(draft.step,reviewStep):pages.length-1;
}
render();
}



