import {none,other} from "./current-equipment.mjs";
import {cleanSole,stamps,wedgeFamily} from "./wedge-sole.mjs";

const fields={
 results:["How often does your current wedge deliver that shot?","Most of the time","About half","Rarely","Not sure"],
 spin:["How much spin do you want on short pitches?","More check","Check then release","Let it roll","Depends on the shot","Not sure"],
 reaction:["How does your wedge finish compared with what you want?","As intended","Rolls too far","Stops too soon","Unpredictable","Not sure"],
 chip:["How do you usually chip with this wedge?","Handle forward","Use the bounce","I use both","I don’t chip with it","Not sure"]
};
export function cleanPlay(a){
 const out={};
 for(const [key,[, ...opts]] of Object.entries(fields)){
  if(a.baseline===none&&["results","reaction"].includes(key))continue;
  if(opts.includes(a.play?.[key]))out[key]=a.play[key];
 }
 return out;
}
export function playQuestions(a,role){
 const play=cleanPlay(a);
 return `<section data-play-for="${role}">
 <style>#ironRoot [data-play-for] fieldset{border:0;margin:20px 0 0;padding:0;min-width:0}
 #ironRoot [data-play-for] legend{font:550 16px/1.4 system-ui;margin-bottom:9px}</style>
 <p class="fine">Optional · Think about your ${role}. Tap again to clear.</p>
 ${Object.entries(fields).filter(([k])=>a.baseline!==none||!["results","reaction"].includes(k)).map(([key,[label,...items]])=>
 `<fieldset><legend>${label}</legend><div class="feedbackOptions">${items.map(v=>`<button type="button" data-play="${key}" value="${v}" aria-pressed="${play[key]===v}">${v}</button>`).join("")}</div></fieldset>`).join("")}
 </section>`;
}
export function playSummary(a){
 const p=cleanPlay(a);
 return [p.results&&"Success · "+p.results,p.spin&&"Spin · "+p.spin,p.reaction&&"Finish · "+p.reaction,p.chip&&"Chips · "+p.chip].filter(Boolean).join(" / ");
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
 return [chip,outcome&&"Use the same ball, green and landing spot, then "+outcome+". Rollout alone can’t establish spin rate."].filter(Boolean).join(" ");
}
export function decision(a){
 const p=cleanPlay(a),s=cleanSole(a),f=a.feedback||{},club=a.role||"wedge";
 const plan=shotPlan(p);
 if(a.baseline===none)return {title:"Find your first "+club,level:1,reason:"Use the shortlist to set a benchmark. Compare two options on the same shots.",basis:"No current wedge to compare.",plan};
 const cleanGrass=s.turf==="Clean contact",cleanSand=s.sand==="Clean exit";
 const good=[cleanGrass&&"clean turf contact",cleanSand&&"clean bunker exits",p.reaction==="As intended"&&"the rollout you want"].filter(Boolean);
 const success=p.results==="Most of the time";
 const failed=["Rarely","About half"].includes(p.results);
 const change=f.change&&!["Nothing — just comparing","Not sure"].includes(f.change)?f.change:"";
 const issues=[
   failed&&(p.results==="Rarely"?"your priority shot rarely comes off":"your priority shot works about half the time"),
   {"Rolls too far":"the ball rolls too far","Stops too soon":"the ball stops too soon",Unpredictable:"rollout varies"}[p.reaction],
   s.turf&&!cleanGrass&&(({"Digs into turf":"your wedge digs into grass","Skips into the ball":"your wedge skips into the ball"}[s.turf]||"your turf contact varies")),
   s.sand&&!cleanSand&&(({"Digs and stays short":"your wedge digs and leaves bunker shots short","Skips or blades it":"your wedge skips in sand"}[s.sand]||"your bunker contact varies")),
   change&&"you want to improve "+change.toLowerCase()
 ].filter(Boolean);
 const positives=good.length?"You report "+good.join(" and ")+". ":"";
 const issue=issues.length>0;
 const hold=success||good.length>0||f.change==="Nothing — just comparing";
 const evidence=success||failed;
 const specific=a.shots==="Bunkers"?cleanSand:cleanGrass;
 const level=success&&specific&&p.reaction==="As intended"&&!issue&&s.stamp&&s.stamp!=="Other markings"&&a.baseline!==other?3:
  evidence||cleanGrass&&cleanSand||issue&&!!(s.sand||s.turf)?2:1;
 const basis=level===3?"Your usual result and contact support keeping this identified setup.":
   level===2?"Based on your reported results. A repeat comparison would strengthen the decision.":
   "More detail on your usual results and contact would help.";
 const protect=f.keep&&!["Nothing in particular","Not sure"].includes(f.keep)?f.keep.toLowerCase():"";
 const protection=good.length||protect?" Preserve "+[...good,protect].filter(Boolean).join(" and ")+".":"";
 const title=issue?"Test before switching":hold?"Keep your "+club:"Establish a baseline";
 const reason=issue?issues[0][0].toUpperCase()+issues[0].slice(1)+". Look for a repeatable improvement before switching."+protection:
   hold?positives+(success?"Your main shot usually works. ":"")+"There’s no clear reason to replace this wedge.":
   "Record how often your current wedge succeeds before judging a replacement.";
 return {title,reason,level,basis,plan,issues};
}

export function comparisonNote(a,m,reference){
 if(a.baseline===none)return "";
 if(m.current)return "This is the same model and sole. Confirm the loft and bounce before treating it as the same build.";
 const s=cleanSole(a),p=cleanPlay(a);
 const current=stamps(a.baseline,a.handedness).find(r=>r.label===s.stamp);
 const comparable=current&&(!a.targetLofts||a.targetLofts.includes(current.loft));
 const alts=comparable?stamps(wedgeFamily(m.model),a.handedness).filter(r=>r.model===m.model&&r.loft===current.loft):[];
 const info=[];
 if(alts.length){
  info.push("At "+current.loft+"°, yours has "+current.bounce.toLowerCase()+" and this option lists "+alts.map(r=>r.bounce.toLowerCase()).join(" or ")+".");
 }else if(current)info.push("No listed same-loft comparison here. Check carry before judging the sole.");
 const relevant=a.shots==="Bunkers"?s.sand:s.turf;
 if(relevant&&alts.length&&current.grind!=="Fixed"){
  const delta=alts.map(r=>parseInt(r.bounce)-parseInt(current.bounce));
  if(relevant.startsWith("Digs")&&delta.some(n=>n>0))info.push("The higher bounce is worth testing for digging.");
  if(relevant.startsWith("Skips")&&delta.some(n=>n<0))info.push("The lower bounce is worth testing for skipping.");
 }
 const key=["Shots","Turf","Delivery"].find(k=>reference?.factors[k]?.weight!=null&&m.factors[k]?.weight>reference.factors[k].weight);
 if(key)info.push("The profile is closer on "+key.toLowerCase()+". That alone doesn’t establish a gain.");
 else if(reference)info.push("The shared traits show no clear advantage.");
 else info.push("Your current sole lacks a scored comparison.");
 if(relevant?.startsWith("Digs"))info.push("Count heavy strikes. Keep yours unless this reduces digging without adding thin shots.");
 else if(relevant?.startsWith("Skips"))info.push("Compare thin strikes without accepting more digging.");
 else if(relevant?.startsWith("Clean"))info.push("Reject it if clean contact becomes less reliable.");
 if(["Rolls too far","Stops too soon","Unpredictable"].includes(p.reaction))info.push("There’s no comparative spin measurement for your shot. Test rollout directly.");
 return info.join(" ");
}
