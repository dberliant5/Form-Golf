// Synthetic decision boundaries, not measured outcomes or a fitter endorsement.
// Expectations are about player needs, not preferred brands or specific winners.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {guide} from "../assets/fit-guides.mjs";
import {firstTest} from "../assets/fit-decisions.mjs";
import {modes} from "../assets/wedge-fit.mjs";
import {ironReport} from "../assets/iron-comparison-v1.mjs";
import {putterTask} from "../assets/putter-fit.mjs";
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
function verdict(score,support,exact=true){
 const decide=runInNewContext("("+src.slice(src.indexOf("function recommendation("),src.indexOf("function currentContext(")).trim()+")",{
  r1:v=>Math.round(v*10)/10,ENG:{compare:()=>[{delta:8,label:"Dispersion"}]},V81:{recommendationEvidence:()=>support}
 });
 return decide({s:{overall:85}},{score,detail:{},exact}).level;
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
assert.deepEqual(errors,[]);
console.log("PASS golfer quality scenarios",count);
