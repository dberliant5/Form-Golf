import {additions} from "./release-catalog.mjs";
import {firstTest} from "./fit-decisions.mjs";
// Today's Golfer 2025 robot test, individual category tables. Only the tested
// editions. The three driver table headings and methodology specify 78/93/114.
// https://www.todays-golfer.com/equipment/best/golf-balls-robot-tested/
export const ballSource="https://www.todays-golfer.com/equipment/golf-balls-robot-test-results-data-2025/";
// Relative bands derived once across the full 62-ball field, before exclusions.
// For each column, band = 1 + floor(5 * (count below + count equal / 2) / 62).
// Each driver block is carry, backspin, launch (78, 93, 114 mph in order).
// Last five are 80 mph iron carry, spin, launch, 40-yard pitch spin, compression.
const field=[
 ["Bridgestone e12 HiLaunch","11511511541511"],
 ["Bridgestone e12 Speed","52452352543444"],
 ["Bridgestone e12 Straight","12423322542422"],
 ["Bridgestone e6 Soft Feel","11512411533321"],
 ["Bridgestone Tour B RX","34224133424133"],
 ["Bridgestone Tour B RXS","14225113525132"],
 ["Bridgestone Tour B X","34245221515145"],
 ["Bridgestone Tour B XS","35125125215153"],
 ["Callaway Chrome Soft","33324324142422"],
 ["Callaway Chrome Tour","54253253224255"],
 ["Callaway Chrome Tour Triple Diamond","44254253134245"],
 ["Callaway Chrome Tour X","45145135115154"],
 ["Callaway ERC Soft","52332333351522"],
 ["Callaway Supersoft","41521521551511"],
 ["Callaway Warbird+","52452442342543"],
 ["Kirkland Signature V3.0","34234245315154"],
 ["Maxfli SoftFli","11511511551511"],
 ["Maxfli StraightFli","52552434343214"],
 ["Maxfli Tour","44243335242323"],
 ["Maxfli Tour S","23232332442423"],
 ["Maxfli Tour X","55155244234255"],
 ["Maxfli TriFli","22421532551533"],
 ["Mizuno Pro S","23243344224234"],
 ["Mizuno Pro X","53353354324235"],
 ["Mizuno RB 566","22432423315143"],
 ["Pinnacle Rush","11421532432432"],
 ["Pinnacle Soft","11511511421511"],
 ["PXG Tour","43334245324243"],
 ["PXG Tour X","43353255415245"],
 ["Seed SD-01","33333325143342"],
 ["Seed SD-02","54354352252444"],
 ["Seed SD-05","15215115114222"],
 ["Seed SD-15","11511411241531"],
 ["Seed SD-X1","44234234142334"],
 ["Srixon Q-Star (AD333)","22413212422431"],
 ["Srixon Q-Star Tour","33314224223322"],
 ["Srixon Soft Feel","12312511523421"],
 ["Srixon UltiSoft","11511511531511"],
 ["Srixon Z-Star","45125135315143"],
 ["Srixon Z-Star Diamond","45135145415154"],
 ["Srixon Z-Star XV","45135145415145"],
 ["TaylorMade Distance","42431443323313"],
 ["TaylorMade SpeedSoft","21511511451521"],
 ["TaylorMade Tour Response","33232422242412"],
 ["TaylorMade TP5","55145124135154"],
 ["TaylorMade TP5x","54154153244355"],
 ["Titleist AVX","32332442333312"],
 ["Titleist Pro V1","44244352323333"],
 ["Titleist Pro V1x","25144353224244"],
 ["Titleist Pro V1x Left Dash","23342351323325"],
 ["Titleist Tour Soft","33344444314353"],
 ["Titleist TruFeel","21521531351521"],
 ["Titleist Velocity","32441542351534"],
 ["Vice Drive","31432522252413"],
 ["Vice Pro","34244335133434"],
 ["Vice Pro Air","23223423242412"],
 ["Vice Pro Plus","35135244115155"],
 ["Vice Tour","42333444352445"],
 ["Wilson Duo Soft","11512313551511"],
 ["Wilson Staff Model","55253355434355"],
 ["Wilson Staff Model X","55255154434255"],
 ["Wilson Triad","24223223433322"]
];
export const ballNames=field.map(([name])=>name);
export const ballBrands=[...new Set(ballNames.map(name=>name.split(" ")[0]))];
const levels=["","Lowest","Below average","Middle","Above average","Highest"];
const band=(key,n)=>key==="Feel"?["","Lowest compression","Lower compression","Mid compression","Higher compression","Highest compression"][n]:levels[n];

