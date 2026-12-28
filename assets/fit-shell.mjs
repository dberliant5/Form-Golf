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

export function saveReport(root,category,title,answers,topMatch,generated=false){
 const box=document.createElement("div");
 box.className="flowNav";
 const status=document.createElement("span");
 try{
   const record={title,answers:structuredClone(answers),topMatch,reportVersion:1};
   const prior=formLoad().fits?.[category];
   if(generated || prior?.reportVersion!==1 || JSON.stringify(prior.answers)!==JSON.stringify(record.answers)||prior.topMatch!==topMatch)saveFit(category,record);
   status.textContent="Saved on this browser";
 }catch{status.textContent="Storage unavailable. Keep this page open."}
 const hub=document.createElement("button");
 hub.className="btn ghost";hub.textContent="My Fits →";
 hub.onclick=e=>{e.stopPropagation();showPage("resultsHub")};
 box.append(status,hub);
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
