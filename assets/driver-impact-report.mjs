// Only explain the evidence captured at scoring time. Never rescore a saved fit.
export function impactReport(impact){
 if(!impact||!Array.isArray(impact.rows)||!impact.rows.length)return null;
 const {side,height,source,frequency}=impact;
 const precise=["toe","center","heel"].includes(side)&&["high","middle","low"].includes(height);
 const zone=precise?(height==="middle"?"":height+" ")+side:side==="varied"?"varied contact":"uncertain contact";
 const covered=precise&&side==="toe"&&["confirmed","repeated"].includes(source)&&["mostly","tends"].includes(frequency);
 const matches=covered?impact.rows.filter(r=>r.zone===height+" toe"&&Number.isFinite(r.carry)&&Number.isFinite(r.center)):[];
 const box=document.createElement("details");
 box.dataset.impactReport="";
 box.style.cssText="margin:18px 0;padding:0 16px;border:1px solid #cbd8d0;color:#213e33;font:16px/1.5 system-ui;overflow-wrap:anywhere";
 function add(tag,text,parent=box){
  const node=document.createElement(tag);
  node.textContent=text;
  parent.append(node);
  return node;
 }
 add("summary","Strike evidence · "+zone).style.cssText="cursor:pointer;padding:14px 0;font-weight:600";
 if(!covered){
  const message=!precise?"You didn’t identify a consistent impact location.":side!=="toe"?"The extra robot comparison covers toe strikes only.":"Your impact evidence or repeatability is uncertain.";
  add("p",message+" FORM left the extra toe adjustment out of this ranking. Check contact with impact tape before comparing carry.");
  return box;
 }
 if(matches.length){
  add("p","Golf Laboratories tested these heads at 95 mph. Compare each head with its own center strike. Your carry will depend on your swing.");
  for(const r of matches){
   const group=add("div","");
   group.style.cssText="padding:12px 0;border-top:1px solid #cbd8d0";
   add("strong",r.model,group);
   const delta=Math.round((r.carry-r.center)*10)/10;
   add("div",r.carry+" yd at "+zone+" · "+r.center+" yd at center",group);
   add("div",delta===0?"Same carry as center":Math.abs(delta)+" yd "+(delta>0?"longer":"shorter")+" than center",group);
   if(typeof r.url==="string"&&/^https:\/\/www\.golfdigest\.com\/story\/[a-z0-9-]+$/.test(r.url)){
    const link=add("a","View Golf Digest test ↗",group);
    link.href=r.url;
    link.rel="noopener noreferrer";
    link.target="_blank";
    link.style.cssText="display:inline-block;padding:10px 0;text-decoration:underline;color:inherit";
   }
  }
 }
 const missing=impact.rows.filter(r=>!matches.includes(r));
 if(missing.length){
  add("p","No matching "+zone+" test in FORM for "+missing.map(r=>r.model).join(", ")+". These heads received no extra toe adjustment. Missing data says nothing about how well they retain carry.");
 }
 return box;
}
