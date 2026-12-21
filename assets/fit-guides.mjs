// Reference products illustrate a fitting decision. Product order is a
// transparent test sequence, never a field-wide performance grade.
const ping='https://ping.com/en-us/';
const fj='https://www.footjoy.com/product/';
import {modes,wedgePicks,wedgeBrands,eligibleBrands} from "./wedge-fit.mjs";
import {putterGuide} from "./putter-fit.mjs";
export const pools={wedges:wedgeBrands,putter:["Odyssey","PING","TaylorMade"],fairway:["PING","TaylorMade"],bags:["PING","Titleist"],apparel:["adidas","FootJoy"],gloves:["FootJoy","Titleist"],ball:["Bridgestone","Callaway","Maxfli","Srixon","TaylorMade","Titleist"]};
const item=(model,why,url)=>({model,why,url});
const q=(id,title,...opts)=>({id,q:title,opts});
const hand=q("handedness","Are you right- or left-handed?","Right-handed","Left-handed");
export function questions(id,schemas){
 const list=baseQuestions(id,schemas);
 if(id!=="wedges")list.splice(1,0,q('brandMode','Which brands should FORM consider?',...modes.map(([name])=>name)));
 return list;
}
function baseQuestions(id,schemas){
 const list=schemas[id]?.questions||[];
 switch(id){
 case 'fairway':return [hand,
 q('role','Which gap are you trying to fill?','Below my driver','Replace a long iron','Hold more greens','Not sure'),
 q('lie','Where will you hit it most?','Tee','Fairway','Rough','Mixed lies'),
 q('flight','What happens on a typical shot?','Too low','About right','Too high','Varies'),
 q('miss','Which miss costs you most?','Thin contact','Heavy contact','Left','Right','No pattern'),
 q('gap','How far apart are the clubs on either side?','Under 15 yd','15–25 yd','Over 25 yd','Not sure'),
 q('look','Which shape feels better behind the ball?','Fairway wood','Hybrid','No preference')];
 case 'wedges':return [hand,q('brandMode','Which brands should FORM consider?',...modes.map(([name])=>name)),...list,q("loft","What’s the loft of your pitching wedge?","Under 44°","44–46°","47° or more","Not sure")];
 case 'putter':return [hand,list[0],
 q('start','On a straight six-foot putt, how does the ball usually start?','Push','Pull','Both ways','On line','Not sure'),
 q('evidence','How have you checked your start line?','Gate or measured data','Practice green observations','Mostly feel','Not sure'),
 ...list.slice(1),q('pace','What happens on long putts?','Usually short','Usually long','Both','Distance is good')];
 case 'gloves':return [q('side','Which hand needs a glove?','Left','Right','Both'),...list];
 case 'apparel':return [...list,q('width','Where do your shoes feel tight?','Forefoot','Heel','Across the top','No trouble')];
 case 'bags':return [...list,q('rain','How often do you play in rain?','Often','Occasionally','Rarely')];
 default:return [...list];
 }
}

