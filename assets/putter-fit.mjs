// Stroke and feel groupings are fitting hypotheses. Product pages identify the exact heads.
const ping="https://ping.com/en-us/golf-clubs/putters/";
const od="https://odyssey.callawaygolf.com/putters/putters-2026-ai-dual-";
const tm="https://www.taylormadegolf.com/";
const blade="Blade",mid="Mid-mallet",large="Large mallet",straight="Mostly straight",slight="Slight arc",strong="Strong arc";
const line="Long alignment line",dot="Small sightline / dot",contrast="High contrast";
const cleveland=n=>"https://us.dunlopsports.com/cleveland-golf/clubs/putters/hb-soft-2/hb-soft-2-putter-model-"+n.toLowerCase()+"/MHBSOFT2-"+n+".html";
const catalog=[
 ["Cleveland HB SOFT 2 #1",blade,slight,dot,"Medium","A 355 g blade with a plumber’s neck and one line gives a simple reference for a slight arc.","Check whether the single mark gives you enough direction from six feet.",cleveland("1")],
 ["Cleveland HB SOFT 2 #11",large,straight,"Three lines","Medium","The single-bend hosel and face-balanced head give you a straight-stroke test with three aiming lines.","Compare the three lines with a single mark if you tend to steer the head.",cleveland("11")],
 ["Cleveland HB SOFT 2 #11C",large,straight,"Three lines","Medium","Try a centered shaft with the same three-line alignment layout as the single-bend #11.","Check whether the shaft interferes with your view of the ball at address.",cleveland("11C"),"RH"],
 ["Scotty Cameron Studio Style Newport 2",blade,slight,dot,"Soft","The blade pairs medium toe flow with a carbon steel insert. Test the response on short putts.","If you rely on a long aiming track, check your starting direction with this compact shape.","https://www.scottycameron.com/putters/studio-style/newport-2/"],
 ["Scotty Cameron Phantom 7",large,straight,line,"Soft","The wings frame the ball and the double bend keeps toe flow low. Compare the insert on longer putts.","Check whether the winged outline distracts you from the leading edge.","https://www.scottycameron.com/putters/phantom/phantom-7/"],
 ["PING Anser 2 (2024)",blade,slight,dot,"Firm / crisp","The narrow blade and milled face give a clear strike response.","A short aiming mark gives less visual guidance than a full-length track.",ping+"2024-2023-anser-2-putter"],
 ["PING Fetch (2024)",mid,straight,line,"Soft","The compact insert mallet frames the ball between parallel lines.","Check whether the softer response leaves longer putts short.",ping+"2024-2023/2024-2023-fetch-putter"],
 ["PING Tyne H (2024)",large,slight,contrast,"Firm / crisp","Twin forks frame the target while the milled face gives firm feedback.","The two edges can compete for attention if you prefer a single mark.",ping+"2024-2023/2024-2023-tyne-h-putter"],
 ["PING Scottsdale Anser 4",blade,strong,dot,"Soft","The offset neck and toe hang offer a blade test for a more arcing stroke.","If the face feels difficult to return square, compare a lower toe-hang neck.",ping+"scottsdale-anser-4-putter"],
 ["Odyssey Ai-DUAL #1",blade,slight,dot,"Medium","The insert blade with 40° toe hang gives you a compact way to test face rotation.","Check whether slight heel and toe strikes finish at the same distance.", "https://odyssey.callawaygolf.com/putters-2/putters-2026-ai-dual-1-ch.html"],
 ["Odyssey Ai-DUAL #7 S",large,slight,line,"Medium","The forked mallet combines long visual edges with 35° toe hang.","If the head wants to rotate more than you do, compare a double bend.",od+"7-s.html"],
 ["Odyssey Ai-DUAL #7 DB",large,straight,line,"Medium","A face-balanced double bend lets you try the forked shape with less toe hang.","Check whether you have to steer the face on the way through.",od+"7-db.html","RH"],
 ["TaylorMade Spider Tour Double Bend",large,straight,contrast,"Soft","The white aiming path and face-balanced build give a clear reference on straight putts.","The large white track can dominate your view of the target.",tm+"Spider-Tour-Double-Bend/N7532027.html"],
 ["TaylorMade Spider Tour X Small Slant",mid,slight,contrast,"Soft","The contrasting path and slant neck pair an aiming guide with 30° toe hang.","Check the offset at address before deciding that the white path helps.",tm+"Spider-Tour-X-True-Path/M3609727.html"]
];

