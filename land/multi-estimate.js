'use strict';
// Bounded local multi-parcel estimator. Fixed public lookup only; no persistence or transmission.
const MultiEstimate=(()=>{
 const calculate=typeof module!=='undefined'?require('./estimate.js').guestEstimate:guestEstimate;
 const kinds=Object.freeze({parcel:'地號',address:'門牌',building:'建號',manual:'已有土地資料'});
 const lookup=typeof module!=='undefined'?require('./estimate.js'):{publicPriceLookup,publicTaipeiLookup,normalizeParcelNumber};
 const labels=Object.freeze({land:'法定基地',road:'純道路'});
 const sources=Object.freeze({manual:'自行輸入（未經官方核實）'});
 const keys=['city','district','address','section','number'];
 const lengths={city:12,district:20,address:100,section:40,number:20};
 function norm(value){return value.normalize('NFKC').replace(/臺/g,'台').replace(/\s+/g,'').replace(/[‐‑‒–—﹘−]/g,'-');}
 function identifier(kind,raw){
  if(!Object.hasOwn(kinds,kind)||kind==='manual')throw Error('kind');
  const fields=kind==='address'?['city','district','address']:['city','district','section','number'];
  const id={kind};
  for(const key of fields){
   if(typeof raw[key]!=='string'||raw[key].length>lengths[key]||!norm(raw[key]))throw Error(key);
   id[key]=norm(raw[key]);
   if(key==='section'&&id.city==='台北市')id[key]=id[key].replace('城中段3小段','城中段三小段');
  }
  if(kind==='address'&&!/[0-9一二三四五六七八九十百零〇]+(?:[-之][0-9一二三四五六七八九十百零〇]+)?號/.test(id.address))throw Error('address');
  if(kind!=='address'){
   if(!/^\d+(?:-\d+)?$/.test(id.number))throw Error('number');
   if(kind==='parcel'){const number=lookup.normalizeParcelNumber(id.number.length===8?id.number:id.number.split('-').map(n=>n.replace(/^0+(?=\d)/,'')).join('-'));if(!number)throw Error('number');id.number=number;}else id.number=id.number.split('-').map(n=>n.replace(/^0+(?=\d)/,'')).join('-').replace(/-0$/,'');
  }
  return {...id,key:JSON.stringify(fields.map(field=>id[field]).concat(kind)),label:fields.map(field=>id[field]).join(' ')};
 }
 function initial(){return {entries:[],confirmed:false,nextId:1};}
 function lookupPublic(id){
  if(id.kind==='manual')return null;
  return id.city==='台北市'?lookup.publicTaipeiLookup(id.kind,id):lookup.publicPriceLookup(id.kind,id);
 }
 function add(state,raw,source,editKey=null){
  if(!Object.hasOwn(labels,raw.role))throw Error('role');
  if(!Object.hasOwn(sources,source))throw Error('source');
  if(editKey===null&&state.entries.length>=2)throw Error('limit');
  if(editKey!==null&&!state.entries.some(e=>e.key===editKey))throw Error('edit');
  const id=raw.kind==='manual'?{kind:'manual',key:editKey?.startsWith('manual:')?editKey:'manual:'+state.nextId,label:'自行輸入'}:identifier(raw.kind,raw);
  if(state.entries.some(entry=>entry.key!==editKey&&entry.key===id.key))throw Error('duplicate identifier');
  if(raw.role==='road'&&(raw.coverage!==undefined||raw.far!==undefined))throw Error('road-ratios');
  const area=raw.area;
  const pending=area===undefined&&raw.coverage===undefined&&raw.far===undefined&&raw.kind!=='manual';
  const checked=pending?null:calculate({area,road:0,coverage:raw.role==='road'?0:raw.coverage,far:raw.role==='road'?0:raw.far});
  const publicResult=lookupPublic(id);
  if(!pending&&raw.role==='land'&&publicResult?.zones?.some(zone=>zone.includes('道路用地')))throw Error('road-zone');
  const entry={...id,role:raw.role,source,pending,publicResult,area:pending?null:area,coverage:pending||raw.role==='road'?null:raw.coverage,far:pending||raw.role==='road'?null:raw.far,footprint:raw.role==='road'||pending?0:checked.footprint,volume:raw.role==='road'||pending?0:checked.base};
  return {entries:editKey===null?[...state.entries,entry]:state.entries.map(e=>e.key===editKey?entry:e),confirmed:false,nextId:state.nextId+1};
 }
 function remove(state,key){return {...state,entries:state.entries.filter(e=>e.key!==key),confirmed:false};}
 function needsConfirmation(state){return state.entries.length>1&&state.entries.some(e=>e.kind!=='parcel');}
 function confirm(state,enabled){if(typeof enabled!=='boolean')throw Error('invalid confirmation');return {...state,confirmed:enabled};}
 function summary(state){
  if(!state.entries.some(e=>!e.pending)||needsConfirmation(state)&&!state.confirmed)return null;
  const totals={area:0,road:0,ping:0,footprint:0,volume:0};
  for(const e of state.entries){
   if(e.pending)continue;
   if(e.role==='road'){totals.road+=e.area;continue;}
   totals.area+=e.area;totals.ping+=e.area*.3025;totals.footprint+=e.footprint;totals.volume+=e.volume;
  }
  return totals;
 }
 function entryLabels(state){
  let base=0,road=0;
  const letters=n=>{let label='';for(;n>0;n=Math.floor((n-1)/26))label=String.fromCharCode(65+(n-1)%26)+label;return label;};
  return state.entries.map(e=>e.role==='road'?'道路 '+(++road):'基地 '+letters(++base));
 }
 return {initial,identifier,add,remove,needsConfirmation,confirm,summary,entryLabels,kinds,labels,sources};
})();
if(typeof module!=='undefined')module.exports=MultiEstimate;
