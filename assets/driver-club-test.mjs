import {additions} from "./release-catalog.mjs";
import {firstTest} from "./fit-decisions.mjs";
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
 const task=firstTest("driver",{priority:report.formPriority});
 if(report.formFinalists)comparePair(anchor,report.formFinalists.map(row=>({
  model:row.model,score:row.score,factors:{"Fit score":{value:row.score.toFixed(1)+" / 100"},
   ...Object.fromEntries(row.factors.map(([name,value])=>[name,{value:value+" / 100",weight:value}]))}
 })),"driver",task);
 anchor.before(host);
 mountTest(host,"driver",current,names,task[0]);
 const hub=document.createElement("button");
 hub.type="button";
 hub.className="ghostBtn";
 hub.dataset.driverFits="";
 hub.textContent="My Fits →";
 hub.onclick=()=>showPage("resultsHub");
 anchor.before(hub);
 if(extras.hasOffers)for(const card of anchor.querySelectorAll(".report100Card")){
  extras.attach(card,"driver",card.querySelector("h2")?.textContent.trim());
 }
 extras.event("driver","results_view");
}
if(report){
 new MutationObserver(sync).observe(report,{childList:true,subtree:true});
 sync();
}
