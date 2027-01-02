import {offerNext} from "./fit-continuity.mjs";
import {reportGuide,prepareReportStyles} from "./report-guide.mjs";
// Keep global Driver selectors and event handlers outside each new interview.
export function fittingRoot(host){
 const mount=document.createElement("div");
 host.replaceChildren(mount);
 const shadow=mount.attachShadow({mode:"open"});
 for(const link of document.querySelectorAll('link[rel="stylesheet"][href^="assets/"]'))shadow.append(link.cloneNode());
 const css=document.createElement("link");
 css.rel="stylesheet";
 css.href="assets/iron-questionnaire-v1.css";
 shadow.append(css);
 prepareReportStyles(shadow);
 const page=document.createElement("div");
 page.id="driverExperience";
 page.className="page active";
 page.innerHTML='<div id="ironRoot" class="shell"></div>';
 shadow.append(page);
 return page.firstChild;
}

export function saveReport(root,category,title,answers,topMatch,generated=false,picks=[]){
 const box=document.createElement("div");
 box.className="flowNav";
 const status=document.createElement("span");
 try{
   const prior=formLoad().fits?.[category];
   if(generated){
     const hero=root.querySelector(".ironHero,.report100Hero");
     const snapshot={picks:[...new Set(picks.filter(Boolean))].slice(0,5),
       check:hero?.dataset.firstCheckText||"",decision:root.querySelector(".currentIron")?.dataset.decision||""};
     saveFit(category,{title,answers:structuredClone(answers),topMatch,reportVersion:1,snapshot});
     status.textContent="Saved on this browser";
   }else{
     status.textContent=prior?.topMatch&&prior.topMatch!==topMatch?
       "Originally saved · "+prior.topMatch+". Updated comparison below.":"Saved answers · Current comparison";
   }
 }catch{status.textContent="Storage unavailable. Keep this page open."}
 const hub=document.createElement("button");
 hub.className="btn ghost";hub.textContent="My Fits →";
 hub.onclick=e=>{e.stopPropagation();showPage("resultsHub")};
 box.append(status,hub);
 offerNext(hub,category);
 box.className="fitReceipt";
 const panel=root.querySelector("#ironReviewPanel");
 panel.before(box);
 const owned=panel.querySelector(".currentIron");
 const compare=panel.querySelector("[data-explorer]")?.closest("section");
 const test=panel.querySelector("[data-club-test]");
 const evidence=panel.querySelector("[data-spin-test]");
 reportGuide(root,panel.querySelector(".ironHero,.report100Hero"),[
  ["Compare","Compare",compare],
  ["Current","Baseline",owned],
  ["Test","Test plan",test],
  ["Evidence","Spin data",evidence]
 ]);
}


