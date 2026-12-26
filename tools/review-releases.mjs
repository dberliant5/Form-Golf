// Manual, read-only discovery. Never run network calls on a golfer's device.
import {readFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {validateReleases,additions} from "../assets/release-catalog.mjs";
export const sources={
  "irons": [
    "https://www.titleist.com/golf-clubs/irons",
    "https://www.cobragolf.com/collections/golf-clubs-irons",
    "https://ping.com/en-us/golf-clubs/irons"
  ],
  "ball": [
    "https://www.titleist.com/golf-balls",
    "https://www.vicegolf.com/collections/golf-balls",
    "https://www.bridgestonegolf.com/en-us/balls",
    "https://www.callawaygolf.com/golf-balls/",
    "https://www.taylormadegolf.com/balls/"
  ],
  "wedges": [
    "https://www.titleist.com/golf-clubs/wedges",
    "https://www.cobragolf.com/collections/golf-clubs-wedges",
    "https://ping.com/en-us/golf-clubs/wedges"
  ],
  "putter": [
    "https://www.scottycameron.com/putters/",
    "https://www.cobragolf.com/collections/golf-clubs-putters"
  ],
  "bags": [
    "https://www.titleist.com/golf-gear/golf-bags",
    "https://www.cobragolf.com/collections/cobra-golf-stand-bags",
    "https://www.cobragolf.com/collections/cobra-golf-cart-bags",
    "https://ping.com/en-us/shop/bags/carry-bags"
  ],
  "apparel": [
    "https://www.footjoy.com/men/golf-shoes/",
    "https://www.pumagolf.com/collections/mens-shoes"
  ],
  "gloves": [
    "https://www.footjoy.com/men/golf-gloves/",
    "https://www.titleist.com/golf-gear/golf-gloves",
    "https://www.cobragolf.com/collections/cobra-accessories-gloves"
  ],
  "driver": [
    "https://ping.com/en-us/golf-clubs/drivers",
    "https://www.cobragolf.com/collections/golf-clubs-drivers",
    "https://www.titleist.com/golf-clubs/drivers"
  ],
  "fairway": [
    "https://www.titleist.com/golf-clubs/fairways",
    "https://www.cobragolf.com/collections/golf-clubs-fairways",
    "https://ping.com/en-us/golf-clubs/fairways"
  ]
};

// Match product paths on the listing's own host. Ignore menus, tracking and price changes.
export function productPath(listing,path){
 switch(listing.hostname){
  case "www.cobragolf.com":
  case "www.pumagolf.com": return /\/products\/[^/]+$/.test(path);
  case "ping.com": return path.startsWith(listing.pathname+"/")&&!path.slice(listing.pathname.length+1).includes("/");
  case "www.vicegolf.com": return /^\/golf-balls\/[^/]+$/.test(path);
  case "www.bridgestonegolf.com": return /^\/en-us\/balls\/[^/]+\/[^/]+$/.test(path);
  case "www.callawaygolf.com": return /^\/(balls|golf-balls)\/.*\.html$|^\/product\/balls-/.test(path);
  case "www.taylormadegolf.com": return /^\/[^/]*ball[^/]*\/[\w-]+\.html$/i.test(path);
  case "www.scottycameron.com": return /^\/putters\/[^/]+\/[^/]+/.test(path);
  case "www.titleist.com":
  case "www.footjoy.com": return path.startsWith("/product/");
  default: return false;
 }
}
export function readListing(html,source){
 const links=new Map(),listing=new URL(source),origin=listing.origin;
 for(const [,href,body] of html.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  let url;
  try{url=new URL(href,source)}catch{continue}
  if(url.origin!==origin||url.username||url.password)continue;
  const path=url.pathname.replace(/\/$/,"");
  if(!productPath(listing,path))continue;
  const title=body.replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/\$\s*[\d,.]+/g," ").replace(/\s+/g," ").trim().slice(0,140);
  const key=origin+path;
  if(title||!links.has(key))links.set(key,title||path.split("/").pop());
 }
 return Object.fromEntries([...links].sort(([a],[b])=>a.localeCompare(b)));
}
export function changes(before,now){
 return Object.entries(now).filter(([url,label])=>before?.[url]!==label).map(([url,label])=>({url,label}));
}
export async function review(previous={},get=fetch){
 validateReleases(additions);
 const output={listings:{},review:[],errors:[]};
 for(const [category,urls] of Object.entries(sources))for(const url of urls){
  const prior=previous.listings?.[url]||{};
  try{
   const r=await get(url,{signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw Error("HTTP "+r.status);
   if(r.url&&new URL(r.url).origin!==new URL(url).origin)throw Error("Different origin");
   const items=readListing(await r.text(),r.url||url);
   if(!Object.keys(items).length)throw Error("No product links, review manually");
   output.listings[url]=items;
   for(const candidate of changes(prior,items))output.review.push({category,...candidate});
  }catch(error){
   output.listings[url]=prior;
   output.errors.push({category,url,message:error.message});
  }
 }
 return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const prior=process.argv[2]?JSON.parse(await readFile(process.argv[2],"utf8")):{};
 const result=await review(prior);
 console.log(JSON.stringify(result,null,2));
 if(result.errors.length)process.exitCode=1;
}
