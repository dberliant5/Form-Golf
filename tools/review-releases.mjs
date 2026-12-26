// Manual, read-only discovery. Never run network calls on a golfer's device.
import {readFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {validateReleases,additions} from "../assets/release-catalog.mjs";
export const sources={
  "irons": [
    "https://www.titleist.com/golf-clubs/irons"
  ],
  "ball": [
    "https://www.titleist.com/golf-balls"
  ],
  "wedges": [
    "https://www.titleist.com/golf-clubs/wedges"
  ],
  "putter": [
    "https://www.scottycameron.com/putters/"
  ],
  "bags": [
    "https://www.titleist.com/golf-gear/golf-bags"
  ],
  "apparel": [
    "https://www.footjoy.com/men/golf-shoes/"
  ],
  "gloves": [
    "https://www.footjoy.com/men/golf-gloves/"
  ],
  "driver": [
    "https://ping.com/en-us/golf-clubs/drivers"
  ],
  "fairway": [
    "https://www.titleist.com/golf-clubs/fairways"
  ]
};

export function readListing(html,source){
 const links=new Map(),origin=new URL(source).origin;
 for(const [,href,body] of html.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  let url;
  try{url=new URL(href,source)}catch{continue}
  if(url.origin!==origin||url.username||url.password)continue;
  const path=url.pathname.replace(/\/$/,"");
  if(!/\/(product|putters|drivers)\//i.test(path)||path===new URL(source).pathname.replace(/\/$/,""))continue;
  const title=body.replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim().slice(0,140);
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
   const items=readListing(await r.text(),url);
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