export function guide(id,a,balls=[],target){
 const allowed=eligibleBrands(a,pools[id]);
 if(!allowed.length)throw Error("Choose a brand");
 const result=baseGuide(id,a,balls,allowed,target);
 result.models=result.models.filter(m=>allowed.includes(m.model.split(" ")[0]));
 if(!result.models.length)throw Error("No available models");
 return result;
}
function baseGuide(id,a,balls,allowed,target){
 let models,reason,test,extra;
 switch(id){
 case 'fairway':{
  const wood=item("PING G440 MAX Fairway","Use the fairway wood as the longer option from the tee and a clean lie.",ping+"golf-clubs/fairways/g440-max-fairway");
  const hybrid=item("PING G440 Hybrid","Use the hybrid as the long-iron replacement and check how the ball lands.",ping+"golf-clubs/hybrids/g440-hybrid");
  const shapeVote=({"Replace a long iron":3,"Hold more greens":1,"Below my driver":-3}[a.role]||0)
    +({Rough:3,Tee:-2}[a.lie]||0)+({Hybrid:1,"Fairway wood":-1}[a.look]||0);
  const h=shapeVote>0;
  const qi="https://www.taylormadegolf.com/clubhouse/881147-qi35-fairway-rescue-comparison.html";
  const high=item("TaylorMade Qi35 Max Fairway","Test a higher flight from the fairway to see if the ball lands more softly.",qi);
  const rescue=item("TaylorMade Qi35 Max Rescue","Try a compact long-iron replacement from uneven lies and compare landing height.",qi);
  const lift=a.flight==="Too low";
  const woods=lift?[high,wood]:[wood,high],hybrids=lift?[rescue,hybrid]:[hybrid,rescue];
  models=(h?[...hybrids,...woods]:[...woods,...hybrids]).map(m=>{
    const compact=hybrids.includes(m);
    const profile=compact?"Hybrid":"Fairway wood";
    const score=(compact?shapeVote:-shapeVote)*2+Number(lift&&[high,rescue].includes(m));
    return {...m,profile,score,why:m.why+" "+(!shapeVote?"Compare both shapes at similar lofts.":compact===h?"This shape suits your usual lie and the gap you described.":"Use this as the alternative shape from "+a.lie.toLowerCase()+"."),
     risk:m===high?"Extra height may cost rollout from the tee.":m===wood?"A longer build may be harder to center out of rough.":m===rescue?"A high flight could overlap your longest iron if carry is similar.":"Check for a carry gap below your fairway wood.",
     drill:"Hit five from "+a.lie.toLowerCase()+". Record carry and include your usual miss (“"+a.miss+"”).",
     factors:{Shape:{value:profile,weight:a.look===profile?2:shapeVote&&compact===h?1:0},Flight:{value:[high,rescue].includes(m)?"Height test":"Baseline",weight:lift?Number([high,rescue].includes(m)):null}}};
  }).sort((x,y)=>y.score-x.score);
  reason=`${a.role==="Not sure"?"Start with the lie you play most.":"Your main goal is “"+a.role+"”."} ${a.lie==="Tee"?"Tee shots favor testing a fairway wood.":a.lie==="Rough"?"Rough makes a hybrid worth testing first.":"Compare both shapes from "+a.lie.toLowerCase()+"."} ${a.look==="No preference"?"":"You prefer the "+a.look.toLowerCase()+" shape."}`;
  test=a.gap==="Under 15 yd"?"Check for overlap first. You may already have this shot.":a.gap==="Over 25 yd"?"Measure both ends of the gap. Test two lofts before deciding how many clubs belong here.":"Record the median carry of both neighboring clubs and test a club that splits the gap.";
  extra=`Keep your usual miss (${a.miss.toLowerCase()}) in the sample. ${a.flight==="Too low"?"Include a higher loft and compare landing angles.":"Check the landing point as well as total distance."} Confirm ${a.handedness.toLowerCase()} availability.`;
  break;
 }
 case 'wedges':{
  models=wedgePicks(a).map(m=>{
    const fixed=m.brand==="Kirkland",tags=m.traits;
    const turf=tags.includes("soft")?"Soft":tags.includes("firm")?"Firm":"Mixed";
    const role=tags.includes("sand")?"Bunkers":tags.includes("open")?"Open face":tags.includes("full")?"Full shots":"Around greens";
    return {...m,factors:{Turf:{value:turf,weight:a.conditions.startsWith(turf)?2:turf==="Mixed"?1:0},Shots:{value:role,weight:tags.includes(({"Full swings":"full","Open-face shots":"open","Bunkers":"sand","Standard pitches":"standard","All-around versatility":"versatile"})[a.shots])?1:0}},
     risk:fixed?"The set locks you into four-degree steps after 52°. Check for duplicates in your bag.":turf==="Soft"?"Extra sole support can raise the leading edge on firm ground.":turf==="Firm"?"A firmer-lie sole can dig in soft sand or on steep swings.":"A general-purpose sole may give up help on your most extreme lies.",
     drill:"Compare the same shot with your current wedge on "+a.conditions.toLowerCase()+" turf. Repeat from your usual bunker conditions."};
  });
  reason=`${a.delivery==="Not sure"?"Since your delivery is uncertain, start with the turf you play.":"Your delivery is "+a.delivery.toLowerCase()+"."} Your usual turf is ${a.conditions.toLowerCase()}. Start with ${a.shots.toLowerCase()} and repeat the shot from a tight lie.`;
  test=`Hit five shots from grass, then five from sand like your usual bunkers (${a.bunker.toLowerCase()}). Compare heavy strikes and thin shots at the same loft where possible.`;
  extra=`${a.loft==="Not sure"?"Measure your current wedge distances first.":"Pitching wedge · "+a.loft+"."} ${["Needs work","No idea"].includes(a.gapping)?"Map each full carry before adding another wedge.":"Keep your current gaps unless you find an uncovered distance."} Confirm the grind at your chosen loft for ${a.handedness.toLowerCase()} play.`;
  break;
 }
 case 'putter':return putterGuide(a,allowed);
 case 'bags':{
  const carry=item("PING Hoofer Lite","A carry bag to test on your shoulders with a full set.",ping+"shop/bags/carry-bags/hoofer-lite");
  const cart=item("PING Pioneer","A cart bag with a strap channel for checking pocket access when strapped in.",ping+"shop/bags/cart-bags/pioneer");
  const stand=item("Titleist Players 4","Test the four-way top with a full load on your shoulders.","https://mediacenter.titleist.com/en-US/196111-titleist-introduces-new-players-and-hybrid-stand-bags/");
  const ride=item("Titleist Cart 14","Check individual slots with your largest grips on a cart.","https://www.titleist.com/product/cart-14/22TGB01.html");
  const lightFirst=["Critical","Important"].includes(a.weight);
  const storageFirst=["A lot","Maximum organization"].includes(a.storage);
  const walking=a.mode==="Carry",mixed=a.mode==="Mix of all three";
  models=[carry,cart,stand,ride].map((m,i)=>{
   const light=i%2===0,divider=light?"4–5 way":"14 way";
   return {...m,score:(mixed?0:4)*Number(light===walking)+2*Number(a.divider===divider)+Number(light&&lightFirst)+Number(!light&&storageFirst),
    factors:{Use:{value:light?"Carry":"Cart",weight:mixed?null:Number(light===walking)},Dividers:{value:divider,weight:Number(a.divider===divider)}},
    why:m.why+" Your typical round is “"+a.mode+"”. "+(light?"Check the loaded weight on a full walk.":"Test the divider layout with every club in place."),
    risk:["A lighter carry setup can limit space for spare layers.","Check how the strap channel fits your cart before loading the pockets.","Shared slots can let larger grips catch.","Fourteen slots can add bulk when you carry."][i],
    drill:"Pack your usual gear for "+a.storage.toLowerCase()+" storage and check the pockets in playing position."};
  }).sort((x,y)=>y.score-x.score);
  reason=`Most rounds · ${a.mode}. Weight · ${a.weight}. Load your normal gear before deciding whether ${a.storage.toLowerCase()} storage is practical.`;
  test=mixed?"Carry the loaded bag for five minutes, then strap it to your cart. Check shoulder pressure and pocket access in both positions.":a.mode==="Carry"?"Walk for five minutes and check strap pressure, bag balance and stand deployment.":"Mount the bag on your usual cart. Reach every pocket and pull the longest and shortest clubs.";
  extra=`Divider preference · ${a.divider}. Check for grips catching. ${a.rain==="Often"?"Test rain cover access with the straps attached.":""} Choose a ${a.style.toLowerCase()} finish only after testing the layout.`;
  break;
 }
 case 'gloves':{
  const rain=item("FootJoy RainGrip","A wet-weather pair to compare when your grips get damp.",fj+"men/gloves-men/raingrip-pair/024PAI.html");
  const feel=item("FootJoy StaSof","Try a leather glove to check feel through the fingers.",fj+"men/gloves-men/stasof/006STA.html");
  const wear=item("FootJoy WeatherSof","A durability-oriented option for frequent practice.",fj+"000WEA");
  const leather=item("Titleist Perma-Soft","Try the Cabretta palm for feel with a full grip.","https://www.titleist.com/product/perma-soft-mens/6597E-101-S.html");
  const wet=a.weather==="Wet"||a.material==="Wet-weather grip",touch=a.material==="Maximum feel"||a.material==="No preference"&&a.wear!=="Very quickly"&&a.fit==="Very tight / second skin";
  const availableRain=allowed.includes("FootJoy");
  const neutral=a.material==="No preference"&&a.wear!=="Very quickly"&&!touch;
  models=[rain,feel,wear,leather].map((m,i)=>{
    const purpose=["Rain","Touch","Practice","Touch"][i],ideal=wet?"Rain":touch?"Touch":neutral?null:"Practice";
    return {...m,score:purpose===ideal?3:m===rain?0:1,profile:purpose,factors:{Use:{value:purpose,weight:Number(purpose===ideal)},Weather:{value:m===rain?"Wet":"Everyday",weight:Number((m===rain)===wet)}},
     why:m.why+" "+(!ideal?"Compare palm thickness and wear with your usual glove.":purpose===ideal?"This suits your "+ideal.toLowerCase()+" priority.":"Compare this if your priority shifts to "+purpose.toLowerCase()+"."),
     risk:["Test dry feel before relying on a rain pair every round.","Soft leather may wear quickly in long range sessions.","A practice glove may feel thicker through the fingertips.","Check how the leather fits after a damp round."][i],
     drill:"Try "+(a.side==="Both"?"both gloves":"the glove on your "+a.side.toLowerCase()+" hand")+". Check that the palm stays flat with a "+a.fit.toLowerCase()+" fit."};
  }).sort((x,y)=>y.score-x.score);
  reason=`Glove hand · ${a.side}. You prioritized ${a.material.toLowerCase()} in ${a.weather.toLowerCase()} conditions.`;
  test=({"Fingers too long":"Try shorter fingers at a similar palm width, including cadet sizing.","Fingers too short":"Try longer fingers and check the webbing as you close your hand.","Palm too loose":"Compare the next smaller palm size without pulling the fingertips tight.","Too tight across knuckles":"Try a wider palm and make a full grip before checking the closure."})[a.hand]||"Compare adjacent sizes. Check the fingertips and make sure the palm stays smooth around the grip.";
  extra=`Preferred fit · ${a.fit}. ${wet&&!availableRain?"No dedicated rain option remains. Try expanding your brands before buying.":a.material==="Value"?"Compare price per round using your normal wear rate. Prices aren’t included in the ranking.":"Check wear after a range session before buying multiples."}`;break;
 }
 case 'apparel':{
  const walk=item("FootJoy Pro/SL","A spikeless option for comparing walking comfort and stability.",fj+"men/shoes-men/shoes-men-spikeless/pro-sl/017PSL.html");
  const grip=item("FootJoy HyperFlex","A cleated option for comparing traction under rotation.",fj+"012HFX");
  const code=item("adidas Codechaos 25","Try a spikeless sole on slopes and pavement.","https://www.adidas.com/us/codechaos-25-spikeless-golf-shoes/IF3270.html");
  const tour=item("adidas TOUR360","Compare stability through your finish on uneven stances.","https://www.adidas.com/us/tour360-golf-shoes");
  models=[walk,grip,code,tour].map((m,i)=>{
   const stable=i%2===1,focus=a.shoe==="Traction"?true:["Walking comfort","Lightweight feel"].includes(a.shoe)||a.walk==="Mostly walk"?false:null;
   return {...m,factors:{Focus:{value:stable?"Stability":"Walking",weight:focus==null?null:Number(stable===focus)},Walking:{value:stable?"Compare support":"Try on foot",weight:a.walk==="Mostly walk"?Number(!stable):null}},score:Number(stable===focus),
    why:m.why+" Compare it against your priority of "+a.shoe.toLowerCase()+".",
    risk:["Check grip on damp uphill lies.","Cleats may feel less comfortable on hard paths.","Check lateral grip as you turn downhill.","Extra structure can create pressure on longer walks."][i],
    drill:a.shoe==="Waterproofing"?"Verify the exact version’s waterproof coverage before choosing.":"Walk a slope, then make a full turn. Check heel lift and toe room."};
  }).sort((x,y)=>y.score-x.score);
  reason=`Your first shoe priority is ${a.shoe.toLowerCase()}. ${a.walk==="Mostly walk"?"Try the shoes after a long walk.":"Check both uphill and downhill stances."}`;
  test=`${a.width==="No trouble"?"Use your current size as the baseline.":a.width==="Across the top"?"Check pressure under the laces.":"Check pressure at the "+a.width.toLowerCase()+"."} Try your usual socks and test heel lift, forefoot room and grip through a full turn.`;
  extra=(["Waterproofing","Style"].includes(a.shoe)?"The catalog does not rate "+a.shoe.toLowerCase()+". Check that separately. ":"")+`Apparel · ${a.style}, ${a.fit.toLowerCase()}. ${a.climate==="Hot / humid"?"Try a breathable stretch polo.":a.climate==="Mild"?"Try a light polo and vest.":"Add a removable outer layer."} Check shoulder movement at the top of your backswing.`;break;
 }
 case 'ball':{
  models=balls.map(b=>{
   const factors={};
   for(const [label,k] of Object.entries({Launch:"launch",Feel:"feel","Iron spin":"is","Short game":"green","Driver spin":"ds",Wind:"wind",Speed:"speed",Value:"value"})){
    if(target?.weights?.[k]===0)continue;
    const value=b[k]<2.6?"Low":b[k]>3.5?"High":"Mid";
    factors[label]={value:k==="feel"?({Low:"Soft",Mid:"Medium",High:"Firm"})[value]:value,weight:-Math.abs(b[k]-(target?.[k]??3))};
   }
   const order=Object.keys(factors).sort((x,y)=>factors[y].weight-factors[x].weight);
   const current=b.name===a.currentBall||b.name.endsWith(" "+a.currentBall);
   return {model:b.name,score:b.score,factors,why:(current?"You already play this ball. Keep it as the baseline. ":"")+order[0]+" is the closest modeled match for this ball. Your first priority is "+a.priority.toLowerCase()+".",
   risk:order.at(-1)+" is furthest from your target among the modeled traits. Check whether that difference matters on the course.",
   drill:current?"Use this ball as your control. Alternate shots with another option and compare "+a.priority.toLowerCase()+".":"Compare "+b.name+" with your usual ball on the same shot. Track "+a.priority.toLowerCase()+" before changing."};
  }); 
  reason=`Your priority is ${a.priority.toLowerCase()}. FORM’s ball model compares your trajectory, spin, feel and greenside preferences against estimated ball characteristics.`;
  test=`Use ${a.currentBall==="Other / not sure"?"your current ball":a.currentBall} as the control. Start with chips, then compare approach shots and driver dispersion in the same conditions.`;
  extra=`Driver flight · ${a.driverFlight}. Iron goal · ${a.ironFlight}. ${a.speed==="Not sure"?"Use your usual swing speed for the comparison.":"Test at your normal driver speed ("+a.speed+")."} ${a.driverFlight==="Low / falls out of air"&&a.ironFlight==="Lower / more penetrating"||a.driverFlight==="Too high / balloons"&&a.ironFlight==="More height"?"Your flight goals conflict. The ranking uses your iron goal for launch, so check the driver separately.":"Compare both clubs in your usual conditions."}`;break;
 }
 default:throw Error("Unknown fitting");
 }
 return {models,reason,test,extra};
}
