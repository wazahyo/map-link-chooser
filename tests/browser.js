'use strict';
// Run in a real browser via tests/browser.html; no package or network dependency.
const points={
 nagoya:{lat:35.1709,lng:136.8815,name:'名古屋駅'},
 sydney:{lat:-33.8688,lng:151.2093,name:'シドニー'},
 newyork:{lat:40.7128,lng:-74.0060,name:'ニューヨーク'},
 buenosaires:{lat:-34.6037,lng:-58.3816,name:'日本語 & #?'}
};
const runButton=document.querySelector('#run');
const openButton=document.querySelector('#open');
const results=document.querySelector('#results');
const summary=document.querySelector('#summary');
const report=document.querySelector('#report');
const allProviders=['google','apple','yahoo','navitime','osm','gsi'];
let manualChooser=null;
const assert=(condition,message)=>{if(!condition)throw new Error(message);};
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const afterClose=(dialog,action)=>new Promise(resolve=>{
 dialog.addEventListener('close',resolve,{once:true});
 action();
});
async function withDialog(options,point,verify){
 const chooser=new MapLinkChooser(options);
 try{
  runButton.focus();
  chooser.open(point);
  await verify(chooser,chooser.dialog);
 }finally{
  if(chooser.dialog?.open)await afterClose(chooser.dialog,()=>chooser.close());
  await nextFrame();
 }
}

