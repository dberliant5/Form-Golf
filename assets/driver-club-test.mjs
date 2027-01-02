import {offerNext} from "./fit-continuity.mjs";
import {testPriority} from "./test-priority.mjs";
import {mountField} from "./field-compare.mjs";
import {reportGuide} from "./report-guide.mjs";
import {additions} from "./release-catalog.mjs";
import {techniqueTrial,firstTest} from "./fit-decisions.mjs";
import {comparePair} from "./fit-explorer.mjs";
import {impactReport} from "./driver-impact-report.mjs";
import {extras} from "./result-extras.mjs";
import {mountTest} from "./club-test.mjs";
if(typeof driverDB!=="undefined")for(const [brand,model,lofts] of additions.driver){
 const list=driverDB[brand]??={};
 list[model]??=["I don't know",...lofts];
}
const report=document.querySelector("#driverExperience #results");
function sync(){
 const anchor=report.querySelector(".report100Grid");
 if(!anchor||report.querySelector("[data-club-test]"))return;
 const names=Array.from(anchor.querySelectorAll(".report100Card h2"),h=>h.textContent.trim());
 if(!names.length)return;
 const current=report.querySelector(".report100CurrentScore")?.closest("section")?.querySelector("h3")?.textContent.trim();
 const host=document.createElement("div");
 host.dataset.clubTest="driver";
 const evidence=impactReport(report.formImpact);
 if(evidence)anchor.before(evidence);
 const task=firstTest("driver",{priority:report.formPriority,impact:report.formImpact});
 const linkPair=report.formFinalists&&comparePair(anchor,report.formFinalists.map(row=>({
  model:row.model,current:row.model===current,score:row.score,factors:{"Fit score":{value:row.score.toFixed(1)+" / 100"},
   ...Object.fromEntries(row.factors.map(([name,value])=>[name,{value:value+" / 100",weight:value}]))}
 })),"driver",task);
 if(linkPair)for(const card of anchor.querySelectorAll(".report100Card"))linkPair(card,card.querySelector("h2").textContent.trim());
 anchor.before(host);
 const trial=testPriority("driver",report.formFinalists||[],{priority:report.formPriority,speed:report.formImpact?.testSpeed});
 mountTest(host,"driver",current,trial?.order||names,task[0]);
 mountField(host,"driver",[names[0],current,...names.slice(1)],report.formImpact?.testSpeed,trial);
 const hub=document.createElement("button");
 hub.type="button";
 hub.className="ghostBtn";
 hub.dataset.driverFits="";
 hub.textContent="My Fits →";
 hub.onclick=()=>showPage("resultsHub");
 anchor.before(hub);
 offerNext(hub,"driver");
 const hero=report.querySelector(".report100Hero");
 if(hero){
  const first=report.formFinalists?.[0];
  const result=document.createElement("div");
  result.className="driverPick";
  const name=document.createElement("strong");
  name.textContent=names[0];
  const note=document.createElement("span");
  note.textContent=(first&&Number.isFinite(first.score)?first.score.toFixed(1)+" / 100 · ":"")+names.length+(names.length===1?" finalist":" finalists");
  result.append(name,note);
  hero.append(result);
  hero.dataset.firstCheckText=task[1];
  hero.dataset.trial=techniqueTrial("driver",{impact:report.formImpact});
  reportGuide(report,hero,[
   ["Compare","Compare",report.querySelector(".formCompare197")||anchor],
   ["Current","Baseline",report.querySelector(".report100CurrentScore")?.closest("section")],
   ["Test","Test plan",host],
   ["Setup","Setup",report.querySelector(".report100Setup")]
  ]);
 }
 if(extras.hasOffers)for(const card of anchor.querySelectorAll(".report100Card")){
  extras.attach(card,"driver",card.querySelector("h2")?.textContent.trim());
 }
 extras.event("driver","results_view");
}
if(report){
 new MutationObserver(sync).observe(report,{childList:true,subtree:true});
 sync();
}

