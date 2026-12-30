// US manufacturer charts linked from wedge-fit and release-catalog.
// Each group is grind, bounce, then lofts. R marks right-only listings.
const vokey="F 10 46 48|F 8 50 52|F 12 50 52|F 14 54 56|M 8 54 56 58 60|S 10 54 56 58 60|D 12 54 56 58 60|T 4 58 60";
const specs={
 "Titleist Vokey SM11":vokey+"|F 10 44|K 6 58 60|K 12 58 60",
 // https://www.titleist.com/golf-clubs/wedges/sm10
 "Titleist Vokey SM10":vokey+"|K 14 58 60|M 8 62",
 // https://www.titleist.com/golf-clubs/wedges/sm9
 "Titleist Vokey SM9":vokey+"|K 14 58 60|M 8 62|L 4 60",
 "Callaway Opus SP":"S 10 48R 50 52 54 56 58 60|W 12 50R 52R|W 14 54R 56 58 60|C 8 56R 58 60|X 12 54R 56 58R 60|T 6 58R 60",
 "PING s259":"S 12 46 48 50 52 54 56|S 10 58 60|W 14 50 52 54 56 58 60|T 6 58 60 62|H 10 54 56|H 8 58 60|E 8 58 60|B 8 58 60",
 "Cleveland RTZ 2":"MID 10 46R 48 50 52 54 56 58 60|FULL 12 54 56 58R 60R|LOW 6 58 60 62R|588 8 54 56 58 60|ADAPT 8 54R 56 58R 60 64R",
 "TaylorMade MG5":"SB 9 46R 48R 50 52|SB 12 54 56|SB 10 58 60|HB 13 54R|HB 14 56R|HB 12 58R 60|LB 8 56 58 60|SC 10 54R 56|SC 9 58R 60|SX 11 58R 60",
 "Kirkland Signature Gen 3 Forged Wedge Set":"Fixed ? 52 56 60"
};
export function wedgeFamily(name){
 return Object.keys(specs).find(f=>typeof name==="string"&&name.startsWith(f+" "))||name;
}
export function stamps(family,hand){
 if(!Object.hasOwn(specs,family))return [];
 return specs[family].split("|").flatMap(group=>{
  const [grind,b,...lofts]=group.split(" ");
  const sole=grind==="K"&&family.endsWith("SM11")?b.padStart(2,"0")+" K":grind;
  return lofts.filter(l=>hand!=="Left-handed"||!l.endsWith("R")).map(l=>{
   const loft=parseInt(l),bounce=b==="?"?"Bounce unverified":b+"° "+(family==="PING s259"?"effective ":"")+"bounce";
   return {loft,bounce,grind,model:grind==="Fixed"?family:family+" "+sole,
     label:loft+"° · "+(grind==="Fixed"?"Fixed sole":grind+" grind")+" · "+bounce};
  });
 }).sort((x,y)=>x.loft-y.loft||parseInt(x.bounce)-parseInt(y.bounce));
}
const manual="Other markings",range=(start,n)=>Array.from({length:n},(_,i)=>(i+start)+"°");
export const shotNames={full:"Full swings",pitch:"Pitches",chips:"Chips",open:"Open-face shots"};
export const shotLabels={...shotNames,sand:"From sand"};
export const uses={full:"Full swings",pitch:"Standard pitches",chips:"Chips",open:"Open-face shots",sand:"Bunkers"};
export function activeShots(a){
 return Object.keys(uses).filter(k=>!a.skip?.includes(k));
}
export function shotChoices(a){
 const keys=activeShots(a);
 if(keys.length===1)return [uses[keys[0]]];
 return [...keys.filter(k=>k!=="chips").map(k=>uses[k]),"All-around versatility"];
}
export function copyWedge(source){
 const sole={};
 for(const k of activeShots(source)){
  const values=patterns(source.sole,k);
  if(values.length)sole[k]=values;
 }
 return {baseline:source.baseline,skip:[...(source.skip||[])],sole};
}
const contact=["Clean contact","Digs into turf","Skips into the ball","Inconsistent contact"];
const bunker=["Clean exit","Digs into sand","Skips or blades it","Inconsistent"];
const direction=["Starts on line","Starts left","Starts right","Start line varies"];
const flight=["Flight as intended","Flight too high","Flight too low","Flight varies"];
const finish=["Finishes at target distance","Finishes short","Finishes long","Distance varies"];
const carry=["Consistent carry","Carry varies"];
const landing=["Hits landing spot","Misses landing spot"];
const rollout=["Predictable rollout","Unpredictable rollout"];
const touchCarry=["Lands at intended distance","Lands short","Lands long","Carry varies"];
const touchRoll=["Rolls as intended","Too much rollout","Too little rollout","Unpredictable rollout"];
const touch=[...direction,...touchCarry,...flight,...touchRoll];
const outcomes={
 full:[...direction,...carry,...flight],
 pitch:touch, chips:touch, open:touch,
 sand:[...direction,...finish,...rollout]
};
// Positive answers are explicit. A skipped row has no signal.
const strengths=new Map([[direction[0],"start line"],[flight[0],"trajectory"],[finish[0],"distance control"],
 [touchCarry[0],"carry distance"],[touchRoll[0],"rollout control"],[carry[0],"carry consistency"],[landing[0],"landing accuracy"],[rollout[0],"rollout control"]]);
