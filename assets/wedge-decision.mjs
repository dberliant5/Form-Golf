import {extraShots} from "./wedge-fit.mjs";
import {wedgeContrast} from "./fit-decisions.mjs";
import {gapRead} from "./wedge-performance.mjs";
import {activeShots,uses,strengthName,isShotIssue,shotNames,shotLabels,patterns,contactRead} from "./wedge-sole.mjs";
import {none,other} from "./current-equipment.mjs";
import {cleanSole,stamps,wedgeFamily} from "./wedge-sole.mjs";

const fields={
 results:["How often does your current wedge deliver that shot?","Most of the time","About half","Rarely","Not sure"],
 spin:["How much spin do you want on short pitches?","More check","Check then release","Let it roll","Depends on the shot","Not sure"],
 reaction:["How does your wedge finish compared with what you want?","As intended","Rolls too far","Stops too soon","Unpredictable","Not sure"],
 chip:["How do you usually chip with this wedge?","Handle forward","Use the bounce","I use both","I don’t chip with it","Not sure"]
};
function reportedRoll(a){
 const k=({"Standard pitches":"pitch","Open-face shots":"open",Chips:"chips"})[a.shots];
 return k&&patterns(a.sole,k).find(v=>["Rolls as intended","Too much rollout","Too little rollout","Unpredictable rollout"].includes(v));
}
function canAsk(a,key){
 const active=activeShots(a);
 return !(key==="spin"&&!active.includes("pitch")||key==="chip"&&!active.includes("chips")||
  key==="reaction"&&!active.some(k=>["pitch","chips","open"].includes(k)));
}
function otherShots(a){
 const active=activeShots(a).map(k=>uses[k]);
 return extraShots.filter(v=>v!==a.shots&&active.includes(v));
}
export function cleanPlay(a){
 const out={};
 if(a.shots&&otherShots(a).includes(a.play?.second)&&a.play.second!==a.shots)out.second=a.play.second;
 for(const [key,[, ...opts]] of Object.entries(fields)){
  if(!canAsk(a,key))continue;
  if(a.baseline===none&&["results","reaction"].includes(key))continue;
  if(key==="reaction"&&reportedRoll(a))continue;
  if(key==="chip"&&(a.sole?.chips||a.skip)&&a.play?.chip==="I don’t chip with it")continue;
  if(opts.includes(a.play?.[key]))out[key]=a.play[key];
 }
 return out;
}
export function syncSecond(root,a){
 const finish=root.querySelector('[data-play="reaction"]')?.closest("fieldset");
 if(finish)finish.hidden=!!reportedRoll(a);
 const select=root.querySelector("[data-second-shot]");
 if(!select)return;
 const broad=a.shots==="All-around versatility";
 const role=select.closest("[data-play-for]").dataset.playFor;
 const result=root.querySelector('[data-play="results"]')?.closest("fieldset")?.querySelector("legend");
 if(result)result.textContent=broad?"How often does your "+role+" work well across the shots you play?":fields.results[0];
 select.parentElement.hidden=!a.shots||!otherShots(a).length;
 select.parentElement.querySelector("[data-shot-label]").textContent=broad?"Is there one shot you especially want to cover? (optional)":"Which other shot matters with your "+role+"? (optional)";
 const updateHint=()=>{
  select.parentElement.querySelector(".fine").textContent=a.shots==="Chips"?"Test chips first. Grades use turf and delivery. The optional shot is for practice only.":select.value==="Chips"?"Adds a chipping test. Chips don’t change grades or break ties.":broad?"Versatility comes first. This choice only breaks ties between equally versatile fits.":"Used only to separate equal fits for your main shot.";
 };
 select.replaceChildren(new Option(broad?"No preference":"No second priority",""),
  ...otherShots(a).map(v=>new Option(v,v)));
 if(a.play.second===a.shots)delete a.play.second;
 select.value=cleanPlay(a).second||"";
 updateHint();
 select.onchange=()=>{
  updateHint();
  if(select.value&&select.value!==a.shots)a.play.second=select.value;
  else delete a.play.second;
 };
}
export function playQuestions(a,role){
 const play=cleanPlay(a);
 return `<section data-play-for="${role}">
 <style>#ironRoot [data-play-for] .field[hidden]{display:none}
 #ironRoot [data-play-for] fieldset[hidden]{display:none}
 #ironRoot [data-play-for] .field{display:block;margin-top:20px;font:550 16px/1.4 system-ui}
 #ironRoot [data-play-for] .fine{font:400 14px/1.45 system-ui}
 #ironRoot [data-second-shot]{width:100%;min-height:46px;font:400 16px system-ui;margin:6px 0}
 #ironRoot [data-play-for] fieldset{border:0;margin:20px 0 0;padding:0;min-width:0}
 #ironRoot [data-play-for] legend{font:550 16px/1.4 system-ui;margin-bottom:9px}</style>
 <label class="field" hidden><span data-shot-label></span>
 <select data-second-shot></select>
 <span class="fine">Used only to separate equal fits for your main shot.</span></label>
 <p class="fine">Optional · Think about your ${role}. Tap again to clear.</p>
 ${Object.entries(fields).filter(([k])=>canAsk(a,k)&&(a.baseline!==none||!["results","reaction"].includes(k))).map(([key,[label,...items]])=>
 `<fieldset><legend>${label}</legend><div class="feedbackOptions">${items.filter(v=>!(v==="I don’t chip with it"&&(a.sole?.chips||a.skip))).map(v=>`<button type="button" data-play="${key}" value="${v}" aria-pressed="${play[key]===v}">${v}</button>`).join("")}</div></fieldset>`).join("")}
 </section>`;
}
export function playSummary(a){
 const p=cleanPlay(a);
 return [p.second&&(p.second==="Chips"||a.shots==="Chips"?"Practice · ":a.shots==="All-around versatility"?"Tie-breaker · ":"Second shot · ")+p.second,p.results&&"Success · "+p.results,p.spin&&"Spin · "+p.spin,p.reaction&&"Finish · "+p.reaction,p.chip&&"Chips · "+p.chip].filter(Boolean).join(" / ");
}
function shotPlan(p){
 const chip={
  "Handle forward":"Keep your usual forward lean and compare heavy and thin strikes from the same lie.",
  "Use the bounce":"Use your normal release and compare how smoothly each sole glides through grass.",
  "I use both":"Test forward lean and a bounce release separately. Keep a score for each.",
  "I don’t chip with it":"Skip the chip test and use the shot you play with this club."
 }[p.chip];
 const spin={
  "More check":"count shots that stop inside your short rollout window",
  "Check then release":"mark where the ball should check and where it should finish",
  "Let it roll":"count shots that release to your chosen finish line",
  "Depends on the shot":"score a checking pitch and a running pitch separately"
 }[p.spin];
 const outcome=spin||p.reaction&&p.reaction!=="Not sure"&&"compare the spread of finishing positions";
 return [["Chipping",chip],["Rollout",outcome&&"Use the same ball, green and landing spot, then "+outcome+". Rollout alone can’t establish spin rate."]];
}
export function shotEvidence(a,s){
 const priority={"Chips":"chips","Full swings":"full","Standard pitches":"pitch","Open-face shots":"open","Bunkers":"sand"}[a.shots];
 const keys=Object.keys(shotLabels).filter(k=>s[k]);
 const clean=keys.filter(k=>k!=="sand"&&contactRead(s,k)==="Clean contact");
 const misses=keys.flatMap(k=>patterns(s,k).filter(isShotIssue).map(v=>({k,v})))
   .sort((x,y)=>Number(y.k===priority)-Number(x.k===priority));
 const first=misses[0]?.k,miss=misses[0]?.v;
 const drill={
  "Start line varies":"Mark a start line and count misses on each side before testing a different sole.",
  "Flight varies":"Compare peak height on repeated shots from one lie with the same ball.",
  "Distance varies":"Check landing spots and rollout separately from a consistent bunker lie.",
  "Starts left":"Pick a start line and count shots starting left. Check aim and face direction before changing the sole.",
  "Starts right":"Pick a start line and count shots starting right. Check aim and face direction before changing the sole.",
  "Digs into sand":"Count bunker shots that reach the green and compare entry depth from the same lie.",
  "Skips or blades it":"Check entry point in the sand and count thin shots before changing bounce.",
  "Inconsistent":"Repeat from the same bunker lie and track the entry point.",
  "Finishes short":"Mark the landing zone and check whether the ball carries far enough out of sand.",
  "Finishes long":"Check where the ball lands separately from how far it releases.",

  "Digs into turf":"Compare divot depth and count heavy strikes on the same grass. Retest any wider or higher-bounce sole on a tight lie too.",
  "Skips into the ball":"Count thin strikes on tight turf. Check that a lower leading edge still works from soft grass.",
  "Inconsistent contact":"Track strike location and heavy versus thin misses before adjusting loft.",
  "Carry varies":"Use the same ball and compare the shortest and longest normal carries. Check strike consistency before adjusting loft.",
  "Misses left or right":"Record starts relative to the target and check alignment and dynamic lie before changing the grind.",
  "Flight too low":"Compare peak flight and stopping distance at the same carry target.",
  "Flight too high":"Compare flight and carry into the same wind without sacrificing stopping control.",
  "Misses landing spot":"Mark a landing towel and score first bounces separately from rollout.",
  "Lands short":"Mark the intended landing distance. Count first bounces that fall short, even when the ball rolls close to the hole.",
  "Lands long":"Mark the intended landing distance. Count first bounces beyond it before judging rollout.",
  "Too little rollout":"Use the same ball and landing zone. On shots that land there, measure how far short of your finish target the ball stops.",
  "Too much rollout":"Use the same ball and landing zone. On shots that land there, measure how far past your finish target the ball rolls.",
  "Unpredictable rollout":"Land each shot on the same spot and compare the spread of finishing distances.",
  "Leading edge sits high":"Open each face by the same amount on a tight lie. Compare leading-edge height and thin strikes.",
  "Slides under the ball":"Repeat from the same grass height. Count shots that slide under and finish short."
 }[miss];
 const issues=keys.slice().sort((x,y)=>Number(y===priority)-Number(x===priority)).flatMap(k=>{
  const list=misses.filter(m=>m.k===k).map(m=>m.v.toLowerCase());
  return list.length?[shotLabels[k].toLowerCase()+" — "+list.join(", ")]:[];
 });
 const relevant=priority?contactRead(s,priority):s.turf;
 const lineOnly=misses.length>0&&misses.every(m=>m.v.startsWith("Starts ")||m.v==="Start line varies"||m.v==="Misses left or right");
 const strengths=keys.slice().sort((x,y)=>Number(y===priority)-Number(x===priority)).flatMap(k=>{
   const traits=patterns(s,k).map(strengthName).filter(Boolean);
   const shot={full:"full swings",pitch:"pitches",chips:"chips",open:"open-face shots",sand:"bunker shots"}[k];
   return traits.length?[traits.slice(0,2).join(" and ")+" on "+shot]:[];
 });
 return {firstIssue:miss?{key:first,miss}:null,strengths,clean:clean.map(k=>k==="full"?"clean full-swing contact":"clean "+shotNames[k].toLowerCase()),issues,lineOnly,
   drill:drill?shotLabels[first]+" · "+drill:"",relevant,specific:priority==="sand"?relevant==="Clean exit":priority?relevant==="Clean contact":clean.length>=2};
}
export function decision(a){
 const p=cleanPlay(a),s=cleanSole(a),f=a.feedback||{},club=a.role||"wedge";
 const evidenceByShot=shotEvidence(a,s),gap=gapRead(a);
 const shaft=patterns(s,"full").some(v=>["Carry varies","Flight too high","Flight too low"].includes(v))?"If that pattern repeats on centered strikes, try a shaft comparison with the same head and loft. Change weight first, then flex separately. Compare carry spread and retest touch shots.":"";
 const practice=p.second==="Chips"?"Chip from the same lie with both wedges. Compare rollout and count finishes inside a marked circle.":
  a.shots==="Chips"&&p.second?"After chipping, compare both wedges on "+p.second.toLowerCase()+".":"";
 const steps=[["First check",evidenceByShot.drill],["Second shot",practice],...shotPlan(p),["Shaft check",shaft]].filter(([,text])=>text);
 const plan=steps.map(([,text])=>text).join(" ");
 if(a.baseline===none)return {title:"Find your first "+club,level:1,reason:"Use the shortlist to set a benchmark. Compare two options on the same shots.",basis:"No current wedge to compare.",plan,steps};
 const cleanGrass=s.turf==="Clean contact",cleanSand=contactRead(s,"sand")==="Clean exit";
 const good=[...evidenceByShot.clean,...evidenceByShot.strengths.slice(0,1),cleanGrass&&"clean turf contact",cleanSand&&"clean bunker exits",p.reaction==="As intended"&&"the rollout you want"].filter(Boolean);
 const success=p.results==="Most of the time";
 const failed=["Rarely","About half"].includes(p.results);
 const change=f.change&&!["Nothing — just comparing","Not sure"].includes(f.change)?f.change:"";
 const broad=a.shots==="All-around versatility";
 const issues=[...evidenceByShot.issues,gap.concern,
   failed&&(broad?(p.results==="Rarely"?"your wedge rarely works across your usual shots":"your wedge works across your usual shots about half the time"):p.results==="Rarely"?"your priority shot rarely comes off":"your priority shot works about half the time"),
   {"Rolls too far":"the ball rolls too far","Stops too soon":"the ball stops too soon",Unpredictable:"rollout varies"}[p.reaction],
   s.turf&&!cleanGrass&&(({"Digs into turf":"your wedge digs into grass","Skips into the ball":"your wedge skips into the ball"}[s.turf]||"your turf contact varies")),
   change&&"you want to improve "+change.toLowerCase()
 ].filter(Boolean);
 const positives=good.length?"You report "+good.join(" and ")+". ":"";
 const issue=issues.length>0;
 const hold=success||evidenceByShot.specific||f.change==="Nothing — just comparing"||
   (cleanGrass&&cleanSand&&["Bunkers","Standard pitches","All-around versatility"].includes(a.shots));
 const evidence=success||failed;
 const specific=evidenceByShot.specific;
 const level=success&&specific&&(a.shots==="Bunkers"||reportedRoll(a)==="Rolls as intended"||p.reaction==="As intended")&&!issue&&s.stamp&&s.stamp!=="Other markings"&&a.baseline!==other?3:
  evidence||evidenceByShot.clean.length>=2||cleanGrass&&cleanSand||issue&&!!(s.sand||s.turf)?2:1;
 const basis=level===3?"Your usual result and contact support keeping this identified setup.":
   level===2?"Based on your reported results. A repeat comparison would strengthen the decision.":
   "More detail on your usual results and contact would help.";
 const protect=f.keep&&!["Nothing in particular","Not sure"].includes(f.keep)?f.keep.toLowerCase():"";
 const protection=good.length||protect?" Preserve "+[...good,protect].filter(Boolean).join(" and ")+".":"";
 const checkLine=evidenceByShot.lineOnly&&!gap.concern&&!change&&(!p.reaction||["Not sure","As intended"].includes(p.reaction));
 const variable=["Inconsistent contact","Inconsistent"].includes(evidenceByShot.relevant)&&!gap.concern;
 const title=variable?"Establish repeatable contact":checkLine?"Check your start line":gap.concern&&!evidenceByShot.issues.length?"Recheck your carry gaps":issue?"Test before switching":hold?"Keep your "+club:"Establish a baseline";
 const reason=variable?"Contact varies. Compare strikes from one lie at the same loft before deciding whether a different sole helps."+protection:checkLine?issues[0][0].toUpperCase()+issues[0].slice(1)+". A directional miss alone doesn’t show that the grind needs to change."+protection:issue?issues[0][0].toUpperCase()+issues[0].slice(1)+". Look for a repeatable improvement before switching."+protection:
   hold?positives+(success?(broad?"Your wedge usually works across your mix of shots. ":"Your main shot usually works. "):"")+"There’s no clear reason to replace this wedge."+(protect?" Make sure any alternative preserves "+protect+".":""):
   positives+"Check "+(a.shots||"your priority shot").toLowerCase()+" with your current wedge before judging a replacement.";
 const strengths=[evidenceByShot.clean.join(" and "),...good.slice(evidenceByShot.clean.length),protect].filter(Boolean);
 const takeaway=checkLine?"Check aim before changing the grind.":variable?"Start with the same lie and loft.":issue?"Switch only if the improvement repeats.":hold?(success?"Your usual shots are working.":"No clear reason to change yet."):"Test your current wedge first.";
 return {title,reason,level,basis,plan,steps,issues,strengths,takeaway};
}

