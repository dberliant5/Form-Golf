import {testPriority} from "./test-priority.mjs";
import {mountField} from "./field-compare.mjs";
import {reportGuide} from "./report-guide.mjs";
import {techniqueTrial,firstTest} from "./fit-decisions.mjs";
import {impactReport} from "./driver-impact-report.mjs";
import {fittingRoot} from "./fit-shell.mjs";
import {explorer} from "./fit-explorer.mjs";
import {mountTest} from "./club-test.mjs";

// Render the saved recommendations without rerunning the interview or saving a second fit.
export function openSavedDriver(host,record){
 const report=record.driverReportV1;
 const rows=report.finalists.map(row=>{
  const factors={"Fit score":{value:row.score.toFixed(1)+" / 100",weight:row.score}};
  for(const [label,score] of row.factors){
   if(typeof label==="string"&&Number.isFinite(score))factors[label]={value:score+" / 100",weight:score};
  }
  return {model:row.model,current:row.model===record.currentClub,score:row.score,factors,why:[row.why,...row.pros].join(" "),
   risk:row.cons.join(" ")||"Check this model against your usual miss.",
   drill:"Alternate with your reference using the same ball and target. Include your usual misses."};
 });
 const root=fittingRoot(host);
 root.innerHTML='<div class="fitStage"><main class="mainPane"><section class="step"><div class="openingQuestion"><div class="eyebrow">Saved Driver fit</div><h1 tabindex="-1"></h1></div></section></main></div>';
 const section=root.querySelector("section");
 const add=(parent,tag,value,css)=>{
  const node=document.createElement(tag);
  if(value)node.textContent=value;
  if(css)node.className=css;
  parent.append(node);
  return node;
 };
 const title=root.querySelector("h1");
 title.textContent=record.topMatch||"No eligible models";
 add(section,"p","Saved "+new Date(record.savedAt).toLocaleDateString()+". These are your original results. Choose Refit in My Fits to use new answers or updated equipment data.","fine");
 const summary=add(section,"div",null,"reportBlock");
 add(summary,"h2","Your current driver");
 add(summary,"b",record.currentClub+" · "+report.curScore);
 add(summary,"p",report.benchmark);
 if(report.context.length)add(summary,"p",report.context.join(" · "));
 add(summary,"h2",record.upgrade);
 add(summary,"p",report.advice);
 for(const note of [...report.guardNotes,...report.insights,report.separation])if(note)add(summary,"p",note);
 if(rows.length){
  const setup=add(section,"div",null,"reportBlock");
  add(setup,"h2","Starting setup");
  for(const item of report.setup)add(setup,"p",item);
  const evidence=impactReport(report.impact);
  if(evidence)section.append(evidence);
  const test=add(section,"div");
  test.dataset.clubTest="driver";
  const task=firstTest("driver",report);
  const trial=report.impact?.fieldVersion===1?testPriority("driver",rows,{priority:report.priority,speed:report.impact.testSpeed}):null;
  mountTest(test,"driver",record.currentClub,trial?.order||rows.map(r=>r.model),task[0]);
  mountField(test,"driver",[rows[0]?.model,record.currentClub,...rows.slice(1).map(r=>r.model)],report.impact?.testSpeed,trial);
  const list=add(section,"div",null,"reportBlock");
  explorer(list,rows,"driver",task);
  const hero=root.querySelector(".openingQuestion");
  hero.dataset.firstCheckText=task[1];
  hero.dataset.trial=techniqueTrial("driver",report);
  summary.dataset.decision=record.upgrade||"Compare with your current driver";
  reportGuide(root,hero,[
   ["Compare","Compare",list],["Current","Baseline",summary],["Test","Test plan",test],["Setup","Setup",setup]
  ]);
 }
 const back=add(section,"button","My Fits →","btn ghost");
 back.type="button";
 back.onclick=()=>showPage("resultsHub");
 showPage("guide");
 title.focus({preventScroll:true});
}

