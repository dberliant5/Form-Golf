import {firstTest} from "./fit-decisions.mjs";
import {bagGuide,shoeGuide} from "./gear-catalog.mjs";
// Reference products illustrate a fitting decision. Product order is a
// transparent test sequence, never a field-wide performance grade.
const ping='https://ping.com/en-us/';
const fj='https://www.footjoy.com/product/';
import {modes,wedgePicks,wedgeBrands,eligibleBrands} from "./wedge-fit.mjs";
import {putterGuide} from "./putter-fit.mjs";
export const pools={wedges:wedgeBrands,putter:["Odyssey","PING","TaylorMade","Cleveland","Scotty Cameron"],fairway:["PING","TaylorMade","Titleist","Callaway"],bags:["PING","Titleist","OGIO","TaylorMade","Sun Mountain"],apparel:["adidas","FootJoy","ECCO","Nike","PUMA"],gloves:["FootJoy","Titleist"],ball:["Bridgestone","Callaway","Maxfli","Srixon","TaylorMade","Titleist"]};
// Model traits describe test priorities, not predicted launch or distance.
const longClubs=[
 ["PING G440 MAX Fairway",false,false,false,"Five lofts give you room to test the gap from a tee or a clean lie.","A tee result alone can hide inconsistent contact from grass.",ping+"golf-clubs/fairways/g440-max-fairway"],
 ["PING G440 Hybrid",true,false,false,"The 3 and 4 have a neutral flight design. Try them if either loft fits the gap.","The 2 has a fade bias and the 5 through 7 favor a draw. Check the exact head before comparing.",ping+"golf-clubs/hybrids/g440-hybrid"],
 ["Titleist GT1 Fairway",false,true,false,"The GT1 is designed to launch easily off the turf. Try it from the fairway before teeing it up.","Check whether the higher flight still gives you the distance you need into wind.","https://www.titleist.com/product/gt1-fairway/673C.html"],
 ["Titleist GT2 Hybrid",true,true,false,"The GT2 pairs a higher launch design with adjustable heel and toe weights. Start with the standard setting.","Changing the weights during a test can mask which club fits your gap. Keep the setting fixed.","https://www.titleist.com/product/gt2-hybrid/675C.html"],
 ["TaylorMade Qi35 Max Fairway",false,true,true,"This high-launch fairway has a slight draw bias. Check where it lands from the turf.","Extra height may cost rollout on tee shots.","https://www.taylormadegolf.com/on/demandware.static/-/Sites-TMaG-Library/en_US/v1789877478245/docs/productspecs/2025/Qi35-Max-Fairway.pdf"],
 ["TaylorMade Qi35 Max Rescue",true,true,true,"The Rescue combines a high launch design with a slight draw bias. Compare it with your longest iron.","Check whether the two clubs carry the same distance.","https://www.taylormadegolf.com/on/demandware.static/-/Sites-TMaG-Library/en_US/v1748014947999/docs/productspecs/2025/Qi35-Max-Rescue.pdf"],
 ["Callaway Elyte X Fairway",false,true,true,"This fairway pairs higher launch with a slight draw bias. Test the 3 or 5 wood from your usual lie.","Check whether extra height costs you distance off the tee.","https://www.callawaygolf.com/golf-clubs/fairway-woods/fwoods-2025-elyte-x.html"],
 ["Callaway Elyte X Hybrid",true,false,true,"This slightly oversized hybrid has a semi-draw design. Compare its footprint with your longest iron.","Make sure you can still start the ball on line from an uneven lie.","https://www.callawaygolf.com/golf-clubs/hybrids/hybrids-2025-elyte-x.html"]
];
export const longClubNames=longClubs.map(row=>row[0]);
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
 result.models=result.models.filter(m=>allowed.includes(m.brand||m.model.split(" ")[0]));
 if(!result.models.length)throw Error("No available models");
 return result;
}
function baseGuide(id,a,balls,allowed,target){
 let models,reason,test,extra;
 switch(id){
 case 'fairway':{
  const shapeVote=({"Replace a long iron":3,"Hold more greens":1,"Below my driver":-3}[a.role]||0)
    +({Rough:3,Tee:-2}[a.lie]||0)+({Hybrid:1,"Fairway wood":-1}[a.look]||0);
  const drawSide=a.handedness==="Left-handed"?"Right":"Left";
  const caution=a.miss===drawSide;
  const lift=a.flight==="Too low"?1:a.flight==="Too high"?-1:0;
  models=longClubs.map(([model,compact,high,draw,detail,watch,url])=>{
    const profile=compact?"Hybrid":"Fairway wood";
    const shape=compact?shapeVote:-shapeVote;
    // Shape remains primary. A directional miss alone cannot diagnose curvature.
    const score=shape*2+(high?lift:0)-(draw&&caution?1:0);
    const why=detail+" "+(!shapeVote?"Compare both shapes at similar lofts.":shape>0?"This is the first shape to try for your mix of lie, role and preference.":"Try this as a contrast to the other shape.");
    const risk=(draw&&caution?"Your costly miss is already on the "+drawSide.toLowerCase()+". Check that the draw bias doesn’t make it worse. ":"")+
      (high&&lift<0?"You already hit it high. Compare peak height at similar lofts. ": "")+watch;
    const drill="Hit five from "+a.lie.toLowerCase()+". Record carry and "+(a.miss==="No pattern"?"the spread of every shot.":"how often you see your usual miss (“"+a.miss+"”).");
    return {model,why,risk,drill,url,profile,score,factors:{
      Shape:{value:profile,weight:shape},
      Flight:{value:high?"Higher launch test":"Check at chosen loft",weight:lift?(high?lift:0):null},
      Bias:{value:draw?"Draw tendency":model==="PING G440 Hybrid"?"Varies by loft":"Check setup",weight:caution?(draw?-1:0):null}
    }};
  }).sort((x,y)=>y.score-x.score);
  reason=`${a.role==="Not sure"?"Start with the lie you play most.":"Your main goal is “"+a.role+"”."} ${a.lie==="Tee"?"Tee shots favor testing a fairway wood.":a.lie==="Rough"?"Rough makes a hybrid worth testing first.":"Compare both shapes from "+a.lie.toLowerCase()+"."} ${a.look==="No preference"?"":"You prefer the "+a.look.toLowerCase()+" shape."}`;
  test=a.gap==="Under 15 yd"?"Check for overlap first. You may already have this shot.":a.gap==="Over 25 yd"?"Measure both ends of the gap. Test two lofts before deciding how many clubs belong here.":"Record the median carry of both neighboring clubs and test a club that splits the gap.";
  extra=`Keep your usual miss (${a.miss.toLowerCase()}) in the sample. ${a.flight==="Too low"?"Include a higher loft and compare landing angles.":"Check the landing point as well as total distance."} Confirm ${a.handedness.toLowerCase()} availability.`;
  break;
 }
 case 'wedges':{
  models=wedgePicks(a).map(m=>{
    const fixed=m.brand==="Kirkland",tags=m.traits;
    const turf=m.factors.Turf.value;
    const focus=a.shots==="Bunkers"?(a.bunker==="Firm / shallow sand"?"firm sand":a.bunker==="Soft / fluffy"?"soft sand":"a bunker like yours"):a.shots.toLowerCase();
    return {...m,
     why:m.why+(m.factors.Shots.weight===0?" This option has no specific match for "+focus+". Test that shot before changing wedges.":""),
     risk:fixed?"The set locks you into four-degree steps after 52°. Check for duplicates in your bag.":turf==="Soft"?"Extra sole support can raise the leading edge on firm ground.":turf==="Firm"?"A firmer-lie sole can dig in soft sand or on steep swings.":"A general-purpose sole may give up help on your most extreme lies.",
     drill:a.shots==="Bunkers"?"Alternate with your current wedge from "+focus+". Count first attempts that clear the lip and stay on the green.":"Compare "+focus+" with your current wedge from the same lie. Check both carry and rollout."};
  });
  reason=`${a.delivery==="Not sure"?"Since your delivery is uncertain, start with the turf you play.":"Your delivery is "+a.delivery.toLowerCase()+"."} Your usual turf is ${a.conditions.toLowerCase()}. Start with ${a.shots.toLowerCase()} and repeat the shot from a tight lie.`;
  test=`Hit five shots from grass, then five from sand like your usual bunkers (${a.bunker.toLowerCase()}). Compare heavy strikes and thin shots at the same loft where possible.`;
  extra=`${a.loft==="Not sure"?"Measure your current wedge distances first.":"Pitching wedge · "+a.loft+"."} ${["Needs work","No idea"].includes(a.gapping)?"Map each full carry before adding another wedge.":"Keep your current gaps unless you find an uncovered distance."} Confirm the grind at your chosen loft for ${a.handedness.toLowerCase()} play.`;
  break;
 }
 case 'putter':return putterGuide(a,allowed);
 case 'bags':return bagGuide(a);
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
 case 'apparel':return shoeGuide(a);
 case 'ball':{
  const task=firstTest("ball",a);
  const focus=task.slice(2);
  const spinGuess=a.driverSpin?.startsWith("Feels ");
  const conflict=a.driverFlight==="Low / falls out of air"&&a.ironFlight==="Lower / more penetrating"||
    a.driverFlight==="Too high / balloons"&&a.ironFlight==="More height";
  const driverFirst=["Driver distance","Driver dispersion"].includes(a.priority);
  const labels={Launch:"launch",Feel:"feel","Iron spin":"is","Short game":"green","Driver spin":"ds",Wind:"wind",Speed:"speed",Value:"value"};
  const keys=Object.keys(labels).filter(k=>target?.weights?.[labels[k]]!==0);
  const importance=k=>target?.weights?.[labels[k]]??1;
  const rank=k=>focus.includes(k)?focus.indexOf(k):focus.length;
  keys.sort((a,b)=>rank(a)-rank(b)||importance(b)-importance(a));
  const band=(label,v)=>label==="Feel"?(v<2.6?"Soft":v>3.5?"Firm":"Medium"):(v<2.6?"Low":v>3.5?"High":"Mid");
  models=balls.map(b=>{
   const factors={};
   for(const label of keys){
    const k=labels[label],wanted=target?.[k]??3;
    factors[label]={value:band(label,b[k]),target:band(label,wanted),weight:-Math.abs(b[k]-wanted)};
   }
   const main=keys[0],trait=factors[main];
   const loss=k=>-factors[k].weight*importance(k);
   const watch=keys.slice().sort((a,b)=>loss(b)-loss(a))[0];
   const current=b.name===a.currentBall||b.name.endsWith(" "+a.currentBall);
   const why=(current?"You already play this ball. Keep it as the baseline. ":"")+
    (trait.value===trait.target?b.name+" falls in your modeled "+main.toLowerCase()+" range ("+trait.value.toLowerCase()+").":
    b.name+" has a "+trait.value.toLowerCase()+" "+main.toLowerCase()+" estimate. Your modeled target is "+trait.target.toLowerCase()+".");
   const checks={Launch:"Compare peak height and landing angle with the same iron.",Feel:"Alternate chips without looking at the logo.","Iron spin":"Check rollout on a green with the same approach club.","Short game":"Compare first bounce and rollout from the same lie.","Driver spin":"Compare driver spin on similar strikes if you have a monitor.",Wind:"Compare sideways drift in the same crosswind.",Speed:"Check typical carry at your normal swing speed.",Value:"Compare the price per ball in the packs you would actually buy."};
   const risk=loss(watch)>0?"The largest weighted difference is "+watch.toLowerCase()+". "+checks[watch]:"Test your usual miss before changing balls.";
   return {model:b.name,score:b.score,factors,why,risk,drill:task[1]};
  });
  const priorityNote={
   "Driver dispersion":"The catalog has no measured shot widths. Verify dispersion on the range. Wind stability counts only if you selected it.",
   "Driver distance":"Speed is a model estimate. Verify carry at your usual swing speed.",
   "Iron consistency":"Launch and iron spin help narrow the choices. Compare carry variation yourself.",
   "Approach stopping power":"Compare landing angle and rollout as well as the estimated iron spin.",
   "Greenside control":"Check whether your preferred amount of release holds up from rough as well as grass cut short.",
   "Feel":a.feel==="No preference"?"Try two balls without looking at the logos.":"You prefer a "+a.feel.toLowerCase()+" response. Compare it with a putter as well as a wedge.",
   "Value":"Value ratings are estimates. Compare prices per ball across different pack sizes."
  };
  reason="You put "+a.priority.toLowerCase()+" first. "+priorityNote[a.priority];
  test=task[1];
  extra=[target?.weights?.ds===0?"Driver spin was left out.":spinGuess?"Your spin estimate carries half the weight of a reported rpm range.":"Your reported driver spin range informs the fit.",
   conflict?"Your flight goals conflict. The launch estimate follows your "+(driverFirst?"driver":"iron")+" goal. Check both clubs.":"",
   a.speed==="Not sure"?"":"Your "+a.speed+" swing speed is test context. The catalog has no speed-specific results.",
   ["Hot weather","Cold weather","Soft greens"].includes(a.conditions)?"Repeat the test in your usual conditions ("+a.conditions.toLowerCase()+"). These conditions don’t change the scores.":""
  ].filter(Boolean).join(" ");break;
 }
 default:throw Error("Unknown fitting");
 }
 return {models,reason,test,extra};
}
