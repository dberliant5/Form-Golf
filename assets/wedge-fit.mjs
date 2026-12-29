import {stamps,wedgeFamily} from "./wedge-sole.mjs";
import {additions} from "./release-catalog.mjs";
// Tags describe test scenarios, not measured performance.
const catalog=[
 ["Callaway","Opus SP","https://www.callawaygolf.com/golf-clubs/wedges/spr5907583.html",[
  ["S","standard full versatile","Compare square pitches and full swings with the S sole."],
  ["W","soft steep sand","The wide sole supports shots in fluffy sand. Check the leading edge on tight turf."],
  ["C","firm shallow open","Try the lower-bounce C with the face open on firm turf. Check for digging in softer lies."]]],
 ["Cleveland","RTZ 2","https://us.dunlopsports.com/cleveland-golf/clubs/wedges/rtz-2-set-builder/rtz-2-wedge-set-builder/rtz2-wedge-set.html",[
  ["MID","standard versatile mixed","The V-shaped sole is a useful reference across different lies."],
  ["FULL","soft steep sand full","The higher-bounce sole supports full shots and bunker play. Test it off short grass too."],
  ["ADAPT","open versatile","The ADAPT sole has heel, toe and trailing-edge relief with full-face grooves. Compare open-face shots and check your landing spot with a square face."],
  ["LOW","firm shallow tight","Test the low leading edge on tightly cut grass and firmer sand, then check your heavier misses."]]],
 ["Kirkland","Signature Gen 3 Forged","https://www.costco.com/p/-/kirkland-signature-gen-3-forged-wedge-set/4201019747",[
  ["Wedge Set","standard versatile full mixed","Sold together at 52°, 56° and 60°. Test the 52° against your shortest full-swing iron. You cannot choose a separate sole grind."]]],
 ["PING","s259","https://ping.com/en-us/golf-clubs/wedges/s259-wedge",[
  ["S","standard versatile full mixed","PING lists 12° of effective bounce at 46° through 56° and 10° at 58° and 60°. Start with full shots, then check contact with the face open."],
  ["W","soft steep dig","The wide sole has 14° of effective bounce at lofts from 50° to 60°. If you take deep divots, compare turf depth with your current wedge at the same loft."],
  ["T","firm open tight","PING lists 6° of effective bounce at 58°, 60° and 62°. Try opening the face on firm turf. Check carry when the ball sits down."]]],
 ["TaylorMade","MG5","https://www.taylormadegolf.com/MG5-Wedge/DW-TC647.html",[
  ["SB","standard full mixed","Use standard bounce as a reference on square swings from different lies."],
  ["HB","steep soft sand","Try high bounce to limit digging in softer conditions. Check contact on firm turf."],
  ["LB","firm shallow open tight","Try low bounce on a tight lie with a shallow swing. Check how easily the club slips under the ball."]]],
 ["Titleist","Vokey SM11","https://www.titleist.com/product/vokey-sm11/MASTER-SM11.html",[
  ["F","full square standard","The full sole gives you a stable reference on square-faced approaches."],
  ["S","versatile","The S grind narrows the full sole at the trailing edge. Compare contact as you vary shaft lean."],
  ["D","steep soft open dig","Test the extra bounce on deep divots, then open the face to check versatility."],
  ["06 K","firm tight","Titleist offers the 06 K at 58° and 60° with 6° of bounce. Test the wide sole on tight lies and check that it clears your usual bunker lip."],
  ["12 K","soft sand dig","Titleist offers the 12 K at 58° and 60° with 12° of bounce. Compare how deeply it enters soft sand. Check the carry gap below your next wedge."],
  ["M","open versatile shallow","Compare different face angles around the green, especially if you take little turf."]]]
];
for(const [brand,line,sole,tags,note,url] of additions.wedges){
 let item=catalog.find(r=>r[0]===brand&&r[1]===line);
 if(!item){item=[brand,line,url,[]];catalog.push(item)}
 item[3].push([sole,tags,note]);
}
export const wedgeBrands=catalog.map(([brand])=>brand);
export const wedgeNames=catalog.flatMap(([brand,line,url,soles])=>soles.map(([sole])=>[brand,line,sole].join(" ")));
export const modes=[
 ["All brands — recommended","Compare every available brand."],
 ["Only selected brands","Compare the brands you choose."],
 ["Exclude selected brands","Leave out the brands you choose."],
 ["One-brand fitting","Compare options from one brand."]
];
export function eligibleBrands({brandMode,brands=[]},pool=wedgeBrands){
 const mode=modes.findIndex(([label])=>label===brandMode);
 if(mode===0)return pool;
 const picked=pool.filter(b=>brands.includes(b));
 if(mode<1||!picked.length||mode===3&&picked.length!==1)return [];
 return mode===2?pool.filter(b=>!picked.includes(b)):picked;
}
export const extraShots=["Full swings","Standard pitches","Open-face shots","Bunkers"];
function secondaryMatch(a,tags){
 const shot=a.play?.second;
 if(!extraShots.includes(shot)||shot===a.shots)return "";
 const key={"Full swings":"full","Standard pitches":"standard","Open-face shots":"open",
  Bunkers:a.bunker==="Firm / shallow sand"?"tight":"sand"}[shot];
 return tags.includes(key)?shot:"";
}
// Total points always come first. Priorities sequence trials without
// adding points or implying a measured difference between products.
export function testOrder(a,b){
 return b.score-a.score||b.points.Shots[0]-a.points.Shots[0]||
   Number(!!b.secondMatch)-Number(!!a.secondMatch);
}
export function wedgePicks(a){
 const allowed=eligibleBrands(a);
 if(!allowed.length)throw Error("Choose at least one available brand.");
 const weights={},rules=[];
 let group="Turf";
 const add=(k,n)=>{rules.push({group,k,n});weights[k]=(weights[k]||0)+n};
 if(a.conditions==="Firm / tight")add("firm",3);
 else if(a.conditions==="Soft / lush")add("soft",3);
 else add("mixed",2);
 group="Delivery";
 if(a.delivery==="Steep / digger"){add("steep",3);add("dig",1)}
 else if(a.delivery==="Shallow / picker")add("shallow",3);
 else if(a.delivery==="Neutral")add("standard",1);
 group="Shots";
 switch(a.shots){
  case "Full swings":add("full",6);add("square",2);break;
  case "Open-face shots":add("open",6);break;
  case "Bunkers":
   if(a.bunker==="Firm / shallow sand")add("tight",6);
   else add("sand",a.bunker==="Soft / fluffy"?8:4);
   break;
  case "Standard pitches":add("standard",4);break;
  default:add("versatile",4);
 }
 // Fixed denominator per golfer. Changing the brand pool cannot improve a grade.
 const possible=Object.values(weights).reduce((total,n)=>total+n,0);
 const setNote={
   "Under 44°":"The gap to 52° exceeds 8°. Check whether you need another club in between.",
   "44–46°":"The first gap is 6–8°. Measure the carry difference before committing.",
   "47° or more":"Check for overlap with your pitching wedge, especially near 52°.",
   "Not sure":"Confirm your pitching wedge loft before judging the first gap."
 }[a.loft];
 const setAdjustment={"Under 44°":-5,"44–46°":-2,"47° or more":0,"Not sure":-2}[a.loft]??0;
 // The explorer uses 0/1/2 for different, close and match. Only active
 // scoring tags may show a match. Unreported delivery stays open.
 function factors(tags){
  const has=k=>tags.includes(k);
  const active=k=>has(k)&&weights[k]>0;
  const turf=has("soft")?"Soft":has("firm")?"Firm":has("mixed")?"Mixed":"Unspecified";
  const delivery=has("steep")?"Steep":has("shallow")?"Shallow":has("standard")?"Neutral":has("dig")?"Digging":"Unspecified";
  const roles={full:"Full swings",open:"Open face",standard:"Standard pitches",versatile:"Versatility",tight:"Firm sand test",sand:"Bunker play"};
  const shot=Object.keys(roles).find(k=>active(k)&&(k!=="standard"||a.shots==="Standard pitches"));
  return {
   Turf:{value:turf,weight:["soft","firm","mixed"].some(active)?2:has("mixed")?1:turf==="Unspecified"?null:0},
   Shots:{value:roles[shot]||roles[Object.keys(roles).find(has)]||"Unspecified",weight:shot?2:0},
   Delivery:{value:delivery,weight:!["Neutral","Steep / digger","Shallow / picker"].includes(a.delivery)||delivery==="Unspecified"?null:
    active("steep")||active("shallow")||a.delivery==="Neutral"&&has("standard")?2:active("dig")?1:0}
  };
 }
 function breakdown(tags,brand){
  const points={Shots:[0,0],Turf:[0,0],Delivery:[0,0]};
  for(const {group,k,n} of rules){
   points[group][1]+=n;
   if(tags.includes(k))points[group][0]+=n;
  }
  const adjustment=brand==="Kirkland"?setAdjustment:0;
  const secondMatch=points.Shots[0]>0?secondaryMatch(a,tags):"";
  return {points,adjustment,secondMatch,score:Object.values(points).reduce((sum,[earned])=>sum+earned,adjustment)};
 }
 const ranked=catalog.filter(([brand])=>allowed.includes(brand)).flatMap(([brand,line,url,soles])=>
  soles.map(([sole,tags,why])=>({
   brand,possible,model:[brand,line,sole].join(" "),url,
   why:why+(brand==="Kirkland"?" "+setNote:"")+(brand==="TaylorMade"&&sole==="HB"?(a.handedness==="Left-handed"?" TaylorMade lists a left-handed 60° HB with 12° of bounce. Check left-handed HB availability at other lofts before testing.":a.handedness==="Right-handed"?" TaylorMade lists a 56° HB with 14° of bounce and a 60° HB with 12°. Choose the loft that fills your carry gap.":""):""),
   traits:tags.split(" "),factors:factors(tags.split(" ")),...breakdown(tags.split(" "),brand)
  }))).filter(m=>!a.targetLofts||stamps(wedgeFamily(m.model),a.handedness).some(r=>r.model===m.model&&a.targetLofts.includes(r.loft))).sort((a,b)=>testOrder(a,b)||a.model.localeCompare(b.model));
 if(allowed.length===1)return ranked;
 const shortlist=ranked.filter((m,i)=>ranked.findIndex(x=>x.brand===m.brand)===i);
 // A turf/delivery winner can hide the only sole suited to the requested shot.
 // Include the highest scoring direct match without boosting its score.
 if(shortlist.some(m=>m.factors.Shots.weight>0))return shortlist;
 const trial=ranked.find(m=>m.factors.Shots.weight>0);
 return trial?ranked.filter(m=>shortlist.includes(m)||m===trial):shortlist;
}

export function availableLofts(a){
 const brands=eligibleBrands(a);
 const lofts=new Set();
 for(const [brand,line,,soles] of catalog){
  if(!brands.includes(brand))continue;
  const names=soles.map(([sole])=>[brand,line,sole].join(" "));
  for(const row of stamps(wedgeFamily(names[0]),a.handedness)){
   if(names.includes(row.model))lofts.add(row.loft);
  }
 }
 return lofts;
}
