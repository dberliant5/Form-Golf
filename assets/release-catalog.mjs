// Add reviewed releases here. Each adapter consumes only its own category.
// References can be selected as current equipment without receiving a rating.
// A separate test protocol never inherits an older model's measurements.
export const checked="2026-12-26";
export const additions={
 driver:[["PING","G440 K (2026)",["9°","10.5°","12°"],"https://ping.com/en-us/golf-clubs/drivers/g440-k-driver"]],
 irons:[["Titleist","T250 Launch Spec","https://mediacenter.titleist.com/en-US/251760-titleist-launches-new-t-series-iron-lineup/"]],
 fairway:[
  ["Titleist GTS2 Fairway",false,true,false,"Titleist designed GTS2 for a shallower delivery. Try it off a tight lie and check launch.","Compare contact from grass and a tee before choosing a loft.","https://www.titleist.com/golf-clubs/fairways"],
  ["Titleist GTS3 Fairway",false,true,false,"Titleist designed GTS3 for a steeper delivery. Compare launch and contact from grass.","Your miss alone cannot establish delivery. Compare with GTS2 at the same loft.","https://www.titleist.com/golf-clubs/fairways"],
  ["TaylorMade Qi4D Max Fairway",false,false,false,
  "The 200 cc 3-wood puts weight around the perimeter. Compare off-center contact from a tee and the fairway.",
  "Make sure the larger head still feels comfortable off short grass.","https://www.taylormadegolf.com/Qi4D-Max-Fairway/DW-TC455.html"]],
 wedges:[["Titleist","Vokey SM11","T","firm open","The 4° T grind at 58° and 60° is a tight-lie option. Try opening the face and check for digging on soft ground.","https://www.titleist.com/product/vokey-sm11/MASTER-SM11.html"]],
 putter:[["Scotty Cameron Phantom 5.5 (2026)","Mid-mallet","Strong arc","Small sightline / dot","Soft",
  "The jet neck gives this compact mallet substantial toe flow. Test the softer insert on longer putts.",
  "Check whether the face returns square without steering the jet neck.","https://www.scottycameron.com/putters/phantom/phantom-5-5/"]],
 bags:[["Titleist Players S5","Carry",5,5,10,false,"A five-way top and ten pockets give you separate storage in a carry bag.","Load the pockets before checking strap balance.","https://www.titleist.com/players-s-stand-bags"]],
 apparel:[["FootJoy Premiere Series Packard LX","Cleats","Waterproof","Full grain leather","Try the replaceable cleats on grass with your usual socks.","Check forefoot pressure after a walk in the leather upper.","https://www.footjoy.com/product/016DPS?color=54533"]],
 gloves:[["FootJoy Pure Touch Limited","Touch","Try the soft Cabretta leather with your usual grip pressure.","Check palm wear after practice before buying several.","https://www.footjoy.com/product/gloves/pure-touch-limited/026PUR.html?color=64013E"]],
 ball:[{
  edition:"2026 test",yards:35,
  source:"https://mygolfspy.com/news-opinion/which-golf-balls-spin-the-most-around-the-greens-2026-greenside-spin-rankings/",
  // Only individually published 35-yard spin results with supported brands.
  rpm:[["Bridgestone Tour B RXS",5848],
    ["Bridgestone Tour B X",5754],
    ["Callaway Chrome Tour X",5992],
    ["Callaway Supersoft",4002],
    ["Kirkland Performance+ White",4324],
    ["Maxfli Tour X",5850],
    ["PXG Xtreme Tour",4329],
    ["Srixon Q-Star Tour",5702],
    ["Srixon Q-Star Ultispeed",4009],
    ["Srixon Z-Star",5871],
    ["Srixon Z-Star Diamond",5953],
    ["TaylorMade SpeedSoft",4074],
    ["TaylorMade TP5x",5852],
    ["Titleist AVX",5773],
    ["Titleist Pro V1x",5967],
    ["Titleist Tour Soft",4231],
    ["Titleist TruFeel",4283],
    ["Titleist Velocity",3085]]
 }]
};
export function validateReleases(data){
 for(const [id,width] of Object.entries({driver:4,irons:3,fairway:7,wedges:6,putter:8,bags:9,apparel:7,gloves:5})){
  const seen=new Set();
  for(const row of data[id]){
   const key=row.slice(0,id==="wedges"?3:["driver","irons"].includes(id)?2:1).join(" ");
   if(!key.trim()||seen.has(key)||row.length!==width||!row.at(-1).startsWith("https://"))throw Error("Invalid release "+id+" "+key);
   seen.add(key);
  }
 }
 const seen=new Set();
 for(const group of data.ball){
  if(!group.edition||!group.source.startsWith("https://")||!(group.yards>0))throw Error("Invalid ball test");
  for(const [model,rpm] of group.rpm){
   const key=model+" ("+group.edition+")";
   if(!model||!Number.isInteger(rpm)||rpm<=0||seen.has(key))throw Error("Invalid ball release "+key);
   seen.add(key);
  }
 }
}

// Identity and variant only. These links never supply measured performance.
export const ballReferences=Object.freeze({
  "Bridgestone Tour B X Tiger Woods Edition": "https://www.bridgestonegolf.com/en-us/balls/tour-series/tour-bx-tw-edition",
  "Bridgestone Tour B X MindSet": "https://www.bridgestonegolf.com/en-us/balls/tour-b-mindset/tour-b-x-mindset",
  "Bridgestone Tour B XS MindSet": "https://www.bridgestonegolf.com/en-us/balls/tour-b-mindset/tour-b-xs-mindset",
  "Bridgestone Tour B RX MindSet": "https://www.bridgestonegolf.com/en-us/balls/tour-b-mindset/tour-b-rx-mindset",
  "Bridgestone Tour B RXS MindSet": "https://www.bridgestonegolf.com/en-us/balls/tour-b-mindset/tour-b-rxs-mindset",
  "Vice Pro Junior": "https://www.vicegolf.com/golf-balls/vice-pro-junior",
  "Vice Tour Junior": "https://www.vicegolf.com/golf-balls/vice-tour-junior",
  "Bridgestone e6 Treadline": "https://www.bridgestonegolf.com/en-us/balls/e-series0/e6-treadline",
  "Bridgestone Distance Force": "https://www.bridgestonegolf.com/en-us/balls/specialty-golf-balls/distance-force",
  "Bridgestone Electron": "https://www.bridgestonegolf.com/en-us/balls/specialty-golf-balls/electron",
  "Bridgestone Boom It Jr": "https://www.bridgestonegolf.com/en-us/balls/specialty-golf-balls/boom-it-jr",
  "Callaway REVA": "https://www.callawaygolf.com/golf-balls/reva",
  "Callaway Supersoft MAX": "https://www.callawaygolf.com/golf-balls/supersoft/spr5611826.html",
  "TaylorMade Tour Response (2026)": "https://www.taylormadegolf.com/clubhouse/1401671-taylormade-introduces-2026-tour-response-and-tour-response-stripe-golf-balls-featuring-revolutionary-microcoating-technology.html",
  "TaylorMade Tour Response Stripe (2026)": "https://www.taylormadegolf.com/clubhouse/1401671-taylormade-introduces-2026-tour-response-and-tour-response-stripe-golf-balls-featuring-revolutionary-microcoating-technology.html"
});