runButton.addEventListener('click',async()=>{
 if(runButton.getAttribute('aria-busy')==='true')return;
 if(manualChooser)manualChooser.close();
 document.documentElement.style.removeProperty('--mlc-max-width');
 document.documentElement.style.removeProperty('--mlc-border-radius');
 // Keep the trigger focusable during the tests to check focus restoration.
 runButton.setAttribute('aria-busy','true');
 results.replaceChildren();
 const checks=[];
 const check=async(name,verify)=>{
  const row=document.createElement('li');
  try{
   await verify();checks.push({name,status:'pass'});row.className='pass';row.textContent='PASS: '+name;
  }catch(error){
   checks.push({name,status:'fail',message:error.message});row.className='fail';row.textContent='FAIL: '+name+' — '+error.message;
  }
  results.append(row);
 };
 try{
  assert(typeof HTMLDialogElement!=='undefined'&&typeof HTMLDialogElement.prototype.showModal==='function','Native dialog is required');
  await check('既定4リンク・名称・初期フォーカス・安全な外部リンク属性',()=>withDialog({},points.nagoya,async(chooser,dialog)=>{
   assert(dialog.open&&dialog.matches(':modal'),'Dialog must be modal');
   assert(dialog.getAttribute('aria-label')==='地図アプリで開く','Accessible title');
   assert(dialog.querySelector('.mlc-name').textContent==='名古屋駅','Point name');
   const links=[...dialog.querySelectorAll('a')];
   assert(links.map(link=>link.textContent).join('|')==='Google Maps|Apple Maps|Yahoo!マップ|OpenStreetMap','Default labels and order');
   assert(document.activeElement===links[0],'First link must receive focus');
   for(const link of links){
    assert(link.target==='_blank'&&link.relList.contains('noopener')&&link.relList.contains('noreferrer'),'External link attributes');
   }
  }));
  await check('キャンセルでDOMを除去し、元ボタンへフォーカス復帰',()=>withDialog({},points.nagoya,async(chooser,dialog)=>{
   await afterClose(dialog,()=>dialog.querySelector('button').click());
   assert(!dialog.isConnected&&chooser.dialog===null,'Dialog must be removed');
   assert(document.activeElement===runButton,'Trigger focus must be restored');
  }));
  await check('リンク選択で閉じる（自動検証中の外部遷移は抑止）',()=>withDialog({},points.nagoya,async(chooser,dialog)=>{
   const link=dialog.querySelector('a');
   link.addEventListener('click',event=>event.preventDefault(),{once:true});
   await afterClose(dialog,()=>link.click());
   assert(!dialog.isConnected&&chooser.dialog===null,'Link selection must dismiss');
  }));
  await check('枠内は維持・枠外クリックは閉じる',()=>withDialog({},points.nagoya,async(chooser,dialog)=>{
   const rect=dialog.getBoundingClientRect();
   dialog.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:rect.left+2,clientY:rect.top+2}));
   assert(dialog.open,'Inside click must not dismiss');
   await afterClose(dialog,()=>dialog.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:rect.left-2,clientY:rect.top-2})));
   assert(!dialog.isConnected,'Backdrop click must dismiss');
  }));
  await check('ネイティブcloseイベントでもDOM除去・フォーカス復帰',()=>withDialog({},points.nagoya,async(chooser,dialog)=>{
   await afterClose(dialog,()=>dialog.close());
   assert(!dialog.isConnected&&chooser.dialog===null,'Native close cleanup');
   assert(document.activeElement===runButton,'Native close focus restoration');
  }));
  await check('英語と空一覧・キャンセルの初期フォーカス',()=>withDialog({providers:[],locale:'en'},points.nagoya,async(chooser,dialog)=>{
   assert(dialog.querySelector('h2').textContent==='Open in maps','English title');
   assert(dialog.querySelector('.mlc-list').textContent==='No maps available','Empty state');
   assert(dialog.querySelector('button').textContent==='Cancel','English cancel');
   assert(document.activeElement===dialog.querySelector('button'),'Empty state focus');
  }));
  await check('日本語の空一覧・名称なし',()=>withDialog({providers:[]},{lat:0,lng:0},async(chooser,dialog)=>{
   assert(!dialog.querySelector('.mlc-name'),'Omitted name must not render');
   assert(dialog.querySelector('.mlc-list').textContent==='利用可能な地図がありません','Japanese empty state');
  }));
  await check('名称と独自タイトルをHTMLとして実行しない',()=>{
   const text='<img src=x onerror=alert(1)> 日本語 & #?';
   return withDialog({title:text},{...points.nagoya,name:text},async(chooser,dialog)=>{
    assert(dialog.querySelector('h2').textContent===text,'Literal title');
    assert(dialog.querySelector('.mlc-name').textContent===text,'Literal name');
    assert(!dialog.querySelector('img,script'),'No injected elements');
   });
  });
  await check('全6種の明示指定',()=>withDialog({providers:allProviders},points.nagoya,async(chooser,dialog)=>{
   assert(dialog.querySelectorAll('a').length===6,'All explicit providers remain available');
  }));
  await check('連続open・close再実行・不正入力で既存画面を破壊しない',()=>withDialog({},points.nagoya,async(chooser,first)=>{
   chooser.open(points.sydney);
   await nextFrame();
   const current=chooser.dialog;
   assert(!first.isConnected&&current!==first&&document.querySelectorAll('dialog').length===1,'Repeated open must replace');
   let failed=false;
   try{chooser.open({lat:91,lng:0});}catch(error){failed=error instanceof RangeError;}
   assert(failed&&chooser.dialog===current&&current.open,'Invalid input preserves current dialog');
   await afterClose(current,()=>chooser.close());
   chooser.close();
   assert(document.querySelectorAll('dialog').length===0,'Repeated close must be harmless');
  }));
  await check('CSSの操作サイズ・画面幅・変数上書き',()=>withDialog({},points.nagoya,async(chooser,dialog)=>{
   for(const control of dialog.querySelectorAll('a,button'))assert(control.getBoundingClientRect().height>=44,'44px minimum target');
   assert(dialog.getBoundingClientRect().width<=window.innerWidth-31,'Dialog fits viewport');
   assert(dialog.scrollWidth<=dialog.clientWidth,'Dialog must not overflow horizontally');
   const root=document.documentElement;
   try{
    root.style.setProperty('--mlc-max-width','280px');
    root.style.setProperty('--mlc-border-radius','24px');
    assert(dialog.getBoundingClientRect().width<=280.5,'Custom max width');
    assert(getComputedStyle(dialog).borderTopLeftRadius==='24px','Custom radius');
   }finally{
    root.style.removeProperty('--mlc-max-width');root.style.removeProperty('--mlc-border-radius');
   }
  }));
 }catch(error){
  checks.push({name:'検証環境',status:'fail',message:error.message});
 }finally{
  runButton.removeAttribute('aria-busy');
 }
 const failed=checks.filter(check=>check.status==='fail').length;
 summary.textContent=`${checks.length}件: 成功${checks.length-failed} / 失敗${failed}`;
 report.textContent=JSON.stringify({time:new Date().toISOString(),userAgent:navigator.userAgent,viewport:{width:innerWidth,height:innerHeight},checks,manual:'未実施。実際のキー入力・外部遷移は別途記録する'},null,2);
});

document.querySelector('#point').addEventListener('change',event=>{
 document.querySelector('#name').value=points[event.target.value].name;
});
openButton.addEventListener('click',()=>{
 if(manualChooser)manualChooser.close();
 const scenario=document.querySelector('#scenario').value;
 const options={};
 if(scenario==='english')options.locale='en';
 if(scenario==='empty')options.providers=[];
 if(scenario==='all')options.providers=allProviders;
 if(scenario==='custom')options.title='地図を選択 — カスタム';
 const root=document.documentElement;
 root.style.removeProperty('--mlc-max-width');root.style.removeProperty('--mlc-border-radius');
 if(scenario==='custom'){root.style.setProperty('--mlc-max-width','280px');root.style.setProperty('--mlc-border-radius','24px');}
 manualChooser=new MapLinkChooser(options);
 manualChooser.open({...points[document.querySelector('#point').value],name:document.querySelector('#name').value});
});
