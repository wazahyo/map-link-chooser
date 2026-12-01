(function(root){
'use strict';
const providers = {
 google:{label:'Google Maps',url:({lat,lng})=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(lat+','+lng)},
 apple:{label:'Apple Maps',url:({lat,lng,name})=>'https://maps.apple.com/?ll='+lat+','+lng+'&q='+encodeURIComponent(name||lat+','+lng)},
 yahoo:{label:'Yahoo!マップ',url:({lat,lng})=>'https://map.yahoo.co.jp/?lat='+lat+'&lon='+lng+'&zoom=17'},
 navitime:{label:'NAVITIME',url:({lat,lng})=>'https://www.navitime.co.jp/maps/poi?lat='+lat+'&lon='+lng},
 osm:{label:'OpenStreetMap',url:({lat,lng})=>'https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lng+'#map=17/'+lat+'/'+lng},
 gsi:{label:'地理院地図',url:({lat,lng})=>'https://maps.gsi.go.jp/#17/'+lat+'/'+lng+'/'}
};
function device(){
 const n=root.navigator||{};
 return /iPhone|iPad|iPod/.test(n.userAgent||'') || (n.platform==='MacIntel'&&n.maxTouchPoints>1) ? 'ios' : /Android/i.test(n.userAgent||'')?'android':'desktop';
}
function location(p){
 if(!p||typeof p.lat!=='number'||typeof p.lng!=='number'||!Number.isFinite(p.lat)||!Number.isFinite(p.lng)||Math.abs(p.lat)>90||Math.abs(p.lng)>180) throw new RangeError('Invalid coordinates');
 return {lat:p.lat,lng:p.lng,name:String(p.name??'')};
}
class MapLinkChooser {
 constructor(options={}){
  this.options={providers:['google','apple','yahoo','osm'],locale:'ja',autoDetectDevice:true,...options};
  this.dialog=null;
 }
 getLinks(point){
  const p=location(point);
  return this.options.providers.map(item=>{
   let v=typeof item==='string'?(Object.hasOwn(providers,item)?providers[item]:null):item;
   if(item&&typeof item==='object'&&Object.hasOwn(item,'id')&&typeof item.url!=='function'){
    if(typeof item.id!=='string'||!Object.hasOwn(providers,item.id)||Object.keys(item).some(key=>key!=='id'&&key!=='devices'))throw new TypeError('Invalid built-in provider configuration');
    v=providers[item.id];
    if(Object.hasOwn(item,'devices')&&item.devices!==undefined){
     if(!Array.isArray(item.devices)||Array.from(item.devices).some(value=>!['ios','android','desktop'].includes(value)))throw new TypeError('Invalid provider devices');
     v={...v,devices:item.devices};
    }
   }
   if(!v||typeof v.url!=='function') throw new TypeError('Invalid provider');
   if(this.options.autoDetectDevice&&v.devices&&!v.devices.includes(device()))return null;
   const url=new URL(v.url(p));
   if(url.protocol!=='https:'&&url.protocol!=='http:')throw new TypeError('Only HTTP(S) URLs are supported');
   return {label:String(v.label),url:url.href};
  }).filter(Boolean);
 }
 open(point){
  const p=location(point), links=this.getLinks(p), doc=root.document;
  this.close();
  const previous=doc.activeElement, d=doc.createElement('dialog');
  d.className='map-link-chooser';
  const ja=this.options.locale==='ja';
  const heading=doc.createElement('h2'); heading.className='mlc-title'; heading.textContent=this.options.title||(ja?'地図アプリで開く':'Open in maps');
  d.setAttribute('aria-label',heading.textContent); d.append(heading);
  const name=doc.createElement('p'); name.className='mlc-name'; name.textContent=p.name; if(p.name)d.append(name);
  const list=doc.createElement('div'); list.className='mlc-list';
  for(const link of links){
   const a=doc.createElement('a'); a.className='mlc-link'; a.href=link.url; a.target='_blank'; a.rel='noopener noreferrer'; a.textContent=link.label;
   a.addEventListener('click',()=>this.close()); list.append(a);
  }
  if(!links.length)list.textContent=ja?'利用可能な地図がありません':'No maps available';
  d.append(list);
  const cancel=doc.createElement('button'); cancel.type='button'; cancel.className='mlc-cancel'; cancel.textContent=ja?'キャンセル':'Cancel'; cancel.addEventListener('click',()=>this.close()); d.append(cancel);
  d.addEventListener('close',()=>{d.remove();if(this.dialog===d)this.dialog=null;if(previous?.isConnected)previous.focus();});
  d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)this.close();}});
  doc.body.append(d); this.dialog=d; d.showModal(); (list.querySelector('a')||cancel).focus();
 }
 close(){if(this.dialog){const d=this.dialog;this.dialog=null;d.close();d.remove();}}
}
root.MapLinkChooser=MapLinkChooser;
if(typeof module!=='undefined'&&module.exports)module.exports=MapLinkChooser;
})(globalThis);
