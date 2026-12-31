'use strict';
// Public statutory reference only. No parcel mapping or member-only calculations.
const zoningReference=Object.freeze({
 '臺北市':{
  law:'臺北市土地使用分區管制自治條例',revision:'2025-07-09',verified:'2026-12-31',
  zones:[
   {id:'R1',name:'第一種住宅區（住一）',bcr:30,far:60,article:'10、11-1',chapter:2,note:'一般法定表列上限；建築高度一般不得超過3層、10.5公尺。'},
   {id:'R2',name:'第二種住宅區（住二）',bcr:35,far:120,article:'10、11-1',chapter:2,note:'一般法定表列上限；建築高度一般不得超過5層、17.5公尺。'},
   {id:'R3',name:'第三種住宅區（住三）',bcr:45,far:225,article:'10',chapter:2,note:'一般法定表列上限，仍須確認基地條件。'},
   {id:'R4',name:'第四種住宅區（住四）',bcr:50,far:300,article:'10',chapter:2,note:'一般法定表列上限，仍須確認基地條件。'},
   {id:'R2-1',name:'第二之一種住宅區（住二-1）',bcr:35,far:120,conditionalFar:160,article:'10',chapter:2,note:'須經都市計畫程序劃定，基地面臨30公尺以上道路，鄰接或道路對側有河川，並符合公共交通、衛生、安全與景觀條件；已劃定者臨路面寬16公尺以下仍適用一般住二容積率。'},
   {id:'R2-2',name:'第二之二種住宅區（住二-2）',bcr:35,far:120,conditionalFar:225,article:'10',chapter:2,note:'須經都市計畫程序劃定，基地面臨30公尺以上道路，鄰接或道路對側有河川，並符合公共交通、衛生、安全與景觀條件；已劃定者臨路面寬16公尺以下仍適用一般住二容積率。'},
   {id:'R3-1',name:'第三之一種住宅區（住三-1）',bcr:45,far:225,conditionalFar:300,article:'10',chapter:2,note:'須經都市計畫程序劃定，基地面臨30公尺以上道路，鄰接或道路對側有河川，並符合公共交通、衛生、安全與景觀條件；已劃定者臨路面寬16公尺以下仍適用一般住三容積率。'},
   {id:'R3-2',name:'第三之二種住宅區（住三-2）',bcr:45,far:225,conditionalFar:400,article:'10',chapter:2,note:'須經都市計畫程序劃定，基地面臨30公尺以上道路，鄰接或道路對側有河川，並符合公共交通、衛生、安全與景觀條件；已劃定者臨路面寬16公尺以下仍適用一般住三容積率。'},
   {id:'R4-1',name:'第四之一種住宅區（住四-1）',bcr:50,far:300,conditionalFar:400,article:'10',chapter:2,note:'須經都市計畫程序劃定，基地面臨30公尺以上道路，鄰接或道路對側有河川，並符合公共交通、衛生、安全與景觀條件；已劃定者臨路面寬16公尺以下仍適用一般住四容積率。'},
   {id:'C1',name:'第一種商業區（商一）',bcr:55,far:360,article:'25',chapter:3,note:'表列上限，實際容積另受臨接道路寬度、面寬與基地幾何劃分限制，不可直接套用。'},
   {id:'C2',name:'第二種商業區（商二）',bcr:65,far:630,article:'25',chapter:3,note:'表列上限，實際容積另受臨接道路寬度、面寬與基地幾何劃分限制，不可直接套用。'},
   {id:'C3',name:'第三種商業區（商三）',bcr:65,far:560,article:'25',chapter:3,note:'表列上限，實際容積另受臨接道路寬度、面寬與基地幾何劃分限制，不可直接套用。'},
   {id:'C4',name:'第四種商業區（商四）',bcr:75,far:800,article:'25',chapter:3,note:'表列上限，實際容積另受臨接道路寬度、面寬與基地幾何劃分限制，不可直接套用。'},
   {id:'I2',name:'第二種工業區（工二）',bcr:45,far:200,article:'37',chapter:4,note:'一般法定表列上限；容許使用及基地寬深、退縮等仍須核對，不等同可建住宅。'},
   {id:'I3',name:'第三種工業區（工三）',bcr:55,far:300,article:'37',chapter:4,note:'一般法定表列上限；容許使用及基地寬深、退縮等仍須核對，不等同可建住宅。'}
  ]
 }
});
const referenceCities=['臺北市','新北市','基隆市','桃園市','新竹市','新竹縣','苗栗縣','臺中市','彰化縣','南投縣','雲林縣','嘉義市','嘉義縣','臺南市','高雄市','屏東縣','宜蘭縣','花蓮縣','臺東縣','澎湖縣','金門縣','連江縣'];
// Only public plan-name metadata; no parcel, geometry, coordinates or internal model.
const planReferences=Object.freeze({
 '臺北市':{plans:[{id:'general',name:'一般法規（計畫區待核）',status:'general_only'}],source:'臺北市土地使用分區管制自治條例',revision:'2025-07-09'},
 '新北市':{plans:["三峽都市計畫", "三芝都市計畫", "三重都市計畫", "中和都市計畫", "五股都市計畫", "八里(龍形地區)都市計畫", "八里都市計畫", "北海岸風景特定區計畫", "十分風景特定區計畫", "土城(頂埔地區)都市計畫", "土城都市計畫", "坪林水源特定區計畫", "平溪都市計畫", "新店(安坑地區)都市計畫", "新店水源特定區", "新店都市計畫", "新莊都市計畫", "東北角海岸風景特定區計畫", "板橋(浮洲地區)都市計畫", "板橋都市計畫", "林口特定區計畫", "樹林(三多里地區)都市計畫", "樹林(山佳地區)都市計畫", "樹林都市計畫", "永和都市計畫", "汐止都市計畫", "泰山都市計畫", "淡水(竹圍地區)都市計畫", "淡水都市計畫", "淡海新市鎮特定區計畫", "深坑都市計畫", "澳底都市計畫", "烏來水源特定區計畫", "瑞芳都市計畫", "石碇都市計畫", "石門都市計畫", "臺北大學社區特定區計畫", "臺北水源特定區計畫", "臺北港特定區計畫", "萬里都市計畫", "蘆洲都市計畫", "野柳風景特定區計畫", "金山都市計畫", "雙溪都市計畫", "鶯歌(鳳鳴地區)都市計畫", "鶯歌都市計畫", "龍壽、迴龍地區都市計畫"].map(name=>({id:name,name,status:'name_only'})),source:'新北市都市計畫範圍開放圖資（名稱索引，非地籍套繪）',sourceDate:'2026-10-29',revision:'2025-11-05'}
});
const ntpcZones=Object.freeze([{id:'residential',name:'住宅區'},{id:'commercial',name:'商業區'},{id:'industrial',name:'工業區'},{id:'agricultural',name:'農業區'},{id:'other',name:'其他／特殊分區或道路用地'}]);
function availablePlans(city){return Object.hasOwn(planReferences,city)?planReferences[city].plans:[];}
function availableZoning(city,plan){
 if(city==='新北市')return availablePlans(city).some(p=>p.id===plan)?ntpcZones:[];
 return Object.hasOwn(zoningReference,city)&&(plan===undefined||plan==='general')?zoningReference[city].zones:[];
}
function zoningLookup(city,id,plan){
 const row=availableZoning(city,plan).find(zone=>zone.id===id);
 if(!row)return {status:'not_in_reference',parcelVerified:false};
 if(city==='新北市')return {...row,city,plan,bcr:null,far:null,law:'都市計畫法新北市施行細則',revision:'2025-11-05',verified:'2026-12-31',status:'pending_plan_rule',parcelVerified:false,note:'第36條依附表一及較嚴格的都市計畫規定；第39條優先依都市計畫書，未載明才看法定表。商業區作住宅使用另受第17條限制。完整附表及本計畫管制未核實，不提供比率。'};
 const law=zoningReference[city];
 return {...row,law:law.law,revision:law.revision,verified:law.verified,status:'reference_only',parcelVerified:false};
}
function planContext(city,plan){
 const meta=planReferences[city];
 const match=availablePlans(city).find(p=>p.id===plan);
 if(!referenceCities.includes(city)||!Object.hasOwn(planReferences,city))return {city,status:'pending',plan:null,source:null,revision:null,verified:null,parcelVerified:false};
 return {city,plan:match?.id??null,status:match?.status??'unselected',source:meta.source,revision:meta.revision,sourceDate:meta.sourceDate??null,verified:'2026-12-31',parcelVerified:false};
}
if(typeof module!=='undefined')module.exports={referenceCities,availablePlans,availableZoning,zoningLookup,planContext};
if(typeof document!=='undefined'&&document.getElementById('zoning-reference')){
 const get=id=>document.getElementById(id),city=get('zoning-city'),plan=get('zoning-plan'),zone=get('zoning-class');
 function options(select,items,label){
  select.replaceChildren();const first=document.createElement('option');first.value='';first.textContent=label;select.append(first);
  for(const item of items){const option=document.createElement('option');option.value=item[0];option.textContent=item[1];select.append(option);}
 }
 function render(){
  const item=zoningLookup(city.value,zone.value,plan.value),context=planContext(city.value,plan.value);
  get('zoning-rate-table').hidden=!['reference_only','pending_plan_rule'].includes(item.status);
  get('zoning-meta').textContent=context.source?context.source+'；法規修正版本 '+context.revision+(context.sourceDate?'；計畫圖資表頭日期 '+context.sourceDate+'（非法定生效日）':'')+'；查證 '+context.verified+'；計畫與個案適用仍待核。':city.value?'本縣市計畫、分區及比率資料尚待建置。':'';
  for(const key of ['name','bcr','far'])get('zoning-'+key).textContent='—';
  get('zoning-conditions').textContent='';
  if(item.status==='reference_only'){
   get('zoning-status').textContent='規範參考值，並未確認您土地的分區或開發資格。';
   get('zoning-name').textContent=item.name;
   get('zoning-bcr').textContent=item.bcr+'%';
   get('zoning-far').textContent=item.far+'%';
   get('zoning-conditions').textContent=item.note+(item.conditionalFar?' 符合法定前提時最高'+item.conditionalFar+'%，非已確認值。':'')+' 依第'+item.article+'條。';
  }else if(item.status==='pending_plan_rule'){
   get('zoning-name').textContent=item.name;get('zoning-bcr').textContent='待查';get('zoning-far').textContent='待查';get('zoning-conditions').textContent=item.note;get('zoning-status').textContent='計畫名稱已收錄，分區及法定比率尚待查證；不能據此試算。';
  }else{
   get('zoning-status').textContent=!city.value?'請選擇縣市。':!availablePlans(city.value).length?'此縣市計畫與規範尚未收錄，不代表沒有法定規定。':!plan.value?'請先選擇已知都市計畫區；不確定請待查。':'請選擇已知土地使用分區。';
  }
 }
 options(city,referenceCities.map(name=>[name,name]),'請選擇縣市');
 options(plan,[],'請先選擇縣市');plan.disabled=true;options(zone,[],'請先選擇都市計畫區');zone.disabled=true;
 function setPlan(){const rows=availableZoning(city.value,plan.value);options(zone,rows.map(row=>[row.id,row.name]),'請選擇分區');zone.disabled=!rows.length;}
 function setCity(value){city.value=referenceCities.includes(value)?value:'';const rows=availablePlans(city.value);options(plan,rows.map(row=>[row.id,row.name]),'請選擇都市計畫區（未知先待查）');plan.disabled=!rows.length;if(city.value==='臺北市')plan.value='general';setPlan();}
 city.addEventListener('change',()=>{setCity(city.value);get('zoning-link-status').textContent='本表由您自行選擇縣市與分區，非地籍核定。';render();});
 plan.addEventListener('change',()=>{setPlan();get('zoning-link-status').textContent='計畫區為自行選擇，非地籍核定。';render();});
 zone.addEventListener('change',()=>{get('zoning-link-status').textContent='本表由您自行選擇分區，非地籍核定。';render();});
 document.addEventListener('land-identity-link',event=>{
  const context=event.detail;setCity(context.zoningCity);
  zone.value=availableZoning(city.value,plan.value).some(row=>row.id===context.zoningCode)?context.zoningCode:'';
  get('zoning-link-status').textContent=context.zoningReason;render();
 });render();
}
