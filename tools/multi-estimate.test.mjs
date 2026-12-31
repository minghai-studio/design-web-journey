import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const m=require('../land/multi-estimate.js');
const page=readFileSync(new URL('../land/index.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../land/multi-estimate.js',import.meta.url),'utf8')+readFileSync(new URL('../land/estimate.js',import.meta.url),'utf8');
const section=page.match(/<div class="panel multi-estimate"[\s\S]*?<div class="lookup-grid" id="identity-editor">/)[0];
const estimateSection=page.slice(page.indexOf('<section id="estimate"'),page.indexOf('<section id="demand-demo"'));
function fixture(kind,which){
 const idx=which==='a'?1:which==='b'?2:3;
 return {kind,city:'虛構市',district:'試排區',address:'虛構路'+idx+'號',section:'多筆示範段',number:String(9000+idx),role:which==='road'?'road':'land',area:which==='a'?500:which==='b'?800:200,coverage:which==='road'?undefined:which==='a'?50:40,far:which==='road'?undefined:which==='a'?120:160};
}
const add=(state,kind,which)=>m.add(state,fixture(kind,which),'manual');
const rounded=n=>Math.round(n*100)/100;
test('兩筆不同建蔽容積率逐筆加總，純道路另列不入基地',()=>{
 let state=add(m.initial(),'parcel','a');state=add(state,'parcel','b');
 const t=m.summary(state);
 assert.deepEqual({area:t.area,road:t.road,ping:rounded(t.ping),footprint:rounded(t.footprint),volume:rounded(t.volume)},{area:1300,road:0,ping:393.25,footprint:172.43,volume:568.7});
 assert.equal(m.summary(add(m.initial(),'parcel','road')).area,0);
 const mixed=m.summary(add(add(m.initial(),'parcel','a'),'parcel','road'));assert.equal(mixed.area,500);assert.equal(mixed.road,200);
});
test('同類標準化識別阻止重複，純道路與基地同號也拒絕',()=>{
 const raw=fixture('parcel','a'),state=m.add(m.initial(),raw,'manual');
 assert.throws(()=>m.add(state,{...raw,number:'００９００１',city:' 虛構市 ',role:'road'},'manual'),/duplicate/);
 const a=m.identifier('parcel',{city:'臺北市',district:'示例區',section:'示例段',number:'0002－01'});
 const b=m.identifier('parcel',{city:'台北市',district:'示例區',section:'示例段',number:'2-1'});
 assert.equal(a.key,b.key);
 assert.equal(m.identifier('parcel',{city:'臺北市',district:'示例區',section:'示例段',number:'0002-0000'}).key,m.identifier('parcel',{city:'台北市',district:'示例區',section:'示例段',number:'2'}).key);
 assert.throws(()=>m.add(add(m.initial(),'address','a'),fixture('address','a'),'manual'),/duplicate/);
 assert.throws(()=>m.add(add(m.initial(),'building','a'),fixture('building','a'),'manual'),/duplicate/);
});
test('門牌或建號可能對應重複土地，未自行確認不合計；新增移除會重置',()=>{
 let s=add(m.initial(),'address','a');s=add(s,'building','b');
 assert.equal(m.needsConfirmation(s),true);assert.equal(m.summary(s),null);
 s=m.confirm(s,true);assert.equal(m.summary(s).area,1300);
 s=m.remove(s,s.entries[1].key);s=add(s,'parcel','road');assert.equal(m.summary(s),null);
 s=m.remove(s,s.entries[1].key);s=add(s,'parcel','road');assert.equal(s.confirmed,false);
 assert.equal(m.summary(s),null);
 s=m.remove(s,s.entries[0].key);assert.equal(m.summary(s).road,200);
});
test('必填欄位與數值錯誤拒絕，純道路無須提供比率，可清除',()=>{
 for(const kind of ['parcel','address','building']){
  const raw=fixture(kind,'b');assert.doesNotThrow(()=>m.add(m.initial(),raw,'manual'));
  for(const field of ['city','district',kind==='address'?'address':'number']){
   assert.throws(()=>m.add(m.initial(),{...raw,[field]:''},'manual'));
  }
  for(const patch of [{area:undefined},{area:0},{coverage:101},{far:-1}])assert.throws(()=>m.add(m.initial(),{...raw,...patch},'manual'));
 }
 assert.equal(m.summary(m.initial()),null);
});
test('多筆試算僅本頁；逐筆來源明示，無外送、持久化、正式查詢與不安全HTML',()=>{
 assert.match(estimateSection,/官方自動查詢尚未接通/);
 assert.match(estimateSection,/不平均比率/);
 assert.match(section,/不代表官方確認/);
 assert.match(section,/不寫入瀏覽器儲存或送件/);
 assert.doesNotMatch(section,/<form\b|(?:href|src)="(?:https?:|\/\/)/i);
 assert.doesNotMatch(js,/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|localStorage|sessionStorage|indexedDB)\s*(?:\(|\.)|document\.cookie|\.innerHTML\s*=|\blocation\.|URLSearchParams|\.href\s*=/);
 assert.match(js,/get\('lookup-clear'\)\.addEventListener\('click',clear\)/);
});

test('訪客不提供土地範例、自動填值或固定虛構地籍；錯誤指向欄位',()=>{
 assert.doesNotMatch(section,/id="multi-demo-|id="multi-samples"|試用範例/);
 assert.doesNotMatch(js,/function sample|loadSample|虛構市|多筆示範段|9000/);
 assert.match(section,/id="multi-add"/);
 assert.match(js,/資料有誤，請重新填寫。請確認/);
 assert.match(js,/原清單不變/);
 const road=fixture('parcel','road');
 assert.throws(()=>m.add(m.initial(),{...road,coverage:50},'manual'),/road-ratios/);
 assert.throws(()=>m.add(m.initial(),{...road,area:0},'manual'),/area/);
});
test('基地以字母、道路以數字各自按當前順序編號，不變更原識別或計算',()=>{
 let s=m.initial();
 for(const which of ['a','road'])s=add(s,'parcel',which);
 assert.deepEqual(m.entryLabels(s),['基地 A','道路 1']);
 const before=m.summary(s);
 assert.deepEqual(m.summary(s),before);
 s=m.remove(s,s.entries[0].key);
 assert.deepEqual(m.entryLabels(s),['道路 1']);
 const many={entries:Array.from({length:28},()=>({role:'land'}))};
 assert.deepEqual(m.entryLabels(many).slice(-4),['基地 Y','基地 Z','基地 AA','基地 AB']);
});
test('一般訪客兩筆含道路，第三筆拒絕；刪除再加、編輯不增加',()=>{
 let s=add(m.initial(),'parcel','a');s=add(s,'parcel','road');
 const manual={kind:'manual',role:'land',area:100,coverage:40,far:100};
 assert.throws(()=>m.add(s,manual,'manual'),/limit/);
 const old=s.entries[0].key;s=m.add(s,{...fixture('parcel','a'),area:700},'manual',old);
 assert.equal(s.entries.length,2);assert.equal(m.summary(s).area,700);
 assert.throws(()=>m.add(s,fixture('parcel','road'),'manual',old),/duplicate/);
 s=m.remove(s,old);s=m.add(s,manual,'manual');assert.equal(s.entries.length,2);
 assert.equal(m.summary(s),null);s=m.confirm(s,true);assert.equal(m.summary(s).area,100);
 assert.match(section,/目前預覽每次最多2筆（含道路）；正式頻率限制尚未啟用/);
});
test('識別可只新增待核筆，未核不合計；編輯後可補資料',()=>{
 const raw={...fixture('parcel','a'),area:undefined,coverage:undefined,far:undefined};
 let s=m.add(m.initial(),raw,'manual');
 assert.equal(s.entries[0].pending,true);assert.equal(m.summary(s),null);
 s=add(s,'parcel','b');assert.equal(m.summary(s).area,800);
 const key=s.entries[0].key;s=m.add(s,fixture('parcel','a'),'manual',key);assert.equal(m.summary(s).area,1300);
 assert.throws(()=>m.add(m.initial(),{...raw,area:100},'manual'),/coverage/);
});
test('現有公開價格與臺北分區僅呈現來源，不帶入面積或法定比率',()=>{
 const raw={kind:'parcel',city:'新北市',district:'鶯歌區',section:'工藝段',number:'1',role:'land'};
 let s=m.add(m.initial(),raw,'manual');assert.equal(s.entries[0].publicResult.status,'price_found_only');assert.equal(s.entries[0].area,null);assert.equal(m.summary(s),null);
 s=m.add(s,{...raw,city:'臺北市',district:'中正區',section:'城中段三小段',number:'23'},'manual');
 assert.equal(s.entries[1].publicResult.status,'taipei_zone_reference');assert.equal(s.entries[1].coverage,null);assert.equal(s.entries[1].far,null);
 assert.equal(m.summary(s),null);
 assert.throws(()=>m.add(m.remove(s,s.entries[1].key),{...raw,number:'00010000'},'manual'),/duplicate/);
});

test('兩種識別共用同一編輯器清單，04只一份結果、需求只選一次',()=>{
 assert.equal((page.match(/id="lookup-kind"/g)||[]).length,1);
 assert.equal((page.match(/id="area"/g)||[]).length,1);
 assert.equal((page.match(/id="multi-list"/g)||[]).length,1);
 assert.equal((page.match(/04 免費試算結果/g)||[]).length,1);
 assert.equal((page.match(/id="demand-kind"/g)||[]).length,1);
 assert.doesNotMatch(page,/id="multi-(?:city|district|area|far|coverage|kind|ping|volume|footprint)"/);
 assert.ok(page.indexOf('id="multi-estimate"')<page.indexOf('id="identity-editor"'));
 assert.match(js,/state=m.add\(state,raw,'manual',editKey\)/);
 assert.match(js,/if\(selected\?\.key!==id.key\)save/);
});
