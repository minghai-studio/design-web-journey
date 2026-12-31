'use strict';
const limits={area:[.01,1e7],road:[0,1e7],coverage:[0,100],far:[0,1000]};
function guestEstimate(x){for(const [key,[lo,hi]] of Object.entries(limits)){if(typeof x[key]!=='number'||!Number.isFinite(x[key])||x[key]<lo||x[key]>hi)throw Error(key)}const ping=x.area*.3025;return {ping,footprint:ping*x.coverage/100,base:ping*x.far/100};}
const estimateFields=Object.freeze({city:'縣市',district:'行政區',address:'路街巷弄及門牌（須含門牌號碼）',section:'地段',number:'地號或建號（數字，可含連字號）',area:'法定基地面積（0.01至10,000,000㎡）',road:'另列道路面積（0至10,000,000㎡）',coverage:'建蔽率（0至100%）',far:'法定容積率（0至1,000%）'});
// Format check is not proof of registered land; a separate fixed public snapshot may match.
function localLookup(kind,values){
 if(!['address','parcel','building'].includes(kind))return {status:'invalid',field:'kind'};
 const fields=kind==='address'?['city','district','address']:['city','district','section','number'];
 const lengths={city:12,district:20,address:100,section:40,number:20};
 const clean={};
 for(const field of fields){
  const value=values[field];
  if(typeof value!=='string'||!value.trim()||value.length>lengths[field])return {status:'invalid',field};
  clean[field]=value.normalize('NFKC').trim();
 }
 if(kind!=='address'&&!/^\d+(?:-\d+)?$/.test(clean.number))return {status:'invalid',field:'number'};
 if(kind==='parcel'&&!normalizeParcelNumber(clean.number))return {status:'invalid',field:'number'};
 if(kind==='address'&&!/[0-9一二三四五六七八九十百零〇]+(?:[-之][0-9一二三四五六七八九十百零〇]+)?\s*號/.test(clean.address))return {status:'invalid',field:'address'};
 return {status:'unavailable'};
}
function normalizeParcelNumber(value){
 const raw=String(value).normalize('NFKC').trim();
 if(/^\d{8}$/.test(raw))return raw.slice(0,4)==='0000'?null:raw;
 const parts=raw.match(/^(\d{1,4})(?:-(\d{1,4}))?$/);
 if(!parts||Number(parts[1])===0)return null;
 return parts[1].padStart(4,'0')+(parts[2]||'0').padStart(4,'0');
}
const landSnapshot=typeof module!=='undefined'?require('./public-land-data.js'):(typeof publicLandSnapshot!=='undefined'?publicLandSnapshot:null);
function snapshotDistricts(){return landSnapshot?Object.keys(landSnapshot.districts):[];}
function snapshotSections(district){return landSnapshot&&Object.hasOwn(landSnapshot.districts,district)?landSnapshot.districts[district]:[];}
function publicPriceLookup(kind,values){
 const format=localLookup(kind,values);if(format.status==='invalid')return format;
 if(kind!=='parcel'||!landSnapshot)return {status:'unavailable'};
 const norm=value=>value.normalize('NFKC').trim().replaceAll('臺','台');
 if(norm(values.city)!=='新北市')return {status:'unavailable'};
 const district=norm(values.district),section=norm(values.section),number=normalizeParcelNumber(values.number);
 const match=snapshotSections(district).find(([name])=>norm(name)===section);
 if(!match)return {status:'not_in_snapshot'};
 if(district!==landSnapshot.scope[0]||match[1]!==landSnapshot.scope[2]||!Object.hasOwn(landSnapshot.prices,number))return {status:'not_in_snapshot'};
 const [price,currentValue]=landSnapshot.prices[number];
 return {status:'price_found_only',price,currentValue,sourceDate:landSnapshot.priceRetrievedAt,year:null,area:null,zone:null,coverage:null,far:null,plan:null,risk:null};
}
const taipeiSnapshot=typeof module!=='undefined'?require('./taipei-zone-data.js'):(typeof taipeiZoneSnapshot!=='undefined'?taipeiZoneSnapshot:null);
const ordinaryTaipeiZones=Object.freeze({'第一種住宅區。':'R1','第二種住宅區。':'R2','第三種住宅區。':'R3','第四種住宅區。':'R4','第一種商業區。':'C1','第二種商業區。':'C2','第三種商業區。':'C3','第四種商業區。':'C4','第二種工業區。':'I2','第三種工業區。':'I3'});
function publicTaipeiLookup(kind,values){
 const checked=localLookup(kind,values);if(checked.status==='invalid')return checked;
 if(kind!=='parcel'||!taipeiSnapshot||!['台北市','臺北市'].includes(values.city.normalize('NFKC').trim()))return {status:'unavailable'};
 const district=values.district.normalize('NFKC').trim();
 const section=values.section.normalize('NFKC').replace(/\s+/g,'');
 const number=normalizeParcelNumber(values.number);
 if(district!==taipeiSnapshot.district||!['城中段三小段','城中段3小段'].includes(section)||!Object.hasOwn(taipeiSnapshot.zones,number))return {status:'taipei_not_in_snapshot'};
 const zones=taipeiSnapshot.zones[number];
 const code=zones.length===1&&Object.hasOwn(ordinaryTaipeiZones,zones[0])?ordinaryTaipeiZones[zones[0]]:null;
 const rule=code?(typeof module!=='undefined'?require('./zoning-reference.js').zoningLookup('臺北市',code):(typeof zoningLookup==='function'?zoningLookup('臺北市',code):null)):null;
 return {status:rule?'taipei_zone_reference':'taipei_zone_needs_review',zones:[...zones],rule,sourceUpdated:taipeiSnapshot.sourceUpdated,retrieved:taipeiSnapshot.retrieved,area:null,plan:null,risk:null,parcelVerified:false};
}
function linkedContext(kind,values,result){
 const base={marketDistrict:'',marketKind:'',zoningCity:'',zoningCode:'',marketReason:'請先確認識別資料，或自行選擇區域。',zoningReason:'請先確認識別資料，或自行查閱一般規範。'};
 if(!result||result.status==='invalid')return {...base,marketReason:'識別資料未完成或格式有誤，已清除前次連動區域。',zoningReason:'識別資料未完成或格式有誤，已清除前次連動分區。'};
 const city=values.city.normalize('NFKC').trim().replace(/^台/,'臺'),district=values.district.normalize('NFKC').trim();
 // Only allowlisted public region labels cross local UI components; no exact identifiers.
 const cities=['臺北市','新北市','基隆市','桃園市','新竹市','新竹縣','苗栗縣','臺中市','彰化縣','南投縣','雲林縣','嘉義市','嘉義縣','臺南市','高雄市','屏東縣','宜蘭縣','花蓮縣','臺東縣','澎湖縣','金門縣','連江縣'];
 const context={...base,zoningCity:cities.includes(city)?city:''};
 if(city==='新北市'&&snapshotDistricts().includes(district)){
  context.marketDistrict=district;context.marketKind=kind==='parcel'?'land':'';
  context.marketReason='已依您確認的新北市行政區連動；並非個別門牌、地號或建號已定位，也不是個案估價。';
 }else{
  context.marketReason=city==='新北市'?'行政區不在新北公開段碼對照範圍，無法連動行情，請重新確認。':'目前只有新北市區域成交快照，未提供此縣市行情。';
 }
 if(result.status==='taipei_zone_reference'&&result.rule){
  context.zoningCode=result.rule.id;
  context.zoningReason='已依臺北公開套繪匹配的一般分區同步規範參考；不代表個案法定比率已核定。';
 }else if(result.status==='taipei_zone_needs_review'){
  context.zoningReason='臺北分區屬特殊、公共設施或複合條件，不能自動確定一般比率。';
 }else if(kind==='address'||kind==='building'){
  context.zoningReason='門牌或建號尚未接通合法地籍對應，不能據此判斷分區或比率。';
 }else if(city==='臺北市'){
  context.zoningReason='臺北分區試點未收錄此筆地號，不能自動帶入土地使用分區。';
 }else if(city==='新北市'){
  context.zoningReason='新北市目前只接部分公開地價，地籍分區與法定比率尚未接通。';
 }else{
  context.zoningReason='此縣市的地籍分區及法定比率資料尚未接通。';
 }
 return context;
}
if(typeof module!=='undefined')module.exports={guestEstimate,localLookup,normalizeParcelNumber,publicPriceLookup,publicTaipeiLookup,linkedContext,snapshotDistricts,snapshotSections};
if(typeof document!=='undefined' && document.getElementById('calc'))document.addEventListener('DOMContentLoaded',()=>{
 const get=id=>document.getElementById(id),format=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:2}),outputs=['ping','footprint','base'];
 const lookupKeys=['city','district','address','section','number'],numberKeys=['area','coverage','far'];
 const m=MultiEstimate,role=get('land-role'),el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
 let state=m.initial(),activeKey=null,manualMode=false,allowIdentityEdit=false;
 const kind=get('lookup-kind'),manual=get('estimate-manual');
 const districtSelect=get('lookup-district-select'),sectionSelect=get('lookup-section-select');
 function useDistrictSelect(){return kind.value==='parcel'&&get('lookup-city').value.normalize('NFKC').trim()==='新北市'&&snapshotDistricts().length>0;}
 function fillSelect(select,items,placeholder){select.replaceChildren();const first=document.createElement('option');first.value='';first.textContent=placeholder;select.append(first);for(const item of items){const option=document.createElement('option');option.value=item;option.textContent=item;select.append(option);}}
 function updateChoices(){const use=useDistrictSelect();get('lookup-district-manual').hidden=use;get('lookup-district-choice').hidden=!use;get('lookup-section-choice').hidden=!use;get('lookup-section-field').hidden=kind.value==='address'||use;}
 function clearResults(){
  get('error').textContent='';
  get('lookup-source').textContent='尚未取得土地條件。';
  get('lookup-zoning-note').textContent='';
  get('lookup-missing-reason').textContent='尚未確認識別資料，未帶入任何個案條件。';
  for(const key of ['area','zone','coverage','far','plan','risk'])get('lookup-'+key+'-result').textContent='待確認';
  for(const key of ['price','value'])get('lookup-'+key+'-result').textContent='待查';
 }
 function clearNumbers(){for(const key of numberKeys)get(key).value='';clearResults();}
 function syncContext(kind,values,result){document.dispatchEvent(new CustomEvent('land-identity-link',{detail:linkedContext(kind,values,result)}));}
 function values(){const raw={};for(const key of lookupKeys)raw[key]=get('lookup-'+key).value;return raw;}
 function activePrompt(){const index=state.entries.findIndex(e=>e.key===activeKey);return index<0?'尚未選定土地；儲存後會新增一筆。':'正在修改第'+(index+1)+'筆；要新增請按「新增另一筆土地／道路」。';}
 function updateEditorNote(){get('editor-status').textContent=activePrompt();}
 function guardChange(raw){
  const current=state.entries.find(e=>e.key===activeKey);if(!current)return;
  const same=raw.kind==='manual'?current.kind==='manual':m.identifier(raw.kind,raw).key===current.key;
  if(!same&&!allowIdentityEdit)throw Error('identity-change');
 }
 function failure(err,target='multi-status'){
  const errors={...estimateFields,role:'土地用途',limit:'目前預覽每次最多2筆（含道路）；超過2筆需正式會員，會員尚未開通','duplicate identifier':'同類標準化識別已存在，不可重複新增','road-zone':'公開套繪包含道路用地，請先確認用途及可建築範圍','identity-change':activePrompt()+' 若確實要變更原筆識別，請先按該筆「編輯／補充此筆」'};
  get(target).textContent='資料有誤，請重新填寫。請確認：'+(errors[err.message]||'識別方式與土地參數')+'。原清單不變。';
 }
 function render(){
  const list=get('multi-list'),titles=m.entryLabels(state);
  list.replaceChildren(...state.entries.map((e,index)=>{
   const node=el('article','');node.className='multi-card';
   node.append(el('strong',titles[index]+'｜'+m.kinds[e.kind]+'｜'+e.label));
   node.append(el('p',m.labels[e.role]+'：'+(e.pending?'待核（不納入初估）':format.format(e.area)+' ㎡｜'+m.sources[e.source])));
   if(!e.pending&&e.role==='land')node.append(el('p','建蔽率 '+e.coverage+'%／容積率 '+e.far+'%'));
   const result=e.publicResult;
   if(result?.status==='price_found_only')node.append(el('p','公告地價 '+format.format(result.price)+'／公告現值 '+format.format(result.currentValue)+' 元/㎡；內政部公開快照 '+result.sourceDate.slice(0,10)+'擷取、年期待核。'));
   else if(result?.zones)node.append(el('p','臺北套繪分區參考：'+result.zones.join('；')+'；更新 '+result.sourceUpdated+'，非個案核定。'));
   else if(result)node.append(el('p','公開資料未收錄或尚未接通，不表示土地不存在。'));
   const edit=el('button','編輯／補充此筆');edit.type='button';edit.className='light';edit.addEventListener('click',()=>selectEntry(e));node.append(edit);
   const remove=el('button','移除此筆');remove.type='button';remove.className='light';remove.addEventListener('click',()=>{state=m.remove(state,e.key);if(activeKey===e.key)resetEditor();get('multi-status').textContent='已移除此筆。';render();});node.append(remove);
   return node;
  }));
  if(!state.entries.length)list.append(el('p','尚未新增土地。'));
  const needs=m.needsConfirmation(state),check=get('multi-confirm');
  get('multi-confirm-wrap').hidden=!needs;check.checked=state.confirmed;
  get('multi-overlap-note').textContent=needs?'門牌、建號、自行輸入或混合識別可能指向同一土地；需自行確認各筆不重疊，才能顯示合併初估。':'同類標準化識別重複不能新增；即使地號不同，仍須核對真實地籍及法定可合併。';
  const totals=m.summary(state),pending=state.entries.filter(e=>e.pending).length;
  get('multi-count').textContent=state.entries.length+'／2 筆（含道路）';
  get('multi-add').hidden=state.entries.length===0;updateEditorNote();
  for(const [id,key] of [['multi-base-area','area'],['ping','ping'],['multi-road','road'],['footprint','footprint'],['base','volume']])get(id).textContent=totals?format.format(totals[key]):'—';
  get('estimate-origin').textContent=totals?(pending?'僅 '+(state.entries.length-pending)+' 筆已自行核對資料的部分合計；另 '+pending+' 筆待核、未納入，並非全案。':'依本次 '+state.entries.length+' 筆資料合計；只作量體初估（非核定）。'):needs&&!state.confirmed?'請先確認各筆沒有重複土地。':pending?'尚有 '+pending+' 筆待核，沒有可合計數字。':'尚無土地可合計。';
 }
 function showRole(){for(const key of ['coverage','far']){get(key+'-field').hidden=role.value==='road';if(role.value==='road')get(key).value='';}}
 function resetEditor(){activeKey=null;manualMode=false;allowIdentityEdit=false;get('identity-editor').hidden=false;role.value='land';showRole();clearIdentity();updateEditorNote();}
 function selectEntry(e){
  resetEditor();activeKey=e.key;allowIdentityEdit=true;manualMode=e.kind==='manual';get('identity-editor').hidden=manualMode;
  if(!manualMode){
   kind.value=e.kind;for(const key of lookupKeys)get('lookup-'+key).value=e[key]??'';
   showFields();
   if(useDistrictSelect()){
    districtSelect.value=e.district;fillSelect(sectionSelect,snapshotSections(e.district).map(([name])=>name),'選擇地段');sectionSelect.value=e.section;
   }
   showLookup(e.publicResult,values());
  }
  role.value=e.role;for(const key of numberKeys)get(key).value=e[key]??'';showRole();
  get('multi-status').textContent=activePrompt()+' 補充或修改後儲存，不增加筆數。';updateEditorNote();
  manual.open=true;manual.querySelector('summary').focus();manual.scrollIntoView({block:'start'});
 }
 function save(raw,editKey){
  const index=editKey===null?state.entries.length:state.entries.findIndex(e=>e.key===editKey);
  guardChange(raw);state=m.add(state,raw,'manual',editKey);activeKey=state.entries[index].key;allowIdentityEdit=false;
  render();
 }
 function update(){
  try{
   const raw={kind:manualMode?'manual':kind.value,role:role.value,...values()};
   if(!manualMode&&!Object.values(values()).some(v=>v.trim()))raw.kind='manual';
   for(const key of numberKeys){if(role.value==='road'&&key!=='area')continue;const value=get(key).value.trim();if(!value)throw Error(key);raw[key]=Number(value);}
   save(raw,activeKey);
   get('error').textContent='';get('multi-status').textContent='已儲存此筆，試算結果更新。'+activePrompt();
   if(raw.kind!=='manual')showLookup(state.entries.find(e=>e.key===activeKey)?.publicResult,values());
  }catch(err){failure(err,'error');}
 }
 function showFields(){
  const address=kind.value==='address';
  get('lookup-address-field').hidden=!address;
  updateChoices();
  get('lookup-number-field').hidden=address;
  get('lookup-number-label').textContent=kind.value==='building'?'建號':'地號';
 }
 function clearIdentity(){
  for(const key of lookupKeys)get('lookup-'+key).value='';
  districtSelect.value='';fillSelect(sectionSelect,[],'先選擇行政區');updateChoices();
  get('lookup-status').textContent='請選擇查詢方式。';
  clearNumbers();manual.open=false;syncContext(kind.value,{},null);
 }
 function check(){
  const raw=values();
  try{
   const id=m.identifier(kind.value,raw),selected=state.entries.find(e=>e.key===activeKey);
   if(selected?.key!==id.key)save({...raw,kind:kind.value,role:role.value},activeKey);
   const current=state.entries.find(e=>e.key===activeKey);
   showLookup(current.publicResult,raw);
   get('multi-status').textContent='此筆已加入清單。'+activePrompt()+' 可在03補充已核對數字。';
  }catch(err){clearResults();syncContext(kind.value,{},null);failure(err,'lookup-status');}
 }
 function showLookup(result,values){
  if(!result)return;
  clearResults();syncContext(kind.value,values,result);
  if(result.status==='invalid'){
   get('lookup-status').textContent='資料有誤，請重新填寫。請確認：'+(estimateFields[result.field]||'識別方式')+'。';
   return;
  }
  get('lookup-missing-reason').textContent='登記基地面積、都市計畫名稱及山坡／限制的官方逐筆來源尚未接通。';
  if(result.status==='price_found_only'){
   get('lookup-price-result').textContent=format.format(result.price);
   get('lookup-value-result').textContent=format.format(result.currentValue);
   get('lookup-status').textContent='已查到公開地價；不代表已確認基地面積、法定條件或可開發。';
   get('lookup-source').textContent='內政部公開地價資料快照：'+result.sourceDate.slice(0,10)+'擷取，公告年期待核。';
   get('lookup-missing-reason').textContent+=' 新北的地籍分區及法定比率尚未接通。';
   manual.open=false;
  }else if(['taipei_zone_reference','taipei_zone_needs_review'].includes(result.status)){
   get('lookup-zone-result').textContent=result.zones.join('；')+'（套繪參考，待正式確認）';
   get('lookup-source').textContent='臺北市都發局分區套繪快照：資料更新'+result.sourceUpdated+'，擷取'+result.retrieved+'。';
   get('lookup-status').textContent=result.rule?'已匹配公開分區參考，法定比率僅一般表列上限，個案適用條件尚未核實。':'已匹配公開分區參考；特殊、公共設施或複合分區須進一步查核，不顯示推算比率。';
   if(result.rule){
    get('lookup-coverage-result').textContent=result.rule.bcr+'%（一般規範上限）';
    get('lookup-far-result').textContent=result.rule.far+'%（一般規範上限）';
    get('lookup-zoning-note').textContent=result.rule.note;
   }
   get('lookup-missing-reason').textContent+=' 臺北公開地價尚未接入；比率即使有一般參考，仍不是個案核定值。';
   manual.open=false;
  }else if(result.status==='taipei_not_in_snapshot'){
   get('lookup-status').textContent='臺北公開分區試點未收錄這筆地號，不代表土地不存在。';
   get('lookup-source').textContent='臺北分區試點範圍：中正區城中段三小段；其他地段待接通。';
   get('lookup-missing-reason').textContent+=' 臺北地價未接通、分區試點未收錄此筆，不能判定建蔽容積。';
  }else if(result.status==='not_in_snapshot'){
   get('lookup-status').textContent='本地公開快照未收錄這筆地號，不代表土地不存在。未取得土地條件。';
   get('lookup-source').textContent='本地價格覆蓋：鶯歌區工藝段；其他地段及資料待查。';
   get('lookup-missing-reason').textContent+=' 地價快照未收錄，地籍分區與法定比率未接通。';
  }else{
   get('lookup-status').textContent='識別欄位格式已核對；此識別方式或地區的官方自動查詢尚未接通，未取得土地條件。';
   get('lookup-missing-reason').textContent+=' '+(kind.value==='parcel'?'該地區沒有已收錄的逐筆分區與價格。':'門牌／建號尚未接通合法地號對照，無法確認地價、分區及法定比率。');
  }
 }
 function promptIdentity(){get('lookup-status').textContent=activeKey?activePrompt():'請填寫門牌、地號或建號，再查詢公開資料。';}
 kind.addEventListener('change',()=>{showFields();clearIdentity();promptIdentity();});
 get('identity-entry').addEventListener('click',event=>{if(manualMode){if(state.entries.length>=2){event.preventDefault();failure(Error('limit'));return;}resetEditor();}promptIdentity();});
 function identityChanged(){clearNumbers();manual.open=false;syncContext(kind.value,{},null);get('lookup-status').textContent='識別欄位已變更，尚未查詢。已儲存清單不變。'+(activeKey?activePrompt()+(allowIdentityEdit?' 若按查詢，將修改原筆識別，原面積與比率改為待核。':' 若要改原筆識別，請先按該筆「編輯／補充此筆」。'):'');}
 fillSelect(districtSelect,snapshotDistricts(),'選擇行政區');
 for(const key of lookupKeys)get('lookup-'+key).addEventListener('input',()=>{
  if(key==='city'){get('lookup-district').value='';get('lookup-section').value='';districtSelect.value='';fillSelect(sectionSelect,[],'先選擇行政區');updateChoices();}
  identityChanged();
 });
 districtSelect.addEventListener('change',()=>{get('lookup-district').value=districtSelect.value;get('lookup-section').value='';fillSelect(sectionSelect,snapshotSections(districtSelect.value).map(([name])=>name),'選擇地段');identityChanged();});
 sectionSelect.addEventListener('change',()=>{get('lookup-section').value=sectionSelect.value;identityChanged();});
 get('lookup-check').addEventListener('click',check);
 function clear(){state=m.initial();resetEditor();get('multi-status').textContent='已清除全部資料。';render();}
 get('lookup-clear').addEventListener('click',clear);
 get('multi-confirm').addEventListener('change',()=>{state=m.confirm(state,get('multi-confirm').checked);render();});
 get('multi-add').addEventListener('click',()=>{
  if(state.entries.length>=2){failure(Error('limit'));return;}
  resetEditor();get('multi-status').textContent='請使用上方同一組查詢或自行輸入欄位新增另一筆。';get('identity-entry').focus();get('identity-entry').scrollIntoView({block:'center'});
 });
 get('manual-entry').addEventListener('click',event=>{event.preventDefault();if(state.entries.length>=2){failure(Error('limit'));return;}resetEditor();manualMode=true;get('identity-editor').hidden=true;manual.open=true;manual.querySelector('summary').focus();manual.scrollIntoView({block:'start'});get('lookup-status').textContent='已有土地資料者可直接試算，不需填門牌、地號或建號。';get('multi-status').textContent=get('lookup-status').textContent+' 此入口新增一筆，已加入的土地不變；補充原筆請按該筆編輯。';});
 role.addEventListener('change',showRole);
 get('calc').addEventListener('click',update);
 for(const key of numberKeys)get(key).addEventListener('input',()=>{get('error').textContent='';get('multi-status').textContent='數字尚未儲存；請按儲存並更新試算結果。'+activePrompt();});
 showFields();resetEditor();render();
});
