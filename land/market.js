'use strict';
const marketData=typeof module!=='undefined'?require('./market-data.js'):(typeof marketSnapshot!=='undefined'?marketSnapshot:null);
const marketCategories=Object.freeze({
 house:[['apartment','公寓（無電梯）'],['midrise','華廈'],['tower','住宅大樓'],['townhouse','透天厝']],
 land:[['residential_land','都市住宅用地'],['commercial_land','都市商業用地'],['industrial_land','都市工業用地'],['agricultural_land','都市農業用地']]
});
function marketLookup(district,type,category){
 if(!marketData||!marketData.districts.includes(district)||!Object.hasOwn(marketCategories,type)||!marketCategories[type].some(([id])=>id===category))return {status:'not_selected'};
 const group=Object.hasOwn(marketData.groups,district)?marketData.groups[district]:null;
 const stat=group&&Object.hasOwn(group,category)?group[category]:null;
 if(!stat||stat.count<marketData.minimum)return {status:'insufficient'};
 return {status:'aggregate_only',...stat,periodStart:marketData.periodStart,periodEnd:marketData.periodEnd};
}
if(typeof module!=='undefined')module.exports={marketLookup,marketCategories};
if(typeof document!=='undefined'&&document.getElementById('market-reference')){
 const get=id=>document.getElementById(id),district=get('market-district'),type=get('market-kind'),category=get('market-category'),fmt=new Intl.NumberFormat('zh-TW');
 let kindChosenByVisitor=false;
 function options(select,items,placeholder){
  select.replaceChildren();const first=document.createElement('option');first.value='';first.textContent=placeholder;select.append(first);
  for(const [value,label] of items){const option=document.createElement('option');option.value=value;option.textContent=label;select.append(option);}
 }
 function render(){
  const r=marketLookup(district.value,type.value,category.value);
  get('market-stats').hidden=r.status!=='aggregate_only';
  get('market-count').textContent='—';get('market-median').textContent='—';get('market-iqr').textContent='—';
  if(r.status==='aggregate_only'){
   get('market-status').textContent='合格區域成交樣本統計，並非單一房屋或土地估價。';
   get('market-count').textContent=fmt.format(r.count)+' 筆';
   get('market-median').textContent=fmt.format(r.median)+' 元／坪';
   get('market-iqr').textContent=fmt.format(r.p25)+' – '+fmt.format(r.p75)+' 元／坪';
  }else if(r.status==='insufficient'){
   get('market-status').textContent='這個區域與類型的合格樣本不足10筆或未收錄，暫不顯示價格。';
  }else{
   get('market-status').textContent='請選擇行政區、交易種類及標的類型。';
  }
 }
 options(district,marketData?marketData.districts.map(x=>[x,x]):[],'選擇新北市行政區');
 options(type,[['house','住宅房地買賣'],['land','都市土地買賣']],'選擇交易種類');
 options(category,[],'先選擇交易種類');category.disabled=true;
 function setType(value){type.value=value;const choices=Object.hasOwn(marketCategories,type.value)?marketCategories[type.value]:[];options(category,choices,'選擇標的類型');category.disabled=!choices.length;}
 district.addEventListener('change',()=>{get('market-link-status').textContent='本區由您自行選擇，與個案識別結果無關。';render();});
 type.addEventListener('change',()=>{kindChosenByVisitor=true;setType(type.value);render();});
 document.addEventListener('land-identity-link',event=>{
  const context=event.detail;district.value=marketData&&marketData.districts.includes(context.marketDistrict)?context.marketDistrict:'';
  if(!kindChosenByVisitor){if(context.marketKind&&type.value!==context.marketKind)setType(context.marketKind);else if(!context.marketKind&&type.value)setType('');}
  get('market-link-status').textContent=context.marketReason;render();
 });
 category.addEventListener('change',()=>{kindChosenByVisitor=true;render();});render();
}
