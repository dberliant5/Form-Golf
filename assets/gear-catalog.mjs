import {additions} from "./release-catalog.mjs";
// Manufacturer listings checked 2026-12-21. Scores below are test priorities,
// not measured comfort or performance. Blank rain flags mean unverified.
export const bags=[...additions.bags,
 ["PING Hoofer Lite","Carry",4,5,9,false,"Stacked pockets keep gear within reach on a walk.","Check that larger grips slide past one another.","https://ping.com/en-us/shop/bags/carry-bags/hoofer-lite"],
 ["PING Pioneer","Cart",15,8,16,false,"A dedicated putter well and 16 pockets suit a full load.","The extra weight matters when lifting it into a trunk.","https://ping.com/en-us/shop/bags/cart-bags/pioneer"],
 ["Titleist Players 4","Carry",4,3.7,6,false,"The 2023 version pairs a double strap with a light frame.","Check space for extra layers in the six pockets.","https://mediacenter.titleist.com/en-US/224838-titleist-introduces-new-players-4-stadry-players-4-and-players-5-stand-bags/"],
 ["Titleist Cart 14","Cart",14,5.6,10,false,"Individual full-length dividers and accessible pockets suit a cart.","Try reaching the outer pockets when another bag sits beside it.","https://www.titleist.com/product/cart-14/22TGB01.html"],
 ["TaylorMade FlexTech SuperLite","Carry",4,3,6,false,"A three-pound starting weight leaves room for water and layers.","Shared slots may feel crowded with oversized grips.","https://www.taylormadegolf.com/FlexTech-SuperLite-Stand-Bag/N2667601.html"],
 ["OGIO Woodē Hybrid","Hybrid",8,5.6,9,false,"The eight-way top and cart mounts suit golfers who switch between walking and riding.","Check shoulder pressure on longer walks with all nine pockets loaded.","https://www.ogio.com/golf/golf-bags/ogio-golf-bags-stand-2026-woode-hybrid.html"],
 ["Titleist Players S4 StaDry","Carry",4,5,8,true,"Waterproof construction and double straps suit walking in rain.","Compare its loaded weight against a lighter stand bag.","https://www.titleist.com/product/players-s4-stadry/TB26SX2-002.html"],
 ["Sun Mountain H2NO C-130","Cart",14,6,9,true,"A waterproof cart bag with a strap channel and full-length dividers.","Check whether the nine pockets fit your rain gear without crowding.","https://www.sunmountain.com/products/h2no-c-130-cart-bag"]
];
export const shoes=[...additions.apparel,
 ["FootJoy Pro/SL","Spikeless","Waterproof","Width options","Compare standard and wide versions with your usual socks.","Check grip on a damp sidehill lie.","https://www.footjoy.com/product/men/shoes-men/shoes-men-spikeless/prosl/017PSL.html"],
 ["FootJoy HyperFlex","Cleats","Waterproof","Padded ankle","Ankle padding and replaceable cleats make this a useful heel-hold test.","Check collar pressure and comfort on paved paths.","https://www.footjoy.com/product/012HFX.html"],
 ["adidas Codechaos 25","Spikeless","Waterproof","Athletic","Compare a spikeless athletic design on grass and pavement.","Check lateral grip during a full turn.","https://www.adidas.com/us/codechaos-25-spikeless-golf-shoes/IF3270.html"],
 ["adidas TOUR360 24","Cleats","Waterproof","Midfoot wrap","The wrap gives a reference for midfoot support through impact.","Check pressure across the top of your foot after walking.","https://www.adidas.com/us/tour360"],
 ["ECCO BIOM C4","Spikeless","Waterproof","Ventilated sole","The vented sole is worth trying on warm, damp walks.","Check whether the sock opening holds your heel securely.","https://golf.ecco.com/products/ecco-men-s-golf-biom-c4-a60"],
 ["ECCO S-Casual","Spikeless","Waterproof","Removable insole","Test the extra room with the removable insole out.","Removing the insole changes cushioning as well as fit.","https://golf.ecco.com/products/ecco-men-s-golf-s-casual-a138"],
 ["Nike Victory Tour 4 Wide","Cleats","Waterproof","Wide fit","The wide version pairs extra space with a nine-spike sole.","Check heel movement before committing to more width.","https://www.nike.com/t/victory-tour-4-golf-shoes-o8hJJRRC/HM6542-100"],
 ["PUMA FUSION Grip 6 Wide","Spikeless","Check version","Wide mesh","The wide mesh upper is a useful test for hot rounds and forefoot pressure.","Confirm wet-weather protection and heel hold for this version.","https://www.pumagolf.com/products/fusion-grip-6-wide-golf-shoes"]
];
const byScore=(a,b)=>b.score-a.score||a.model.localeCompare(b.model);
const factor=(value,weight)=>({value,weight});
export function bagGuide(a){
 const mixed=a.mode==="Mix of all three",carry=a.mode==="Carry",wet=a.rain==="Often";
 const test=mixed?"Carry the same clubs for five minutes, then strap the bag to a cart and reach every pocket.":carry?"Walk five minutes with your full set. Compare balance and shoulder pressure.":"Strap each bag to your usual cart. Pull your longest and shortest clubs and check pocket access.";
 const models=bags.map(([model,use,slots,lbs,pockets,dry,detail,risk,url])=>{
  const route=mixed?(use==="Hybrid"?6:use==="Carry"?3:2):use===(carry?"Carry":"Cart")?10:use==="Hybrid"?6:0;
  const div=({"4–5 way":slots===4||slots===5,"6–8 way":slots===8,"14 way":slots===14})[a.divider];
  const weight=({"Critical":1,"Important":.6,"Somewhat important":.2})[a.weight]||0;
  const space=({"A lot":Math.min(4,(pockets-6)*.8),"Maximum organization":(pockets-6)*.5,"Moderate":pockets>=8?1:0,"Minimal":pockets<=6?1:0})[a.storage];
  const rain=wet&&dry?5:0;
  const comfort=a.feedback?.change==="Carrying comfort"&&(carry||mixed)&&weight>0;
  const storage=a.feedback?.change==="Storage"&&["A lot","Maximum organization"].includes(a.storage);
  const loadWeight=comfort?Math.min(1,weight+.4):weight;
  const organization=storage?space*1.5:space;
  const score=route+loadWeight*(8-lbs)+organization+rain+(div?5:0);
  return {model,brand:model.startsWith("Sun Mountain")?"Sun Mountain":model.split(" ")[0],score:Math.round(score*100)/100,url,
    factors:{Use:factor(use,route),Dividers:factor(slots+"-way",Number(!!div)),Weight:factor(lbs+" lb",loadWeight?loadWeight*(8-lbs):null),Pockets:factor(pockets,organization),Rain:factor(dry?"Waterproof":"Check version",rain)},
    why:detail+(comfort?" Carrying comfort makes empty weight a stronger consideration. Check strap balance fully loaded.":"")+(storage?" Your storage concern gives pocket count more weight.":"")+(div?" The top matches your divider preference.":"")+(rain?" That suits your frequent wet rounds.":""),
    risk:(div===false?"You chose "+a.divider+". This top has "+slots+" sections. ":"")+risk,drill:test};
 }).sort(byScore);
 return {models,test,reason:"Your usual round · "+a.mode+". Your storage preference is "+a.storage.toLowerCase()+". The order weighs how you transport the bag, divider layout, empty weight and storage.",
 extra:"Pocket counts describe organization, not capacity. "+(wet?"Waterproof models get extra weight for your rainy rounds. ":"")+(a.style==="No preference"?"":"Check your preferred "+a.style.toLowerCase()+" look after testing the layout.")};
}
export function shoeGuide(a){
 const walking=a.walk==="Mostly walk",hot=a.climate==="Hot / humid",room=a.width==="Forefoot";
 const models=shoes.map(([model,sole,rain,feature,detail,risk,url])=>{
   const cleats=sole==="Cleats",wide=feature.startsWith("Wide"),air=["Wide mesh","Ventilated sole"].includes(feature);
   const fit=room?(wide?4:["Removable insole","Width options"].includes(feature)?3:0):a.width==="Heel"&&feature==="Padded ankle"?4:a.width==="Across the top"&&feature==="Midfoot wrap"?-2:0;
   const grip=a.shoe==="Traction"||a.feedback?.change==="Traction"&&a.shoe==="Style";
   const focus=grip?(cleats?7:0):(["Walking comfort","Lightweight feel"].includes(a.shoe)||walking)&&!cleats?5:0;
   // Keep verified options ahead of every unverified model when water
   // protection is the explicit requirement, even for a hot walking round.
   const water=a.shoe==="Waterproofing"&&rain==="Waterproof"?16:0;
   const style=a.shoe==="Style"&&({"Relaxed / lifestyle":"Removable insole","Athletic / technical":"Athletic"})[a.style]===feature?2:0;
   const relief=a.feedback?.change==="Toe room"&&room&&wide||a.feedback?.change==="Heel fit"&&a.width==="Heel"&&feature==="Padded ankle"?2:0;
   const score=focus+water+fit+relief+(hot&&air?2:0)+style+(wide&&!room?-2:0);
   return {model,score,url,factors:{Focus:factor(cleats?"Stability":"Walking",focus),Sole:factor(sole,focus),Fit:factor(feature,fit+relief+style+(hot&&air?2:0)+(wide&&!room?-2:0)),Rain:factor(rain,water)},
    why:detail+(relief?" Your current shoe and pressure answers point to the same fit issue. Try this construction first.":"")+(fit>0?" Compare pressure at the "+a.width.toLowerCase()+" with your current size.":"")+(hot&&air?" Ventilation is relevant in your usual heat.":""),
    risk:(wide&&!room?"This is a wide version. Verify sizing first. ":"")+risk,
    drill:"Walk up and down a slope in your usual socks, then make three full turns. Check heel lift and toe pressure."};
 }).sort(byScore);
 return {models,reason:"Your priority is "+a.shoe.toLowerCase()+". "+(a.shoe==="Lightweight feel"?"Try the spikeless options first and compare weight in your size.":"Compare sole type and support on your usual walking route.")+" "+(a.width==="No trouble"?"Use your usual size as a starting point.":"Check the fit where you reported pressure."),
 test:"Try the same socks and compare both feet after walking. Check waterproof coverage for the exact version.",
 extra:"For clothing, try a "+(hot?"breathable polo":a.climate==="Mild"?"polo and light vest":"removable outer layer")+" with a "+a.fit.toLowerCase()+" fit. Test shoulder movement through a full swing."};
}

