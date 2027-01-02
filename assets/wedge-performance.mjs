import {isShotIssue,patterns,contactRead,stamps,cleanSole,wedgeFamily} from "./wedge-sole.mjs";
import {none} from "./current-equipment.mjs";
import {slots,carryHeadline} from "./wedge-plan.mjs";

const yard=n=>Number.isInteger(n)&&n>0&&n<1000?n:null;
const roles=a=>["9i",...Object.keys(slots).filter(k=>a.setup?.[k]?.state&&a.setup[k].state!=="Skip"&&!(a.setup[k].state==="Fit"&&a[k]?.skip?.includes("full")))];
const missing=(a,k)=>a.setup?.[k]?.state==="Fit"&&a[k]?.baseline===none;

export function distances(a){
 const result={};
 for(const k of roles(a)){
  const row=a.distances?.[k];
  if(missing(a,k))continue;
  const carry=yard(row?.carry),total=yard(row?.total);
  if(carry||total)result[k]={carry,total};
 }
 return result;
}
export function distanceSummary(a){
 const rows=distances(a);
 return Object.entries(rows).map(([k,v])=>k+" "+[v.carry&&v.carry+" yd carry",v.total&&v.total+" yd total"].filter(Boolean).join(", ")).join(" / ")||"No distances entered";
}
function currentLoft(a,k){
 if(!a.setup?.[k])return 0;
 if(a.setup[k].state==="Keep")return a.setup[k].loft;
 const club=a[k]||{},s=cleanSole({...club,handedness:a.handedness});
 return stamps(club.baseline,a.handedness).find(r=>r.label===s.stamp)?.loft||parseInt(s.loft)||0;
}
export function loftTrial(a,models){
 const read=gapRead(a);
 if(!read.direction)return "";
 const k=a.role,current=currentLoft(a,k),order=roles(a),i=order.indexOf(k);
 if(!current)return "Check the loft on your current "+k+" before testing a different loft.";
 const sole=cleanSole(a);
 if(contactRead(sole,"full")!=="Clean contact")return "Confirm repeatable full-shot contact at "+current+"° before testing a loft change.";
 if(patterns(sole,"full").some(isShotIssue))return "Recheck full-shot carry on target before testing a loft change. Clean contact alone doesn’t establish a consistent distance.";
 const low=currentLoft(a,order[i-1]),high=currentLoft(a,order[i+1]);
 const choices=models.flatMap(m=>stamps(wedgeFamily(m.model),a.handedness)
   .filter(r=>r.model===m.model&&r.grind!=="Fixed"&&a.targetLofts?.includes(r.loft)&&
    (r.loft-current)*read.direction>0&&r.loft>low&&(!high||r.loft<high)));
 const trial=choices.sort((x,y)=>Math.abs(x.loft-current)-Math.abs(y.loft-current))[0];
 if(!trial)return "No compatible loft in that direction on this shortlist. Check the target loft and brand filters or test a partial swing.";
 return "Compare your "+current+"° "+k+" with "+trial.loft+"° for "+(read.direction>0?"less":"more")+" carry. Test against both neighbors and keep the change only if the spacing improves without hurting your short shots.";
}
export function gapRead(a){
 const order=roles(a),rows=distances(a),pairs=[];
 for(let i=1;i<order.length;i++){
  const left=order[i-1],right=order[i],x=rows[left],y=rows[right];
  if(!x?.carry||!y?.carry)continue;
  pairs.push({left,right,gap:x.carry-y.carry,total:x.total&&y.total?x.total-y.total:null});
 }
 const i=order.indexOf(a.role),prev=order[i-1],next=order[i+1];
 const local=pairs.filter(p=>[p.left,p.right].includes(a.role));
 const overlap=local.find(p=>p.gap<=0);
 const before=rows[prev]?.carry,after=rows[next]?.carry,own=rows[a.role]?.carry;
 const midpoint=before&&after&&before>after?(before+after)/2:null;
 let action="",concern="";
 if(overlap){
   concern=overlap.left+" and "+overlap.right+(overlap.gap===0?" have the same carry":" carry in reverse order");
   action="Recheck both clubs on the same day. Compare typical centered strikes before changing loft.";
 }else if(midpoint){
   action="For even spacing between "+prev+" and "+next+", test "+a.role+" at "+midpoint+" yd carry."+
    (own&&own!==midpoint?" That’s "+Math.abs(own-midpoint)+" yd "+(own>midpoint?"shorter":"longer")+" than today.":"")+
    " Keep your spacing if it already covers your shots.";
 }else if(before&&after){
   action="Recheck the carry order of "+prev+" and "+next+" before choosing a target.";
 }else if(local.length){
   const {left,right,gap}=local[0];
   action="Test the shot halfway between "+left+" and "+right+" at "+((rows[left].carry+rows[right].carry)/2)+" yd. If a partial swing covers it reliably, the "+gap+" yd gap may work for you.";
 }else if(i>0){
   action=missing(a,a.role)?"Measure the clubs around this new slot before choosing a carry target.":
    "Record typical carry for "+a.role+" and "+[prev,next].filter(Boolean).join(" or ")+". Total distance alone can’t show the landing gap.";
 }
 // Use Vokey’s typical spacing as a screen for opposite imbalances, never as a required gap.
 const direction=local.length!==2||overlap?0:local[0].gap>15&&local[1].gap<10?-1:local[1].gap>15&&local[0].gap<10?1:0;
 if(direction)concern="the two carry gaps around "+a.role+" are uneven ("+local[0].gap+" and "+local[1].gap+" yd)";
 return {pairs,action,concern,midpoint,direction};
}
function gaps(a){
 const {pairs}=gapRead(a);
 const show=n=>n===0?"Same":n<0?"Reversed by "+(-n)+" yd":n+" yd";
 return pairs.length?pairs.map(p=>p.left+" → "+p.right+" · "+show(p.gap)+" carry"+(p.total!==null?" / "+show(p.total)+" total":"")).join("<br>"):"Add carry for two neighboring clubs to see a gap.";
}
export function yardageForm(a){
 const rows=distances(a);
 return `<h1 tabindex="-1">How far do your full shots go?</h1>
 <p class="lead">Optional · Use typical shots with your current clubs. Carry is where the ball lands. Total is where it stops. Leave unknown distances and clubs you don’t swing fully blank.</p>
 <style>#ironRoot .yardGrid{display:grid;grid-template-columns:1fr 1.3fr 1.3fr;align-items:center;gap:10px;font:550 15px system-ui}#ironRoot .yardGrid input{font:16px system-ui;width:100%;min-width:0;padding:10px;height:46px;margin:0;box-sizing:border-box}</style>
 <div class="yardGrid"><span>Club</span><span>Carry (yd)</span><span>Total (yd)</span>
 ${roles(a).filter(k=>!missing(a,k)).map(k=>'<span>'+k+'</span>'+["carry","total"].map(key=>`<input aria-label="${k} ${key} in yards" data-yard="${k}" data-kind="${key}" inputmode="numeric" autocomplete="off" value="${rows[k]?.[key]||""}" placeholder="—">`).join("")).join("")}</div>
 <p role="status" data-live-gaps>${gaps(a)}</p>`;
}
export function bindYards(root,a){
 const inputs=[...root.querySelectorAll("[data-yard]")];
 const status=root.querySelector("[data-live-gaps]");
 for(const input of inputs)input.oninput=()=>{
  const obj={};
  let bad=false;
  for(const el of inputs){
   const value=el.value.trim();
   const invalid=!!value&&!/^[1-9]\d{0,2}$/.test(value);
   el.setAttribute("aria-invalid",String(invalid));
   bad||=invalid;
   if(value&&!invalid)(obj[el.dataset.yard]??={})[el.dataset.kind]=Number(value);
  }
  root.querySelector("#forward").disabled=bad;
  a.distances=obj;
  status.innerHTML=bad?"Enter whole yards from 1 to 999 or leave blank.":gaps(a);
 };
}
export function gapPanel(a,models=[]){
 if(!a.setup||a.skip?.includes("full"))return "";
 const {action,direction,pairs,midpoint,concern}=gapRead(a);
 const trial=loftTrial(a,models);
 const nearby=pairs.filter(p=>p.left===a.role||p.right===a.role);
 const title=direction?"Recheck spacing around your "+a.role:carryHeadline(nearby);
 const show=n=>n==null?"—":n<0?"Reversed by "+(-n)+" yd":n+" yd";
 const optional=midpoint&&!concern&&nearby.length===2;
 const rows=pairs.map(p=>`<tr${nearby.includes(p)?' class="wNearby"':""}><th scope="row">${p.left} → ${p.right}</th><td>${show(p.gap)}</td><td>${show(p.total)}</td></tr>`).join("");
 return `<section class="reportBlock" data-gap-read><div class="eyebrow">Full-swing distances</div>
 <h2>${title}</h2>
 ${rows?'<table class="wGaps" aria-label="Current distance gaps"><thead><tr><th scope="col">Clubs</th><th scope="col">Carry gap</th><th scope="col">Total gap</th></tr></thead><tbody>'+rows+'</tbody></table>':""}
 ${optional?'<p>Keep your spacing if it covers the shots you need.</p>':'<p>'+action+'</p>'}
 ${trial?'<p><b>Loft test</b> · '+trial+'</p>':""}
 ${direction?'<p class="fine"><a href="https://www.vokey.com/blog/b/vokey-blog/posts/how-to-fill-your-distance-gaps" target="_blank" rel="noopener noreferrer">Vokey’s 10–15 yard guide</a> flags a gap above and another below that range. Your shot needs come first.</p>':""}
 <details><summary>${optional?"Even spacing and current yardages":"Current yardages"}</summary>${optional?"<p><b>"+midpoint+" yd</b> is the midpoint between your neighboring clubs. That’s a reference for testing, not a target you have to hit.</p>":""}<p>${distanceSummary(a)}</p><p class="fine">Gaps use your entries. A test target doesn’t predict what a new wedge will carry.</p></details></section>`;
}