export function ballGuide(a){
 const task=firstTest("ball",a);
 const speed=({"Under 85 mph":78,"85–94 mph":93,"95–104 mph":93,"105–114 mph":114,"115+ mph":114})[a.speed];
 const offset=speed===78?0:speed===114?6:3;
 const goal=a.priority||"";
 const terms=[];
 const add=(label,column,want,importance)=>{
  if(want)terms.push({label,column,want,importance});
 };
 // Fit preferences are heuristics. No interpolation between robot speeds.
 const launch={"Low / falls out of air":5,"Too high / balloons":1}[a.driverFlight];
 const spin={"Under 2,000 rpm":5,"2,000–2,399 rpm":4,"2,400–2,799 rpm":3,"2,800–3,199 rpm":2,"3,200+ rpm":1,"Feels low":4,"Feels high":2,"Feels normal":3}[a.driverSpin];
 const guess=a.driverSpin?.startsWith("Feels ");
 const stop=a.ironFlight==="More stopping power"||goal==="Approach stopping power"||a.conditions==="Firm greens";
 const feel={"Very soft":1,Soft:2,Medium:3,"Firm / fast":5}[a.feel];
 const check={"Maximum possible":5,High:4,Balanced:3,"I prefer release":1}[a.greenside];
 add("Driver carry",offset,goal==="Driver distance"?5:null,3);
 add("Driver spin",offset+1,spin,guess?1:2);
 add("Driver launch",offset+2,launch,goal.startsWith("Driver")?2:1);
 add("Iron carry",9,a.ironFlight==="More distance"?5:null,2);
 add("Iron spin",10,stop?5:null,goal==="Approach stopping power"?3:2);
 add("Iron launch",11,{"More height":5,"Lower / more penetrating":1}[a.ironFlight],2);
 add("Pitch spin",12,check||(goal==="Greenside control"||a.conditions==="Firm greens"?5:null),goal==="Greenside control"?3:1);
 add("Feel",13,feel,goal==="Feel"?3:1);
 terms.sort((x,y)=>y.importance-x.importance||Number(y.label==="Feel"&&goal==="Feel")-Number(x.label==="Feel"&&goal==="Feel"));
 const acrossSpeeds=!speed&&terms.some(t=>t.column<9);
 const models=field.map(([model,code])=>{
  const factors={};
  let score=0;
  const gaps=terms.map(t=>{
   const actual=Number(code[t.column]),delta=Math.abs(actual-t.want);
   // A missing speed cannot justify picking the middle robot table. Use
   // the largest band miss across all three tests for each driver trait.
   const values=acrossSpeeds&&t.column<9?[0,3,6].map(i=>Number(code[i+t.column%3])):[actual];
   const gap=Math.max(...values.map(v=>Math.abs(v-t.want)));
   const cost=gap*t.importance;
   const low=Math.min(...values),high=Math.max(...values);
   const value=low===high?band(t.label,low):band(t.label,low)+" to "+band(t.label,high);
   score-=cost;
   factors[t.label]={value,weight:-gap};
   return {...t,cost,actual,low,high,gap,value};
  });
  // Always show comparable evidence, even if all preferences are open.
  for(const [label,column] of [["Driver carry",offset],["Iron spin",10],["Pitch spin",12]]){
   factors[label]??={value:band(label,+code[column]),weight:null};
  }
  // Prefer an exact fit, then the smallest gap. Terms are already in priority order.
  const closest=gaps.slice().sort((x,y)=>x.gap-y.gap)[0];
  const biggest=gaps.slice().sort((x,y)=>y.cost-x.cost)[0];
  const description=x=>x.low!==x.high?x.label+" falls between the "+band(x.label,x.low).toLowerCase()+" and "+band(x.label,x.high).toLowerCase()+" bands across test speeds":x.label+" falls in the "+x.value.toLowerCase()+" band";
  return {model,score,factors,url:ballSource,unscored:!terms.length,
   why:!closest?"Your answers leave the measured traits open. Use this ball as a reference.":
    !closest.cost?description(closest)+", matching your target.":
    closest===biggest?"None of the measured traits match your targets exactly. Use this ball as a comparison.":
    description(closest)+". Even this closest match differs from your "+band(closest.label,closest.want).toLowerCase()+" target.",
   risk:biggest?.cost?description(biggest)+". Your target is "+band(biggest.label,biggest.want).toLowerCase()+". Check that difference on the course.":
    !closest?"There’s no measured reason to favor this ball over the others.":"Similar test bands can hide small differences. Compare typical misses before changing balls.",
   drill:task[1]};
 }).sort((x,y)=>y.score-x.score||x.model.localeCompare(y.model));
 const note={"Driver dispersion":"The test has no comparable shot widths. Check dispersion yourself.",
 "Iron consistency":"Averages don’t show carry variation. Check the spread of your own shots.",
 "Value":"Enter pack prices in Compare two models when two or more balls are available. Prices stay separate from fit.",
 "Feel":feel?"":"You left firmness open. Compare feel without seeing the logos."}[goal];
 const reason=[ goal?"You put "+goal.toLowerCase()+" first.":"",note,
  terms.length?"The order uses "+terms.map(x=>x.label.toLowerCase()).join(", ")+".":"No measured preference separates these balls. They appear alphabetically.",
  guess?"Your spin estimate has half the weight of an rpm range.":"",
  feel?"Compression is a rough guide to feel. Verify it with your putter.":"",
  a.conditions==="Wind stability"?"The test doesn’t measure crosswind drift. Compare the balls in wind.":""
 ].filter(Boolean).join(" ");
 const extra="Today’s Golfer tested these 62 models in 2025. "+(speed?"Driver reference · "+speed+" mph.":acrossSpeeds?"At unknown speed, each driver preference uses its largest mismatch at 78, 93 and 114 mph. Unscored carry uses 93 mph.":"Speed unknown. The driver reference is 93 mph.")+" The iron test used an 80 mph 7-iron and the pitch was 40 yards. Five bands compare the tested versions from lowest to highest. Your distances and newer versions may differ.";
 return {models,reason,extra,test:task[1]};
}

