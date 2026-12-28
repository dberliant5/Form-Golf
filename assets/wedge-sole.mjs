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
const fields={
 loft:["Loft",range(40,27)],bounce:["Bounce",range(0,21)],
 grind:["Grind","A B C D E F H K L M S T W X Z ADAPT FULL HB LB LOW MID SB SC SX 588".split(" ")],
 turf:["From grass",["Clean contact","Digs into turf","Skips into the ball","Inconsistent"]],
 sand:["From sand",["Clean exit","Digs and stays short","Skips or blades it","Inconsistent"]]
};
function choices(a){
 const rows=stamps(a.baseline,a.handedness);
 const marks=rows.map(r=>r.label);
 return {...(marks.length?{stamp:["Loft, grind and bounce",[...marks,manual]]}:{}),
  ...(!marks.length||a.sole?.stamp===manual?{loft:fields.loft,grind:fields.grind,bounce:fields.bounce}:{}),
  turf:fields.turf,sand:fields.sand};
}
export function cleanSole(a){
 const values={};
 for(const [k,[,items]] of Object.entries(choices(a))){
   if(items.includes(a.sole?.[k]))values[k]=a.sole[k];
 }
 return values;
}
export function soleForm(a){
 const form=Object.entries(choices(a)).map(([key,[label,items]])=>
  '<label>'+label+'<select data-sole="'+key+'"><option value="">Not sure</option>'+
  items.map(v=>'<option'+(a.sole?.[key]===v?' selected':'')+'>'+v+'</option>').join("")+'</select></label>').join("");
 return '<section class="soleFields"><style>#ironRoot .soleFields{margin:18px 0;border-block:1px solid var(--rule);padding:16px 0}#ironRoot .soleFields label{display:block;margin-top:12px}#ironRoot .soleFields select{display:block;width:100%;min-width:0;min-height:46px;font-size:16px}</style><div class="eyebrow">Your wedge · Optional</div><p class="fine">Check the markings on your wedge. How does it move through your usual lies?</p>'+form+'</section>';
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
  s.turf&&"Grass — "+s.turf,s.sand&&"Sand — "+s.sand].filter(Boolean).join("  /  ");
}
function test(value,lie){
 if(!value)return "";
 const direction=value.startsWith("Digs")?"try more bounce or a wider sole and check for less digging":
  value.startsWith("Skips")?"try less bounce or more sole relief and check for cleaner contact":
  value.startsWith("Clean")?"keep your current sole as the benchmark and make sure the alternative is just as reliable":
  "repeat the same shot and compare your most common miss";
 return "From "+lie+", "+direction+". ";
}
export function soleReport(a,models){
 const s=cleanSole(a),loft=exact(a)?.loft||parseInt(s.loft);
 const notes=test(s.turf,"grass")+test(s.sand,"sand");
 const rows=models.map(m=>{
   const family=wedgeFamily(m.model);
   const available=stamps(family,a.handedness).filter(r=>r.model===m.model);
   const match=available.filter(r=>r.loft===loft);
   const groups=new Map();
   for(const r of match.length?match:available){
     if(!groups.has(r.bounce))groups.set(r.bounce,[]);
     groups.get(r.bounce).push(r.loft+"°");
   }
   const lines=Array.from(groups,([b,ls])=>ls.join(", ")+" → "+b).join("<br>");
   return '<div style="border-top:1px solid var(--rule);padding:12px 0"><b>'+m.model+'</b><br>'+
     (family.startsWith("Kirkland")?"Fixed sole · ":"")+(loft&&!match.length?"No listed "+loft+"° match<br>":"")+
     (lines||"Confirm grind and bounce with the manufacturer")+'<br><a class="fine" href="'+m.url+'" target="_blank" rel="noopener noreferrer">Check specs ↗</a></div>';
 }).join("");
 return '<section class="reportBlock" data-sole-report><div class="eyebrow">Sole comparison</div><h2>Loft, grind and bounce</h2>'+
  (soleSummary(a)?'<p><b>Your wedge</b> · '+soleSummary(a)+'</p>':'')+
  (notes?'<p>'+notes+'Keep loft and face angle the same. Strike and delivery can also cause these misses.</p>':'')+
  '<p class="fine">'+(loft?"Showing your loft where listed. ":"")+'Loft → bounce. Sole width and relief affect how the club plays, even at the same bounce. Confirm availability for your hand and finish.</p>'+rows+'</section>';
}
