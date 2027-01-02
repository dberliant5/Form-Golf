import {testPriority} from "./test-priority.mjs";
import {mountField} from "./field-compare.mjs";
import {gapRead,distances,distanceSummary,yardageForm,bindYards} from "./wedge-performance.mjs";
import {shotEvidence,syncSecond,cleanPlay,playQuestions,playSummary,decision} from "./wedge-decision.mjs";
import {slots,cleanPlan,fitting,targets,problem,brief,scopeWarning,scopeForm,planBar,modelStep} from "./wedge-plan.mjs";
import {testOrder,wedgePicks,availableLofts} from "./wedge-fit.mjs";
import {wedgeLayout,wedgeTable} from "./wedge-report.mjs";
import {activeShots,shotChoices,copyWedge,uses,bindPatterns,wedgeFamily,currentWedge,isCurrentBuild,wedgeTests,soleForm,soleSummary,cleanSole} from "./wedge-sole.mjs";
import {ballReferences} from "./release-catalog.mjs";
import {additions} from "./release-catalog.mjs";
import {ballNames,testBallNames,spinTests,spinPanel} from "./ball-fit.mjs";
import {firstTest,isolateMiss,techniqueTrial} from "./fit-decisions.mjs";
import {mountTest} from "./club-test.mjs";
import {bags,shoes} from "./gear-catalog.mjs";
import {ownership,compareCurrent,none,other,modelFinder,longClubLabel,equipmentList,prompt,feedback,bindFeedback,choices,clean,summary,plan} from "./current-equipment.mjs";
import {putterNames,putterShape,putterTask,putterContrast,putterTrial} from "./putter-fit.mjs";
import {modes,eligibleBrands,wedgeNames} from "./wedge-fit.mjs";

function brandQuestion(q,a,pool){
 const selected=a.brands||[],mode=modes.findIndex(([v])=>v===a.brandMode);
 const available=eligibleBrands(a,pool);
 return `<div id="ironBrandScope"><h1 tabindex="-1">${q.q}</h1>
 <p class="lead">Choose among the ${pool.length} brands in this fitting.</p>
 <div class="brandModeGrid">${modes.map(([name,desc],i)=>`<button class="brandMode${i===mode?" active":""}" aria-pressed="${i===mode}" data-mode="${i}"><b>${name}</b><span>${desc}</span></button>`).join("")}</div>
 ${mode>0?`<div id="ironBrandPicker"><div class="options">${pool.map((brand,i)=>`<button data-brand="${i}" class="opt${selected.includes(brand)?" on":""}" aria-pressed="${selected.includes(brand)}">${brand}</button>`).join("")}</div></div>`:""}
 <p id="scope" aria-live="polite">${available.length?"Comparing "+available.join(", "):mode<0?"":selected.length?"Include at least one brand.":"Select a brand to continue."}</p></div>`;
}
import {fittingRoot,saveReport} from "./fit-shell.mjs";
import {explorer} from "./fit-explorer.mjs";
import {fairwayCheck,guide,questions,pools,longClubNames} from "./fit-guides.mjs";