export const testBallNames=additions.ball.flatMap(group=>group.rpm.map(([model])=>model+" ("+group.edition+")"));
export function spinTests(a,brands){
 const low=a.greenside==="I prefer release",high=["High","Maximum possible"].includes(a.greenside);
 return additions.ball.map(group=>{
  const rows=group.rpm.filter(([model])=>brands.some(brand=>model.startsWith(brand+" ")))
    .map(([model,rpm])=>({model,rpm,name:model+" ("+group.edition+")"}))
    .sort((a,b)=>(low?a.rpm-b.rpm:high?b.rpm-a.rpm:0)||a.name.localeCompare(b.name));
  const note=low?"Lower spin first for the release you prefer.":high?"Higher spin first for more check.":"Listed alphabetically because you didn’t ask for a spin extreme.";
  return {...group,note,rows};
 }).filter(group=>group.rows.length);
}
export function spinPanel(groups,current){
 return groups.map(({rows,edition,source,yards,note})=>{
  const show=row=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #d6ded7"><span>${row.model}${row.name===current?" · Yours":""}</span><b style="white-space:nowrap">${row.rpm.toLocaleString("en-US")} rpm</b></div>`;
  return `<section class="reportBlock" data-spin-test><div class="eyebrow">${edition} · ${rows.length} ${rows.length===1?"ball":"balls"}</div>
   <h2>Spin on a ${yards}-yard pitch</h2><p>${note} Select a ball marked “${edition}” in the side-by-side test below.</p>
   ${rows.slice(0,3).map(show).join("")}
   ${rows.length>3?`<details><summary style="cursor:pointer;padding:14px 0">Show ${rows.length-3} more</summary>${rows.slice(3).map(show).join("")}</details>`:""}
   <p class="fine"><a href="${source}" target="_blank" rel="noopener noreferrer">View robot test ↗</a> · Published sample. The 2025 comparison used a different pitch distance. These results stay separate from its full-game ranking.</p></section>`;
 }).join("");
}