export function comparisonNote(a,m,reference){return comparisonPoints(a,m,reference).join(" ")}
export function comparisonPoints(a,m,reference){
 if(a.baseline===none)return [];
 if(m.current)return ["This is the same model and sole. Confirm the loft and bounce before treating it as the same build."];
 const s=cleanSole(a),p=cleanPlay(a);
 const current=stamps(a.baseline,a.handedness).find(r=>r.label===s.stamp);
 const comparable=current&&(!a.targetLofts||a.targetLofts.includes(current.loft));
 const alts=comparable?stamps(wedgeFamily(m.model),a.handedness).filter(r=>r.model===m.model&&r.loft===current.loft):[];
 const info=[];
 if(alts.length){
  info.push("At "+current.loft+"°, yours has "+current.bounce.toLowerCase()+" and this option lists "+alts.map(r=>r.bounce.toLowerCase()).join(" or ")+".");
 }else if(current)info.push("No listed same-loft comparison here. Check carry before judging the sole.");
 const relevant=shotEvidence(a,s).relevant;
 if(relevant&&alts.length&&current.grind!=="Fixed"&&alts.every(r=>r.grind!=="Fixed"&&r.bounce.includes("effective")===current.bounce.includes("effective"))){
  const delta=alts.map(r=>parseInt(r.bounce)-parseInt(current.bounce));
  if(relevant.startsWith("Digs")&&delta.some(n=>n>0))info.push("The higher bounce is worth testing for digging.");
  if(relevant.startsWith("Skips")&&delta.some(n=>n<0))info.push("The lower bounce is worth testing for skipping.");
 }
 const key=["Shots","Turf","Delivery"].find(k=>reference?.factors[k]?.weight!=null&&m.factors[k]?.weight>reference.factors[k].weight);
 const read=reference&&wedgeContrast({...reference,baseline:true},m);
 if(read)info.push(read);
 else if(key)info.push("The profile is closer on "+key.toLowerCase()+". That alone doesn’t establish a gain.");
 else if(reference)info.push("The shared traits show no clear advantage.");
 else info.push("Your current sole lacks a scored comparison.");
 if(relevant?.startsWith("Digs"))info.push("Count heavy strikes. Keep yours unless this reduces digging without adding thin shots.");
 else if(relevant?.startsWith("Skips"))info.push("Compare thin strikes without accepting more digging.");
 else if(relevant?.startsWith("Clean"))info.push("Reject it if clean contact becomes less reliable.");
 if(["Too much rollout","Too little rollout","Unpredictable rollout"].includes(reportedRoll(a))||["Rolls too far","Stops too soon","Unpredictable"].includes(p.reaction))info.push("There’s no comparative spin measurement for your shot. Test rollout directly.");
 return info;
}