// Use exact labels only. Family names such as White Hot OG span multiple shapes.
// https://labgolf.com/pages/mezz-1-putter and https://labgolf.com/products/df3-custom/
// Keep a generic mallet neutral when the size isn't specified.
const knownShapes=new Map(catalog.map(([name,shape])=>[name,shape]));
knownShapes.set("L.A.B. Golf LINK.1",blade);
knownShapes.set("L.A.B. Golf MEZZ.1",mid);
for(const name of ["L.A.B. Golf MEZZ.1 MAX","L.A.B. Golf DF3","L.A.B. Golf OZ.1",
 "L.A.B. Golf Directed Force 2.1","TaylorMade Spider Tour","TaylorMade Spider Tour X"])
 knownShapes.set(name,"Mallet");
// Current-club references only. PING's PLD Milled line includes several shapes.
// https://ping.com/en-us/golf-clubs/putters/pld/milled
knownShapes.set("PING PLD Milled Anser",blade);
knownShapes.set("PING PLD Milled DS72",mid);
knownShapes.set("PING PLD Milled Ally Blue 4","Mallet");
// Additional current references only. Do not infer neck, alignment or feel from the family.
for(const [name,shape] of [
 ["Bettinardi BB1",blade],["Bettinardi INOVAI 6.0 Spud","Mallet"],["Bettinardi INOVAI 6.0 Mini Plumber’s Neck","Mallet"],
 ["Odyssey Ai-ONE Rossie DB","Mallet"],["Odyssey 2-Ball Eleven Tour Lined S","Mallet"],
 ["Scotty Cameron Super Select Newport 2 Plus",blade],["Scotty Cameron Super Select Newport 2.5 Plus",blade],
 ["Scotty Cameron Super Select Fastback 1.5",mid],["Scotty Cameron Super Select Squareback 2",mid],
 ["Scotty Cameron Super Select Del Mar","Mallet"]
])knownShapes.set(name,shape);
export const putterNames=[...knownShapes.keys()];
export const putterShape=name=>knownShapes.get(name);
export function direction(a){
 const push=a.start==="Push",pull=a.start==="Pull";
 if(!push&&!pull)return a.start==="Both ways"?"Your starts vary both ways. Record the spread through the gate.":a.start==="On line"?"You usually start on line. Check pace before changing the head.":"Your start direction is uncertain. Establish it with a gate first.";
 const side=push===(a.handedness==="Right-handed")?"right":"left";
 return "Your "+a.start.toLowerCase()+" starts "+side+" of the intended line. Count starts to the "+side+" before the ball breaks.";
}
export function putterGuide(a,allowed){
 const prior=catalog.find(row=>row[0]===a.baseline);
 const f=a.feedback||{};
 const followFeel=a.feel==="No preference"&&({"Too soft":"Firm / crisp","Too firm":"Soft","About right":prior?.[4]})[f.impact];
 const currentShape=putterShape(a.baseline)||(f.shape!=="Not sure"&&f.shape);
 const followHead=a.head==="No preference"&&f.keep==="Head shape"&&f.change!=="Head shape"&&currentShape!=="Mallet"&&currentShape;
 const followAim=a.aim==="Not sure"&&f.keep==="Alignment marks"&&f.change!=="Alignment marks"&&prior?.[3];
 const lineFirst=f.change==="Start line"||["Start line","Short putts"].includes(a.miss)||["Push","Pull","Both ways"].includes(a.start);
 const aimWeight=lineFirst?(a.evidence==="Gate or measured data"?4:3):2;
 const speedFirst=f.change==="Pace on long putts"||["Speed control","Long putts"].includes(a.miss);
 const test="Roll ten straight six-foot putts through a gate a foot ahead, alternating with your current putter. Then roll three each from 15, 25 and 35 feet and measure the leaves.";
 const models=catalog.filter(([name,,,,,,,,hand])=>allowed.some(brand=>name.startsWith(brand+" "))&&(!hand||a.handedness==="Right-handed")).map(([model,head,stroke,aim,feel,detail,caution,url])=>{
   const cues=[["Stroke",a.stroke,stroke,4],["Shape",followHead||a.head,head,followHead?1:3],["Aim",followAim||a.aim,aim,followAim?1:aimWeight],["Feel",followFeel||a.feel,feel,followFeel?1:speedFirst?3:2]];
   const factors={},matches=[],misses=[];
   let score=0;
   for(const [label,want,trait,w] of cues){
     const open=["Not sure","No preference"].includes(want);
     const hit=want===trait;
     const near=label==="Aim"&&trait==="Three lines"&&want===line||label==="Stroke"&&(trait===slight||want===slight)||label==="Shape"&&(trait===mid||want===mid)||label==="Feel"&&(trait==="Medium"||want==="Medium");
     const fit=open?null:hit?2:near||want==="No alignment aid"&&trait===dot?1:0;
     factors[label]={value:trait,weight:fit};
     if(open)continue;
     score+=w*fit;
     if(hit)matches.push(trait.toLowerCase());
     else misses.push([w*(2-fit),((label==="Shape"&&followHead)||(label==="Aim"&&followAim)||(label==="Feel"&&followFeel)?"Your current putter feedback suggests testing “":"You chose “")+want+"” for "+label.toLowerCase()+". This option leans toward “"+trait+"” instead."]);
   }
   const why=detail+(matches.length?" It matches your preference for "+matches.join(" and ")+".":" Use it as a contrast to your current putter.");
   const risk=(misses.sort((x,y)=>y[0]-x[0])[0]?.[1]||"")+" "+caution;
   const drill=lineFirst?direction(a)+" Aim with "+aim.toLowerCase()+" and check the first foot of roll.":"Compare the "+feel.toLowerCase()+" response on long putts. "+(a.pace==="Usually short"?"Count short leaves.":a.pace==="Usually long"?"Count putts that run past your target.":"Measure the average leave.");
   const delta=prior&&model!==a.baseline?[["shape",currentShape,head],["aim",prior[3],aim],["feel",prior[4],feel]].filter(([,old,next])=>old!==next).map(([label,old,next])=>label+" from "+old.toLowerCase()+" to "+next.toLowerCase()):[];
   if(!prior&&currentShape&&currentShape!==head&&(currentShape!=="Mallet"||head===blade))delta.push("shape from "+currentShape.toLowerCase()+" to "+head.toLowerCase());
   const reference=a.baseline==="Other / not sure"?"your current putter":a.baseline;
   return {model,brand:allowed.find(brand=>model.startsWith(brand+" ")),score,why:model===a.baseline?detail+" Keep this head as your reference for start line and pace.":why,risk,drill:(delta.length?"Compared with "+reference+", this changes "+delta.join(", ")+". ":"")+drill,url,factors};
 }).sort((x,y)=>y.score-x.score||x.model.localeCompare(y.model));
 return {models,test,reason:direction(a)+(a.aim==="No alignment aid"?" Every option here has a marking. Compare a small mark with a plain head before buying.":"")+" Your main concern is “"+a.miss+"”. "+(lineFirst?"That makes alignment a priority. A push or pull alone cannot diagnose the right toe hang.":"Compare pace and stroke comfort first."),
 extra:(followFeel?"Your impact feedback gives "+followFeel.toLowerCase()+" faces a small preference. ":"")+(followHead||followAim?"We gave a small preference to the features you want to keep. ":"")+"Stroke · "+a.stroke+". Long putts · "+a.pace+". "+(a.evidence==="Gate or measured data"?"Repeat the same start-line test at the same length.":"Confirm your start line on a straight putt before relying on this ranking.")+" Shape and feel are estimates. Keep your putter if another head does not improve starts or pace."};
}
