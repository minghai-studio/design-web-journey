import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {guestEstimate}=createRequire(import.meta.url)('../land/estimate.js');
const defaults={area:1000,road:100,coverage:50,far:120};
test('既有公式：虛構基地、建蔽、基準容積完全一致',()=>{assert.deepEqual(guestEstimate(defaults),{ping:302.5,footprint:151.25,base:363});});
test('另列道路不會加進法定基地',()=>assert.deepEqual(guestEstimate({...defaults,road:200}),guestEstimate(defaults)));
test('修改合法基地正確倍增',()=>assert.deepEqual(guestEstimate({...defaults,area:2000}),{ping:605,footprint:302.5,base:726}));
for(const v of [{area:0},{area:NaN},{coverage:101},{coverage:-1},{far:-1},{far:1001},{road:-1},{road:Infinity},{area:'1000'},{area:1e7+1}])test(`拒絕不合格參數 ${Object.keys(v)[0]} ${String(Object.values(v)[0])}`,()=>assert.throws(()=>guestEstimate({...defaults,...v})));

// Homepage integration contract: the land workflow is the first screen, while
// the previous learning content remains available for old fragment links;
// only land navigation is initially visible.
import {readFileSync,existsSync} from 'node:fs';
const home = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const land = readFileSync(new URL('../land/index.html', import.meta.url), 'utf8');
test('首頁唯一主標題為土地研究入口，並置於既有學習內容之前',()=>{
  assert.equal((home.match(/<h1\b/g)||[]).length,1);
  assert.match(home,/<h1 id="land-home-title">初五建設股份有限公司<br>土地開發專業評估<\/h1>/);
  assert.ok(home.indexOf('id="land-home-title"') < home.indexOf('id="learning"'));
  assert.match(home,/<link rel="canonical" href="https:\/\/minghai-studio\.github\.io\/design-web-journey\/"/);
});
test('主要導覽與第一個行動繼續使用既有單一試算入口',()=>{
  assert.match(home,/<a class="land-primary" href="land\/index\.html#estimate">免費土地試算/);
  assert.match(home,/<a href="#land-services">開發研究<\/a>/);
  assert.match(home,/<a href="#consultation">諮詢準備<\/a>/);
  assert.match(land,/<section id="estimate" class="section">/);
  assert.equal((home.match(/src="[^"]*estimate\.js"/g)||[]).length,0);
  assert.equal((land.match(/src="estimate\.js"/g)||[]).length,1);
});
test('舊文章、作品、每日句場、搜尋、更新、計數及無障礙入口均維持',()=>{
  for(const id of ['main-content','site-nav','projects','daily-quote-title','featured','articles','article-list','empty-state','search-input','about','subscribe','visitor-counter','visitor-count','visitor-count-status']){
    assert.ok(home.includes('id="'+id+'"'),id);
  }
  for(const href of ['articles/index.html','projects/personal-homepage.html','projects/article-list.html','projects/login-form.html','projects/rwd-mobile.html']){
    assert.ok(home.includes('href="'+href+'"'),href);
  }
  assert.match(home,/<a class="skip-link" href="#main-content">/);
  assert.match(home,/<button class="menu-button" aria-expanded="false" aria-controls="site-nav">/);
  for(const script of ['daily-quotes.js','articles.js','script.js','visitor-counter-config.js','visitor-counter.js']){
    assert.ok(home.includes('src="'+script+'?'),script);
  }
});
test('本次諮詢規劃不新增收件、會員或外部服務',()=>{
  assert.match(home,/目前未開通線上諮詢收件或會員登入/);
  assert.match(land,/正式會員、人工聯繫及收件尚未開放。不保存訪客資料。/);
  assert.doesNotMatch(home,/<form\b/);
  assert.doesNotMatch(land,/<form\b/);
  assert.doesNotMatch(home+land,/supabase|firebase/i);
});

 test('預設首頁及導覽僅展示土地開發，歷史內容保留供舊連結',()=>{
  const nav=home.match(/<nav id="site-nav"[^>]*>(.*?)<\/nav>/s)[1];
  const footer=home.match(/<footer>(.*?)<\/footer>/s)[1];
  assert.doesNotMatch(nav+footer,/全部文章|作品|#projects|#about|#subscribe/);
  const legacy=home.match(/<div id="legacy-learning-content" hidden="until-found">([\s\S]*?)    <\/div>\r?\n\r?\n    <section class="visitor-counter"/);
  assert.ok(legacy);
  for(const id of ['learning','projects','daily-quote-title','featured','articles','about','subscribe']) assert.ok(legacy[1].includes('id="'+id+'"'),id);
  assert.doesNotMatch(home.slice(0,home.indexOf('<!-- Historical learning content')), /練習作品|學習筆記/);
 });

 test('四種地主需求入口皆有專屬評估區塊，概念圖明示非實績',()=>{
  for(const id of ['land-assessment','old-house','joint-building','cost-review']) {
    assert.match(home,new RegExp('<a class="land-need" href="#'+id+'">'));
    assert.match(home,new RegExp('<article class="land-service" id="'+id+'">'));
  }
  assert.match(home,/assets\/land-social-preview\.svg/);
  assert.match(home,/土地開發概念示意圖（非初五建設股份有限公司實績或實際建案）/);
  assert.match(home,/本網站尚未提供完整成本試算/);
  assert.ok(readFileSync(new URL('../assets/land-social-preview.svg',import.meta.url)).length>1000);
 });

 test('新版土地頁統一使用土地開發之路，原網址與歷史資料保留',()=>{
  assert.match(home,/<title>初五建設股份有限公司｜土地開發之路<\/title>/);
  assert.match(land,/<title>初五建設股份有限公司｜土地開發評估<\/title>/);
  assert.doesNotMatch(home+land,/設計開發之路/);
  assert.match(home,/<link rel="canonical" href="https:\/\/minghai-studio\.github\.io\/design-web-journey\/"/);
 });

 test('匿名試算及詳細評估申請分流，會員不接觸內部方法',()=>{
  assert.match(home,/先做匿名面積試算/);
  assert.match(home,/了解詳細評估申請（籌備中）/);
  assert.match(land,/會員僅可取得其自身案件的評估結果/);
  assert.match(land,/公司承辦人員及相關專業人員核實土地條件、法規及成本，完成審核後再交付個案報告/);
  assert.match(land,/內部專業分析方法、成本模型及營運資料不對外提供/);
  assert.doesNotMatch(land,/<form\b/);
 });

test('初五建設股份有限公司首頁不連會員操作示範，保留正式籌備提示',()=>{
  assert.match(home,/<a class="land-secondary" href="land\/index\.html#member">了解詳細評估申請（籌備中）<\/a>/);
  assert.doesNotMatch(home,/href="land\/member-demo\.html/);
  assert.match(home,/目前未開通線上諮詢收件或會員登入/);
});
test('匿名試算下一步連到諮詢，會員原型仍保留其功能',()=>{
  assert.match(land,/網站建置中｜免費查詢與試算已可使用；正式會員、人工聯繫及收件尚未開放/);
  assert.match(land,/href="#consult-demo">試算後想聯繫初五建設股份有限公司？先看諮詢說明/);
});

test('電子報同一會員入口、預設不訂閱並明示舊偏好整合仍未實作',()=>{
  assert.match(land,/同一會員帳號自願訂閱或取消，不另設註冊入口/);
  assert.match(land,/相同且已驗證的信箱加入會員並沿用原偏好，避免重複訂閱/);
});

test('首頁與試算結果使用同一個固定諮詢入口，不新增正式收件連結',()=>{
  assert.ok(home.includes('href="land/index.html#consult-demo">智能開發諮詢'));
  assert.ok(home.includes('href="land/index.html#consult-demo">了解如何聯繫初五建設股份有限公司（建置中）'));
  assert.ok(land.includes('href="#consult-demo">試算後想聯繫初五建設股份有限公司？先看諮詢說明'));
  assert.equal((land.match(/id="consult-demo"/g)||[]).length,1);
});
test('六類固定諮詢選項不需腳本、個資、外部聯絡或正式送件',()=>{
  const section=land.match(/<section id="consult-demo".*?<\/section>/s)[0];
  assert.equal((section.match(/<details\b/g)||[]).length,6);
  assert.equal((section.match(/<summary>/g)||[]).length,6);
  for(const topic of ['土地可建面積','老屋重建','合建前應確認','危老與都市更新','開發成本與收益','如何聯繫初五建設股份有限公司'])assert.ok(section.includes(topic));
  assert.match(section,/一般問答示範。/);
  assert.match(section,/不是即時 AI 或真人客服/);
  assert.match(section,/正式公司聯絡方式（含公司 LINE）尚未公布/);
  assert.match(section,/一般聯繫不需會員/);
  assert.match(home,/公司 LINE 等正式聯絡管道待公布/);
  assert.match(section,/初五建設股份有限公司承辦人員及專業人員核實後，才交付/);
  assert.doesNotMatch(section,/<(?:form|input|textarea|script|iframe)\b|(?:href|src)="(?:https?:|\/\/|mailto:|tel:)/i);
  const links=[...section.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(links.every(h=>['#estimate','#member'].includes(h)));
});

test('訪客首頁只有兩個首屏主行動，明確建置中且不導往私用會員展示',()=>{
  const actions=home.match(/<div class="land-actions land-hero-actions">(.+?)<\/div>/s)[1];
  assert.equal((actions.match(/<a\b/g)||[]).length,2);
  assert.match(actions,/免費土地試算/);
  assert.match(actions,/智能開發諮詢/);
  assert.match(home,/網站建置中｜免費試算與固定問答已可瀏覽/);
  assert.match(home,/非即時 AI 或真人服務/);
  assert.match(home,/正式公司聯絡與會員登入尚未開放/);
  assert.match(land,/正式會員服務尚未開放/);
  assert.doesNotMatch(home+land,/href="(?:land\/)?member-demo\.html/);
});

const {localLookup}=createRequire(import.meta.url)('../land/estimate.js');
const lookupSamples={address:{city:'虛構市',district:'示範區',address:'示範路 1 號'},parcel:{city:'虛構市',district:'示範區',section:'示範段',number:'100-1'},building:{city:'虛構市',district:'示範區',section:'示範段',number:'200-1'}};
const estimateJs=readFileSync(new URL('../land/estimate.js',import.meta.url),'utf8');
test('三種入口僅核對格式，先前示例也不可帶入任何土地條件',()=>{
  for(const kind of ['address','parcel','building']){
    assert.deepEqual(localLookup(kind,lookupSamples[kind]),{status:'unavailable'});
    assert.deepEqual(localLookup(kind,{...lookupSamples[kind],city:'其他市'}),{status:'unavailable'});
  }
  assert.doesNotMatch(estimateJs,/lookupSamples|loadSample|showSample|虛構市|示範段|示範路/);
  assert.doesNotMatch(land,/id="lookup-sample"|id="sample"|載入虛構示例|試用範例（虛構）/);
});
test('地址、地建號必填欄位及錯誤格式回報具體欄位；無資料不帶入數字',()=>{
  assert.deepEqual(localLookup('address',{city:'示例市',district:'示例區',address:''}),{status:'invalid',field:'address'});
  assert.deepEqual(localLookup('address',{city:'示例市',district:'示例區',address:'示例路'}),{status:'invalid',field:'address'});
  for(const kind of ['parcel','building']){
    for(const field of ['city','district','section','number'])assert.deepEqual(localLookup(kind,{...lookupSamples[kind],[field]:''}),{status:'invalid',field});
    assert.deepEqual(localLookup(kind,{...lookupSamples[kind],number:'錯誤'}),{status:'invalid',field:'number'});
    assert.deepEqual(localLookup(kind,{...lookupSamples[kind],number:'100-999'}),{status:'unavailable'});
  }
  assert.deepEqual(localLookup('unknown',{}),{status:'invalid',field:'kind'});
  assert.match(estimateJs,/資料有誤，請重新填寫。請確認/);
});
test('訪客起始未取得資料，手動補充折疊，清除前次結果，官方入口為固定不帶參數網址',()=>{
  for(const id of ['area','coverage','far']){
    const tag=land.match(new RegExp('<input id="'+id+'"[^>]+>'))[0];
    assert.doesNotMatch(tag,/\bvalue=/);
  }
  assert.match(land,/<details id="estimate-manual" class="panel estimate-manual">/);
  assert.match(land,/官方自動查詢尚未接通/);
  assert.match(land,/href="https:\/\/maps\.nlsc\.gov\.tw\/T09\/mapshow\.action" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"/);
  assert.match(land,/id="lookup-clear"/);
  assert.match(estimateJs,/function clearIdentity\(\)/);
  assert.match(estimateJs,/clearNumbers\(\);manual\.open=false/);
  assert.match(estimateJs,/get\('lookup-clear'\)\.addEventListener\('click',clear\)/);
  assert.match(home,/免費土地試算（門牌／地號／建號）/);
  assert.match(home,/免費試算的門牌／地號／建號只在本頁核對，不會送出/);
});
test('查詢輸入不發送、持久儲存、不動態拼接網址或自由資料回顯',()=>{
  assert.doesNotMatch(estimateJs,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB)\s*(?:\(|\.)|document\.cookie|\.innerHTML\s*=/);
  assert.doesNotMatch(estimateJs,/\blocation\.|URLSearchParams|\.href\s*=|window\.open/);
  assert.doesNotMatch(land,/<form\b/);
  const lookups=[...land.matchAll(/<input id="lookup-[^"]+"[^>]*>/g)].map(m=>m[0]);
  assert.equal(lookups.length,5);
  assert.ok(lookups.every(tag=>tag.includes('autocomplete="off"')&&!tag.includes('name=')));
});

test('訪客首頁及諮詢可見防詐提醒，無假客服、刊登、交易或個資收件承諾',()=>{
  for(const page of [home,land]){
    assert.match(page,/初五建設股份有限公司目前不提供公開刊登、線上交易、付款或公開留言；正式聯絡尚未開放/);
    assert.match(page,/請勿向不明人士支付款項或提供個人資料/);
    assert.doesNotMatch(page,/<(?:form|iframe|textarea)\b/i);
    assert.doesNotMatch(page,/(?:href|action|formaction)="(?:mailto:|tel:|sms:|javascript:)/i);
  }
  const demand=land.match(/<section id="demand-demo"[\s\S]*?<\/section>/)[0];
  assert.match(demand,/個案資料與聯絡說明/);
  assert.doesNotMatch(demand,/<input\b|虛構送件摘要|模擬驗證/);
});
test('訪客介面鎖定既有外連、執行腳本與匿名數值欄位，不擴張追蹤或收件',()=>{
  const links=page=>[...page.matchAll(/<a\b[^>]*\bhref="((?:https?:)?\/\/[^"]+)"/gi)].map(m=>m[1]);
  assert.deepEqual(links(home),['https://github.com/minghai-studio']);
  assert.deepEqual(links(land),['https://data.gov.tw/dataset/145623','https://data.gov.tw/dataset/125323','https://data.gov.tw/dataset/163140','https://www2.land.ntpc.gov.tw/MASP/MASP15_NEW/MASP1501index.jsp','https://maps.nlsc.gov.tw/T09/mapshow.action','https://data.gov.tw/dataset/139700','https://lvr.land.moi.gov.tw/jsp/counsps.jsp','https://laws.gov.taipei/Law/LawSearch/LawChapterArticle/FL003962?chapterno=2','https://laws.gov.taipei/Law/LawSearch/LawChapterArticle/FL003962?chapterno=3','https://laws.gov.taipei/Law/LawSearch/LawChapterArticle/FL003962?chapterno=4','https://web.law.ntpc.gov.tw/Scripts/FLAWDOC01.aspx?fcode=C0150108&amp;flno=17','https://web.law.ntpc.gov.tw/Scripts/FLAWDOC01.aspx?fcode=C0150108&amp;flno=36','https://web.law.ntpc.gov.tw/Scripts/FLAWDOC01.aspx?fcode=C0150108&amp;flno=39','https://data.gov.tw/dataset/166182']);
  const scripts=page=>[...page.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map(m=>m[1].split('?')[0]);
  assert.deepEqual(scripts(home),['daily-quotes.js','articles.js','script.js','visitor-counter-config.js','visitor-counter.js']);
  assert.deepEqual(scripts(land),['public-land-data.js','taipei-zone-data.js','estimate.js','demand-demo.js','multi-estimate.js','zoning-reference.js','market-data.js','market.js']);
  const inputs=[...land.matchAll(/<input\b[^>]*\bid="([^"]+)"[^>]*>/gi)].map(m=>m[1]);
  assert.deepEqual(inputs,['multi-confirm','lookup-city','lookup-district','lookup-address','lookup-section','lookup-number','area','coverage','far']);
  const css=readFileSync(new URL('../land/land.css',import.meta.url),'utf8');
  assert.doesNotMatch(css,/@import|url\(\s*['"]?(?:https?:|\/\/)/i);
});

const snapshot=createRequire(import.meta.url)('../land/public-land-data.js');
const {publicPriceLookup,normalizeParcelNumber,snapshotDistricts,snapshotSections}=createRequire(import.meta.url)('../land/estimate.js');
test('官方公開快照29區1869段碼、工藝段1263筆，僅固定公開價格欄位',()=>{
  assert.equal(snapshotDistricts().length,29);
  assert.equal(Object.values(snapshot.districts).flat().length,1869);
  assert.equal(Object.keys(snapshot.prices).length,1263);
  assert.deepEqual(snapshot.scope,['鶯歌區','工藝段','1960']);
  assert.ok(snapshotSections('鶯歌區').some(x=>x[0]==='工藝段'&&x[1]==='1960'));
  for(const [no,pair] of Object.entries(snapshot.prices)){
    assert.match(no,/^[0-9]{8}$/);
    assert.ok(pair.length===2&&pair.every(x=>Number.isInteger(x)&&x>=0));
  }
  assert.deepEqual(Object.keys(snapshot).sort(),['districts','priceRetrievedAt','prices','scope','sectionRetrievedAt'].sort());
  const raw=readFileSync(new URL('../land/public-land-data.js',import.meta.url),'utf8');
  assert.doesNotMatch(raw,/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB)\s*(?:\(|\.)|CONTACT|OWNERSECTION|PROVIDER|TEL/);
});
test('公開快照真值、來源時點、地號補零一致；缺面積等維持null，不計算未知值',()=>{
 const input={city:'新北市',district:'鶯歌區',section:'工藝段',number:'1'};
 const r=publicPriceLookup('parcel',input);
 assert.equal(r.status,'price_found_only');assert.equal(r.price,1813);assert.equal(r.currentValue,8960);
 assert.equal(r.sourceDate.slice(0,10),'2026-12-31');
 for(const key of ['year','area','zone','coverage','far','plan','risk'])assert.equal(r[key],null);
 assert.deepEqual(publicPriceLookup('parcel',{...input,number:'00010000'}),r);
 assert.deepEqual(publicPriceLookup('parcel',{...input,number:'１-０'}),r);
 assert.equal(normalizeParcelNumber('0'),null);assert.equal(normalizeParcelNumber('12345'),null);
 assert.equal(publicPriceLookup('parcel',{...input,number:'9999-9999'}).status,'not_in_snapshot');
 assert.equal(publicPriceLookup('parcel',{...input,district:'板橋區',section:'忠孝段'}).status,'not_in_snapshot');
 assert.equal(publicPriceLookup('building',input).status,'unavailable');
 assert.equal(publicPriceLookup('address',{...input,address:'某路1號'}).status,'unavailable');
 assert.equal(publicPriceLookup('parcel',{...input,city:'臺北市'}).status,'unavailable');
});
test('訪客地價來源明確、未知條件不假算，來源固定連結不帶輸入',()=>{
 for(const key of ['price','value','area','zone','coverage','far','plan','risk'])assert.ok(land.includes('id="lookup-'+key+'-result"'));
 for(const url of ['https://data.gov.tw/dataset/125323','https://data.gov.tw/dataset/163140'])assert.ok(land.includes('href="'+url+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"'));
 assert.match(land,/公告年|年期待核/);
 assert.match(land,/非房地成交價或土地面積/);
 assert.match(estimateJs,/未收錄這筆地號，不代表土地不存在/);
 assert.doesNotMatch(estimateJs,/parseInt\(result\.price|guestEstimate\(result\)/);
});

const {referenceCities,availablePlans,availableZoning,zoningLookup,planContext}=createRequire(import.meta.url)('../land/zoning-reference.js');
test('臺北市官方住宅、商業、工業15種規範參考，其他縣市不套用',()=>{
 assert.equal(referenceCities.length,22);
 assert.equal(availableZoning('臺北市').length,15);
 const expected={R1:[30,60],R2:[35,120],R3:[45,225],R4:[50,300],C1:[55,360],C2:[65,630],C3:[65,560],C4:[75,800],I2:[45,200],I3:[55,300]};
 for(const [id,[bcr,far]] of Object.entries(expected)){const r=zoningLookup('臺北市',id);assert.deepEqual([r.bcr,r.far],[bcr,far]);assert.equal(r.parcelVerified,false);assert.equal(r.status,'reference_only');assert.equal(r.revision,'2025-07-09');}
 for(const city of referenceCities.filter(c=>c!=='臺北市'))assert.equal(zoningLookup(city,'R1').status,'not_in_reference');
});
test('特殊住宅只給一般比例及法定條件式上限，商業上限不能當個案結果',()=>{
 const conditional={'R2-1':[120,160],'R2-2':[120,225],'R3-1':[225,300],'R3-2':[225,400],'R4-1':[300,400]};
 for(const [id,[base,ceiling]] of Object.entries(conditional)){
  const z=zoningLookup('臺北市',id);assert.equal(z.far,base);assert.equal(z.conditionalFar,ceiling);assert.match(z.note,/16公尺以下/);assert.match(z.note,/都市計畫程序劃定/);assert.match(z.note,/30公尺以上道路/);assert.match(z.note,/鄰接或道路對側有河川/);assert.match(z.note,/公共交通、衛生、安全與景觀/);assert.equal(z.parcelVerified,false);
 }
 for(const id of ['C1','C2','C3','C4']){const z=zoningLookup('臺北市',id);assert.match(z.note,/道路寬度、面寬與基地幾何/);}
 assert.equal(zoningLookup('臺北市','未收錄').parcelVerified,false);
});
test('規範查表僅連動分區參考而不自動試算，會員獎勵容移只鎖定說明、不收件',()=>{
 const section=land.match(/<section id="zoning-reference"[\s\S]*?<\/section>/)[0];
 const js=readFileSync(new URL('../land/zoning-reference.js',import.meta.url),'utf8');
 assert.match(section,/不會把比率帶入試算/);assert.match(section,/須正式會員身分驗證及公司人員核實後才可查閱或試算/);
 assert.match(section,/會員專屬（尚未開放）/);
 assert.doesNotMatch(section,/<(?:input|form|iframe|button|textarea)\b/i);
 assert.doesNotMatch(js,/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB)\s*(?:\(|\.)|guestEstimate|lookup-number|lookup-price-result|.innerHTML/);
 for(const n of [2,3,4])assert.ok(section.includes('chapterno='+n+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"'));
});

const marketSnapshot=createRequire(import.meta.url)('../land/market-data.js');
const {marketLookup,marketCategories}=createRequire(import.meta.url)('../land/market.js');
test('實價只保留行政區及類型之匿名聚合，最低10筆、期間與四分位一致',()=>{
 assert.equal(marketSnapshot.districts.length,29);
 assert.equal(marketSnapshot.minimum,10);
 assert.equal(marketSnapshot.periodStart,'2025-07-01');assert.equal(marketSnapshot.periodEnd,'2026-06-30');
 let groups=0,count=0;
 for(const [district,items] of Object.entries(marketSnapshot.groups)){
  assert.ok(marketSnapshot.districts.includes(district));
  for(const [key,item] of Object.entries(items)){
   assert.ok(Object.values(marketCategories).flat().some(([id])=>id===key));
   assert.deepEqual(Object.keys(item).sort(),['count','median','p25','p75']);
   assert.ok(item.count>=10&&item.p25>0&&item.p25<=item.median&&item.median<=item.p75);
   assert.ok([item.p25,item.median,item.p75].every(x=>Number.isInteger(x)&&x%1000===0));
   groups++;count+=item.count;
  }
 }
 assert.equal(groups,73);assert.equal(count,6208);
 assert.deepEqual(Object.keys(marketSnapshot).sort(),['districts','groups','methodSource','minimum','periodEnd','periodStart','retrieved','source'].sort());
});
test('同區住宅各型不混、土地不混、未收錄不回傳價格',()=>{
 const tower=marketLookup('鶯歌區','house','tower');
 assert.deepEqual([tower.count,tower.p25,tower.median,tower.p75],[48,323000,374000,398000]);
 const house=marketLookup('板橋區','house','apartment');const landStat=marketLookup('板橋區','land','residential_land');
 assert.deepEqual([house.count,house.median],[181,446000]);
 assert.deepEqual([landStat.count,landStat.median],[12,1165000]);
 assert.deepEqual(marketLookup('鶯歌區','land','industrial_land'),{status:'insufficient'});
 assert.deepEqual(marketLookup('板橋區','house','residential_land'),{status:'not_selected'});
 assert.deepEqual(marketLookup('其他區','house','tower'),{status:'not_selected'});
});
test('公開行情不含個別門牌、編號、備註、收件與網路查詢，明示統計而非個案',()=>{
 const section=land.match(/<section id="market-reference"[\s\S]*?<\/section>/)[0];
 const raw=readFileSync(new URL('../land/market-data.js',import.meta.url),'utf8');
 const js=readFileSync(new URL('../land/market.js',import.meta.url),'utf8');
 assert.match(section,/非個案合理估價/);assert.match(section,/7月後交易顯著稀疏/);
 assert.match(section,/每組至少10筆/);assert.match(section,/非官方加權均價/);
 assert.doesNotMatch(section,/<(?:input|textarea|form|iframe)\b/i);
 assert.doesNotMatch(raw,/rps02|rps26|rps27|rps32|CONTACT|OWNERSECTION/);
 assert.doesNotMatch(raw+js,/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB)\s*(?:\(|\.)|\.innerHTML\s*=/);
});

const taipeiSnapshot=requireTaipei();
function requireTaipei(){return createRequire(import.meta.url)('../land/taipei-zone-data.js');}
const {publicTaipeiLookup}=createRequire(import.meta.url)('../land/estimate.js');
test('臺北試點僅189筆公開非私案地段分區，完整全市資料不進前端',()=>{
 assert.deepEqual(Object.keys(taipeiSnapshot).sort(),['district','section','sectionCode','sourceUpdated','retrieved','zones'].sort());
 assert.equal(taipeiSnapshot.district,'中正區');assert.equal(taipeiSnapshot.section,'城中段三小段');
 assert.equal(Object.keys(taipeiSnapshot.zones).length,189);
 assert.equal(taipeiSnapshot.sourceUpdated,'2026-07-01');
 for(const [no,zones] of Object.entries(taipeiSnapshot.zones)){assert.match(no,/^\d{8}$/);assert.ok(Array.isArray(zones)&&zones.length>0&&zones.every(z=>typeof z==='string'&&z.length<=200));}
 const raw=readFileSync(new URL('../land/taipei-zone-data.js',import.meta.url),'utf8');
 assert.doesNotMatch(raw,/CONTACT|OWNERSECTION|https?:|[0-9]{9,}|fetch\(|localStorage|sessionStorage/);
});
test('臺北公開套繪參考獨立於基地核實，特殊與疑似道路不套用比率',()=>{
 const input={city:'臺北市',district:'中正區',section:'城中段三小段',number:'23'};
 const ordinary=publicTaipeiLookup('parcel',input);
 assert.equal(ordinary.status,'taipei_zone_reference');assert.equal(ordinary.rule.bcr,75);assert.equal(ordinary.rule.far,800);
 assert.equal(ordinary.parcelVerified,false);assert.equal(ordinary.area,null);assert.equal(ordinary.plan,null);assert.equal(ordinary.risk,null);
 assert.match(ordinary.rule.note,/道路寬度/);
 const road=publicTaipeiLookup('parcel',{...input,number:'1'});
 assert.equal(road.status,'taipei_zone_needs_review');assert.equal(road.rule,null);
 assert.match(road.zones[0],/道路用地/);
 const conditional=Object.entries(taipeiSnapshot.zones).find(([no,z])=>z.some(x=>x.includes('但')));
 assert.equal(publicTaipeiLookup('parcel',{...input,number:conditional[0]}).rule,null);
 assert.equal(publicTaipeiLookup('parcel',{...input,section:'城中段'}).status,'taipei_not_in_snapshot');
 assert.equal(publicTaipeiLookup('parcel',{...input,number:'9999-9999'}).status,'taipei_not_in_snapshot');
 assert.equal(publicTaipeiLookup('building',input).status,'unavailable');
 assert.equal(publicTaipeiLookup('parcel',{...input,city:'新北市'}).status,'unavailable');
 assert.match(land,/不表示已獲正式分區證明、地籍面積、都市計畫名稱或開發許可/);
 assert.match(estimatedNoAuto(),/get\('lookup-zoning-note'\)\.textContent=result\.rule\.note/);
});
function estimatedNoAuto(){return readFileSync(new URL('../land/estimate.js',import.meta.url),'utf8');}

const {linkedContext}=createRequire(import.meta.url)('../land/estimate.js');
test('確認一次有效新北區帶行情，地號只預選土地類型；無個案資料跨元件',()=>{
 const input={city:'新北市',district:'鶯歌區',section:'工藝段',number:'1'};
 const ctx=linkedContext('parcel',input,publicPriceLookup('parcel',input));
 assert.equal(ctx.marketDistrict,'鶯歌區');assert.equal(ctx.marketKind,'land');assert.equal(ctx.zoningCity,'新北市');assert.equal(ctx.zoningCode,'');
 assert.match(ctx.marketReason,/並非個別/);assert.match(ctx.zoningReason,/尚未接通/);
 assert.deepEqual(Object.keys(ctx).sort(),['marketDistrict','marketKind','zoningCity','zoningCode','marketReason','zoningReason'].sort());
 const address={city:'新北市',district:'板橋區',address:'示例路1號'};
 const addressContext=linkedContext('address',address,localLookup('address',address));
 assert.equal(addressContext.marketDistrict,'板橋區');assert.equal(addressContext.marketKind,'');assert.equal(addressContext.zoningCode,'');
 assert.match(addressContext.zoningReason,/門牌或建號/);
 const outside={...input,district:'未收錄區'};
 assert.equal(linkedContext('parcel',outside,publicPriceLookup('parcel',outside)).marketDistrict,'');
 const bad=linkedContext('parcel',input,{status:'invalid'});assert.equal(bad.marketDistrict,'');assert.equal(bad.zoningCode,'');
});
test('臺北一般套繪分區同步規範參考不算面積；道路、未收錄清除舊分區與行情',()=>{
 const input={city:'臺北市',district:'中正區',section:'城中段三小段',number:'23'};
 const ctx=linkedContext('parcel',input,publicTaipeiLookup('parcel',input));
 assert.equal(ctx.zoningCity,'臺北市');assert.equal(ctx.zoningCode,'C4');assert.equal(ctx.marketDistrict,'');
 assert.match(ctx.marketReason,/只有新北市/);assert.match(ctx.zoningReason,/不代表個案/);
 const special={...input,number:'1'};const specialCtx=linkedContext('parcel',special,publicTaipeiLookup('parcel',special));
 assert.equal(specialCtx.zoningCode,'');assert.match(specialCtx.zoningReason,/特殊、公共設施或複合/);
 const missing={...input,number:'9999-9999'};assert.equal(linkedContext('parcel',missing,publicTaipeiLookup('parcel',missing)).zoningCode,'');
 for(const c of [linkedContext('parcel',{},null),linkedContext('parcel',{...input,city:'未知城市'},{status:'unavailable'})]){
  assert.equal(c.marketDistrict,'');assert.equal(c.zoningCode,'');
 }
});
test('區域連動只傳本頁已驗證選項、尊重手動類型，不新增真資料與外送',()=>{
 const m=readFileSync(new URL('../land/market.js',import.meta.url),'utf8');
 const z=readFileSync(new URL('../land/zoning-reference.js',import.meta.url),'utf8');
 assert.match(m,/if\(!kindChosenByVisitor\)/);assert.match(m,/category\.addEventListener\('change',\(\)=>\{kindChosenByVisitor=true/);
 assert.match(estimateJs,/syncContext\(kind\.value,\{\},null\)/);
 assert.match(estimateJs,/detail:linkedContext\(kind,values,result\)/);
 assert.match(z,/setCity\(context\.zoningCity\)/);
 assert.match(land,/lookup-missing-reason/);assert.match(land,/market-link-status/);assert.match(land,/zoning-link-status/);
 assert.doesNotMatch(m+z,/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB)\s*(?:\(|\.)|\blocation\.|\.href\s*=/);
});

test('訪客兩入口可直達識別或選填手動欄，未知不預填、不強迫識別',()=>{
 assert.match(land,/href="#lookup-entry">用門牌／地號／建號查詢/);
 assert.match(land,/id="manual-entry" class="light" href="#estimate-manual">已有土地資料，自行輸入試算/);
 assert.match(land,/01 選擇查詢方式（二選一）/);
 assert.match(land,/id="lookup-status"[^>]*>請選擇查詢方式。/);
 assert.match(estimateJs,/已有土地資料者可直接試算，不需填門牌、地號或建號/);
 assert.match(estimateJs,/get\('identity-entry'\)\.addEventListener\('click',event=>\{if\(manualMode\)\{/);
 assert.match(land,/03 選填：補充或自行輸入已核對的土地資料/);
 assert.match(land,/不需完成手動補充即可查看行情及一般規範/);
 assert.match(estimateJs,/get\('manual-entry'\)\.addEventListener\('click',event=>\{event\.preventDefault\(\);if\(state\.entries\.length>=2\)\{failure\(Error\('limit'\)\);return;\}resetEditor\(\);manualMode=true;get\('identity-editor'\)\.hidden=true;manual\.open=true;manual\.querySelector\('summary'\)\.focus\(\)/);
 for(const id of ['area','coverage','far'])assert.doesNotMatch(land.match(new RegExp('<input id="'+id+'"[^>]+>'))[0],/\bvalue=/);
});

test("土地頁集中展示單一建置狀態，正式會員及防詐必要提醒仍保留",()=>{assert.equal((land.match(/網站建置中/g)||[]).length,1);assert.doesNotMatch(land,/籌備中|需求送出功能建置中|人工聯繫與收件仍在建置中/);assert.match(land,/正式會員服務尚未開放/);});

test('修改識別須由卡片明確選取；滿筆不另開自行輸入且原清單不變',()=>{
 assert.match(estimateJs,/if\(!same&&!allowIdentityEdit\)throw Error\('identity-change'\)/);
 assert.match(estimateJs,/guardChange\(raw\);state=m.add/);
 assert.match(estimateJs,/activeKey=e.key;allowIdentityEdit=true/);
 assert.match(estimateJs,/正在修改第/);
 assert.match(land,/已有土地資料入口會新增一筆/);
 assert.match(land,/id="editor-status"/);
});
test('常見問題只提供補充解說，不重複要求選擇需求',()=>{
 const section=land.match(/<section id="consult-demo"[\s\S]*?<\/section>/)[0];
 assert.match(section,/常見問題/);assert.match(section,/不用重新選擇開發需求/);assert.doesNotMatch(section,/<summary>我(?:有土地|有老屋|是地主|想了解)/);
});

test('新北官方標示部退路只開固定連結、不傳查詢值且不把建物面積當土地',()=>{
 assert.match(land,/href="https:\/\/www2\.land\.ntpc\.gov\.tw\/MASP\/MASP15_NEW\/MASP1501index\.jsp" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"/);
 assert.match(land,/建物面積不等於基地面積/);assert.match(land,/若分區欄空白，都市土地另洽城鄉局或區公所核對/);assert.match(land,/回03補充同一筆，不必重新新增/);
});

test('22縣市共用計畫查詢結構，未知永不跨縣市給數字',()=>{
 for(const city of referenceCities){const meta=planContext(city,'不存在');assert.equal(meta.parcelVerified,false);assert.equal(meta.plan,null);if(city!=='臺北市'&&city!=='新北市'){assert.deepEqual(availablePlans(city),[]);assert.equal(meta.status,'pending');assert.equal(meta.revision,null);assert.equal(zoningLookup(city,'R1','general').status,'not_in_reference');}}
 assert.equal(availablePlans('新北市').length,47);assert.ok(availablePlans('新北市').some(p=>p.id==='板橋都市計畫'));assert.ok(!availablePlans('新北市').some(p=>p.id==='非都市計畫區'));assert.equal(planContext('新北市','板橋都市計畫').sourceDate,'2026-10-29');
 assert.deepEqual(availableZoning('新北市','不存在'),[]);
 for(const plan of availablePlans('新北市'))for(const zone of availableZoning('新北市',plan.id)){const row=zoningLookup('新北市',zone.id,plan.id);assert.equal(row.status,'pending_plan_rule');assert.equal(row.bcr,null);assert.equal(row.far,null);assert.equal(row.parcelVerified,false);assert.match(row.note,/第36條.*第39條.*第17條/);}
 assert.equal(zoningLookup('臺北市','R2','general').far,120);assert.equal(zoningLookup('臺北市','R2','板橋都市計畫').status,'not_in_reference');assert.equal(zoningLookup('新北市','R2','板橋都市計畫').status,'not_in_reference');
 assert.match(land,/id="zoning-plan"/);assert.match(land,/id="zoning-meta"/);assert.match(land,/新北市有計畫名稱索引，尚缺各計畫分區比率/);
});

test('public staging contains the requested heading and no private pages',()=>{
  assert.match(land,/<h1>了解我的土地，<br>找到適合的開發方式。<\/h1>/);
  for(const path of ['../owner-preview','../land/member-demo.html','../land/member-demo.js','../land/member-demo.css'])assert.equal(existsSync(new URL(path,import.meta.url)),false);
});

 test('02 土地條件未查詢時八格顯示破折號，官方資料入口收起且不顯示舊技術段落',()=>{
 const section=land.slice(land.indexOf('<h3>02 土地條件</h3>'),land.indexOf('<section id="market-reference"'));
 const fields=[...section.matchAll(/<dd id="lookup-[a-z]+-result">([^<]*)<\/dd>/g)];
 assert.equal(fields.length,8);assert.ok(fields.every(f=>f[1]==='—'));
 assert.doesNotMatch(section,/尚未確認識別資料|中正區城中段三小段（189筆）|固定官方連結/);
 assert.match(section,/<details class="official-sources"><summary>官方查證與資料來源<\/summary>/);
 assert.match(estimateJs,/get\('lookup-missing-reason'\)\.textContent='';/);
 assert.match(estimateJs,/get\('lookup-coverage-result'\)\.textContent=result\.rule\.bcr/);
 });

test('公司登記全名一致於兩個公開頁及社群預覽圖片',()=>{
  const svg=readFileSync(new URL('../assets/land-social-preview.svg',import.meta.url),'utf8');
  for(const content of [home,land,svg]) {
    assert.ok(content.includes('初五建設股份有限公司'));
    assert.doesNotMatch(content,/明海/);
  }
  assert.match(svg,/<title id="title">初五建設股份有限公司｜土地研究與開發<\/title>/);
  assert.match(svg,/>初五建設股份有限公司 · 土地開發之路<\/text>/);
});
