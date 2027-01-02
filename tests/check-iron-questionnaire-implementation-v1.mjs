import assert from "node:assert/strict";
import fs from "node:fs";
import {IRON_QUESTIONNAIRE_V1 as Q,DRIVER_PARITY_CONTRACT_V1 as C} from "./iron-questionnaire-contract-v1.mjs";
const src=fs.readFileSync(new URL("../assets/iron-questionnaire-v1.js",import.meta.url),"utf8");
const hooks={
 handedness:['choice("handedness"'],brand_scope:['id="ironBrandScope"','class="brandMode"'],current_irons:['<select id="ironCurrentIrons"','<select id="currentBrand"'],
 current_set_makeup:['choice("currentSetMakeup"'],seven_iron_distance_or_speed:['id="ironCarry"'],
 strike_location:['data-field="strike"','class="ironFaceWrap"','class="strikeTargets"'],strike_source:['choice("strikeSource"'],
 strike_consistency:['choice("strikeConsistency"'],directional_miss:['choice("direction"'],trajectory:['choice("trajectory"'],
 carry_consistency:['choice("carryConsistency"'],turf_divot:['choice("turf"'],priorities:['data-field="priorities"','class="choiceRow priorityRank"'],
 launch_monitor_detail:['choice("launchMonitorDetail"'],review:['id="ironReview"','id="ironReviewPanel"','Your iron test list']
};
const implemented=[],missing=[];
for(const stage of Q){const required=hooks[stage.id];assert.ok(required,`No implementation hook definition for ${stage.id}`);const ok=required.every(token=>src.includes(token));(ok?implemented:missing).push(stage.id);}
assert.deepEqual(missing,[],"Every contracted Iron questionnaire stage must have a real preview control before questionnaire-complete status");
assert.deepEqual(implemented,Q.map(x=>x.id));
for(const v of ["range","general","none"])assert.ok(src.includes(`["${v}"`),`launch-monitor option ${v} missing`);assert.ok(!src.includes('data-v="exact"'));
for(const v of ["confirmed","repeated","guess","unknown"])assert.ok(src.includes(`["${v}"`),`strike-source option ${v} missing`);
assert.equal(C.strikeMap.interactiveGraphicRequired,true);assert.equal(C.strikeMap.sourceConfidenceRequired,true);
assert.equal(C.priorities.singleChoiceForbidden,true);assert.ok(src.includes("S[k].push(v)"),"priority order must be retained");
assert.equal(C.results.specificModelsRequired,true);assert.ok(src.includes("model:row.model")&&fs.readFileSync(new URL("../assets/fit-explorer.mjs",import.meta.url),"utf8").includes("escape(m.model)"),"result cards must render the specific model identity");
assert.ok(src.includes("Where do you struggle with your irons, if anywhere?"));
console.log("PASS iron questionnaire implementation coverage",implemented.length,"contracted stages implemented; FORM UX parity gates locked");

const driver=fs.readFileSync(new URL("../form-shell-14-11-7-v228.html",import.meta.url),"utf8");
for(const wording of ["Are you right- or left-handed?","Only selected brands","Exclude selected brands","Which brands should FORM consider?"]){
 assert.ok(driver.includes(wording)&&src.includes(wording),wording);
}
assert.doesNotMatch(src,/handicap|Which way do you play|JSON.stringify/i);
assert.ok(src.includes('id="high"')&&src.includes("S.high>=S.ironCarry"));
const {compare,eligible,catalog}=await import("../assets/iron-comparison-v1.mjs");
const all={brandMode:"all",brands:[]};
const only={brandMode:"choose",brands:["PING"]};
assert.equal(eligible(only).length+eligible({...only,brandMode:"exclude"}).length,eligible(all).length);
assert.ok(catalog({}).PING.includes("i240"));
for(const goal of ["distance","stopping","dispersion","forgiveness"]){
 const {rows,key}=compare(all,goal);
 assert.ok(rows.length>1 && rows.every(r=>Number.isFinite(r.value)&&r.url?.startsWith("https://")));
 assert.equal(rows.length,eligible(all).filter(x=>Number.isFinite(x[key])).length);
 assert.deepEqual(compare(only,goal).rows,rows.filter(x=>x.model.startsWith("Ping ")));
}
const toe={...all,strike:"mid_toe",strikeSource:"confirmed",strikeConsistency:"consistent"};
assert.equal(compare(toe,"forgiveness").key,"zoneCarry");
assert.equal(compare({...toe,strikeSource:"guess"},"forgiveness").key,"dispersion95SqFt");
assert.equal(compare({...toe,strike:"high_toe"},"forgiveness").key,"dispersion95SqFt");

