'use strict';
// Optional local demand category only. Formal intake, consent and verification are not active.
const DemandChoice=(()=>{
 const guides=Object.freeze({
  sale:['想買入或出售土地，先了解區域行情及基本土地條件，再決定是否交易。','地籍面積、使用分區、土地權利及區域市場資料。'],
  joint:['地主與合作方討論共同開發，由專業人員核實可行性與合作方式。','基地範圍、所有權與同意、法定開發條件及合作需求。'],
  commission:['地主保留土地，委託合適專業團隊辦理設計或興建；委託範圍另行約定。','基地、所有權、規劃用途、預算目標及委託範圍。'],
  self:['自有土地自行規劃興建，先了解可行性並安排專業設計與施工。','基地範圍、所有權、建築線、合法使用、興建用途及預算目標。'],
  renewal:['希望研究都市更新途徑，先確認適用範圍與相關權利人意願。','都市計畫與更新範圍、既有建物合法性、土地建物權利及同意條件。'],
  old:['希望研究危老重建途徑，先查既有建築物是否具備法定資格。','既有合法建築物、屋齡或耐震等適用條件、基地範圍及權利人同意。'],
  lease:['保留土地所有權，研究設定地上權或出租等使用方式。','土地權利、法定使用、預期使用目的、期限及既有權利限制。'],
  learn:['尚未決定，先看基本資料、公開行情與規範，再選適合的研究方向。','門牌、地號或建號等基本識別，以及已知的土地或房屋條件。']
 });
 const types=Object.freeze(Object.keys(guides));
 function initial(){return '';}
 function select(kind){
  if(kind!==''&&!types.includes(kind))throw Error('invalid demand');
  return kind;
 }
 function describe(kind){select(kind);return kind?{direction:guides[kind][0],prerequisites:guides[kind][1]}:null;}
 return {initial,select,describe};
})();
if(typeof module!=='undefined')module.exports=DemandChoice;
if(typeof document!=='undefined'&&document.getElementById('demand-kind')){
 const get=id=>document.getElementById(id);
 const kind=get('demand-kind');
 let state=DemandChoice.initial();
 function render(){
  kind.value=state;
  get('demand-status').textContent=state?'已選擇需求（僅本頁），尚未送出或統計。':'尚未選擇需求。';
  const guide=DemandChoice.describe(state);
  get('demand-guide').hidden=!guide;
  get('demand-direction').textContent=guide?guide.direction:'';
  get('demand-prerequisites').textContent=guide?guide.prerequisites:'';
 }
 function clear(){state=DemandChoice.initial();render();}
 kind.addEventListener('change',()=>{state=DemandChoice.select(kind.value);render();});
 get('demand-clear').addEventListener('click',clear);
 get('lookup-clear').addEventListener('click',clear);
 render();
}
