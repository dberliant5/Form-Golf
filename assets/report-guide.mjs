export function prepareReportStyles(tree){
 if(!tree.querySelector("link[data-report-style]")){
  const link=document.createElement("link");
  link.rel="stylesheet";
  link.href=new URL("./report-guide.css",import.meta.url).href;
  link.dataset.reportStyle="";
  (tree.head||tree).append(link);
 }
}
// One local navigation pattern for live and saved reports, including shadow roots.
export function reportGuide(root,hero,targets){
 if(!hero||hero.querySelector("[data-report-guide]"))return;
 const tree=root.getRootNode();
 prepareReportStyles(tree);
 root.classList.add("formRead");
 hero.classList.add("fitCover");
 const baseline=targets.find(([key])=>key==="Current")?.[2];
 const decision=baseline?.dataset.decision||baseline?.querySelector(".report100Upgrade b, :scope > b")?.textContent;
 if(decision&&!hero.closest(".wReport")){
  const line=document.createElement("div");
  line.dataset.fitDecision="";
  line.textContent=decision;
  if(baseline.dataset.basis){
   const reason=document.createElement("span");
   reason.style.cssText="display:block;font:400 15px/1.45 system-ui;color:#f2f6ef;margin-top:4px";
   reason.textContent=baseline.dataset.basis;
   line.append(reason);
  }
  hero.append(line);
 }
 const check=hero.dataset.firstCheckText;
 if(check){
  const line=document.createElement("div"),label=document.createElement("strong");
  line.dataset.firstCheck="";
  line.style.cssText="grid-column:1/-1;font:400 15px/1.45 system-ui;color:#f2f6ef;margin-top:12px;max-width:68ch";
  label.style.cssText="font:650 15px/1.45 system-ui;color:#def2d4";
  label.textContent="First check · ";
  line.append(label,check);
  if(hero.dataset.trial){
   const tip=document.createElement("details"),toggle=document.createElement("summary"),body=document.createElement("div");
   tip.dataset.technique="";
   tip.style.cssText="margin:2px 0 0;padding:0;border:none;background:none;color:inherit";
   toggle.style.cssText="display:list-item;list-style-position:inside;cursor:pointer;min-height:44px;padding:11px 0;box-sizing:border-box;font:600 15px/1.45 system-ui;color:#def2d4";
   toggle.textContent="Try this with your current club";
   body.style.cssText="padding:0 0 8px;font:400 15px/1.45 system-ui;color:#f2f6ef";
   body.textContent=hero.dataset.trial+" If the improvement repeats, keep your club for now.";
   tip.append(toggle,body);
   line.append(tip);
  }
  hero.append(line);
 }
 const guide=document.createElement("nav");
 guide.dataset.reportGuide="";
 guide.setAttribute("aria-label","In this report");
 const icons={
  Compare:"M4 19V9m8 10V4m8 15v-7",
  Current:"M20 11a8 8 0 1 1-8-8m-3 9 3 3 9-10",
  Test:"M6 21V3l13 4-13 5",
  Setup:"M4 7h6m4 0h6M4 17h10m4 0h2M10 4v6m6 4v6",
  Evidence:"M4 5h16v14H4zM8 9h8m-8 5h5"
 };
 const jump=(node)=>{
  if(!node.hasAttribute("tabindex"))node.tabIndex=-1;
  node.focus({preventScroll:true});
  node.scrollIntoView({block:"start",behavior:"instant"});
 };
 for(const [key,label,target] of targets){
  if(!target)continue;
  const button=document.createElement("button");
  button.type="button";
  button.dataset.jump=key;
  button.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>';
  button.append(label);
  button.onclick=event=>{
   event.stopPropagation();
   if(key==="Test"){
    const test=target.shadowRoot?.querySelector("details");
    if(test)test.open=true;
   }
   jump(target);
  };
  guide.append(button);
  target.classList.add("fitDestination");
  if(!target.hasAttribute("aria-label"))target.setAttribute("aria-label",label);
  const back=document.createElement("button");
  back.type="button";back.className="fitReturn";
  back.textContent="Back to overview ↑";
  back.onclick=event=>{event.stopPropagation();button.focus({preventScroll:true});hero.scrollIntoView({block:"start",behavior:"instant"})};
  target.after(back);
 }
 if(guide.childElementCount)hero.append(guide);
}
