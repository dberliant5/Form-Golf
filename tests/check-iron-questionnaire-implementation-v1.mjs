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
assert.equal(C.results.specificModelsRequired,true);assert.ok(src.includes("${x.model}"),"result cards must render the specific model identity");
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
assert.match(app,/function startCategoryFit\(id\)\{\s*if\(id==='irons'\)[^]*?mountIron\(host\)/);
for(const title of ["Then what does it do?","Do you have launch-monitor data?","Review My Answers","Generate My Fit →","One-brand fitting"]){
 assert.ok(src.includes(title)&&driver.includes(title),title);
}
assert.deepEqual(eligible({...only,brandMode:"single"}),eligible(only));
assert.ok(src.includes('data-edit=') && src.includes('Save changes'));

const {ironReport}=await import("../assets/iron-comparison-v1.mjs");
const report=ironReport({...toe,priorities:["forgiveness","distance"]});
assert.equal(report.primary.key,"zoneCarry");
assert.equal(report.first.value,Math.min(...report.primary.rows.map(r=>r.value)));
assert.ok(report.shortlist.length<=5);
assert.equal(new Set(report.shortlist.map(r=>r.model.split(" ")[0])).size,report.shortlist.length);
assert.equal(ironReport({...only,priorities:["stopping","distance"]}).primary.goal,"distance");
assert.ok(ironReport({...only,priorities:["distance","dispersion"]}).shortlist.every(r=>r.model.startsWith("Ping ")));
assert.equal(ironReport({...only,priorities:["stopping"]}).first,undefined);
assert.ok(src.includes("Head-to-head")&&src.includes("How FORM reads your fit"));
