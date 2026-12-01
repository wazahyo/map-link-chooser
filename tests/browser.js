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
  await check('組み込み参照と端末条件がgetLinksと画面で一致する',()=>withDialog({providers:[{id:'google',devices:[]},{id:'apple'},'osm',{label:'Custom',url:()=> 'https://example.com/'}]},points.nagoya,async(chooser,dialog)=>{
   const actual=[...dialog.querySelectorAll('a')].map(link=>({label:link.textContent,url:link.href}));
   assert(JSON.stringify(actual)===JSON.stringify(chooser.getLinks(points.nagoya)),'UI must match resolved links');
   assert(actual.map(link=>link.label).join('|')==='Apple Maps|OpenStreetMap|Custom','Mixed configuration order and filtering');
  }));
  await check('組み込みの空条件も端末判定無効なら表示する',()=>withDialog({providers:[{id:'google',devices:[]},{id:'google'}],autoDetectDevice:false},points.nagoya,async(chooser,dialog)=>{
   assert(dialog.querySelectorAll('a').length===2,'Disabled filtering preserves duplicate references');
  }));
  await check('新形式の設定エラーは既存dialogを維持する',()=>withDialog({},points.nagoya,async(chooser,dialog)=>{
   chooser.options.providers=[{id:'google',devices:['unknown']}];
   let failed=false;try{chooser.open(points.nagoya);}catch(error){failed=error instanceof TypeError&&error.message==='Invalid provider devices';}
   assert(failed&&chooser.dialog===dialog&&dialog.open,'Configuration failure preserves the current dialog');
  }));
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
  await check('再open後も元ボタンへ復帰し、旧イベントが新しい表示を壊さない',()=>withDialog({},points.nagoya,async(chooser)=>{
   for(let i=0;i<20;i++)chooser.open(points.sydney);
   await nextFrame();
   const dialog=chooser.dialog;
   assert(dialog.open&&document.activeElement===dialog.querySelector('a'),'Latest dialog retains focus');
   assert(document.querySelectorAll('dialog').length===1,'Only the latest dialog remains');
   await afterClose(dialog,()=>chooser.close());
   assert(document.activeElement===runButton,'Original trigger receives focus after repeated open');
  }));
  await check('複数インスタンスを独立して開き、前面終了後に背面へ戻る',()=>withDialog({},points.nagoya,async(first,back)=>{
   const second=new MapLinkChooser();
   const origin=back.querySelector('a');
   try{
    second.open(points.sydney);
    const front=second.dialog;
    assert(back.open&&front.open&&first.dialog===back,'Opening a second instance preserves the first');
    await afterClose(front,()=>second.close());
    assert(first.dialog===back&&back.isConnected&&back.open,'Closing one preserves the other');
    assert(document.activeElement===origin,'Return to the previous modal');
   }finally{if(second.dialog?.open)await afterClose(second.dialog,()=>second.close());}
  }));
  await check('背面インスタンスを閉じても前面のフォーカスを奪わない',()=>withDialog({},points.nagoya,async(first,back)=>{
   const second=new MapLinkChooser();
   try{
    second.open(points.sydney);
    const front=second.dialog;
    await afterClose(back,()=>first.close());
    assert(second.dialog===front&&front.open,'Front instance stays open');
    assert(front.contains(document.activeElement),'Front instance keeps focus');
   }finally{if(second.dialog?.open)await afterClose(second.dialog,()=>second.close());}
  }));
  await check('復帰元が削除・無効化されても終了処理が残らない',async()=>{
   for(const mode of ['removed','disabled']){
    const trigger=document.createElement('button');trigger.textContent='Temporary trigger';document.body.append(trigger);trigger.focus();
    const chooser=new MapLinkChooser();
    try{
     chooser.open(points.nagoya);const dialog=chooser.dialog;
     if(mode==='removed')trigger.remove();else trigger.disabled=true;
     await afterClose(dialog,()=>chooser.close());
     assert(!dialog.isConnected&&chooser.dialog===null,'Cleanup is independent of trigger availability');
    }finally{if(chooser.dialog?.open)await afterClose(chooser.dialog,()=>chooser.close());trigger.remove();}
   }
  });
  await check('長い名称・タイトル・ラベルを省略せず折り返す',async()=>{
   for(const length of [1,100,1000,10000])for(const character of ['長','W']){
    const text=character.repeat(length);
    await withDialog({title:text,providers:[{label:text,url:()=> 'https://example.com/'}]},{...points.nagoya,name:text},async(chooser,dialog)=>{
     assert(dialog.querySelector('h2').textContent===text&&dialog.querySelector('.mlc-name').textContent===text&&dialog.querySelector('a').textContent===text,'Text must not be truncated');
     assert(dialog.scrollWidth<=dialog.clientWidth,'Long strings must not cause horizontal overflow');
     dialog.querySelector('button').scrollIntoView();
     const button=dialog.querySelector('button').getBoundingClientRect(),box=dialog.getBoundingClientRect();
     assert(button.top>=box.top&&button.bottom<=box.bottom,'Cancel must be reachable by scrolling');
    });
   }
  });
  await check('多数リンクでも最後のリンクとキャンセルに到達できる',()=>withDialog({providers:Array.from({length:100},(_,i)=>({label:'Map '+i,url:()=> 'https://example.com/'}))},points.nagoya,async(chooser,dialog)=>{
   const links=dialog.querySelectorAll('a');assert(links.length===100,'No implicit provider count limit');
   links[99].focus();links[99].scrollIntoView();assert(document.activeElement===links[99],'Last link receives focus');
   dialog.querySelector('button').scrollIntoView();
   const button=dialog.querySelector('button').getBoundingClientRect(),box=dialog.getBoundingClientRect();
   assert(button.top>=box.top&&button.bottom<=box.bottom,'Cancel remains reachable');
  }));
  await check('全CSS変数と外部クラス上書きを維持',()=>withDialog({},points.nagoya,async(chooser,dialog)=>{
   const style=document.createElement('style');
   style.textContent='.map-link-chooser{--mlc-background:rgb(1,2,3);--mlc-color:rgb(240,241,242);--mlc-border-color:rgb(30,40,50);--mlc-border-radius:20px;--mlc-max-width:250px;--mlc-font-size:18px;--mlc-accent-color:rgb(50,60,70);--mlc-hover:rgb(70,80,90);--mlc-backdrop:rgba(0,0,0,.7)}.map-link-chooser .mlc-title{letter-spacing:2px}.map-link-chooser .mlc-name{font-weight:700}.map-link-chooser .mlc-list{gap:12px}.map-link-chooser .mlc-link{padding-left:18px}.map-link-chooser .mlc-cancel{font-weight:700}';
   document.head.append(style);
   try{
    const computed=getComputedStyle(dialog);
    assert(computed.backgroundColor==='rgb(1, 2, 3)'&&computed.color==='rgb(240, 241, 242)'&&computed.borderTopColor==='rgb(30, 40, 50)','Theme colors');
    assert(computed.borderTopLeftRadius==='20px'&&computed.fontSize==='18px'&&dialog.getBoundingClientRect().width<=250.5,'Theme dimensions');
    assert(getComputedStyle(dialog,'::backdrop').backgroundColor==='rgba(0, 0, 0, 0.7)','Backdrop variable');
    assert(computed.getPropertyValue('--mlc-accent-color').trim()==='rgb(50,60,70)'&&computed.getPropertyValue('--mlc-hover').trim()==='rgb(70,80,90)','Interaction color variables');
    assert(getComputedStyle(dialog.querySelector('.mlc-title')).letterSpacing==='2px'&&getComputedStyle(dialog.querySelector('.mlc-name')).fontWeight==='700','Title and name classes');
    assert(getComputedStyle(dialog.querySelector('.mlc-list')).gap==='12px'&&getComputedStyle(dialog.querySelector('.mlc-link')).paddingLeft==='18px'&&getComputedStyle(dialog.querySelector('.mlc-cancel')).fontWeight==='700','List, link and cancel classes');
   }finally{style.remove();}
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
 if(scenario==='devices')options.providers=[{id:'apple',devices:['ios']},'google'];
 if(scenario==='custom')options.title='地図を選択 — カスタム';
 const root=document.documentElement;
 root.style.removeProperty('--mlc-max-width');root.style.removeProperty('--mlc-border-radius');
 if(scenario==='custom'){root.style.setProperty('--mlc-max-width','280px');root.style.setProperty('--mlc-border-radius','24px');}
 manualChooser=new MapLinkChooser(options);
 manualChooser.open({...points[document.querySelector('#point').value],name:document.querySelector('#name').value});
});
