import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const model=require('../land/demand-demo.js');
const land=readFileSync(new URL('../land/index.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../land/demand-demo.js',import.meta.url),'utf8');
const section=land.match(/<section id="demand-demo"[\s\S]*?<\/section>/)[0];
test('固定八種需求可選，預設空白，無個案同意或送件狀態',()=>{
 assert.equal(model.initial(),'');
 for(const kind of ['sale','joint','commission','self','renewal','old','lease','learn'])assert.equal(model.select(kind),kind);
 assert.equal(model.select(''),'');
 assert.throws(()=>model.select('arbitrary contact'));
 assert.doesNotMatch(js,/\b(?:consent|contact|verify|preview)\s*\(/);
});
test('清除需求及原清除本頁資料皆回到空白',()=>{
 assert.match(js,/get\('demand-clear'\)\.addEventListener\('click',clear\)/);
 assert.match(js,/get\('lookup-clear'\)\.addEventListener\('click',clear\)/);
 assert.match(js,/已選擇需求（僅本頁），尚未送出或統計/);
 assert.match(section,/不選擇也不影響免費試算/);
});
test('正式籌備中保留同意與個資告知條件，但不允許填資料、假同意或收件',()=>{
 assert.match(land,/網站建置中｜免費查詢與試算已可使用；正式會員、人工聯繫及收件尚未開放/);
 assert.match(section,/正式匿名聚合尚未開通/);
 assert.match(section,/個案資料與聯絡說明/);
 assert.match(section,/明確同意/);
 assert.match(section,/不同意，不影響匿名免費試算/);
 assert.match(section,/行銷同意須獨立/);
 assert.match(section,/本頁不代表正式個資告知或法律程序已完成/);
 assert.match(section,/本頁沒有正式同意、聯絡資料欄位或送出功能/);
 assert.doesNotMatch(section,/<(?:input|form|textarea|iframe)\b|(?:href|src)="(?:https?:|\/\/)/i);
 const buttons=section.match(/<button\b[^>]*>/g);
 assert.equal(buttons.length,1);assert.match(buttons[0],/id="demand-clear"/);
});
test('沒有虛構人機驗證與聯絡方式、虛構送件摘要及執行資料',()=>{
 assert.doesNotMatch(section+js,/模擬驗證|虛構送件摘要|DEMO-01|王示範|0000-000-000|example\.invalid|demand-(?:contact|consent|verify|preview)/);
 assert.match(section,/姓名及電話或 Email（擇一）/);
 assert.match(section,/未接通正式人機驗證/);
 assert.match(section,/公司 LINE 尚未開通/);
});
test('前端只讀固定需求選項，不收集真資料與外傳、持久化',()=>{
 assert.doesNotMatch(js,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB)\s*(?:\(|\.)|document\.cookie|\.innerHTML\s*=|\blocation\.|URLSearchParams|\.href\s*=/);
 assert.doesNotMatch(js,/lookup-(?:city|district|address|section|number)|estimate-origin|demo-base|\bguestEstimate\b/);
});

test('八種方向皆提供一般說明及基本條件，清空後不留前次內容',()=>{
 const kinds=['sale','joint','commission','self','renewal','old','lease','learn'];
 for(const kind of kinds){
  const guide=model.describe(kind);
  assert.equal(typeof guide.direction,'string');assert.equal(typeof guide.prerequisites,'string');
  assert.ok(guide.direction.length>10&&guide.prerequisites.length>10);
  assert.ok(section.includes('value="'+kind+'"'));
 }
 assert.equal(model.describe(''),null);
 assert.throws(()=>model.describe('unknown'));
 assert.match(section,/不代表資格認定、報價或個案方案/);
 assert.match(js,/get\('demand-guide'\)\.hidden=!guide/);
});
test('未開通服務三層資訊邊界保持，無真會員或內部權限宣稱',()=>{
 assert.match(land,/經專業核實後提供必要說明、可提供的方案比較/);
 assert.match(land,/內部專業分析方法、成本模型及營運資料不對外提供，也不會透過會員區交付/);
 assert.match(land,/詳細開發評估｜會員專屬（尚未開放）/);
});
