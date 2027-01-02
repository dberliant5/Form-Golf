// Synthetic decision boundaries, not measured outcomes or a fitter endorsement.
// Expectations are about player needs, not preferred brands or specific winners.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {guide} from "../assets/fit-guides.mjs";
import {techniqueTrial,firstTest,isolateMiss} from "../assets/fit-decisions.mjs";
import {modes} from "../assets/wedge-fit.mjs";
import {ironReport} from "../assets/iron-comparison-v1.mjs";
import {putterTask,putterTrial} from "../assets/putter-fit.mjs";
import {ownership,none,other,choices,changeCase} from "../assets/current-equipment.mjs";
import {decision as wedgeCall} from "../assets/wedge-decision.mjs";
const errors=[];
let count=0;
function scenario(name,check){
 count++;
 try{check()}catch(e){errors.push(name+" — "+e.message)}
}
function fit(id,a,only){
 return guide(id,{...a,brandMode:modes[only?3:0][0],brands:only?[only]:[]});
}
// Isolate the actual verdict function and supply synthetic score gaps.
const src=readFileSync(new URL("../assets/driver-results-controller-v96.js",import.meta.url),"utf8");
function verdict(score,support,exact=true,g,loss=false){
 const decide=runInNewContext("("+src.slice(src.indexOf("function recommendation("),src.indexOf("function currentContext(")).trim()+")",{
  r1:v=>Math.round(v*10)/10,ENG:{compare:()=>[{delta:8,label:"Dispersion"},...(loss?[{delta:-5,label:"Carry"}]:[])]},V81:{recommendationEvidence:()=>support}
 });
 return decide({s:{overall:85},p:{brand:"Sample",model:"One"}},{score,detail:{},exact},g).level;
}
scenario("Driver · current club ties",()=>assert.match(verdict(85),/Keep/));
scenario("Driver · large score gap but no evidence",()=>assert.match(verdict(70),/test/i));
scenario("Driver · missing benchmark status",()=>assert.match(verdict(70,{combined:90},null),/test/i));
scenario("Driver · invalid evidence",()=>assert.match(verdict(70,{combined:NaN}),/test/i));
scenario("Driver · evidenced and clear gain",()=>assert.match(verdict(70,{combined:90}),/candidate/i));
const iron={brandMode:"all",brands:[],strike:"mid_toe",strikeConsistency:"consistent",priorities:["forgiveness","distance"]};
scenario("Irons · toe pattern by feel only",()=>assert.equal(ironReport({...iron,strikeSource:"guess"}).primary.key,"dispersion95SqFt"));
scenario("Irons · confirmed repeated toe contact",()=>assert.equal(ironReport({...iron,strikeSource:"confirmed"}).primary.key,"zoneCarry"));
scenario("Irons · hold greens before chasing carry",()=>assert.equal(ironReport({...iron,priorities:["stopping","distance"]}).primary.key,"descentDeg"));
// Sand and turf can ask for different soles. See https://www.vokey.com/explained/wedge-bounce
const bunker={handedness:"Left-handed",conditions:"Soft / lush",delivery:"Steep / digger",shots:"Bunkers",bunker:"Firm / shallow sand",loft:"44–46°",gapping:"Pretty good"};
scenario("Wedge · digger with firm bunkers",()=>{
 const r=fit("wedges",bunker);
 assert.ok(r.models.some(m=>m.traits.includes("tight")),"missing firm-sand trial");
 assert.ok(r.models.some(m=>m.traits.includes("steep")));
});
scenario("Wedge · fluffy bunkers",()=>assert.ok(fit("wedges",{...bunker,bunker:"Soft / fluffy"}).models[0].traits.includes("sand")));
scenario("Wedge · fixed set with big first gap",()=>assert.match(fit("wedges",{...bunker,loft:"Under 44°"},"Kirkland").models[0].why,/exceeds 8/));
const putt={handedness:"Left-handed",miss:"Short putts",start:"Push",stroke:"Mostly straight",aim:"Not sure",head:"No preference",feel:"No preference",pace:"Distance is good",evidence:"Gate or measured data"};
scenario("Putter · left-handed push",()=>assert.match(fit("putter",putt).models[0].drill,/push starts left/));
scenario("Putter · good start but poor lag speed",()=>assert.match(putterTask({...putt,start:"On line",miss:"Speed control",pace:"Usually long"}).action,/25 feet/));
const wood={handedness:"Right-handed",role:"Replace a long iron",lie:"Rough",flight:"Too low",look:"No preference",gap:"Under 15 yd",miss:"Left"};
scenario("Fairway · narrow gap from rough",()=>{
 const r=fit("fairway",wood);
 assert.equal(r.models[0].profile,"Hybrid");assert.match(r.test,/overlap/);
});
scenario("Fairway · tee alternative",()=>assert.equal(fit("fairway",{...wood,lie:"Tee",role:"Below my driver"}).models[0].profile,"Fairway wood"));
scenario("Ball · price alone cannot rank performance",()=>assert.ok(fit("ball",{priority:"Value"}).models.every(m=>m.unscored)));
scenario("Ball · control around greens",()=>{assert.match(firstTest("ball",{priority:"Greenside control"})[1],/Chip/);assert.equal(fit("ball",{priority:"Greenside control",greenside:"Maximum possible"}).models[0].factors["Pitch spin"].value,"Highest")});
const bag={mode:"Carry",storage:"Minimal",weight:"Critical",divider:"No preference",rain:"Rarely",style:"No preference"};
scenario("Bag · walking with minimal gear",()=>assert.equal(fit("bags",bag).models[0].factors.Use.value,"Carry"));
scenario("Bag · walker limited to cart bags",()=>assert.match(fit("bags",bag,"Sun Mountain").reason,/no carry/i));
const shoe={shoe:"Waterproofing",climate:"All conditions",width:"Forefoot",walk:"Mostly walk",style:"Modern clean",fit:"Regular"};
scenario("Shoes · early morning wet grass",()=>assert.equal(fit("apparel",shoe).models[0].factors.Rain.value,"Waterproof"));
scenario("Shoes · unverified waterproofing under filters",()=>assert.match(fit("apparel",shoe,"PUMA").reason,/unverified|no verified/i));
const glove={weather:"Wet",fit:"Snug",material:"Value",wear:"Average",side:"Left",hand:"No issue"};
scenario("Glove · rain model excluded",()=>assert.match(fit("gloves",glove,"Titleist").extra,/No dedicated rain/));
scenario("Glove · budget without prices",()=>assert.match(fit("gloves",{...glove,weather:"Dry"}).reason,/comparable prices/));
scenario("Driver · successful gamer",()=>assert.match(verdict(70,{combined:90},true,{current:"great",currentClub:{problems:[]}}),/Keep/));
scenario("Driver · same head",()=>assert.match(verdict(70,{combined:90},true,{currentClub:{brand:"Sample",model:"One"}}),/Keep your current head/));
scenario("Driver · conflicting categories",()=>assert.match(verdict(70,{combined:90},true,{current:"great",currentClub:{problems:["distance"]}},true),/trade-off/));
scenario("Wedge · clean grass and sand",()=>{
 const a={baseline:other,role:"SW",shots:"Standard pitches",sole:{turf:"Clean contact",sand:"Clean exit"}};
 assert.equal(wedgeCall(a).title,"Keep your SW");
 assert.equal(wedgeCall({...a,play:{results:"Rarely"}}).title,"Test before switching");
 assert.equal(wedgeCall({...a,shots:"Full swings"}).title,"Establish a baseline");
});
for(const id of ["putter","irons","ball","bags","gloves","apparel","fairway"]){
 scenario(id+" · purchase decision",()=>{
  const [keep,change]=choices(id).keep;
  const a={baseline:other,feedback:{keep,change:"Nothing — just comparing"}};
  const lead={score:8,factors:{}},reference={score:3,factors:{}};
  const read=ownership(id,a,{lead,reference});
  assert.match(read.title,/Keep/);
  assert.ok(read.basis.includes(keep.toLowerCase()));
  assert.match(changeCase(id,reference,lead,[],a.feedback).title,/No reason/);
  assert.match(ownership(id,{...a,baseline:none},{lead}).title,/baseline/);
  assert.match(ownership(id,a,{lead,warning:true}).title,/filters/);
  const improve={...a,feedback:{keep,change}};
  const test=ownership(id,improve,{lead,reference});
  assert.match(test.title,/Test before switching/);
  assert.ok(test.basis.includes(keep.toLowerCase())&&test.basis.includes(change.toLowerCase()));
  assert.match(ownership(id,improve,{lead}).title,/Test yours/);
  assert.match(ownership(id,improve,{lead,own:lead}).title,/Keep/);
  assert.match(ownership(id,improve,{lead,openFit:true}).title,/in person/);
 });
}
scenario("Driver · same fit gap, different evidence",()=>{
 const hit={strike:"toe",strikeSource:"confirmed",strikeConsistency:"mostly"};
 assert.match(verdict(70,{combined:90},true,hit),/candidate/);
 assert.match(verdict(70,{combined:90},true,{...hit,strikeSource:"repeated"}),/Verify/);
 assert.match(verdict(70,{combined:90},true,{...hit,strikeConsistency:"tends"}),/Verify/);
 assert.match(verdict(90,{combined:90},true,{...hit,strikeSource:"unknown"}),/Keep/);
 assert.match(firstTest("driver",{impact:{side:"toe",height:"high",source:"confirmed",frequency:"mostly"}})[1],/high toe/);
 assert.match(firstTest("driver",{impact:{side:"toe",source:"repeated",frequency:"mostly"}})[1],/spray/);
});
scenario("Irons · same finish, different starts",()=>{
 const a={priorities:["dispersion"],direction:"left",start:"left",curve:"straight"};
 assert.match(isolateMiss("irons",a).check,/alignment stick/);
 assert.match(isolateMiss("irons",{...a,start:"straight",curve:"draw"}).check,/curve/);
 assert.equal(isolateMiss("irons",{...a,direction:"none"}),null);
 assert.equal(isolateMiss("irons",{...iron,strikeSource:"confirmed"}),null);
 assert.match(isolateMiss("irons",{...iron,strikeSource:"guess"}).check,/tape/);
});
scenario("Fairway · isolate strike before crediting launch",()=>{
 const ranks=a=>fit("fairway",{...wood,...a}).models.map(m=>[m.model,m.score]);
 for(const contact of ["Thin contact","Heavy contact","Contact varies"]){
  for(const flight of ["Too high","Too low"])assert.deepEqual(ranks({contact,flight}),ranks({contact,flight:"About right"}));
 }
 assert.notDeepEqual(ranks({contact:"Clean contact"}),ranks({contact:"Thin contact"}));
});
scenario("Putter · check evidence before testing a new head",()=>{
 const a={...putt,baseline:other,evidence:"Mostly feel"};
 const lead={score:9,factors:{}},reference={score:5,factors:{}};
 assert.match(ownership("putter",a,{lead,reference}).title,/Verify/);
 assert.match(changeCase("putter",reference,lead,[],{},isolateMiss("putter",a)).title,/Verify/);
 assert.match(ownership("putter",putt,{lead,reference}).title,/Separate aim/);
 assert.match(ownership("putter",a,{lead,own:lead}).title,/Keep/);
 assert.equal(isolateMiss("putter",{...a,miss:"Speed control"}),null);
});
scenario("Ball · distinguish spin impressions from readings",()=>{
 const a={priority:"Driver distance",driverSpin:"Feels low"};
 assert.match(isolateMiss("ball",a).check,/similar strikes/);
 assert.equal(isolateMiss("ball",{...a,driverSpin:"Under 2,000 rpm"}),null);
 assert.equal(isolateMiss("ball",{...a,priority:"Feel"}),null);
});
scenario("Wedge · variable strike on priority shot",()=>{
 const a={baseline:other,shots:"Standard pitches",sole:{pitch:"Inconsistent contact"}};
 assert.match(wedgeCall(a).title,/repeatable contact/);
 assert.equal(wedgeCall({...a,sole:{pitch:"Starts left"}}).title,"Check your start line");
 assert.equal(wedgeCall({...a,sole:{pitch:"Digs into turf"}}).title,"Test before switching");
});
scenario("Technique · verified strike only",()=>{
 const impact={height:"high",source:"confirmed",frequency:"mostly"};
 assert.match(techniqueTrial("driver",{impact}),/lower/);
 assert.match(techniqueTrial("driver",{impact:{...impact,height:"low"}}),/higher/);
 for(const patch of [{source:"repeated"},{frequency:"tends"},{height:"middle"}])assert.equal(techniqueTrial("driver",{impact:{...impact,...patch}}),"");
});
scenario("Technique · avoid unsupported corrections",()=>{
 const a={...putt,baseline:other};
 assert.match(techniqueTrial("putter",a),/Aim the face/);
 assert.equal(techniqueTrial("putter",{...a,evidence:"Mostly feel"}),"");
 assert.match(techniqueTrial("putter",{...a,miss:"Long putts",pace:"Usually short"}),/longer backstroke/);
 assert.equal(techniqueTrial("putter",{...a,baseline:none}),"");
 assert.equal(techniqueTrial("putter",{...a,feedback:{change:"Nothing — just comparing"}}),"");
 assert.equal(techniqueTrial("irons",{currentBrand:"PING",start:"right",direction:"right",curve:"slice"}),"");
 assert.match(techniqueTrial("irons",{currentBrand:"PING",start:"right",direction:"right",curve:"straight"}),/Aim the face/);
 assert.match(techniqueTrial("fairway",{baseline:other,lie:"Fairway",contact:"Heavy contact"}),/brushes/);
 for(const id of ["bags","ball","gloves","apparel"])assert.equal(techniqueTrial(id,a),"");
});
scenario("Technique · carry and release are separate",()=>{
 const pick=miss=>techniqueTrial("wedges",{baseline:other},{key:"pitch",miss});
 assert.match(pick("Lands short"),/longer backswing/);
 assert.match(pick("Lands long"),/shorter backswing/);
 assert.match(pick("Too little rollout"),/closer to the hole/);
 assert.match(pick("Too much rollout"),/farther from the hole/);
 assert.equal(pick("Clean contact"),"");
});
scenario("Driver · other gains cannot establish better sound or carry",()=>{
 const check=problems=>verdict(70,{combined:90},true,{currentClub:{problems}});
 for(const issue of ["feel","looks","distance"])assert.match(check([issue]),/main concern/);
 assert.match(check(["launch_high","launch_low"]),/flight window/);
});
scenario("Irons · retain stopping power when looking for distance",()=>{
 const s={brandMode:"all",currentBrand:"Callaway",currentIrons:"X Forged",priorities:["distance","stopping"]};
 const r=ironReport(s);
 assert.equal(r.testOrder[1],r.protectedTrial.model);
 const [carry,angle]=r.protectedTrial.checks;
 assert.ok(carry.candidate>carry.owned&&angle.candidate>=angle.owned);
 assert.equal(ironReport({...s,currentIrons:"Unknown"}).protectedTrial,null);
 const filtered=ironReport({...s,brandMode:"single",brands:["Callaway"]});
 assert.ok(filtered.testOrder.every(n=>n.startsWith("Callaway ")));
});
scenario("Ball · unknown swing speed respects all three test bands",()=>{
 const scores=speed=>new Map(fit("ball",{speed,priority:"Driver distance"}).models.map(x=>[x.model,x.score]));
 const known=["Under 85 mph","95–104 mph","115+ mph"].map(scores);
 for(const [name,score] of scores("Not sure"))assert.equal(score,Math.min(...known.map(group=>group.get(name))));
});
scenario("Wedges · prioritize contact only for active shots",()=>{
 const trial={...bunker,shots:"Chips",sole:{chips:["Digs into turf"]}};
 const picks=a=>fit("wedges",a,"Callaway").models;
 assert.ok(picks(trial).some(m=>m.contactTrial));
 assert.ok(picks({...trial,skip:["chips"]}).every(m=>!m.contactTrial));
 assert.ok(picks({...trial,sole:{chips:["Digs into turf","Skips into the ball"]}}).every(m=>!m.contactTrial));
 const plain=picks({...trial,sole:{}});
 for(const m of picks(trial))assert.equal(m.score,plain.find(x=>x.model===m.model).score);
});
scenario("Putter · select a meaningful contrast at equal fit",()=>{
 const make=(Aim,Feel,score=1)=>({score,model:Aim+Feel,factors:{Aim:{value:Aim},Feel:{value:Feel}}});
 const rows=[make("Dot","Soft"),make("Dot","Soft"),make("Line","Soft"),make("Dot","Firm")];
 assert.equal(putterTrial(putt,rows).alt,rows[2]);
 assert.equal(putterTrial({...putt,miss:"Speed control"},rows).alt,rows[3]);
 assert.equal(putterTrial(putt,[rows[0],rows[1],make("Line","Soft",0)]),null);
});
scenario("Fairway · approach trial depends on clean contact",()=>{
 const approach=contact=>fit("fairway",{...wood,contact,role:"Hold more greens",flight:"About right"}).models;
 assert.equal(approach("Clean contact")[0].factors.Flight.weight,1);
 assert.ok(approach("Thin contact").every(m=>m.factors.Flight.weight===null));
});
scenario("Bags · storage feedback emphasizes organization",()=>{
 const p={...bag,storage:"A lot"};
 const before=fit("bags",p).models;
 assert.ok(fit("bags",{...p,feedback:{change:"Storage"}}).models.some(m=>m.score>before.find(x=>x.model===m.model).score));
});
scenario("Shoes · walking and heat cannot override waterproofing",()=>{
 for(const width of ["Forefoot","Heel","Across the top","No trouble"]){
  const rows=fit("apparel",{...shoe,width,climate:"Hot / humid"}).models;
  assert.ok(Math.min(...rows.filter(m=>m.factors.Rain.value==="Waterproof").map(m=>m.score))>Math.max(...rows.filter(m=>m.factors.Rain.value!=="Waterproof").map(m=>m.score)));
 }
});
scenario("Gloves · prioritize the stated concern unless wet grip is needed",()=>{
 const trial={...glove,material:"No preference",weather:"Dry",feedback:{change:"Durability"}};
 assert.equal(fit("gloves",trial).models[0].profile,"Practice");
 assert.equal(fit("gloves",{...trial,weather:"Wet"}).models[0].profile,"Rain");
});
import {testDecision as savedVerdict} from "../assets/club-test.mjs";
scenario("Wedge control · separate dry and damp observations",()=>{
 const goal="Stop inside your target circle from dry grass";
 const damp=goal.replace("dry","damp");
 const key=g=>JSON.stringify(["wedges","A","B",g]);
 const tests={[key(goal)]:{a:4,b:8,previous:{a:5,b:9}}};
 const decide=g=>savedVerdict(tests,"wedges","A","B",g);
 assert.equal(decide(damp),null);
 assert.equal(decide(goal).title,"Worth a closer look");
 tests[key(damp)]={a:8,b:4};
 assert.equal(decide(goal).title,"Check the tradeoff");
 assert.equal(decide(damp).title,"Repeat the test");
});
scenario("Iron testing starts with the fitting shortlist",()=>{
 const report=ironReport({...iron,priorities:["distance","forgiveness"]});
 assert.equal(report.testOrder[0],report.first.model);
 assert.ok(report.testOrder.length>1);
 assert.ok(report.testOrder.every(x=>report.names.includes(x)));
});
import {personalTrial,driverTrial,monitorRead,shotSummary} from "../assets/personal-trials.mjs";
scenario("Driver · landmark, signed boundaries and median",()=>{
 const ref=Array(10).fill("240, -15").join("\n");
 const alt=[...Array(8).fill("245 0"),"299 +16","320 -16"].join(";");
 const m=monitorRead(ref,alt,30,240);
 assert.deepEqual(m.ref,{typical:240,left:0,right:0,inPlay:10,success:0});
 assert.deepEqual(m.chall,{typical:245,left:1,right:1,inPlay:8,success:8});
 assert.equal(m.tradeoff,true);
 assert.equal(shotSummary(ref+"\n240, 0",30,0),null);
 assert.equal(shotSummary(ref.replace("240","NaN"),30,0),null);
 assert.equal(shotSummary(ref,0,0),null);
});
scenario("Personal trials · repeat sessions, reversed pair, eligibility and contrary results",()=>{
 const now=Date.parse("2026-12-01");
 const key=(a,b,g)=>JSON.stringify(["irons",a,b,g]);
 const r={a:3,b:6,date:"2026-11-30"};
 const tests={[key("A","B","carry")]:r};
 const read=(models=["C","B"],time=now)=>personalTrial(tests,"irons","A",models,"carry",["carry","stop"],time);
 assert.equal(read(),null);
 const rev={a:7,b:4,date:"2026-11-30"};
 tests[key("B","A","carry")]=rev;
 assert.equal(read(),null);
 rev.date="2026-11-23";
 assert.equal(read().model,"B");
 assert.equal(read(["C"]),null);
 assert.equal(read(undefined,now+200*86400000),null);
 rev.monitor={width:30,landmark:0};
 assert.equal(read(),null);
 delete rev.monitor;
 tests[key("B","A","stop")]={a:5,b:7,date:"2026-11-28"};
 assert.equal(read(),null);
});
scenario("Driver · close fits protect dispersion and verified contact",()=>{
 const row=(model,score,distance,spread,retention)=>({model,score,factors:[["Distance",distance],["Dispersion",spread],["Forgiveness",86],["Launch",80],["Spin Control",84],["Ball Speed Retention",retention]]});
 const a=row("A",90,85,90,85),b=row("B",89,91,89,83);
 assert.equal(driverTrial([a,b],"C","distance").model,"B");
 assert.equal(driverTrial([a,b],"C","distance",{source:"confirmed",frequency:"mostly",side:"toe"}),null);
 assert.equal(driverTrial([a,b],"C","accuracy"),null);
 assert.equal(driverTrial([a,{...b,score:88.75}],"C","distance"),null);
 assert.equal(driverTrial([a,row("B",89,91,80,85)],"C","distance"),null);
 assert.equal(driverTrial([a,{...b,factors:[]}],"C","distance"),null);
});
assert.deepEqual(errors,[]);
console.log("PASS golfer quality scenarios",count);
