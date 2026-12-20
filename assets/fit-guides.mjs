// Reference products illustrate a fitting decision. Product order is a
// transparent test sequence, never a field-wide performance grade.
const ping='https://ping.com/en-us/';
const fj='https://www.footjoy.com/product/';
const vokey='https://www.titleist.com/learning-lab/titleist-expertise/the-complete-guide-to-golf-wedges';
const item=(model,why,url)=>({model,why,url});
const q=(id,title,...opts)=>({id,q:title,opts});
const hand=q("handedness","Are you right- or left-handed?","Right-handed","Left-handed");
export function questions(id,schemas){
 const list=schemas[id]?.questions||[];
 switch(id){
 case 'fairway':return [hand,
 q('role','Which gap are you trying to fill?','Below my driver','Replace a long iron','Hold more greens','Not sure'),
 q('lie','Where will you hit it most?','Tee','Fairway','Rough','Mixed lies'),
 q('flight','What happens on a typical shot?','Too low','About right','Too high','Varies'),
 q('miss','Which miss costs you most?','Thin contact','Heavy contact','Left','Right','No pattern'),
 q('gap','How far apart are the clubs on either side?','Under 15 yd','15–25 yd','Over 25 yd','Not sure'),
 q('look','Which shape feels better behind the ball?','Fairway wood','Hybrid','No preference')];
 case 'wedges':return [hand,...list,q("loft","What’s the loft of your pitching wedge?","Under 44°","44–46°","47° or more","Not sure")];
 case 'putter':return [hand,...list,q('pace','What happens on long putts?','Usually short','Usually long','Both','Distance is good')];
 case 'gloves':return [q('side','Which hand needs a glove?','Left','Right','Both'),...list];
 case 'apparel':return [...list,q('width','Where do your shoes feel tight?','Forefoot','Heel','Across the top','No trouble')];
 case 'bags':return [...list,q('rain','How often do you play in rain?','Often','Occasionally','Rarely')];
 default:return list;
 }
}