export const strengthName=value=>strengths.get(value);
export const isShotIssue=value=>!strengths.has(value)&&value!==contact[0]&&value!==bunker[0];
const contacts=k=>k==="sand"?bunker:k==="open"?[...contact,"Leading edge sits high","Slides under the ball"]:contact;
// One usual pattern per dimension.
function groups(k){
 const short=outcomes[k]===touch;
 return [
  {label:k==="sand"?"Sand contact":"Contact",items:contacts(k),mixed:k==="sand"?"Inconsistent":"Inconsistent contact"},
  {label:"Start line",items:direction,mixed:"Start line varies"},
  ...(outcomes[k].includes(flight[0])?[{label:"Trajectory",items:flight,mixed:"Flight varies"}]:[]),
  ...(k==="sand"?[{label:"Distance",items:finish,mixed:"Distance varies"}]:[]),
  ...(short?[
   {label:"Carry distance",items:touchCarry,mixed:"Carry varies"},
   {label:"Rollout",items:touchRoll,mixed:"Unpredictable rollout"}
  ]:k==="full"?[{label:"Carry distance",items:carry}]:[{label:"Rollout",items:rollout}])
 ];
}
// Old saved arrays were sorted by display order. They cannot tell us the last tap.

export function patterns(s,k){
 const raw=s?.[k],values=Array.isArray(raw)?raw:[raw];
 if(k==="sand"&&values.includes("Digs and stays short"))return patterns({...s,sand:[...values.filter(x=>x!=="Digs and stays short"),"Digs into sand","Finishes short"]},k);
 const selected=new Set(values);
 // Earlier answers about consistency or aim do not establish a specific carry distance.
 const legacy=outcomes[k]===touch?[...landing,carry[0],rollout[0]]:[];
 if(legacy.length){
  if(touchCarry.some(v=>selected.has(v)))selected.delete(carry[0]);
  if(touchRoll.some(v=>selected.has(v)))selected.delete(rollout[0]);
  if(landing.every(v=>selected.has(v)))landing.forEach(v=>selected.delete(v));
 }
 for(const {items,mixed} of groups(k)){
  const options=items===direction&&k==="full"?[...items,"Misses left or right"]:items;
  if(options.filter(v=>selected.has(v)).length>1){
   options.forEach(v=>selected.delete(v));
   if(mixed)selected.add(mixed);
  }
 }
 return [...contacts(k),...outcomes[k],...legacy,...(k==="full"?["Misses left or right"]:[])].filter(v=>selected.has(v));
}
export function contactRead(s,k){
 return patterns(s,k).find(v=>contacts(k).includes(v));
}
const fields={
 loft:["Loft",range(40,27)],bounce:["Bounce",range(0,21)],
 grind:["Grind","A B C D E F H K L M S T W X Z ADAPT FULL HB LB LOW MID SB SC SX 588".split(" ")],
 turf:["From grass",["Clean contact","Digs into turf","Skips into the ball","Inconsistent"]]
};
function choices(a){
 const rows=stamps(a.baseline,a.handedness);
 const marks=rows.map(r=>r.label);
 return {...(marks.length?{stamp:["Loft, grind and bounce",[...marks,manual]]}:{}),
  ...(!marks.length||a.sole?.stamp===manual?{loft:fields.loft,grind:fields.grind,bounce:fields.bounce}:{})};
}
export function cleanSole(a){
 const values={};
 for(const [k,[,items]] of Object.entries(choices(a))){
   if(items.includes(a.sole?.[k]))values[k]=a.sole[k];
 }
 for(const k of activeShots(a)){
   const picked=patterns(a.sole,k);
   if(picked.length)values[k]=picked.length===1?picked[0]:picked;
 }
 if(!Object.keys(shotNames).some(k=>values[k])&&fields.turf[1].includes(a.sole?.turf))values.turf=a.sole.turf;
 return values;
}
function shotForm(a){
 return activeShots(a).map(k=>{
  const label=shotLabels[k];
  const picked=patterns(a.sole,k);
  function group(title,items){
   return `<fieldset><legend>${title}</legend><div class="feedbackOptions">${items.map(v=>`<button type="button" data-pattern="${k}" value="${v}" aria-pressed="${picked.includes(v)}">${v}</button>`).join("")}</div></fieldset>`;
  }
  const rows=groups(k);
  if(outcomes[k]===touch){
   const saved=picked.filter(v=>!outcomes[k].includes(v)&&!contacts(k).includes(v));
   if(saved.length)rows.push({label:"Earlier answers · tap to remove",items:saved});
  }
  if(picked.includes("Misses left or right"))rows[1].items=[...direction,"Misses left or right"];
  return `<details data-shot="${k}"><summary>${label}<span>${picked.join(" · ")||"Add details"}</span></summary>${rows.map(row=>group(row.label,row.items)).join("")}</details>`;
 }).join("");
}
export function togglePattern(s,k,v){
 const old=patterns(s,k);
 if(old.includes(v))return old.filter(x=>x!==v);
 const row=groups(k).find(({items})=>items.includes(v)||items===direction&&v==="Misses left or right");
 const remove=new Set(row?.items);
 if(row?.items===direction)remove.add("Misses left or right");
 if(row?.items===touchCarry||v===carry[0]&&outcomes[k]===touch){
  [...touchCarry,...landing,carry[0]].forEach(x=>remove.add(x));
 }
 if(landing.includes(v))landing.forEach(x=>remove.add(x));
 if(row?.items===touchRoll||v===rollout[0]&&outcomes[k]===touch){
  [...touchRoll,rollout[0]].forEach(x=>remove.add(x));
 }
 const kept=old.filter(x=>!remove.has(x));
 return patterns({[k]:[...kept,v]},k);
}
export function bindPatterns(root,club){
 for(const button of root.querySelectorAll("[data-pattern]"))button.onclick=e=>{
  e.stopPropagation();
  const k=button.dataset.pattern,v=button.value;
  const picked=togglePattern(club.sole,k,v);
  if(outcomes[k]===touch&&touchRoll.includes(v)&&club.play&&({pitch:"Standard pitches",open:"Open-face shots"})[k]===club.shots&&k!=="chips")delete club.play.reaction;
  club.sole=cleanSole({...club,sole:{...club.sole,[k]:picked}});
  if(k==="chips"&&picked.length&&club.play?.chip==="I don’t chip with it")delete club.play.chip;
  for(const option of button.closest("details").querySelectorAll("[data-pattern]")){
   option.setAttribute("aria-pressed",String(picked.includes(option.value)));
   if(outcomes[k]===touch&&!outcomes[k].includes(option.value)&&!contacts(k).includes(option.value)&&!picked.includes(option.value)){
    const field=option.closest("fieldset");
    option.remove();
    if(!field.querySelector("button"))field.remove();
   }
  }
  button.closest("details").querySelector("summary span").textContent=patterns(club.sole,k).join(" · ")||"Add details";
 };
}
export function soleForm(a){
 const option=(v,key)=>'<option'+(a.sole?.[key]===v?' selected':'')+'>'+v+'</option>';
 const chart=stamps(a.baseline,a.handedness);
 const groups=[...new Set(chart.map(r=>r.grind))].sort();
 const form=Object.entries(choices(a)).map(([key,[label,items]])=>
  '<label>'+label+'<select data-sole="'+key+'"><option value="">Not sure</option>'+
  (key==="stamp"?groups.map(g=>'<optgroup label="'+g+'">'+chart.filter(r=>r.grind===g).map(r=>option(r.label,key)).join("")+'</optgroup>').join("")+option(manual,key):items.map(v=>option(v,key)).join(""))+'</select></label>').join("");
 return '<section class="soleFields"><style>#ironRoot .soleFields{margin:18px 0;border-block:1px solid var(--rule);padding:16px 0}#ironRoot .soleFields label{display:block;margin-top:12px}#ironRoot .soleFields select{display:block;width:100%;min-width:0;min-height:46px;font-size:16px}#ironRoot .soleFields details{border-top:1px solid #d8e0da;padding:0 0 5px}#ironRoot .soleFields summary{cursor:pointer;padding:12px 0;font:600 16px/1.4 system-ui;color:#214638}#ironRoot .soleFields summary span{display:block;font:400 14px/1.45 system-ui;color:#50675c;margin-top:3px}#ironRoot .soleFields fieldset{margin:0 0 16px;min-width:0;padding:0;border:0}#ironRoot .soleFields legend{font:500 15px/1.4 system-ui;margin-bottom:8px}#ironRoot [data-pattern]{min-height:44px}#ironRoot [data-pattern][aria-pressed=true]{background:#204638;color:white}</style><div class="eyebrow">Your wedge · Optional</div><p class="fine">Check the markings on your wedge.</p>'+form+'<p class="fine">Choose one answer per row. Tap again to clear. Skip any row you’re unsure about or shot you don’t play.</p>'+shotForm(a)+'</section>';
}
function exact(a){
 return stamps(a.baseline,a.handedness).find(r=>r.label===a.sole?.stamp);
}
export function currentWedge(a){
 return exact(a)?.model||a.legacyGrind||a.baseline;
}
export function soleSummary(a){
 const s=cleanSole(a);
 const marks=[s.loft,s.grind&&s.grind+" grind",s.bounce&&s.bounce+" bounce"].filter(Boolean).join(" · ");
 return [exact(a)?.label||a.legacyGrind?.slice(a.baseline.length+1)||(marks&&marks+" (self-reported)"),
  ...Object.entries(shotLabels).map(([k,label])=>s[k]&&label+" — "+patterns(s,k).join(", ")),s.turf&&"Grass — "+s.turf].filter(Boolean).join("  /  ");
}
function test(value,lie){
 if(!value)return "";
 const direction=value.startsWith("Digs")?"try more bounce or a wider sole and check for less digging":
  value.startsWith("Skips")?"try less bounce or more sole relief and check for cleaner contact":
  value.startsWith("Clean")?"keep your current sole as the benchmark and make sure the alternative is just as reliable":
  "repeat the same shot and compare your most common miss";
 return "From "+lie+", "+direction+". ";
}
export function soleAdvice(a){
 const s=cleanSole(a);
 const notes=test(s.turf,"grass")+test(contactRead(s,"sand"),"sand");
 return notes?notes+"Hold loft and face angle constant. Delivery can also cause these misses.":"";
}
export function soleSpecs(a,m){
 const loft=a.targetLofts?.length===1?a.targetLofts[0]:a.targetLofts?null:exact(a)?.loft||parseInt(cleanSole(a).loft);
 const family=wedgeFamily(m.model);
 const available=stamps(family,a.handedness).filter(r=>r.model===m.model&&(!a.targetLofts||a.targetLofts.includes(r.loft)));
 const match=available.filter(r=>r.loft===loft);
 const groups=new Map();
 for(const r of match.length?match:available){
   if(!groups.has(r.bounce))groups.set(r.bounce,[]);
   groups.get(r.bounce).push(r.loft+"°");
 }
 const lines=Array.from(groups,([b,ls])=>ls.join(", ")+" → "+b);
 if(family.startsWith("Kirkland"))lines.unshift("Fixed sole");
 if(loft&&!match.length)lines.unshift("No listed "+loft+"° match");
 return {lines:lines.length?lines:["Confirm specs with manufacturer"],match:match.length>0};
}

// A model name alone cannot distinguish two lofts or bounce options.
export function buildRows(a,model){
 return stamps(wedgeFamily(model),a.handedness).filter(r=>r.model===model&&(!a.targetLofts||a.targetLofts.includes(r.loft)));
}
export function isCurrentBuild(a,model){
 if(currentWedge(a)!==model)return false;
 const own=exact(a);
 return !own||!a.targetLofts||a.targetLofts.includes(own.loft);
}
export function actualStamp(a){
 return exact(a)?.label;
}
export function wedgeTests(a,models){
 const label=(name,mark)=>a.role+" · "+name+(mark?" · "+mark:"");
 const choices=models.flatMap(m=>buildRows(a,m.model).map(r=>label(m.model,r.label)));
 const stamp=actualStamp(a);
 const manual=cleanSole(a);
 const marks=stamp||[manual.loft,manual.grind,manual.bounce].filter(Boolean).join(" ");
 const reference=label(a.baseline,marks);
 return {choices,reference};
}