import {bagEntry,plannedHand,trackDraft,clearDraft} from "./fit-continuity.mjs";
export function mountCategory(host,id,saved,{bagIndex,draft}={}){
 if(draft)saved=draft.answers;
 const root=fittingRoot(host),title=formFitCategoryMeta.find(x=>x.id===id).label;
 const list=questions(id,fitSchemas);
 const names={
   putter:putterNames,ball:[...ballNames,...testBallNames,...Object.keys(ballReferences)],
   bags:bags.map(row=>row[0]),
   gloves:[...additions.gloves.map(row=>row[0]),"FootJoy RainGrip","FootJoy StaSof","FootJoy WeatherSof","Titleist Perma-Soft"],
   apparel:[...shoes.map(row=>row[0]),"adidas TOUR360"],
   fairway:longClubNames,
   wedges:[...new Set(wedgeNames.map(wedgeFamily))]
 };
 const options=equipmentList(id,historicalEquipmentDB,names[id],saved?.baseline);
 list.splice(id==="ball"?0:2,id==="ball"?1:0,{id:"baseline",q:prompt(id),opts:options});
 const preferences=id==="putter"?list.filter(q=>["aim","head","feel"].includes(q.id)):[];
 if(preferences.length){
   list.splice(list.indexOf(preferences[0]),preferences.length,{id:"preferences",q:"Any preferences for your next putter?",opts:[]});
 }
 let review=list.length,results=review+1;
 const answers={},pool=pools[id];
 function setPreferences(source){
   for(const {id:key,opts} of preferences)answers[key]=opts.includes(source?.[key])?source[key]:key==="aim"?"Not sure":"No preference";
   if(preferences.length)answers.preferences=true;
 }
 setPreferences(saved);
 for(const {id:key,opts} of list)if(opts.includes(saved?.[key]))answers[key]=saved[key];
 if(id==="fairway"&&saved&&!draft&&!answers.contact){
   const strike=["Thin contact","Heavy contact"].includes(saved.miss);
   answers.contact=strike?saved.miss:"Not sure";
   if(strike)answers.miss="Not sure";
 }
 {
   answers.brands=pool.filter(b=>Array.isArray(saved?.brands)&&saved.brands.includes(b));
   if(!eligibleBrands(answers,pool).length)delete answers.brandMode;
 }
 if(id==="wedges"&&saved){
   const old=saved.legacyGrind||saved.baseline;
   if(wedgeNames.includes(old)&&wedgeFamily(old)!==old){
    answers.baseline=wedgeFamily(old);
    answers.legacyGrind=old;
   }
   answers.sole=cleanSole({...answers,sole:saved.sole});
 }
 if(saved&&!draft&&!answers.baseline)answers.baseline=options.find(x=>x===saved.currentBall||x.endsWith(" "+saved.currentBall))||other;
 if(!saved){
   const data=formLoad();
   const hand=plannedHand(readPlan(),data?.fits,id);
   if(hand&&list.some(q=>q.id==="handedness"))answers.handedness=hand==="left"?"Left-handed":"Right-handed";
   const entry=bagEntry(data,id,bagIndex);
   const label=entry?.brand+" "+entry?.model;
   const name=id==="fairway"?longClubLabel(label,entry?.type==="hybrid"?"hybrid":"fairway"):label;
   const match=options.find(x=>x.toLowerCase()===name.toLowerCase());
   if(match)answers.baseline=match;
 }
 answers.feedback=answers.baseline===none?{}:clean(id,saved?.feedback);
 // The interview's main concern is the only improvement goal.
 function syncGoal(){
   if(id!=="putter")return;
   const f=answers.feedback;
   delete f.change;
   if(answers.baseline===none)return;
   const goal=({"Short putts":"Short putts","Start line":"Start line","Long putts":"Pace on long putts","Speed control":"Pace on long putts"})[answers.miss];
   if(goal){
     f.change=goal;
     if(f.keep===goal)delete f.keep;
   }
 }
 function syncShape(){
   if(id!=="putter")return;
   const shape=putterShape(answers.baseline);
   if(shape)answers.feedback.shape=shape;
   else if(answers.baseline!==other)delete answers.feedback.shape;
   syncGoal();
 }
 syncShape();
 const session=answers,original=list.slice();
 let planned=id==="wedges"&&(!saved||!!saved.setup);
 let active;
 const scorecards=new Map();
 let exactTests=!saved||saved.exactTests===true;
 function rebuild(){
   if(!planned)return;
   const plan=session.setup=cleanPlan(session.setup);
   const selected=fitting(plan);
   session.scope=selected.length&&!problem(plan)?brief(plan):"";
   if(!selected.includes(active))active=selected[0];
   const shot=original.find(q=>q.id==="shots");
   const steps=selected.flatMap(role=>{
     const old=session[role]||{};
     const baseline=options.includes(old.baseline)?old.baseline:"";
     const skip=Object.keys(uses).filter(k=>Array.isArray(old.skip)&&old.skip.includes(k)).slice(0,4);
     const opts=shotChoices({skip}),shots=opts.includes(old.shots)?old.shots:"";
     const play=cleanPlay({...old,baseline,skip,shots});
     if(!shots)delete play.results;
     session[role]={baseline,skip,play,handedness:session.handedness,shots,
       feedback:baseline===none?{}:clean(id,old.feedback),
       sole:baseline===none?{}:cleanSole({...old,baseline,handedness:session.handedness})};
     return [{...shot,opts,role,q:"Which shots matter most with your "+role+"?"}];
   });
   const models=selected.map(role=>({id:"baseline",role,q:"Current "+role+" model",opts:options}));
   session.distances=distances(session);
   session.yards=true;
   list.splice(0,list.length,...original.slice(0,2),{id:"scope",q:"Which wedges are you fitting?",opts:[]},...models,...steps,...original.filter(q=>["conditions","delivery"].includes(q.id)||q.id==="bunker"&&selected.some(k=>!session[k].skip.includes("sand"))),{id:"yards",q:"Full-shot distances",opts:[]});
   review=list.length;results=review+1;
 }
 if(planned){
   session.distances=saved?.distances;
   session.setup=cleanPlan(saved?.setup);
   for(const k of fitting(session.setup))session[k]=saved[k];
   rebuild();
 }
 function record(q){return q?.role?session[q.role]:session}
 function profile(slot=active){
   const pw=session.setup.PW;
   const loft=pw.state==="Skip"||!pw.loft?"Not sure":pw.loft<44?"Under 44°":pw.loft<=46?"44–46°":"47° or more";
   const desired=targets(session.setup,slot),available=availableLofts(session);
   const valid=desired.filter(n=>available.has(n));
   return {...session,...session[slot],role:slot,targetLofts:valid.length?valid:desired,loft};
 }
 let index=saved?list.findIndex(q=>!record(q)[q.id]):0;
 if(index<0)index=results;
 if(draft){
   index=Math.min(draft.step,review,index);
   saved=null;
 }
 trackDraft(root,id,()=>index===results||saved?null:{step:index,answers:session});
 let editing=false,previous,returnTo;
 // Older saved wedge reports have no brand choice. Preserve the other answers.
 let legacy=!!saved&&id==="wedges"&&!answers.brandMode&&list.every(q=>q.id==="brandMode"||answers[q.id]);
 const count=n=>String(n).padStart(2,'0');
 function report(answers){
  const empty=answers.baseline===none;
  const known=!empty&&answers.baseline!==other;
  if(id==="ball")answers.currentBall=known?answers.baseline:"Other / not sure";
  if(id==="wedges"&&answers.role&&!wedgePicks(answers).length){
    return {models:[],lead:"Review "+answers.role+" loft or brands",html:`<div id="ironReviewPanel"><div class="ironHero"><h1 tabindex="-1">No listed ${answers.role} match</h1><p>No graded grind covers ${answers.targetLofts.map(n=>n+"°").join(" / ")} with this hand and brand selection. Go back to edit your target loft or brands.</p></div></div>`};
  }
  let {models,reason,test,extra,warning}=guide(id,answers);
  if(warning)models=models.map(m=>({...m,unscored:true})).sort((a,b)=>a.model.localeCompare(b.model));
  const [lead,...others]=models;
  const task=firstTest(id,answers);
  if(empty)extra=extra.replace("Keep your putter if another head does not improve starts or pace.","Start with the head that gives you the most repeatable starts and pace.").replace("Measure your current wedge distances first.","Measure your shortest iron first.");
  const current=id==="wedges"?currentWedge(answers):answers.baseline;
  const own=models.find(m=>m.model===current&&(id!=="wedges"||isCurrentBuild(answers,m.model)));
  let reference=own;
  const maker=pool.find(b=>answers.baseline.startsWith(b+" "));
  if(!own&&known&&maker){
    const scope={...answers,brands:[maker],brandMode:modes[3][0]};
    if(id==="wedges"&&answers.role)delete scope.targetLofts;
    reference=guide(id,scope).models.find(m=>m.model===current);
  }
  if(id==="putter"&&!empty){
    const shape=answers.feedback.shape;
    if(shape&&shape!=="Not sure"){
      reference={...reference,model:answers.baseline,factors:{...reference?.factors,Shape:{value:shape}}};
    }
  }
  if(own)own.current=true;
  if(own)own.why="You already use this model. "+own.why.replace("You already play this ball. Keep it as the baseline. ","");
  const heading=empty?"Establish a baseline":known?answers.baseline:"Your current equipment";
  const advice=warning?"":empty?"Use the first option as a reference and repeat the same test with each alternative.":plan(id,answers.feedback,id!=="putter");
  const feedbackLine=empty?"":summary(answers.feedback);
  const hiddenTie=id==="wedges"&&!own&&reference&&eligibleBrands(answers,pool).includes(maker)&&reference.score===lead.score;
  const signals=id==="putter"?Object.keys(lead.factors).filter(k=>lead.factors[k].weight!=null):[];
  const openFit=id==="putter"&&!signals.length;
  const groups=id==="ball"?spinTests(answers,eligibleBrands(answers,pool)):[];
  const identitySource=id==="ball"&&Object.hasOwn(ballReferences,answers.baseline)?ballReferences[answers.baseline]:null;
  const ballControl=id==="ball"&&lead.unscored&&reference?"Your answers leave the measured traits open. Keep your current ball as the control until another one performs better in your test.":identitySource?"We verified your model, but we don’t have comparable full-game data for this version. Use it as your control.":id==="ball"&&testBallNames.includes(answers.baseline)?"This edition is a separate pitch-test reference. Its full-game fit is unknown. Compare it on your own shots.":id==="ball"&&known&&!own?
    !reference?"Your current ball isn’t in the scored catalog. Use it as a control on the same shots.":
    reference.score>=lead.score?"Your current ball matches or exceeds the top modeled fit among your choices. It stays outside your filters. Keep it unless repeat tests show an advantage.":
    "Your current ball is outside your filters. Test it against the leading option before switching.":"";
  const verdict=empty?"":warning?"This shortlist doesn’t establish an upgrade for your priority.":ballControl||(own&&models.length===1?"Only your model matches these filters. Widen the search before deciding whether to replace it.":openFit&&!empty?"You left the fitting preferences open. Use your putter as the control until a test shows a repeatable gain.":hiddenTie?"Your wedge ties the top match. Your shot priorities set the test order. Keep yours unless another wedge wins the same test.":own&&own.score===lead.score?"Your current model is already a top match. Keep it unless a challenger improves your results.":own?"Your current model ranks #"+(1+models.findIndex(m=>m.score===own.score))+" in this comparison. Use it as the control.":known?"Use this as your control. It’s outside this shortlist, so there’s no direct ranking for it.":"");
  const trial=empty?test.replace("Alternate with your current putter","Alternate two demo putters").replace(/Use your current ball as the control./,"").replace("Use your current size","Use your usual size"):test;
  if(!task[1])task[1]=trial;
  if(empty)for(const m of models)for(const k of ["why","risk","drill"])m[k]=m[k].replaceAll("your current wedge","another wedge").replaceAll("your current putter","another putter").replaceAll("your usual ball","another ball").replaceAll("your usual glove","another glove");
  const tied=lead.score!=null?others.filter(m=>m.score===lead.score):[];
  const wedgeNote=id==="wedges"&&answers.role?"Showing compatible ranked grinds for this slot. The numbers show test order. Equal priorities share a rank when points tie. Kirkland wedges are sold together as a set.":id==="wedges"?`Comparing ${eligibleBrands(answers,pool).join(", ")}. ${models.length===1?"Only one fixed set is available for this brand.":eligibleBrands(answers,pool).length===1?models.length+" grinds from your chosen brand.":models.length>eligibleBrands(answers,pool).length?"One per brand plus a separate option for your requested shot.":"One option per brand."} ${models.length>1?"Ordered by shot type, delivery and conditions. Fixed sets also depend on loft gaps. Equal matches appear alphabetically.":""} Confirm with your own shots.`:"";
  const field=eligibleBrands(answers,pool);
  const tiedModels=[lead,...tied].map(m=>m.model);
  const limit=warning?"The models below are references only.":lead.unscored&&models.length>1?"Compare two models on the same shots before deciding.":id==="ball"&&models.length===1?"Only one tested ball matches your filters. Widen your brand selection to compare.":models.length===1?"Only one option matches your filters. Widen your brand selection for a comparison.":tied.length===others.length?"These options are tied on the information available. Use the first test to separate them.":tied.length?"The first "+tiedModels.length+" options are equally good starting points.":"Start with this option, then compare the next closest fit.";
  const caveat=({
    putter:answers.evidence==="Gate or measured data"?"You checked the start line. Verify the suggested neck at your playing length.":"A measured start line would make this comparison more reliable.",
    ball:answers.priority==="Feel"&&answers.feel==="No preference"?"You ranked feel first but left it open. Choose a firmness to include feel in the ranking.":"Test the same edition if possible. A shared name can span several generations.",
    wedges:answers.loft==="Not sure"?"Confirm your pitching wedge loft before choosing gaps.":"Check carry gaps and available lofts before choosing your set.",
    fairway:answers.gap==="Not sure"?"Measure the two clubs either side of the gap first.":"Use actual carry distances to choose loft.",
    bags:"Weights and pocket counts reflect the linked versions. Compare the bags fully loaded.",
    gloves:"Confirm fit and grip with the hand you selected.",
    apparel:"These are men’s shoe references. Sole type is a starting point. Fit and comfort need an in-person check."
  })[id];
  const savedTitle=warning?"Review brand filters":lead.unscored?"Open ball comparison":tied.length?(tiedModels.length>3?tiedModels.length+" equal matches":"Tied · "+tiedModels.join(" / ")):lead.model;
  const titleLine=warning?"Review your brand filters":lead.unscored?"Compare without a ranking":tied.length?tiedModels.length>2?tiedModels.length+" options to compare":tiedModels.join(" and "):lead.model;
  function tieBreak(){
    switch(id){
     case "bags":return "Pack the same clubs and layers in both bags. Compare how easily your grips slide past one another and whether you can reach your gear.";
     case "apparel":return "Try both in the same socks. Compare heel lift on a slope, traction through a turn and pressure after walking.";
     case "fairway":return lead.profile===tied[0].profile?"Both match the same club shape. Test similar lofts from your usual lie and compare the carry of your less centered strikes.":"Compare the wood and hybrid at similar lofts. Check which fills your gap more often from your usual lie.";
     case "gloves":return "Try both with the same grip. Check fingertip space, palm bunching and wear after practice.";
     case "ball":return "The overall ratings are level. Alternate these balls on the same shots and compare "+answers.priority.toLowerCase()+" first.";
     case "wedges":return "Test the same loft from your usual lie. Compare your typical miss and how the sole moves through the turf.";
    }
  }
  const leadText=warning|| (lead.unscored?"Your answers don’t separate these balls on measured performance. Browse alphabetically or edit your answers to choose a flight, spin or feel preference.":tied.length?tiedModels.length>2?"Your answers leave several options level. Open the model rows to compare their tradeoffs.":tieBreak():lead.why);
  const longRead=id==="fairway"?(()=>{
    const group=[lead,...tied];
    const same=group.every(m=>m.profile===lead.profile);
    const first=same?(lead.profile==="Hybrid"?"Start with a hybrid":"Start with a fairway wood"):"Test both shapes";
    const action=answers.gap==="Under 15 yd"?"Check for overlap first":answers.gap==="Not sure"?"Measure the gap first":first;
    const note=answers.gap==="Under 15 yd"?"With less than 15 yards between clubs, a new one needs to earn a place through a better lie or landing angle.":
      answers.gap==="Not sure"?"Record the typical carry of the clubs on either side before choosing a loft.":
      same?"Compare the top picks from your usual lie and keep the one that fills the gap most consistently.":"Use similar lofts and alternate shots from your usual lie.";
    return `<div class="longRead"><div class="eyebrow">Your fitting plan</div><h2>${action}</h2><p>${note}</p>
     <dl>${[["Carry gap",answers.gap],["Usual lie",answers.lie],["Flight",answers.flight]].map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join("")}</dl></div>`;
  })():"";
  if(id==="wedges")return {models,reference,task,lead:decision(answers).title,html:wedgeLayout({a:answers,reference,models,titleLine,tied,heading,verdict,feedbackLine,advice,extra,reason,wedgeNote})};
  const {title:nextStep,basis}=ownership(id,answers,{lead,own,reference,warning,openFit,only:models.length===1});
  const pair=id==="putter"?putterTrial(answers,models):null;
  if(id==="putter")return {models,reference,trialModel:pair?.alt.model,lead:savedTitle,html:`<div id="ironReviewPanel" class="putterReport">
    <style>
    #ironRoot .putterReport{--ink:#233f34;--rule:#d6ded7;color:var(--ink);overflow-wrap:anywhere}
    .putterReport .report100Hero{display:grid;grid-template-columns:1.55fr 1fr;gap:24px;align-items:end;border-bottom:1px solid var(--rule);padding:22px 0}
    #ironRoot .putterReport h1{font:400 clamp(34px,4vw,46px)/1.05 Georgia,serif;letter-spacing:-.035em;margin:8px 0 12px}
    #ironRoot .putterReport h2{font:400 clamp(25px,3vw,34px)/1.12 Georgia,serif;margin:7px 0 12px}
    #ironRoot .putterReport p{font:400 15px/1.55 system-ui;color:#45584f;margin:6px 0 12px}
    .putterReport .report100Lead{border-left:1px solid var(--rule);padding-left:24px}
    .putterReport .report100Lead strong{display:block;font:400 28px/1.15 Georgia,serif;margin:6px 0}
    .putterReport .report100Signal{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;background:#f7f9f5;padding:18px;border:1px solid var(--rule);margin:18px 0}
    .putterReport .report100Signal b{display:block;font:600 15px/1.4 system-ui;margin-top:5px}
    .putterReport .putterTabs{display:flex;flex-wrap:wrap;gap:6px;margin:15px 0}
    #ironRoot .putterTabs button{padding:10px 14px;min-height:42px;border-radius:25px;border:1px solid var(--rule);background:white;color:var(--ink);font:600 13px system-ui;cursor:pointer}
    #ironRoot .putterTabs button[aria-pressed=true]{background:var(--ink);color:white}
    .putterReport .report100Read{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:16px 0 5px}
    .putterReport .report100Read section{border-top:1px solid var(--rule);padding-top:12px}
    .putterReport .putterMetric{display:grid;grid-template-columns:1fr 1.4fr 1fr;gap:6px;align-items:center;padding:9px 0;border-bottom:1px solid var(--rule);font:13px/1.4 system-ui}
    .putterReport .putterMetric strong{text-align:right}
    @media(max-width:680px){
     .putterReport .report100Hero,.putterReport .report100Read{grid-template-columns:1fr;gap:10px}
     .putterReport .report100Lead{padding-left:14px;border-left:3px solid var(--ink)}
     .putterReport .report100Signal{grid-template-columns:1fr;gap:8px;padding:14px}
     .putterReport .report100Signal div{display:flex;align-items:center;justify-content:space-between;gap:10px}
     .putterReport .report100Signal b{margin:0;text-align:right}
    }
    </style>
    <div class="report100Hero"><div><div class="eyebrow">Personalized putter fit</div><h1 tabindex="-1">Your FORM report.</h1><p>${reason}</p></div>
    <div class="report100Lead"><div class="eyebrow">${tied.length?"Equal matches":"First to test"}</div><strong>${titleLine}</strong><p>${limit}</p></div></div>
    <div class="report100Signal"><div><span class="eyebrow">Eligible putters</span><b>${models.length}</b></div><div><span class="eyebrow">Start line</span><b>${answers.start}</b></div><div><span class="eyebrow">Long putts</span><b>${answers.pace}</b></div></div>
    <div class="report100Read" data-putter-plan>
      <section><div class="eyebrow">What shaped the order</div><h2>${openFit?"Open comparison":signals.join(" · ")}</h2>
      <p>${openFit?"No stroke, shape, aim or feel preference separates these heads. The list is alphabetical.":signals.length===1?"Only one trait went into this comparison. Use the test to check the rest.":"Only the listed traits affect the order. Your main concern sets the test below."}</p>
      <p>${caveat}</p></section>
      <section><div class="eyebrow">Your first test</div><h2>${putterTask(answers).title}</h2><p>${trial}</p></section>
    </div>
    <section class="reportBlock"><div class="eyebrow">Your fitting read</div><h2>How the options differ</h2>${models.length>1?`<p>${pair?.note||putterContrast(models)}</p>`:""}<p>${extra}</p></section>
    <section class="reportBlock"><div data-explorer></div></section>
    <section class="reportBlock currentIron" data-decision="${nextStep}" data-basis="${basis}"><div class="eyebrow">${empty?"Your first test":"Keep or change?"}</div><h2>${heading}</h2>${feedbackLine?`<p class="fine">${feedbackLine}</p>`:""}<ul class="fitSteps">${[verdict,advice].filter(Boolean).map(t=>`<li>${t}</li>`).join("")}</ul>${identitySource?`<p class="fine"><a data-model-identity href="${identitySource}" target="_blank" rel="noopener noreferrer">View your ball on the manufacturer’s site ↗</a></p>`:""}<div data-reference></div></section>
    </div>`};
  return {models,reference,task,groups,lead:savedTitle,html:`<div id="ironReviewPanel">
    <div class="ironHero"><div class="eyebrow">${title} ${id==="ball"?"· 2025 full-game test ":""}· ${warning?"Limited selection":tied.length?"Equal matches":models.length===1?"Option to test":"First to test"}</div>
    <h1 tabindex="-1">${titleLine}</h1><p>${leadText}</p><p class="fine">${models.length} ${models.length===1?"option":"options"} · ${field.length} ${field.length===1?"brand":"brands"}</p></div>
    ${id==="ball"?spinPanel(groups,answers.baseline):""}
    ${longRead}
    <section class="reportBlock"><div class="eyebrow">Your fit story</div><h2>${warning||lead.unscored?"What to check":tied.length?"What separates the options":"Why this fits"}</h2><p>${warning?reason.slice(warning.length).trim():reason}</p><p>${extra}</p><div><b>What to do next</b><ul class="fitSteps"><li>${limit}</li><li>${caveat}</li></ul></div></section>
    <section class="reportBlock currentIron" data-decision="${nextStep}" data-basis="${basis}"><div class="eyebrow">${empty?"Your first test":"Keep or change?"}</div><h2>${heading}</h2>${feedbackLine?`<p class="fine">${feedbackLine}</p>`:""}<ul class="fitSteps">${[verdict,advice].filter(Boolean).map(t=>`<li>${t}</li>`).join("")}</ul>${identitySource?`<p class="fine"><a data-model-identity href="${identitySource}" target="_blank" rel="noopener noreferrer">View your ball on the manufacturer’s site ↗</a></p>`:""}<div data-reference></div></section>
    <section class="reportBlock"><div data-explorer></div>
    <p class="fine">${wedgeNote||("Comparing "+eligibleBrands(answers,pool).join(", ")+". "+(id==="ball"?"Robot test bands are relative to all 62 balls. Brand filters only change the shortlist.":"These are suggestions to test based on your answers and the available models. Check sizing and availability."))}</p></section></div>`};
 }
 function buttons(key,label,opts,selected,disabled){
   return `<div role="group" aria-label="${label}" style="margin-top:20px"><h2>${label}</h2>
   <div class="options">${opts.map(v=>`<button type="button" class="opt${selected===v?" on":""}" data-putt="${key}" value="${v}" aria-pressed="${selected===v}" ${disabled===v?'disabled style="opacity:.42"':""}>${v==="Not sure"&&key==="aim"?"No preference":v}</button>`).join("")}</div></div>`;
 }
 function currentPutter(){
   if(!answers.baseline||answers.baseline===none)return "";
   const f=answers.feedback,options=choices("putter");
   const shape=answers.baseline===other?buttons("shape","What shape is your current putter?",options.shape,f.shape):
     f.shape?`<p class="fine">Current shape · ${f.shape}</p>`:
     '<p class="fine">This series includes multiple head shapes. Choose a specific model if listed, or continue without a shape assumption.</p>';
   return shape+buttons("impact","How does it feel at impact? (optional)",options.impact,f.impact);
 }
 function copyOptions(q,club){
   if(!q?.role||club[q.id])return "";
   const keys=fitting(session.setup);
   const models=q.id==="baseline";
   const sources=keys.slice(0,keys.indexOf(q.role)).filter(k=>models?session[k].baseline&&session[k].baseline!==none:q.opts.includes(session[k].shots));
   if(!sources.length)return "";
   return `<div class="feedbackOptions">${sources.map(k=>`<button type="button" data-copy-club="${k}" style="min-height:44px">Copy from ${k}</button>`).join("")}</div>
    <p class="fine">${models?"Copies the model, shots you use and shot patterns. Enter loft, grind, bounce and distances separately.":"Copies compatible priorities and answers. Review them for your "+q.role+"."}</p>`;
 }
 function usage(role,club){
   if(!club.baseline)return "";
   const active=activeShots(club);
   return `<fieldset style="border:0;padding:0;margin:18px 0;min-width:0"><legend>Which shots do you play with your ${role}?</legend>
    <p class="fine">Tap a shot to leave it out of this fitting and clear its details. Keep at least one.</p>
    <div class="feedbackOptions">${Object.entries(uses).map(([key,label])=>`<button type="button" data-use-shot="${key}" style="min-height:44px" aria-pressed="${active.includes(key)}" ${active.length===1&&active.includes(key)?"disabled":""}>${active.includes(key)?"✓ ":""}${label}</button>`).join("")}</div></fieldset>`;
 }
 function render(focus){
   const q=list[index],done=index===results,check=index===review;
   const grid=q?.role&&q.id==="baseline";
   const detail=grid?q.role:null;
   const answers=done&&planned?profile():record(q);
   if(done&&!saved)clearDraft(id);
   if(q?.role)answers.handedness=session.handedness;
   const output=done?report(answers):null;
   const side=answers.handedness==="Left-handed"?["left","right"]:["right","left"];
   const optionText=(v,key=q.id,entry=answers)=>key==="yards"?distanceSummary(session):key==="shots"&&planned&&check?[v,playSummary(entry)].filter(Boolean).join(" · "):key==="preferences"?preferences.map(x=>answers[x.id]).filter(x=>!["Not sure","No preference"].includes(x)).join(" · ")||"Open to suggestions":check&&key==="miss"&&id==="putter"?[v,answers.feedback.keep&&"Works best · "+answers.feedback.keep].filter(Boolean).join(" · "):key==="baseline"?[v,entry.skip?.length&&"Not used for "+entry.skip.map(k=>uses[k]).join(", "),id==="wedges"&&soleSummary(entry),summary(id==="putter"?{shape:entry.feedback.shape,impact:entry.feedback.impact}:entry.feedback)].filter(Boolean).join(" · "):key==="start"&&["Push","Pull"].includes(v)?v+" · starts "+side[Number(v==="Pull")]:v;
   const hints={
    contact:"Think about the strike itself. You can describe direction separately.",
    miss:id==="fairway"?"Think about where shots finish, even when contact feels clean.":"",
    handedness:"Choose the hand you play with.",
    start:"Think about the first foot of roll, before the break.",
    evidence:"Choose your best source. It’s fine if you haven’t measured it.",
    stroke:"Use your usual putting stroke. If you haven’t checked it, choose Not sure.",
    gap:"Compare typical carry distances, excluding rollout.",
    delivery:"Think about the depth of the divot you usually take.",
    loft:"Use the loft stamped on the club or listed in its specifications.",
    driverSpin:"Use a monitor reading if available. Choose No idea if you’re unsure. A guess carries less weight.",
    speed:id==="ball"?"Choose your usual swing speed. FORM uses the nearest test group for your range.":"Use a normal swing, excluding your fastest attempts.",
    rain:"Think about rounds you finish in wet conditions.",
    side:"Pick the hand you wear the glove on.",
    width:"Think about pressure points after walking several holes."
   };
   const body=done?output.html:check?`<div class="eyebrow">Review My Answers</div><h1 tabindex="-1">Review your answers</h1>
   <p class="lead">Edit any answer before generating your fit.</p>
   ${planned&&scopeWarning(session.setup,availableLofts(session))?'<p role="status">'+scopeWarning(session.setup,availableLofts(session))+'</p>':""}
   <div class="reviewGrid">${list.map((x,i)=>`<div class="reviewGroup"><div class="reviewHead"><span>${x.q}</span><button class="edit" data-edit="${i}" aria-label="Edit ${x.q}">Edit</button></div><b>${optionText(record(x)[x.id],x.id,record(x))}${x.id==="brandMode"&&answers.brands.length?" · "+answers.brands.join(", "):""}</b></div>`).join("")}</div>`:grid?
   modelStep(session.setup,[none,other,...options.slice(0,-2)],session,detail,editing,copyOptions(q,answers))+usage(detail,answers)+
   (answers.baseline&&answers.baseline!==none?soleForm(answers).replace("Your wedge · Optional",slots[detail]+" wedge · "+detail+" · "+session[detail].baseline+" · Optional"):"")
   :q.id==="yards"?yardageForm(session):q.id==="scope"?scopeForm(session.setup,availableLofts(session)):q.id==="preferences"? `<h1 tabindex="-1">${q.q}</h1>
   <p class="lead">Optional · Leave these open to use your feedback and putting tendencies.</p>
   ${preferences.map(({id:key,opts})=>buttons(key,({aim:"Alignment",head:"Preferred look for your next putter",feel:"Preferred feel"})[key],opts,answers[key])).join("")}`:q.id==="baseline"?
   `<h1 tabindex="-1">${q.q}</h1><p class="lead">Your current equipment can be from any brand. Choose Other / not sure if your model isn’t listed.</p>
   <label>Current model<select id="baseline"><option value="">Select a model</option>${[none,other,...options.slice(0,-2)].map(v=>`<option ${v===answers.baseline?"selected":""}>${v}</option>`).join("")}</select></label>
   ${id==="wedges"&&answers.baseline&&answers.baseline!==none?soleForm(answers):""}
   ${id==="putter"?currentPutter():feedback(id,answers.feedback,!answers.baseline||answers.baseline===none)}`:q.id==="brandMode"?brandQuestion(q,answers,pool):
   `<div class="eyebrow">${q.id==="handedness"?"Golfer DNA":title}</div><h1 tabindex="-1">${q.q}</h1>
   <p class="lead">${hints[q.id]||(index===0?fitSchemas[id]?.intro:"")||"Choose the closest match for a typical round."}</p>
   ${copyOptions(q,answers)}<div class="options">${q.opts.map((v,i)=>`<button class="opt${answers[q.id]===v?" on":""}" aria-pressed="${answers[q.id]===v}" data-index="${i}">${optionText(v)}</button>`).join("")}</div>`;
   const play=q?.role&&q.id==="shots"?playQuestions(answers,q.role):"";
   const strength=id==="putter"&&q?.id==="miss"&&answers.baseline!==none?
     buttons("keep","What works best with your current putter? (optional)",choices("putter").keep,answers.feedback.keep,answers.feedback.change):"";
   const n=Math.min(index+1,results);
   root.classList.toggle("formRead",done);
   root.innerHTML=`<div class="topline"><div class="progressWrap"><div class="progress"><i style="width:${100*n/results}%"></i></div><div class="stepCount">${count(n)} / ${count(results)}</div></div><div class="headerMeta">${title}</div></div>
   <div class="fitStage"><main class="mainPane"><section class="step" id="${check?"step9":done?"results":"step"+n}"><div class="openingQuestion">${body}${play}${strength}</div></section>
   <div class="flowNav"><button class="btn ghost" id="back">← ${index||editing?"Back":"All fittings"}</button>
   <button class="btn primary" id="forward" ${q&&(q.id==="brandMode"?!eligibleBrands(answers,pool).length:!answers[q.id])?"disabled":""}>${editing?"Save changes":check?"Generate My Fit →":done?"Start over":"Continue →"}</button></div></main></div>`;

   if(q?.role&&q.id==="shots"){
     syncSecond(root,answers);
     for(const el of root.querySelectorAll('[data-play="results"]'))el.disabled=!answers.shots;
   }
   if(q?.id==="yards")bindYards(root,session);
   if(q?.id==="scope"){
    for(const control of root.querySelectorAll("[data-loft]"))control.onchange=()=>{
     const {loft}=control.dataset;
     session.setup[loft].loft=Number(control.value);
     rebuild();
     render('[data-loft="'+loft+'"]');
    };
   }
   if(grid){
    for(const menu of root.querySelectorAll("[data-current-wedge]")){
     const k=menu.dataset.currentWedge,club=session[k];
     modelFinder(menu.closest("label"),options.slice(0,-2),name=>{
       menu.value=name;
       menu.dispatchEvent(new Event("change"));
     });
     menu.onchange=()=>{
       if(club.baseline!==menu.value){
         club.baseline=menu.value;
         club.sole={};club.feedback={};delete session.distances[k];
         club.play={second:club.play?.second,spin:club.play?.spin,chip:club.play?.chip};
       }
       render('[data-current-wedge="'+k+'"]');
     };
    }
    if(detail){
     const club=session[detail];
     bindPatterns(root,club);
     for(const control of root.querySelectorAll("[data-sole]"))control.onchange=()=>{
      const key=control.dataset.sole;
      const previous=club.sole[key];
      const changedSpec=["stamp","loft","bounce","grind"].includes(key)&&previous&&previous!==control.value;
      if(changedSpec){
        delete session.distances[detail];
        club.play={second:club.play?.second,spin:club.play?.spin,chip:club.play?.chip};
        club.feedback={};
        club.sole=Object.fromEntries(Object.entries(club.sole).filter(([k])=>["loft","bounce","grind","stamp"].includes(k)));
      }
      club.sole=cleanSole({...club,sole:{...club.sole,[key]:control.value}});
      if(changedSpec){
        render('[data-sole="'+key+'"]');
        root.querySelector(".soleFields .fine").textContent="Setup changed. Recheck contact, results and distances for "+detail+".";
        return;
      }
      if(key==="stamp")render('[data-sole="stamp"]');
     };

    }
   }
   if(!grid&&q?.id==="baseline"){
    const menu=root.querySelector("#baseline");
    modelFinder(menu.closest("label"),options.slice(0,-2),name=>{
      if(menu.value===name){menu.focus();return}
      menu.value=name;
      menu.dispatchEvent(new Event("change"));
    });
    menu.onchange=e=>{
      if(answers.baseline===e.target.value)return;
      answers.baseline=e.target.value;
      if(id==="wedges"){delete answers.legacyGrind;answers.sole={}}
      answers.feedback={};
      syncShape();
      render("#baseline");
    };
    for(const control of root.querySelectorAll("[data-sole]"))control.onchange=()=>{
     const key=control.dataset.sole;
     answers.sole={...answers.sole,[key]:control.value};
     answers.sole=cleanSole(answers);
     if(key==="stamp"){
       delete answers.legacyGrind;
       render('[data-sole="stamp"]');
     }
    };
    if(id==="wedges")bindPatterns(root,answers);
    if(id!=="putter")bindFeedback(root,answers.feedback);
   }
   if(!done)scorecards.clear();
   if(done&&output.models.length&&["wedges","putter","fairway","ball"].includes(id)){
     const host=planned&&scorecards.get(active)||document.createElement("div");
     if(planned)scorecards.set(active,host);
     host.dataset.clubTest=id;
     root.querySelector(".currentIron").after(host);
     const names=output.models.map(m=>m.model);
     if(output.trialModel)names.splice(1,0,...names.splice(names.indexOf(output.trialModel),1));
     if(id==="ball")names.push(...output.groups.flatMap(g=>g.rows.map(row=>row.name)));
     const reference=answers.baseline===none?names[0]:answers.baseline===other?(id==="ball"?"My current ball":"My current club"):id==="wedges"?currentWedge(answers):answers.baseline;
     const trial=id==="fairway"?testPriority(id,output.models,answers):null;
     const matches=[names[0],reference,...names.slice(1)];
     mountField(host,id,id==="wedges"?matches.map(wedgeFamily):matches,null,trial);
     const goal=id==="putter"?putterTask(answers).goal:firstTest(id,answers)[0];
     const label=name=>id==="wedges"&&answers.role?answers.role+" · "+name:name;
     if(planned&&exactTests){
       const builds=wedgeTests(answers,output.models);
       const control=answers.baseline===none?builds.choices[0]:builds.reference;
       mountTest(host,id,control,builds.choices,goal,answers.skip);
     }else mountTest(host,id,label(reference),(trial?.order||names).map(label),goal,answers.skip);
   }
   if(done&&output.models.length){
     const gate=isolateMiss(id,answers);
     const shot=id==="wedges"?shotEvidence(answers,cleanSole(answers)):null;
     const check=id==="fairway"?[fairwayCheck(answers),gate?.check].filter(Boolean).join(" "):gate?gate.check:id==="putter"?putterTask(answers).action:
      shot?.drill||output.task[1];
     const hero=root.querySelector(".ironHero,.report100Hero");
     hero.dataset.firstCheckText=check;
     hero.dataset.trial=techniqueTrial(id,answers,shot?.firstIssue);
   }
   if(done&&output.models.length)compareCurrent(root.querySelector("[data-reference]"),output.reference,output.models,id,output.task,answers.feedback,isolateMiss(id,answers));
   if(done&&id==="wedges"&&output.models.length)wedgeTable(root.querySelector("[data-explorer]"),output.models,answers,output.task,output.reference);
   else if(done)explorer(root.querySelector("[data-explorer]"),output.models,id,output.task);
   if(done&&planned){
    const clubs=fitting(session.setup);
    const reads=Object.fromEntries(clubs.map(k=>{
      const a=profile(k),models=wedgePicks(a),choice=decision(a);
      const tied=models.filter(m=>testOrder(m,models[0])===0);
      const test=!models.length?"Review loft or brands":tied.length>1?tied.length+" tied options":models[0].model;
      return [k,{title:choice.title,test,blocked:!models.length}];
    }));
    root.querySelector(".ironHero").insertAdjacentHTML("beforebegin",planBar(session.setup,active,reads,gapRead(session).pairs));
    const data={setup:session.setup,exactTests,distances:distances(session),handedness:session.handedness,brands:session.brands,brandMode:session.brandMode};
    for(const key of ["conditions","delivery","bunker","gapping",...clubs])data[key]=session[key];
    saveReport(root,id,title,data,clubs.join(" + ")+" · "+(clubs.length===1?output.lead:"Wedge fitting"),!saved,clubs.map(k=>k+" · "+reads[k].test));
    saved=data;
   }else if(done)saveReport(root,id,title,answers,output.lead,!saved,[output.models[0]?.model,output.trialModel,...output.models.slice(1).map(x=>x.model)]);
   if(focus){root.querySelector(focus).focus({preventScroll:true});return}
   if(check&&returnTo!=null){
     const b=root.querySelector('[data-edit="'+returnTo+'"]');
     returnTo=null;
     b.focus({preventScroll:true});b.closest('.reviewGroup').scrollIntoView({block:"center"});return;
   }
   root.querySelector('h1').focus({preventScroll:true});
   window.scrollTo(0,0);
 }
 root.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.dataset.copyClub||b.dataset.useShot){
     const q=list[index],club=record(q);
     if(b.dataset.copyClub){
       const source=session[b.dataset.copyClub];
       if(q.id==="baseline")Object.assign(club,copyWedge(source));
       else{
        club.shots=source.shots;
        club.play=cleanPlay({...club,play:source.play});
        if(source.baseline===none||club.baseline===none)delete club.play.results;
       }
     }else{
       const key=b.dataset.useShot;
       club.skip=club.skip.includes(key)?club.skip.filter(x=>x!==key):[...club.skip,key];
       if(key==="sand"&&fitting(session.setup).every(k=>session[k].skip.includes("sand")))delete session.bunker;
     }
     rebuild();
     render(b.dataset.useShot?'[data-use-shot="'+b.dataset.useShot+'"]':q.id==="baseline"?'[data-current-wedge="'+q.role+'"]':'.opt.on');
     return;
   }
   if(b.dataset.play){
     const club=record(list[index]),key=b.dataset.play;
     if(club.play[key]===b.value)delete club.play[key];else club.play[key]=b.value;
     for(const control of root.querySelectorAll('[data-play="'+key+'"]'))control.setAttribute("aria-pressed",String(club.play[key]===control.value));
     return;
   }
   if(b.dataset.slot){
     const k=b.dataset.slot;
     if(session.setup[k].state===b.value)return;
     delete session.distances[k];
     session.setup[k]={state:b.value,loft:0};
     rebuild();
     render('[data-slot="'+k+'"][value="'+b.value+'"]');
     return;
   }
   if(b.dataset.reportSlot){
     active=b.dataset.reportSlot;
     render('[data-report-slot="'+active+'"]');
     root.querySelector('[data-report-slot="'+active+'"]').scrollIntoView({block:"nearest"});
     return;
   }
   if(b.dataset.mode!=null){
     const name=modes[b.dataset.mode][0];
     if(answers.brandMode!==name){answers.brandMode=name;answers.brands=[]}
     render('[data-mode="'+b.dataset.mode+'"]');return;
   }
   if(b.dataset.brand!=null){
     const name=pool[b.dataset.brand],picks=answers.brands;
     answers.brands=answers.brandMode===modes[3][0]?[name]:picks.includes(name)?picks.filter(x=>x!==name):[...picks,name];
     render('[data-brand="'+b.dataset.brand+'"]');return;
   }
   if(b.dataset.putt){
     const key=b.dataset.putt;
     const target=preferences.some(q=>q.id===key)?answers:answers.feedback;
     if(target!==answers&&target[key]===b.value)delete target[key];
     else target[key]=b.value;
     render('[data-putt="'+key+'"][value="'+b.value+'"]');
     return;
   }
   if(b.dataset.index!=null){
     const q=list[index];
     const next=q.opts[Number(b.dataset.index)];
     if(q.role&&q.id==="shots"&&record(q).shots!==next){
       if(next==="All-around versatility"||record(q).shots==="All-around versatility")delete record(q).play.second;
       delete record(q).play.results;
       root.querySelectorAll('[data-play="results"]').forEach(el=>el.disabled=false);
       root.querySelectorAll('[data-play="results"]').forEach(el=>el.setAttribute("aria-pressed","false"));
     }
     record(q)[q.id]=next;
     if(q.role&&q.id==="shots"){
       syncSecond(root,record(q));
       const copy=root.querySelector("[data-copy-club]")?.parentElement;
       if(copy){copy.nextElementSibling.remove();copy.remove()}
     }
     if(id==="wedges"&&q.id==="handedness"){if(planned)rebuild();else answers.sole=cleanSole(answers)}
     if(id==="putter"&&q.id==="miss"){
       syncGoal();render('[data-index="'+b.dataset.index+'"]');return;
     }
     for(const x of root.querySelectorAll('.opt')){
       x.classList.toggle("on",x===b);
       x.setAttribute("aria-pressed",String(x===b));
     }
     root.querySelector("#forward").disabled=false;return;
   }
   if(b.dataset.edit!=null){index=Number(b.dataset.edit);returnTo=index;editing=true;previous=structuredClone(answers)}
   else if(b.id==="back"){
     if(editing){for(const key of Object.keys(answers))delete answers[key];Object.assign(answers,previous);rebuild();editing=false;index=review}
     else if(!index){showPage("fittings");return}
     else index--;
   }else if(b.id==="forward"){
     if(editing||legacy&&index===1){legacy=false;editing=false;index=review;
       const missing=list.findIndex(q=>!record(q)[q.id]);if(planned&&missing>=0){index=missing;returnTo=null}}
     else if(index===results){saved=null;for(const k in answers)delete answers[k];answers.feedback={};setPreferences();if(id==="wedges"){planned=true;exactTests=true;rebuild()}index=0}
     else {index++;if(index===results){saved=null;exactTests=true}}
   }else return;
   render();
 };
 render();
}