const app=fs.readFileSync(new URL("../assets/app-1.js",import.meta.url),"utf8");
assert.ok(driver.includes('id="page-irons"') && driver.includes("openFit('irons')"));
assert.match(app,/function startCategoryFit\(id,saved,context=\{\}\)\{\s*if\(id==='irons'\)[^]*?mountIron\(host,saved,context\)/);
for(const title of ["Then what does it do?","Do you have launch-monitor data?","Review My Answers","Generate My Fit →","One-brand fitting"]){
 assert.ok(src.includes(title)&&driver.includes(title),title);
}
assert.deepEqual(eligible({...only,brandMode:"single"}),eligible(only));
assert.ok(src.includes('data-edit=') && src.includes('Save changes'));

const {ironReport}=await import("../assets/iron-comparison-v1.mjs");
const {bagEntry,plannedHand}=await import("../assets/fit-continuity.mjs");
const legacyBag={bag:{putters:{brand:"A",model:"Old"}}};
const bagItems=[{type:"putter",brand:"B",model:"New"},{type:"putter",brand:"C",model:"__custom__",customModel:"Custom"}];
assert.equal(bagEntry(legacyBag,"putter").model,"Old");
assert.equal(bagEntry({...legacyBag,bagItems:[]},"putter"),null);
assert.equal(bagEntry({...legacyBag,bagItems},"putter"),null);
assert.equal(bagEntry({...legacyBag,bagItems},"putter",1).model,"Custom");
const multiPlan={categories:["driver","irons"],savedAt:"2026-02"};
assert.equal(plannedHand(multiPlan,{driver:{savedAt:"2026-01",playingHand:"left"}},"irons"),undefined);
assert.equal(plannedHand(multiPlan,{driver:{savedAt:"2026-03",playingHand:"left"}},"irons"),"left");
const trialsFor=goal=>ironReport({brandMode:"all",priorities:["distance",goal]}).testOrder;
assert.equal(trialsFor("dispersion")[0],trialsFor("stopping")[0]);
assert.notEqual(trialsFor("dispersion")[1],trialsFor("stopping")[1]);
const report=ironReport({...toe,priorities:["forgiveness","distance"]});
assert.equal(report.primary.key,"zoneCarry");
assert.equal(report.first.value,Math.min(...report.primary.rows.map(r=>r.value)));
assert.ok(report.shortlist.length<=5);
assert.equal(new Set(report.shortlist.map(r=>r.model.split(" ")[0])).size,report.shortlist.length);
assert.equal(ironReport({...only,priorities:["stopping","distance"]}).primary.goal,"distance");
assert.ok(ironReport({...only,priorities:["distance","dispersion"]}).shortlist.every(r=>r.model.startsWith("Ping ")));
assert.equal(ironReport({...only,priorities:["stopping"]}).first,undefined);
assert.ok(src.includes("Head-to-head")&&src.includes("How FORM reads your fit"));

const restricted=ironReport({...only,priorities:["distance","dispersion"]});
const outsider=ironReport({brandMode:"all",priorities:["distance"]}).primary.rows.find(x=>!x.model.startsWith("Ping "));
const [currentBrand,...modelParts]=outsider.model.split(" ");
const withControl=ironReport({...only,priorities:["distance","dispersion"],currentBrand,currentIrons:modelParts.join(" ")});
assert.deepEqual(withControl.primary.rows,restricted.primary.rows);
assert.deepEqual(withControl.shortlist,restricted.shortlist);
assert.equal(withControl.current,undefined);
assert.deepEqual(withControl.comparisons[0].club,outsider);
assert.equal(withControl.comparisons[0].advantage,Math.sign(outsider.value-restricted.first.value));
assert.equal(restricted.comparisons.length,0);
const {pairedTest}=await import("../assets/iron-comparison-v1.mjs");
const paired=pairedTest(report.metrics);
assert.ok(paired.count>=3 && paired.ranks.every(n=>n>=1&&n<=paired.count));
assert.equal(pairedTest([{rows:[]},{rows:[]}]),null);
assert.equal(pairedTest([{rows:[{model:"A",value:1},{model:"B",value:2},{model:"C",value:3}]},{rows:[{model:"C",value:3},{model:"B",value:2},{model:"A",value:1}]}]).model,"B");

const {guide,questions,pools}=await import("../assets/fit-guides.mjs");
const {runInNewContext}=await import("node:vm");
const schemas=runInNewContext(app.slice(0,app.indexOf('let activeCat'))+';fitSchemas');
const ballSource=fs.readFileSync(new URL("../assets/app-2.js",import.meta.url),"utf8");
const ball=runInNewContext(ballSource.slice(ballSource.indexOf('const formBallDB='),ballSource.indexOf('const _formBaseResults'))+';({formBallDB,formBallScore,formBallWeights,formBallTarget})');
for(const id of ["ball","fairway","putter","wedges","apparel","gloves","bags"]){
 assert.ok(driver.includes('data-home-fit="'+id+'"')&&driver.includes('data-fit-accordion="'+id+'"'));
 const list=questions(id,schemas);
 assert.equal(new Set(list.map(q=>q.id)).size,list.length);
 for(const q of list)for(const v of q.opts){
   const a=Object.fromEntries(list.map(x=>[x.id,x.opts[0]]));a[q.id]=v;
   a.brands=[pools[id][0]];
   const {models,reason,test,extra}=guide(id,a,ball.formBallDB);
   if(id==="ball")assert.ok(ball.formBallDB.every(b=>Number.isFinite(ball.formBallScore(b,a))));
   assert.ok(models.length>=(a.brandMode.startsWith("All brands")?2:1)&&models.every(x=>x.model&&x.why&&x.risk&&x.drill));
   assert.ok(reason&&test&&extra&&!/undefined/.test(reason+test+extra));
 }
}
console.log("PASS all seven additional fitting guides");
const {modes,wedgeBrands,eligibleBrands,wedgePicks}=await import("../assets/wedge-fit.mjs");
const wedgeQuestions=questions("wedges",schemas);
assert.equal(wedgeQuestions[1].id,"brandMode");
const defaults=Object.fromEntries(wedgeQuestions.map(q=>[q.id,q.opts[0]]));
for(let mask=0;mask<2**wedgeBrands.length;mask++){
 const brands=wedgeBrands.filter((_,i)=>mask&(1<<i));
 for(const [i,[brandMode]] of modes.entries()){
  const a={...defaults,brands,brandMode};
  const expected=i===0?wedgeBrands:i===1?brands:i===2&&brands.length?wedgeBrands.filter(b=>!brands.includes(b)):i===3&&brands.length===1?brands:[];
  assert.deepEqual(eligibleBrands(a),expected);
  if(!expected.length){assert.throws(()=>wedgePicks(a));continue}
  const picks=guide("wedges",a).models;
  assert.deepEqual([...new Set(picks.map(x=>x.brand))].sort(),[...expected].sort());
  assert.equal(new Set(picks.map(x=>x.model)).size,picks.length);
  if(expected.length===1){
   assert.equal(picks.length,({Titleist:7,Cleveland:5,Kirkland:1,Callaway:5,PING:6,TaylorMade:5}[expected[0]]));
  }else{
   // Each brand keeps its winner. Only allow a second sole when every
   // brand winner misses the shot and an eligible shot match exists.
   const groups=expected.map(brand=>wedgePicks({...a,brands:[brand],brandMode:modes[3][0]}));
   const leaders=groups.map(g=>g[0]);
   const matches=x=>x.factors.Shots.weight>0;
   const bestShot=groups.flat().filter(matches).sort((a,b)=>b.score-a.score||a.model.localeCompare(b.model))[0];
   if(!leaders.some(matches)&&bestShot)leaders.push(bestShot);
   const identity=rows=>rows.map(x=>[x.model,x.score]).sort((a,b)=>a[0].localeCompare(b[0]));
   assert.deepEqual(identity(picks),identity(leaders));
  }
 }
}
assert.notEqual(wedgePicks(defaults)[0].model,wedgePicks({...defaults,shots:"Bunkers",bunker:"Soft / fluffy"})[0].model);
const pingSoles=wedgePicks({...defaults,brands:["PING"],brandMode:modes[3][0]});
for(const [sole,specs] of [["S",["12°","10°"]],["W",["14°","50°","60°"]],["T",["6°","58°","62°"]]]){
 const row=pingSoles.find(m=>m.model==="PING s259 "+sole);
 assert.ok(row.url.endsWith("/s259-wedge")&&specs.every(spec=>row.why.includes(spec)));
}
const sandProfile={...defaults,shots:"Bunkers",delivery:"Not sure",conditions:"Mixed",brands:["Titleist"],brandMode:modes[3][0]};
for(const [bunker,sole] of [["Firm / shallow sand","06 K"],["Soft / fluffy","12 K"]]){
 const rows=guide("wedges",{...sandProfile,bunker}).models;
 assert.equal(rows[0].model,"Titleist Vokey SM11 "+sole);
 assert.deepEqual(rows.filter(m=>m.factors.Shots.weight===2),[rows[0]]);
 assert.ok(rows.every(m=>m.factors.Delivery.weight===null));
 assert.match(rows[0].why,/58° and 60°/);
}
const firm=guide("wedges",{...sandProfile,brandMode:modes[0][0],bunker:"Firm / shallow sand"}).models;
for(const row of firm)assert.equal(row.factors.Shots.weight===2,row.traits.includes("tight"));
console.log("PASS wedge scope combinations and sand-specific comparisons");
const kirk=guide("wedges",{...defaults,brandMode:modes[3][0],brands:["Kirkland"]});
assert.equal(kirk.models.length,1);
assert.match(kirk.models[0].why,/52°.*56°.*60°.*exceeds 8°/);

const {direction}=await import("../assets/putter-fit.mjs");
for(const [id,pool] of Object.entries(pools)){
 const list=questions(id,schemas);
 assert.equal(list[1].id,"brandMode");
 const base=Object.fromEntries(list.map(q=>[q.id,q.opts[0]]));
 for(const brand of pool){
  for(const mode of [1,2,3]){
   const options={...base,brandMode:modes[mode][0],brands:[brand]};
   const result=guide(id,options,ball.formBallDB);
   assert.ok(result.models.length);
   assert.ok(result.models.every(m=>m.model.startsWith(brand+" ")===(mode!==2)));
  }
 }
 if(id==="putter"){
  for(const handedness of ["Left-handed","Right-handed"])for(const start of ["Push","Pull"]){
   const a={...base,start,handedness};
   const {models}=guide(id,a);
   const right=(handedness==="Right-handed")===(start==="Push");
   assert.ok(direction(a).includes(right?"starts right":"starts left"));
   assert.equal(models.length,handedness==="Right-handed"?18:13);
   assert.ok(models.every(m=>m.drill.includes(direction(a))));
   assert.equal(new Set(models.map(m=>m.risk)).size,models.length);
  }
  assert.notEqual(guide(id,base).models[0].model,guide(id,{...base,stroke:"Strong arc",aim:"Small sightline / dot"}).models[0].model);
 }
}
console.log("PASS guide brand inclusion, exclusion, putter handedness and story coverage");

for(const entry of ["index.html","static-test-v995.html"]){
 const loader=fs.readFileSync(new URL("../"+entry,import.meta.url),"utf8");
 for(const script of ["driver-strike-face-v231.js","driver-interview-copy-v156.js"])assert.ok(loader.includes(script),entry+" must load "+script);
}
assert.equal(ball.formBallWeights({driverSpin:"No idea"}).ds,0);
assert.equal(ball.formBallWeights({feel:"No preference"}).feel,0);
for(const id of Object.keys(pools)){
 const a=Object.fromEntries(questions(id,schemas).map(q=>[q.id,q.opts[0]]));
 const scored=ball.formBallDB.map(b=>({...b,score:ball.formBallScore(b,a)})).sort((a,b)=>b.score-a.score);
 const rows=guide(id,a,scored,{...ball.formBallTarget(a),weights:ball.formBallWeights(a)}).models;
 assert.ok(rows.length>2&&rows.every((x,i)=>Number.isFinite(x.score)&&(!i||x.score<=rows[i-1].score)),id);
}

const defaultsFor=id=>Object.fromEntries(questions(id,schemas).map(q=>[q.id,q.opts[0]]));
const sample=(id,opts)=>guide(id,{...defaultsFor(id),...opts}).models;
const ambiguous=sample('fairway',{role:'Not sure',look:'No preference',lie:'Fairway',flight:'Too low'});
assert.deepEqual(ambiguous.map(x=>x.score),[1,1,1,1,1,1,1,0,0,0,0]);
assert.deepEqual(new Set(ambiguous.filter(x=>x.score===1).map(x=>x.model)),new Set([
 "TaylorMade Qi35 Max Fairway","TaylorMade Qi35 Max Rescue","Callaway Elyte X Fairway","Titleist GT1 Fairway","Titleist GT2 Hybrid","Titleist GTS2 Fairway","Titleist GTS3 Fairway"
]));
assert.ok(sample("fairway",{role:"Not sure",look:"No preference",lie:"Fairway",flight:"About right"}).every(x=>x.score===0));
assert.match(sample('fairway',{role:'Replace a long iron',lie:'Rough'})[0].profile,/Hybrid/);
assert.equal(sample('gloves',{material:'Wet-weather grip'})[0].profile,'Rain');
assert.equal(sample('gloves',{material:'Durability'})[0].profile,'Practice');
assert.equal(sample('apparel',{shoe:'Traction'})[0].factors.Focus.value,'Stability');
assert.equal(sample('apparel',{shoe:'Walking comfort'})[0].factors.Focus.value,'Walking');
assert.equal(sample('bags',{mode:'Push cart'})[0].factors.Use.value,'Cart');
assert.equal(sample('bags',{mode:'Carry'})[0].factors.Use.value,'Carry');
const standard=defaultsFor('ball'),control=ball.formBallDB[0];
assert.equal(ball.formBallScore(control,standard),ball.formBallScore({...control,value:5},standard));
assert.ok(ball.formBallScore({...control,value:4.5},{...standard,priority:'Value'})>ball.formBallScore(control,{...standard,priority:'Value'}));
const dispersion={...standard,priority:'Driver dispersion',conditions:'Mixed conditions',driverSpin:'No idea',driverFlight:'Too high / balloons',ironFlight:'More height'};
assert.equal(ball.formBallWeights(dispersion).wind,0);
assert.equal(ball.formBallWeights(dispersion).speed,0);
assert.equal(ball.formBallScore(control,dispersion),ball.formBallScore({...control,wind:1,speed:1,ds:1},dispersion));
assert.ok(ball.formBallWeights({...dispersion,conditions:'Wind stability'}).wind>0);
assert.ok(ball.formBallWeights({...dispersion,driverSpin:'Feels high'}).ds<ball.formBallWeights({...dispersion,driverSpin:'3,200+ rpm'}).ds);
assert.ok(ball.formBallTarget(dispersion).launch<ball.formBallTarget({...dispersion,priority:'Iron consistency'}).launch);
const ballRows=opts=>{
 const a={...standard,...opts};
 return guide("ball",a,ball.formBallDB.map(b=>({...b,score:ball.formBallScore(b,a)})),{...ball.formBallTarget(a),weights:ball.formBallWeights(a)}).models;
};
assert.ok(ballRows(dispersion).every(m=>!m.factors.Wind&&!m.factors.Speed&&!m.factors['Driver spin']));
assert.ok(ballRows({priority:"Feel",feel:"Soft"}).every(m=>Object.keys(m.factors)[0]==="Feel"));
const {ballNames,ballBrands,ballSource:robotURL}=await import("../assets/ball-fit.mjs");
assert.equal(new Set(ballNames).size,62);
assert.equal(new Set(ballBrands).size,13);
for(const name of ball.formBallDB.map(b=>b.name))assert.ok(ballNames.includes(name));
for(const name of ["Kirkland Signature V3.0","Vice Pro Plus","Callaway Supersoft","Wilson Duo Soft","Bridgestone Tour B RX"])assert.ok(ballNames.includes(name));
const measured=sample("ball",standard);
assert.equal(measured.length,62);
assert.ok(measured.every(x=>x.url===robotURL&&x.factors["Pitch spin"]));
const singleBrand=sample("ball",{brandMode:modes[3][0],brands:["Kirkland"]});
assert.equal(singleBrand.length,1);
assert.deepEqual(singleBrand[0],measured.find(x=>x.model==="Kirkland Signature V3.0"));
assert.equal(singleBrand[0].factors["Pitch spin"].value,"Highest");
const distanceRows=speed=>sample("ball",{priority:"Driver distance",speed});
assert.notDeepEqual(distanceRows("Under 85 mph").map(x=>x.model),distanceRows("115+ mph").map(x=>x.model));
assert.equal(distanceRows("95–104 mph").find(x=>x.model==="Callaway Chrome Tour").factors["Driver carry"].value,"Highest");
assert.equal(guide("ball",{...standard,driverSpin:"No idea",priority:"Value",driverFlight:"Not sure",ironFlight:"Current window is good",greenside:"Not sure",feel:"No preference",conditions:"Mixed conditions"}).models.filter(x=>x.score!==0).length,0);
console.log('PASS contrasting equipment priorities and tied fairway ranks');

const {equipmentList,clean,plan,none}=await import('../assets/current-equipment.mjs');
const {putterNames,putterTask,putterShape,putterContrast}=await import('../assets/putter-fit.mjs');
const putters=equipmentList('putter',{putters:{Custom:['Custom 1']}},putterNames);
assert.ok(putters.includes('Custom Custom 1')&&putters.includes(none));
const neutralPutter={baseline:'PING Fetch (2024)',head:'No preference',aim:'Not sure',stroke:'Not sure',feel:'No preference'};
const putt=(impact,override={})=>sample('putter',{...neutralPutter,feedback:{impact},...override});
assert.equal(putt('Too firm')[0].factors.Feel.value,'Soft');
assert.equal(putt('Too soft')[0].factors.Feel.value,'Firm / crisp');
assert.equal(putt('Too firm',{feel:'Firm / crisp'})[0].factors.Feel.value,'Firm / crisp');
assert.deepEqual(putt('Not sure').map(m=>m.score),putt('Not sure',{baseline:none}).map(m=>m.score));
assert.deepEqual(clean('putter',{keep:'<invalid>',impact:'Too soft'}),{impact:'Too soft'});
assert.match(plan('putter',{change:'Pace on long putts'}),/25 feet/);

for(const id of ["bags","apparel"]){
 const all=sample(id,{});
 assert.equal(all.length,9);
 assert.equal(pools[id].length,5);
 assert.ok(all.every(m=>m.url.startsWith('https://')&&m.risk&&m.why&&m.drill));
 for(const b of pools[id]){
  const scoped=sample(id,{brandMode:modes[3][0],brands:[b]});
  assert.ok(scoped.every(m=>m.model.startsWith(b+" ")));
 }
}
assert.equal(sample("bags",{mode:"Mix of all three",divider:"6–8 way",weight:"Not important",rain:"Rarely"})[0].model,"OGIO Woodē Hybrid");
assert.equal(sample("bags",{mode:"Riding cart",divider:"14 way",rain:"Often"})[0].model,"Sun Mountain H2NO C-130");
assert.equal(sample("bags",{mode:"Carry",rain:"Rarely",weight:"Critical"})[0].model,"TaylorMade FlexTech SuperLite");
assert.equal(sample("apparel",{shoe:"Traction",width:"Forefoot"})[0].model,"Nike Victory Tour 4 Wide");
assert.equal(sample("apparel",{shoe:"Walking comfort",climate:"Hot / humid",width:"No trouble"})[0].model,"ECCO BIOM C4");

assert.deepEqual(sample("putter",{handedness:"Left-handed",brands:["Cleveland"],brandMode:modes[3][0]}).map(m=>m.model).sort(),["Cleveland HB SOFT 2 #1","Cleveland HB SOFT 2 #11"]);
assert.equal(sample("putter",{brands:["Scotty Cameron"],brandMode:modes[3][0]}).length,3);

for(const [model,shape] of [["Cleveland HB SOFT 2 #8C","Blade"],["Cleveland HB SOFT 2 #8S","Blade"],["Cleveland HB SOFT 2 #11S","Large mallet"],["PING Scottsdale Anser","Blade"],["PING Scottsdale Prime Tyne C","Mallet"],["PING Scottsdale Craz-E","Mallet"]]){
 assert.equal(putterShape(model),shape);
 assert.ok(putters.includes(model));
}
for(const [miss,goal,pattern] of [["Long putts",1,/25 feet/],["Speed control",1,/25 feet/],["Short putts",2,/six-foot/],["Start line",0,/gate/]]){
 for(const start of ["Push","Pull","On line","Not sure"]){
  const a={...defaultsFor("putter"),miss,start};
  assert.equal(putterTask(a).goal,goal);
  const result=guide("putter",a);
  assert.match(result.test,pattern);
  if(goal===1)assert.ok(result.models.every(m=>m.drill.includes("25 feet")));
 }
}
assert.equal(putterTask({miss:"Everything varies",start:"On line",pace:"Usually long"}).goal,1);
const openHeads=putt("Not sure");
const contrastNote=putterContrast(openHeads);
assert.ok(openHeads.slice(0,2).every(m=>contrastNote.includes(m.model)));
assert.doesNotMatch(contrastNote,/is closer/);
assert.equal(putterContrast(openHeads.slice(0,1)),"");
const focusedPlan=plan("putter",{change:"Short putts",keep:"Start line"},false);
assert.match(focusedPlan,/Protect start line/);
assert.doesNotMatch(focusedPlan,/three feet/);
const dualGoal=plan("putter",{keep:"Start line",change:"Pace on long putts"});
assert.match(dualGoal,/25 feet/);
assert.match(dualGoal,/gate on ten straight/);
assert.match(dualGoal,/without giving up start line/);
assert.match(plan("wedges",{keep:"Bunker play",change:"Bunker play"}),/You also like/);
assert.equal(plan("ball",{change:"Not sure",keep:"Not sure"}),"");

// In-memory adapter doubles only. No network, identifiers or external services.
{
 const {extras,createExtras}=await import("../assets/result-extras.mjs");
 assert.equal(extras.hasAnalytics,false);
 assert.equal(extras.hasOffers,false);
 const events=[];
 let consent=false;
 const options={consent:()=>consent,send:event=>events.push(event)};
 const off=createExtras(options),mock=createExtras({...options,analytics:true});
 mock.event("driver","results_view");
 consent=true;
 off.event("driver","results_view");
 mock.event("driver","answer");
 mock.event("unknown","model_open");
 assert.equal(events.length,0);
 for(const category of ["irons","driver","wedges","putter","ball","bags","fairway","apparel","gloves"]){
  mock.event(category,"model_open",{name:"ignored"});
  assert.deepEqual(events.at(-1),{category,action:"model_open"});
 }
 consent=false;
 mock.event("driver","results_view");
 assert.equal(events.length,9);
 const broken=createExtras({analytics:true,consent:()=>true,send(){throw Error("unavailable")}});
 assert.doesNotThrow(()=>broken.event("driver","results_view"));
 const offer={category:"driver",model:"Example",href:"https://shop.invalid/product"};
 const config={origins:["https://shop.invalid"],offers:[offer]};
 assert.equal(createExtras(config).hasOffers,false);
 for(const href of ["javascript:void(0)","http://shop.invalid/path","//shop.invalid","https://shop.invalid.example.org/","https://user@shop.invalid/","https://shop.invalid:4545/"]){
  assert.equal(createExtras({...config,affiliate:true,offers:[{...offer,href}]}).hasOffers,false);
 }
}

const {additions,validateReleases}=await import("../assets/release-catalog.mjs");
validateReleases(additions);
const invalid=structuredClone(additions);
invalid.ball[0].rpm.push(invalid.ball[0].rpm[0]);
assert.throws(()=>validateReleases(invalid));
const {spinTests,testBallNames}=await import("../assets/ball-fit.mjs");
assert.equal(testBallNames.length,18);
assert.equal(spinTests({greenside:"High"},["Callaway"])[0].rows[0].rpm,5992);
assert.equal(spinTests({greenside:"I prefer release"},["Callaway"])[0].rows[0].rpm,4002);
assert.equal(spinTests({},["Vice"]).length,0);
assert.ok(testBallNames.every(x=>!ballNames.includes(x)));
assert.ok(catalog({}).Titleist.includes("T250 Launch Spec"));
for(const id of ["putter","bags","apparel","gloves","fairway"]){
 for(const [name] of additions[id])assert.ok(sample(id,{}).some(m=>m.model===name),name);
}
console.log("PASS release validation, cohort separation and coverage");

{
 const {review,sources}=await import("../tools/review-releases.mjs");
 const {ballReferences}=await import("../assets/release-catalog.mjs");
 for(const [name,link] of Object.entries(ballReferences)){
  assert.ok(!ballNames.includes(name)&&!testBallNames.includes(name));
  const url=new URL(link);
  assert.equal(url.protocol,"https:");
  assert.equal(url.hostname,"www."+name.split(" ")[0].toLowerCase()+"golf.com");
 }
 assert.deepEqual(Object.keys(sources).sort(),Object.keys(additions).sort());
 for(const urls of Object.values(sources))assert.ok(new Set(urls.map(x=>new URL(x).hostname)).size>=2);
 const total=Object.values(sources).flat().length;
 const fixture=(price,label)=>async url=>{
  const {hostname,pathname}=new URL(url);
  const path=({
   "ping.com":pathname+"/item",
   "www.cobragolf.com":"/products/driver",
   "www.pumagolf.com":"/products/shoe",
   "www.vicegolf.com":"/golf-balls/vice-pro-junior",
   "www.bridgestonegolf.com":"/en-us/balls/e-series0/e6-treadline",
   "www.taylormadegolf.com":"/Tour-Response-Golf-Balls/DW-TE930.html",
   "www.callawaygolf.com":"/balls/chrome-tour-balls/balls-2026.html",
   "www.scottycameron.com":"/putters/phantom/phantom-5-5/"
  })[hostname]||"/product/item";
  return {ok:true,url,text:async()=>'<a href="'+path+'?color=red">'+label+' $'+price+'</a><a href="https://example.com'+path+'">External</a><a href="/help">Help</a>'};
 };
 const first=await review({},fixture(30,"Model"));
 assert.equal(first.review.length,total);
 assert.equal((await review(first,fixture(35,"Model"))).review.length,0);
 assert.equal((await review(first,fixture(35,"Updated"))).review.length,total);
 for(const fail of [{ok:false,status:503},{ok:true,text:async()=>""},{ok:true,url:"https://example.com/"}]){
  const failed=await review(first,async()=>fail);
  assert.equal(failed.errors.length,total);
  assert.deepEqual(failed.listings,first.listings);
 }
 console.log("PASS discovery and failure recovery",total,"sources",Object.keys(ballReferences).length,"reference balls");
}

{
 const {ballGuide}=await import("../assets/ball-fit.mjs");
 const open=ballGuide({priority:"Value"}).models;
 assert.ok(open.every(x=>x.unscored&&x.score===0));
 const distance=ballGuide({priority:"Driver distance"}).models;
 assert.ok(distance.every(x=>!x.unscored));
 const mix=ballGuide({priority:"Driver distance",feel:"Soft"}).models;
 const exact=mix.find(x=>x.factors.Feel.weight===0&&x.factors["Driver carry"].weight<0);
 assert.ok(exact);
 assert.match(exact.why,/Feel falls/);
 assert.match(exact.risk,/Driver carry falls/);
 console.log("PASS ball explanations distinguish strengths, gaps and open comparisons");
}

{
 const {testDecision}=await import("../assets/club-test.mjs");
 const {changeCase}=await import("../assets/current-equipment.mjs");
 const goal="Finish inside a fairway-width target";
 const otherGoal="Carry past a chosen landmark and stay in play";
 const key=g=>JSON.stringify(["driver","A","B",g]);
 const judge=(record,other)=>testDecision({[key(goal)]:record,[key(otherGoal)]:other},"driver","A","B",goal);
 const wins={a:4,b:7,previous:{a:5,b:8}};
 const loss={a:9,b:6,previous:{a:8,b:5}};
 assert.equal(judge({a:12,b:3}),null);
 assert.equal(judge({a:0,b:1}).title,"Repeat the test");
 assert.equal(judge(wins).title,"Worth a closer look");
 assert.equal(judge(loss).title,"Keep the reference");
 assert.equal(judge(wins,loss).title,"Check the tradeoff");
 assert.equal(judge(loss,wins).title,"Check the tradeoff");
 assert.equal(judge({...wins,b:5}).title,"Too close to call");
 assert.equal(judge({...wins,b:4}).title,"Stay with the reference");
 assert.equal(judge({...wins,previous:loss}).title,"Stay with the reference");
 const current={model:"A",score:2,factors:{Shape:{value:"Blade",weight:2},Feel:{value:"Soft",weight:0}}};
 const next={model:"B",score:3,factors:{Shape:{value:"Mallet",weight:1},Feel:{value:"Firm",weight:2}}};
 const result=changeCase("putter",current,next);
 assert.match(result.evidence,/A is closer on shape/);
 assert.match(result.evidence,/B is closer on feel/);
 assert.equal(result.title,"Test before switching");
 assert.equal(changeCase("putter",next,current).title,"Keep your current model");
 assert.equal(changeCase("putter",current,{...next,score:2}).title,"No clear upgrade");
 assert.equal(changeCase("ball",{...current,unscored:true},next).title,"Compare in person");
 console.log("PASS keep decisions, conflicting goals and incomplete evidence");
}

await import("./stress-fittings.mjs");

await import("./quality-scenarios.mjs");

const {grade:wedgeGrade}=await import("../assets/wedge-report.mjs");
assert.deepEqual([0,1,2,3,4].map(score=>wedgeGrade({score,possible:4})),["D","C","B","A","A"]);
const soleTools=await import("../assets/wedge-sole.mjs");
const {wedgeNames:soleModels}=await import("../assets/wedge-fit.mjs");
for(const model of soleModels){
 const family=soleTools.wedgeFamily(model);
 for(const hand of ["Right-handed","Left-handed"]){
  const rows=soleTools.stamps(family,hand);
  assert.ok(rows.some(r=>r.model===model),model+" needs a loft and sole chart");
  assert.equal(new Set(rows.map(r=>r.label)).size,rows.length);
  for(const row of rows){
   const a={baseline:family,handedness:hand,sole:{stamp:row.label,turf:"Digs into turf",sand:"Clean exit"}};
   assert.equal(soleTools.currentWedge(a),row.model);
   const html=soleTools.soleAdvice(a)+soleTools.soleSummary(a);
   assert.ok(soleTools.soleSpecs(a,{model:row.model}).lines.some(line=>line.includes(row.bounce)));
   assert.match(html,/try more bounce.*benchmark/);
   assert.ok(html.includes(row.label));
  }
 }
}
assert.deepEqual(soleTools.stamps("TaylorMade MG5","Left-handed").filter(r=>r.grind==="HB").map(r=>r.loft),[60]);
assert.deepEqual(soleTools.stamps("Titleist Vokey SM11").filter(r=>r.loft===58&&r.grind==="K").map(r=>r.model),["Titleist Vokey SM11 06 K","Titleist Vokey SM11 12 K"]);
assert.deepEqual(soleTools.cleanSole({baseline:"Other",sole:{loft:"52°",stamp:"untrusted",bounce:"<img>",sand:"Clean exit"}}),{loft:"52°",sand:"Clean exit"});
console.log("PASS wedge sole charts",soleModels.length);

const wp=await import("../assets/wedge-plan.mjs");
const sm11F=soleTools.stamps("Titleist Vokey SM11").filter(r=>r.grind==="F");
assert.deepEqual(sm11F.map(r=>[r.loft,parseInt(r.bounce)]),[[44,10],[46,10],[48,10],[50,8],[50,12],[52,8],[52,12],[54,14],[56,14]]);
for(let mask=1;mask<16;mask++){
 const roles=Object.keys(wp.slots);
 const setup=wp.cleanPlan(Object.fromEntries(roles.map((k,i)=>[k,{state:mask&(1<<i)?"Fit":"Skip"}])));
 assert.deepEqual(wp.fitting(setup),roles.filter((k,i)=>mask&(1<<i)));
 for(const k of wp.fitting(setup)){
  const targetLofts=wp.targets(setup,k);
  for(const handedness of ["Left-handed","Right-handed"]){
   const selected=wedgePicks({...defaults,targetLofts,handedness});
   assert.ok(selected.length);
   for(const m of selected)assert.ok(soleTools.stamps(soleTools.wedgeFamily(m.model),handedness).some(r=>r.model===m.model&&targetLofts.includes(r.loft)));
  }
 }
}
assert.equal(wedgePicks({...defaults,targetLofts:[44],brands:["Kirkland"],brandMode:modes[3][0]}).length,0);
console.log("PASS all 15 wedge slot combinations");

for(const state of ["Keep from set","Keep other","Keep","Skip"]){
 const setup=wp.cleanPlan({GW:{state,loft:54},SW:{state:"Fit"}});
 assert.deepEqual(wp.fitting(setup),["SW"]);
 assert.deepEqual(wp.targets(setup,"SW"),state==="Skip"?[54,56]:[56]);
 assert.equal(wp.brief(setup).includes("GW 54° · Keeping"),state!=="Skip");
 assert.doesNotMatch(wp.scopeForm(setup),/Keep from set|Keep other/);
}

const uncertainPW=wp.cleanPlan({PW:{state:"Fit"}});
assert.deepEqual(wp.targets(uncertainPW,"PW"),[44,46,48]);
assert.match(wp.scopeForm(uncertainPW),/FORM will check 44°, 46°, 48°/);
uncertainPW.GW={state:"Keep",loft:48};
assert.deepEqual(wp.targets(uncertainPW,"PW"),[44,46]);
assert.equal(wp.problem(uncertainPW),"");
assert.match(wp.planBar(uncertainPW,"PW"),/PW · Loft open/);
assert.doesNotMatch(wp.planBar(uncertainPW,"PW"),/Loft gaps/);

const sGrind=soleTools.stamps("Titleist Vokey SM11").filter(row=>row.grind==="S");
assert.deepEqual(sGrind.map(row=>[row.loft,row.bounce]),[54,56,58,60].map(loft=>[loft,"10° bounce"]));
for(let mask=1;mask<16;mask++){
 const setup=wp.cleanPlan(Object.fromEntries(Object.keys(wp.slots).map((k,i)=>[k,{state:mask&(1<<i)?"Fit":"Keep"}])));
 for(const k of wp.fitting(setup)){
  const markup=wp.modelStep(setup,["Other"],setup,k);
  assert.deepEqual([...markup.matchAll(/data-current-wedge="(\w+)"/g)].map(m=>m[1]),[k]);
  assert.ok(markup.includes("Current "+k+" model"));
  assert.ok(!markup.includes("data-detail"));
 }
}
console.log("PASS wedge model fields and SM11 S bounce");

const wd=await import("../assets/wedge-decision.mjs");
const wdGoal=(await import("../assets/fit-decisions.mjs")).firstTest;
const reliable={role:"SW",shots:"Bunkers",baseline:"Titleist Vokey SM11",sole:{stamp:"56° · D grind · 12° bounce",sand:"Clean exit"},play:{results:"Most of the time",reaction:"As intended",chip:"Use the bounce",spin:"More check"}};
assert.equal(wd.decision(reliable).title,"Keep your SW");
assert.equal(wd.decision(reliable).level,3);
assert.match(wd.decision(reliable).plan,/normal release.*rollout/);
assert.equal(wd.decision({...reliable,play:{}}).level,1);
assert.equal(wd.decision({...reliable,baseline:"I don’t have one"}).title,"Find your first SW");
const running={...reliable,shots:"Standard pitches",play:{reaction:"Rolls too far",chip:"Handle forward"}};
assert.equal(wdGoal("wedges",running)[0],3);
assert.equal(wdGoal("wedges",{...running,shots:"Bunkers"})[0],1);
assert.match(wd.decision(running).reason,/rolls too far.*clean bunker exits/);
assert.match(wd.decision(running).plan,/forward lean/);
assert.equal(wd.decision({...reliable,feedback:{change:"Open-face shots"}}).title,"Test before switching");
assert.deepEqual(wd.cleanPlay({play:{spin:"<b>fake</b>"}}),{});
assert.match(wd.comparisonNote({...reliable,sole:{...reliable.sole,sand:"Digs and stays short"}},{model:"Titleist Vokey SM11 F"}),/higher bounce/);
console.log("PASS wedge decisions and confidence");

const perf=await import("../assets/wedge-performance.mjs");
const gapCase={...reliable,setup:wp.cleanPlan({GW:{state:"Keep",loft:50},SW:{state:"Fit"},LW:{state:"Keep",loft:60}}),
 SW:reliable,shots:"Full swings",targetLofts:[54,56],sole:{...reliable.sole,full:"Clean contact"},
 distances:{GW:{carry:115,total:117},SW:{carry:95,total:98},LW:{carry:88}}};
const optionsForGap=[{model:"Titleist Vokey SM11 D"}];
assert.equal(perf.gapRead(gapCase).midpoint,101.5);
assert.match(perf.loftTrial(gapCase,optionsForGap),/54° for more carry/);
assert.doesNotMatch(perf.loftTrial({...gapCase,targetLofts:[56]},optionsForGap),/54°/);
assert.equal(perf.gapRead({...gapCase,distances:{GW:{carry:115},SW:{total:95},LW:{carry:88}}}).pairs.length,0);
assert.match(perf.gapRead({...gapCase,distances:{GW:{carry:95},SW:{carry:95}}}).concern,/same carry/);
assert.equal(perf.gapRead({...gapCase,distances:{GW:{carry:90},SW:{carry:95}}}).direction,0);
const mixedShots={...gapCase,sole:{...gapCase.sole,full:"Carry varies",chips:"Clean contact",pitch:"Clean contact"}};
assert.match(wd.decision(mixedShots).reason,/Full swings.*clean pitches and clean chips/);
assert.match(wd.decision(mixedShots).plan,/shaft comparison/);
assert.match(perf.loftTrial(mixedShots,optionsForGap),/Confirm repeatable/);
assert.doesNotMatch(wd.decision(gapCase).plan,/shaft comparison/);
console.log("PASS independent wedge shots, distances and loft trials");

const changedLoft={...reliable,handedness:"Right-handed",targetLofts:[54]};
assert.equal(soleTools.isCurrentBuild(changedLoft,"Titleist Vokey SM11 D"),false);
assert.equal(soleTools.isCurrentBuild({...changedLoft,targetLofts:[54,56]},"Titleist Vokey SM11 D"),true);
const diffTest=soleTools.wedgeTests(changedLoft,optionsForGap);
assert.match(diffTest.reference,/56°/);
assert.equal(diffTest.choices.length,1);
assert.match(diffTest.choices[0],/54°/);
assert.notEqual(diffTest.reference,diffTest.choices[0]);
const bounces=soleTools.wedgeTests({...changedLoft,targetLofts:[50]},[{model:"Titleist Vokey SM11 F"}]);
assert.equal(new Set(bounces.choices).size,2);
console.log("PASS distinct loft and bounce scorecards");

assert.equal(wd.decision({...reliable,shots:"Full swings",play:{}}).title,"Establish a baseline");
assert.equal(wd.decision({...reliable,play:{results:"Most of the time"}}).level,3);
assert.equal(wd.cleanPlay({sole:{chips:"Clean contact"},play:{chip:"I don’t chip with it"}}).chip,undefined);
console.log("PASS priorities and contradictory chip inputs");

const {availableLofts:availableWedgeLofts}=await import("../assets/wedge-fit.mjs");
const adaptCase={...defaults,brandMode:modes[3][0],brands:["Cleveland"],shots:"Open-face shots",targetLofts:[64]};
assert.deepEqual(wedgePicks({...adaptCase,handedness:"Right-handed"}).map(m=>m.model),["Cleveland RTZ 2 ADAPT"]);
assert.equal(wedgePicks({...adaptCase,handedness:"Left-handed"}).length,0);
for(const hand of ["Left-handed","Right-handed"]){
 for(const brand of [...new Set(soleModels.map(m=>m.split(" ")[0]))]){
  const q={...adaptCase,brands:[brand],handedness:hand};
  const available=availableWedgeLofts(q);
  for(let loft=44;loft<=64;loft+=2){
   assert.equal(available.has(loft),wedgePicks({...q,targetLofts:[loft]}).length>0);
  }
 }
}
assert.match(wp.scopeWarning(wp.cleanPlan({LW:{state:"Fit",loft:64}}),new Set([60])),/No graded option for LW/);
console.log("PASS verified loft options by hand and brand");

const {gradeDetail}=await import("../assets/wedge-report.mjs");
for(const shots of ["Standard pitches","Full swings","Open-face shots","Bunkers","All-around versatility"]){
 for(const delivery of ["Neutral","Steep / digger","Shallow / picker","Not sure"]){
  for(const brand of wedgeBrands){
   for(const m of wedgePicks({...defaults,brandMode:modes[3][0],brands:[brand],shots,delivery,loft:"Under 44°"})){
    assert.equal(Object.values(m.points).reduce((n,p)=>n+p[0],m.adjustment),m.score);
    assert.equal(Object.values(m.points).reduce((n,p)=>n+p[1],0),m.possible);
    assert.match(gradeDetail(m),/Shots .*Turf .*Delivery /);
    if(brand==="Kirkland")assert.match(gradeDetail(m),/Fixed set gap −5/);
    if(delivery==="Not sure")assert.equal(m.points.Delivery[1],0);
    if(delivery==="Neutral"&&shots==="Standard pitches"&&m.traits.includes("standard")){
     assert.deepEqual(m.points.Shots,[4,4]);
     assert.deepEqual(m.points.Delivery,[1,1]);
    }
   }
  }
 }
}
const setChoices={SW:{title:"Keep your SW",test:"Test model"}};
assert.match(wp.setRead(gapCase.setup,setChoices,[]),/No clear reason to switch/);
assert.match(wp.setRead(gapCase.setup,setChoices,perf.gapRead(gapCase).pairs),/spacing around SW/);
assert.match(wp.setRead(gapCase.setup,setChoices,[{left:"GW",right:"SW",gap:0}]),/overlap/);
assert.match(wp.setRead(gapCase.setup,{SW:{blocked:true}},[]),/Review SW/);
console.log("PASS set decisions and grade arithmetic");

const {closeRead}=await import("../assets/wedge-report.mjs");
const {wedgeContrast}=await import("../assets/fit-decisions.mjs");
const closeCase={...reliable,brandMode:modes[0][0],loft:"44–46°",delivery:"Neutral",conditions:"Mixed",bunker:"Soft / fluffy",targetLofts:[56],shots:"Full swings"};
const nearRows=wedgePicks(closeCase);
const tradeRead=closeRead(closeCase,nearRows);
assert.match(tradeRead,/tied on points.*main shot comes first.*on shots.*on turf/);
assert.match(tradeRead,/Keep yours/);
const sameRead=closeRead({...closeCase,shots:"Standard pitches"},wedgePicks({...closeCase,shots:"Standard pitches"}));
assert.match(sameRead,/identical points/);
const pingClose=nearRows.find(m=>m.model==="PING s259 S");
const vokeyClose=nearRows.find(m=>m.model==="Titleist Vokey SM11 F");
const currentClose={...pingClose,baseline:true,builds:soleTools.buildRows(closeCase,pingClose.model)};
const rivalClose={...vokeyClose,builds:soleTools.buildRows(closeCase,vokeyClose.model)};
for(const [l,r] of [[currentClose,rivalClose],[rivalClose,currentClose]]){
 const note=wedgeContrast(l,r);
 assert.match(note,/Your wedge earns more for turf/);
 assert.match(note,/Titleist Vokey SM11 F earns more for shots/);
 assert.match(note,/12° effective bounce/);
 assert.match(note,/14° bounce/);
 assert.match(note,/Keep yours/);
}
assert.match(wedgeContrast(currentClose,{...rivalClose,builds:soleTools.buildRows({targetLofts:[54]},rivalClose.model)}),/No shared loft/);
assert.equal(wedgeContrast(currentClose,{...rivalClose,unscored:true}),"");
assert.equal(wedgeContrast(null,currentClose),"");
console.log("PASS same-grade wedge trade-offs, both orders, effective bounce and missing evidence");

const {testOrder,extraShots}=await import("../assets/wedge-fit.mjs");
assert.equal(nearRows[0].model,vokeyClose.model);
assert.equal(vokeyClose.score,pingClose.score);
assert.ok(testOrder(vokeyClose,pingClose)<0);
const sandTrial={...closeCase,shots:"Bunkers"};
const originalSand=wedgePicks(sandTrial);
const dualTrial={...sandTrial,play:{...sandTrial.play,second:"Full swings"}};
const dualSand=wedgePicks(dualTrial);
assert.equal(dualSand[0].model,"Cleveland RTZ 2 FULL");
assert.ok(testOrder(dualSand[0],dualSand[1])<0);
assert.equal(testOrder(dualSand[1],dualSand[2]),0);
assert.equal(testOrder(originalSand[0],originalSand[1]),0);
assert.match(closeRead(dualTrial,dualSand),/FULL first.*full swings.*Keep yours/);
assert.match(wedgeContrast(dualSand[0],dualSand[1]),/also matches full swings/);
assert.equal(wd.cleanPlay({...sandTrial,play:{second:"Bunkers"}}).second,undefined);
assert.equal(wd.cleanPlay({...sandTrial,play:{second:"bogus"}}).second,undefined);
assert.match(wd.playSummary(dualTrial),/Second shot · Full swings/);
for(const shots of [...extraShots,"All-around versatility"]){
 for(const brand of wedgeBrands){
  const base={...sandTrial,shots,brands:[brand],brandMode:modes[3][0]};
  const before=wedgePicks(base);
  for(const second of extraShots){
   const after=wedgePicks({...base,play:{second}});
   for(const [i,m] of after.entries()){
    const old=before.find(x=>x.model===m.model);
    assert.equal(m.score,old.score);
    assert.equal(m.possible,old.possible);
    assert.equal(wedgeGrade(m),wedgeGrade(old));
    if(second==="Chips")assert.equal(m.model,before[i].model);
    if(second==="Chips"||second===shots||!m.points.Shots[0])assert.equal(m.secondMatch,"");
    if(i)assert.ok(testOrder(after[i-1],m)<=0);
   }
  }
 }
}
console.log("PASS priority-based wedge order, saved preferences and unchanged grades");

// US build charts. Each tuple is loft, bounce, optional right-only flag.
const addedSoles={
 "Callaway Opus SP X":[[54,12,true],[56,12],[58,12,true],[60,12]],
 "Callaway Opus SP T":[[58,6,true],[60,6]],
 "Cleveland RTZ 2 588":[[54,8],[56,8],[58,8],[60,8]],
 "PING s259 B":[[58,8],[60,8]],
 "PING s259 E":[[58,8],[60,8]],
 "PING s259 H":[[54,10],[56,10],[58,8],[60,8]],
 "TaylorMade MG5 SC":[[54,10,true],[56,10],[58,9,true],[60,9]],
 "TaylorMade MG5 SX":[[58,11,true],[60,11]]
};
for(const [model,chart] of Object.entries(addedSoles)){
 for(const handedness of ["Right-handed","Left-handed"]){
  const brand=model.split(" ")[0];
  const expected=chart.filter(([, ,rh])=>!rh||handedness==="Right-handed").map(([loft,b])=>[loft,b]);
  const builds=soleTools.buildRows({handedness},model);
  assert.deepEqual(builds.map(r=>[r.loft,parseInt(r.bounce)]),expected);
  const a={...defaults,handedness,brands:[brand],brandMode:modes[3][0]};
  for(const loft of [50,52,54,56,58,60,62,64]){
   const picked=wedgePicks({...a,targetLofts:[loft]}).find(m=>m.model===model);
   assert.equal(!!picked,expected.some(([n])=>n===loft),model+" "+loft+" "+handedness);
  }
  const row=guide("wedges",a).models.find(m=>m.model===model);
  assert.ok(row.tradeoff&&row.risk===row.tradeoff);
  for(const r of builds)assert.equal(r.bounce.includes("effective"),brand==="PING");
 }
}
const neutralPitch=brand=>wedgePicks({...defaults,delivery:"Neutral",shots:"Standard pitches",brandMode:modes[3][0],brands:[brand]});
const xSole=neutralPitch("Callaway").find(m=>m.model==="Callaway Opus SP X");
const sxSole=neutralPitch("TaylorMade").find(m=>m.model==="TaylorMade MG5 SX");
assert.deepEqual([xSole.points.Shots[0],xSole.points.Delivery[0]],[0,1]);
assert.deepEqual([sxSole.points.Shots[0],sxSole.points.Delivery[0]],[4,0]);
console.log("PASS expanded sole eligibility and independent pitch and delivery evidence");

const leftStart={...gapCase,distances:{},sole:{...gapCase.sole,full:["Clean contact","Starts left"]}};
const lineRead=wd.decision(leftStart);
assert.equal(lineRead.title,"Check your start line");
assert.match(lineRead.reason,/starts left.*clean full-swing contact/);
assert.match(lineRead.plan,/aim and face direction/);
assert.doesNotMatch(lineRead.plan,/shaft comparison|higher bounce/);
assert.doesNotMatch(perf.loftTrial({...leftStart,distances:gapCase.distances},optionsForGap),/54° for more carry/);
assert.match(soleTools.soleSummary(leftStart),/Full swings — Clean contact, Starts left/);
const multiSignal={...leftStart,sole:{full:["Clean contact","Starts left","Carry varies","Flight too high","Starts left","<script>"],chips:["Clean contact","Unpredictable rollout"],sand:["Clean exit","Finishes long"]}};
const multiClean=soleTools.cleanSole(multiSignal);
assert.deepEqual(multiClean.full,["Clean contact","Starts left","Carry varies","Flight too high"]);
assert.deepEqual(soleTools.cleanSole({sole:multiClean}),multiClean);
assert.match(wd.decision(multiSignal).reason,/starts left, carry varies, flight too high/);
assert.match(wd.decision(multiSignal).issues.join(" "),/unpredictable rollout.*finishes long/);
assert.equal(soleTools.contactRead({full:["Clean contact","Digs into turf"]},"full"),"Inconsistent contact");
assert.equal(wd.decision({...reliable,sole:{sand:["Clean exit","Finishes short"]}}).title,"Test before switching");
assert.deepEqual(soleTools.cleanSole({sole:{sand:"Digs and stays short"}}).sand,["Digs into sand","Finishes short"]);
assert.match(soleTools.soleSummary({sole:{full:"Misses left or right"}}),/Misses left or right/);
console.log("PASS separate contact, direction, flight and distance by shot, including legacy answers");

for(const k of Object.keys(soleTools.shotLabels)){
 const contact=k==="sand"?["Clean exit","Digs into sand","Skips or blades it","Inconsistent"]:["Clean contact","Digs into turf","Skips into the ball","Inconsistent contact"];
 if(k==="open")contact.push("Leading edge sits high","Slides under the ball");
 const groups=[contact,["Starts left","Starts right","Start line varies"]];
 if(["full","pitch"].includes(k))groups.push(["Flight too high","Flight too low","Flight varies"]);
 if(k==="sand")groups.push(["Finishes short","Finishes long","Distance varies"]);
 for(const group of groups)for(const from of group)for(const to of group){
  const other=group===contact?"Starts left":contact[0];
  const next=soleTools.togglePattern({[k]:[other,from]},k,to);
  assert.deepEqual(next.filter(x=>group.includes(x)),from===to?[]:[to]);
  assert.ok(next.includes(other));
 }
}
const oldConflict=soleTools.cleanSole({sole:{full:["Clean contact","Digs into turf","Starts left","Starts right","Flight too high","Flight too low","Carry varies"],sand:["Finishes short","Finishes long"]}});
assert.deepEqual(oldConflict,{full:["Inconsistent contact","Start line varies","Carry varies","Flight varies"],sand:"Distance varies"});
assert.deepEqual(soleTools.cleanSole({sole:oldConflict}),oldConflict);
assert.deepEqual(soleTools.togglePattern({full:"Misses left or right"},"full","Starts left"),["Starts left"]);
assert.deepEqual(soleTools.togglePattern({full:["Clean contact","Starts right","Carry varies","Flight too low"]},"full","Starts left"),["Clean contact","Starts left","Carry varies","Flight too low"]);
console.log("PASS exclusive shot choices, tap to clear and saved conflicts");

const longFields=questions("fairway",schemas);
assert.deepEqual(longFields.find(q=>q.id==="contact").opts,["Clean contact","Thin contact","Heavy contact","Contact varies","Not sure"]);
assert.ok(!longFields.find(q=>q.id==="miss").opts.some(v=>/contact/i.test(v)));
const cleanLeft=sample("fairway",{flight:"About right",contact:"Clean contact",miss:"Left"});
const heavyLeft=sample("fairway",{flight:"About right",contact:"Heavy contact",miss:"Left"});
assert.deepEqual(cleanLeft.map(m=>[m.model,m.score]),heavyLeft.map(m=>[m.model,m.score]));
assert.ok(cleanLeft.every(m=>/stays clean.*left of target/.test(m.drill)));
assert.ok(heavyLeft.every(m=>/ground before.*left of target/.test(m.drill)));
assert.ok(sample("fairway",{contact:"Thin contact",miss:"Both sides"}).every(m=>/thin strikes.*each side/.test(m.drill)));
console.log("PASS fairway contact and direction remain independent");

for(const [shot,positive,miss] of [
 ["full","Starts on line","Starts left"],["full","Consistent carry","Carry varies"],
 ["pitch","Flight as intended","Flight too high"],["pitch","Consistent carry","Carry varies"],
 ["chips","Hits landing spot","Misses landing spot"],["open","Predictable rollout","Unpredictable rollout"],
 ["sand","Finishes at target distance","Finishes short"],["sand","Predictable rollout","Unpredictable rollout"]
]){
 const goodOnly={[shot]:positive};
 assert.deepEqual(soleTools.togglePattern(goodOnly,shot,miss),[miss]);
 assert.deepEqual(soleTools.togglePattern({[shot]:miss},shot,positive),[positive]);
 assert.deepEqual(soleTools.togglePattern(goodOnly,shot,positive),[]);
 assert.deepEqual(soleTools.cleanSole({sole:goodOnly}),goodOnly);
 const evidence=wd.shotEvidence({},goodOnly);
 assert.equal(evidence.issues.length,0);
 assert.equal(evidence.strengths.length,1);
 assert.equal(evidence.specific,false);
}
assert.deepEqual(wd.shotEvidence({},{}).strengths,[]);
const steadyFull={...gapCase,sole:{...gapCase.sole,full:["Clean contact","Starts on line","Consistent carry","Flight as intended"]}};
assert.match(perf.loftTrial(steadyFull,optionsForGap),/54° for more carry/);
const steadyPull=wd.decision({...reliable,shots:"Full swings",sole:{full:["Clean contact","Starts left","Consistent carry"]}});
assert.equal(steadyPull.title,"Check your start line");
assert.match(steadyPull.reason,/carry consistency/);
assert.deepEqual(steadyPull.issues,["full swings — starts left"]);
console.log("PASS positive shot outcomes, independent misses and carry-gap advice");

for(const key of ["pitch","chips","open"]){
 const landed=["Clean contact","Starts on line","Lands at intended distance","Flight as intended","Too little rollout"];
 const profile={shots:key==="open"?"Open-face shots":"Standard pitches",baseline:reliable.baseline,sole:{[key]:landed}};
 const stopped=wd.decision(profile);
 assert.match(stopped.plan,/shots that land there/);
 assert.equal(stopped.issues.length,1);
 assert.match(stopped.issues[0],/too little rollout/);
 const short={...profile,sole:{[key]:["Lands short","Rolls as intended"]}};
 assert.match(wd.decision(short).plan,/first bounces that fall short/);
 if(key!=="chips")assert.equal(wd.cleanPlay({...profile,play:{reaction:"As intended"}}).reaction,undefined);
 const changed=soleTools.togglePattern(profile.sole,key,"Lands long");
 assert.ok(changed.includes("Too little rollout")&&!changed.includes("Lands at intended distance"));
 assert.deepEqual(soleTools.togglePattern({[key]:["Misses landing spot","Starts left"]},key,"Lands short"),["Starts left","Lands short"]);
 assert.deepEqual(soleTools.togglePattern({[key]:"Too much rollout"},key,"Rolls as intended"),["Rolls as intended"]);
}
console.log("PASS independent carry and rollout tests for pitches, chips and open-face shots");

const broadSW={...reliable,shots:"All-around versatility",play:{results:"Most of the time",second:"Bunkers"}};
const chipTrial={...broadSW,skip:[],play:{second:"Chips"}};
assert.match(wd.playSummary(chipTrial),/Practice · Chips/);
assert.match(wd.decision(chipTrial).plan,/Chip from the same lie/);
assert.equal(wd.cleanPlay({...chipTrial,shots:"Chips"}).second,undefined);
assert.equal(wd.cleanPlay({...chipTrial,skip:["chips"]}).second,undefined);
assert.match(wd.playSummary(broadSW),/Tie-breaker · Bunkers/);
assert.doesNotMatch(wd.decision(broadSW).reason,/main shot|priority shot/);
assert.match(wd.playSummary(reliable),/Most of the time/);
console.log("PASS versatile wedge feedback and optional tie-breaker");

const fromSW={...reliable,skip:["open"],sole:{...reliable.sole,full:["Clean contact","Starts left"]}};
const copied=soleTools.copyWedge(fromSW);
assert.equal(copied.sole.stamp,undefined);
assert.equal(copied.baseline,fromSW.baseline);
copied.sole.full.pop();
assert.equal(fromSW.sole.full.length,2);
for(let mask=0;mask<31;mask++){
 const skip=Object.keys(soleTools.uses).filter((k,i)=>mask&(1<<i));
 const a={...fromSW,skip};
 const allowed=soleTools.shotChoices(a);
 assert.ok(allowed.length);
 for(const k of soleTools.activeShots(a))assert.ok(allowed.includes(soleTools.uses[k]));
 for(const k of skip){
  assert.ok(!allowed.includes(soleTools.uses[k]));
  assert.equal(soleTools.cleanSole(a)[k],undefined);
  assert.ok(!soleTools.soleForm(a).includes('data-shot="'+k+'"'));
 }
 if(skip.includes("sand"))assert.equal(wd.cleanPlay({...a,shots:"Standard pitches",play:{second:"Bunkers"}}).second,undefined);
 if(skip.includes("pitch"))assert.equal(wd.cleanPlay(a).spin,undefined);
 if(skip.includes("chips"))assert.equal(wd.cleanPlay(a).chip,undefined);
}
console.log("PASS independent wedge copies and all 31 nonempty shot combinations");

const sampleSpacing={...gapCase,setup:wp.cleanPlan({PW:{state:"Keep",loft:44},GW:{state:"Keep",loft:50},SW:{state:"Fit",loft:54},LW:{state:"Fit",loft:58}}),
 distances:{"9i":{carry:125},PW:{carry:115},GW:{carry:104},SW:{carry:95},LW:{carry:82}}};
const spacingRead=perf.gapRead(sampleSpacing);
assert.equal(wp.carryHeadline(spacingRead.pairs),"Recorded carry gaps span 9–13 yd");
assert.match(perf.gapPanel(sampleSpacing),/Keep your spacing.*<details>.*93 yd/s);
assert.doesNotMatch(perf.gapPanel(sampleSpacing).split("<details>")[0],/93 yd/);
assert.match(wp.carryHeadline([]),/Add carry/);
assert.match(wp.carryHeadline([{left:"PW",right:"GW",gap:-2}]),/reverse order/);
assert.match(wp.carryHeadline([{left:"PW",right:"GW",gap:0}]),/same distance/);
assert.match(wp.carryHeadline([{gap:11},{gap:11}]),/Even carry/);
console.log("PASS range, optional midpoint, missing and reversed wedge spacing");