export function guide(id,a,balls=[]){
 let models,reason,test,extra;
 switch(id){
 case 'fairway':{
  const wood=item("PING G440 MAX Fairway","Use the fairway wood as the longer option from the tee and a clean lie.",ping+"golf-clubs/fairways/g440-max-fairway");
  const hybrid=item("PING G440 Hybrid","Use the hybrid as the long-iron replacement and check how the ball lands.",ping+"golf-clubs/hybrids/g440-hybrid");
  const h=a.role==="Replace a long iron"||a.role==="Hold more greens"||a.lie==="Rough"||(a.role==="Not sure"&&a.look==="Hybrid");
  models=h?[hybrid,wood]:[wood,hybrid];
  reason=`Your main job is “${a.role}”. Start from ${a.lie.toLowerCase()} and compare the two heads at similar lofts.`;
  test=a.gap==="Under 15 yd"?"Check for overlap first. You may already have this shot.":a.gap==="Over 25 yd"?"Measure both ends of the gap. Test two lofts before deciding how many clubs belong here.":"Record the median carry of both neighboring clubs and test a club that splits the gap.";
  extra=`Keep your usual miss (${a.miss.toLowerCase()}) in the sample. ${a.flight==="Too low"?"Include a higher loft and compare landing angles.":"Check the landing point as well as total distance."} Confirm ${a.handedness.toLowerCase()} availability.`;
  break;
 }
 case 'wedges':{
  const d=item("Titleist Vokey SM11 D","Higher bounce is worth testing when a steep strike digs into soft ground.",vokey);
  const m=item("Titleist Vokey SM11 M","Try this sole when you open the face or play several different lies.",vokey);
  const f=item("Titleist Vokey SM11 F","A full sole gives you a square-face reference for full swings.",vokey);
  const dig=a.delivery==="Steep / digger"||a.conditions==="Soft / lush"||a.shots==="Bunkers"&&a.bunker==="Soft / fluffy";
  models=a.shots==="Full swings"?[f,d,m]:dig?[d,m,f]:[m,f,d];
  reason=`You described ${a.delivery.toLowerCase()} delivery on ${a.conditions.toLowerCase()} turf. Start with ${a.shots.toLowerCase()} and repeat the shot from a tight lie.`;
  test=`Hit five shots from grass, then five from sand like your usual bunkers (${a.bunker.toLowerCase()}). Compare heavy strikes and thin shots at the same loft where possible.`;
  extra=`${a.loft==="Not sure"?"Confirm your pitching wedge loft first.":"Pitching wedge · "+a.loft+"."} ${["Needs work","No idea"].includes(a.gapping)?"Map each full carry before adding another wedge.":"Keep your current gaps unless you find an uncovered distance."} Verify the grind comes in the loft and hand you need.`;
  break;
 }
 case 'putter':{
  const blade=item("PING Anser 2 (2024)","A narrow blade with a milled face gives you a firmer reference.",ping+"golf-clubs/putters/2024-2023-anser-2-putter");
  const mallet=item("PING Fetch (2024)","A compact mallet with ball-width lines and an insert gives you a softer reference.",ping+"golf-clubs/putters/2024-2023/2024-2023-fetch-putter");
  models=a.head==="Blade"||a.head==="No preference"&&(a.feel==="Firm / crisp"||a.aim==="No alignment aid")?[blade,mallet]:[mallet,blade];
  reason=`You chose ${a.head.toLowerCase()} for shape and ${a.feel.toLowerCase()} for feel. Check that the alignment cues suit your preference for ${a.aim.toLowerCase()}.`;
  test=["Start line","Short putts"].includes(a.miss)?"Roll ten six-foot putts through a gate just wider than the ball. Count clean starts with each putter.":"Putt from 15, 25 and 35 feet. Compare the size of your leave and how often you finish short or long.";
  extra=`Stroke · ${a.stroke}. Pace · ${a.pace}. Try both at the same length, then check the neck and balance with a fitter. These two shapes are reference models and availability varies.`;
  break;
 }
 case 'bags':{
  const carry=item("PING Hoofer Lite","A carry bag to test on your shoulders with a full set.",ping+"shop/bags/carry-bags/hoofer-lite");
  const cart=item("PING Pioneer","A cart bag with a strap channel for checking pocket access when strapped in.",ping+"shop/bags/cart-bags/pioneer");
  models=a.mode==="Carry"||a.mode==="Mix of all three"&&["Critical","Important"].includes(a.weight)?[carry,cart]:[cart,carry];
  reason=`Most rounds · ${a.mode}. Weight · ${a.weight}. Load your normal gear before deciding whether ${a.storage.toLowerCase()} storage is practical.`;
  test=a.mode==="Carry"?"Walk for five minutes and check strap pressure, bag balance and stand deployment.":"Mount the bag on your usual cart. Reach every pocket and pull the longest and shortest clubs.";
  extra=`Divider preference · ${a.divider}. Check for grips catching. ${a.rain==="Often"?"Test rain cover access with the straps attached.":""} Choose a ${a.style.toLowerCase()} finish only after testing the layout.`;
  break;
 }
 case 'gloves':{
  const rain=item("FootJoy RainGrip","A wet-weather pair to compare when your grips get damp.",fj+"men/gloves-men/raingrip-pair/024PAI.html");
  const feel=item("FootJoy StaSof","Try a leather glove to check feel through the fingers.",fj+"men/gloves-men/stasof/006STA.html");
  const wear=item("FootJoy WeatherSof","A durability-oriented option for frequent practice.",fj+"000WEA");
  models=a.weather==="Wet"||a.material==="Wet-weather grip"?[rain,wear]:a.material==="Maximum feel"||a.wear!=="Very quickly"&&a.fit==="Very tight / second skin"?[feel,wear]:[wear,feel];
  reason=`Glove hand · ${a.side}. You prioritized ${a.material.toLowerCase()} in ${a.weather.toLowerCase()} conditions.`;
  test=({"Fingers too long":"Try shorter fingers at a similar palm width, including cadet sizing.","Fingers too short":"Try longer fingers and check the webbing as you close your hand.","Palm too loose":"Compare the next smaller palm size without pulling the fingertips tight.","Too tight across knuckles":"Try a wider palm and make a full grip before checking the closure."})[a.hand]||"Compare adjacent sizes. Check the fingertips and make sure the palm stays smooth around the grip.";
  extra=`Preferred feel · ${a.fit}. Check wear after a range session before buying multiples.`;break;
 }
 case 'apparel':{
  const walk=item("FootJoy Pro/SL","A spikeless option for comparing walking comfort and stability.",fj+"men/shoes-men/shoes-men-spikeless/pro-sl/017PSL.html");
  const grip=item("FootJoy HyperFlex","A cleated option for comparing traction under rotation.",fj+"012HFX");
  models=["Traction","Waterproofing"].includes(a.shoe)?[grip,walk]:[walk,grip];
  reason=`Your first shoe priority is ${a.shoe.toLowerCase()}. ${a.walk==="Mostly walk"?"Compare both after a long walk.":"Check both uphill and downhill stances."}`;
  test=`Pressure area · ${a.width}. Try your usual socks and test heel lift, forefoot room and grip through a full turn.`;
  extra=`Apparel · ${a.style}, ${a.fit.toLowerCase()}. ${a.climate==="Hot / humid"?"Try a breathable stretch polo.":a.climate==="Mild"?"Try a light polo and vest.":"Add a removable outer layer."} Check shoulder movement at the top of your backswing.`;break;
 }
 case 'ball':{
  models=balls.slice(0,5).map(b=>item(b.name,`Modeled launch · ${b.launch<2.8?"Lower":b.launch>3.6?"Higher":"Mid"} · Feel · ${b.feel<2.5?"Softer":b.feel>3.4?"Firmer":"Medium"}`));
  reason=`Your priority is ${a.priority.toLowerCase()}. FORM’s ball model compares your trajectory, spin, feel and greenside preferences against estimated ball characteristics.`;
  test=`Use ${a.currentBall==="Other / not sure"?"your current ball":a.currentBall} as the control. Start with chips, then compare approach shots and driver dispersion in the same conditions.`;
  extra=`Driver flight · ${a.driverFlight}. Iron goal · ${a.ironFlight}. Check whether improving one costs you the other.`;break;
 }
 default:throw Error("Unknown fitting");
 }
 return {models,reason,test,extra};
}
