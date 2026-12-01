const test=require('node:test');const assert=require('node:assert/strict');const Chooser=require('../map-link-chooser.js');const p={lat:35.17,lng:136.88,name:'名古屋駅'};
test('provider order',()=>{const links=new Chooser({providers:['osm','google']}).getLinks(p);assert.deepEqual(links.map(x=>x.label),['OpenStreetMap','Google Maps']);assert.equal(new URL(links[1].url).searchParams.get('query'),'35.17,136.88');});
test('invalid coordinates',()=>{assert.throws(()=>new Chooser().getLinks({lat:91,lng:0}),RangeError);});
test('custom provider and unsafe URL',()=>{assert.equal(new Chooser({providers:[{label:'Custom',url:()=> 'https://example.com/'}]}).getLinks(p)[0].url,'https://example.com/');assert.throws(()=>new Chooser({providers:[{label:'Bad',url:()=> 'javascript:alert(1)'}]}).getLinks(p));});

// URL contracts and evidence: docs/specs/1/url-verification.md.
// These tests do not assert that external services render every valid coordinate.
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const source=readFileSync(require.resolve('../map-link-chooser.js'),'utf8');
const ids=['google','apple','yahoo','navitime','osm','gsi'];
const hosts=['www.google.com','maps.apple.com','map.yahoo.co.jp','www.navitime.co.jp','www.openstreetmap.org','maps.gsi.go.jp'];
const points=[
 {lat:35.1709,lng:136.8815,name:'名古屋駅'},
 {lat:-33.8688,lng:151.2093,name:'シドニー'},
 {lat:40.7128,lng:-74.0060,name:'ニューヨーク'},
 {lat:-34.6037,lng:-58.3816,name:'日本語 & #?'}
];

test('built-in references preserve all built-in labels and URLs',()=>{
 const options=Object.freeze({providers:Object.freeze(ids.map(id=>Object.freeze({id})))});
 assert.deepEqual(new Chooser(options).getLinks(p),new Chooser({providers:ids}).getLinks(p));
 assert.deepEqual(new Chooser({providers:[{id:'google',devices:undefined}]}).getLinks(p),new Chooser({providers:['google']}).getLinks(p));
});

test('built-in device overrides work independently on each device',()=>{
 for(const [navigator,expected] of [[{userAgent:'iPhone'},'ios'],[{userAgent:'Android'},'android'],[{},'desktop'],[{platform:'MacIntel',maxTouchPoints:5},'ios']]){
  const context={URL,navigator};runInNewContext(source,context);
  const configured=['ios','android','desktop'].map(device=>({id:'google',devices:[device]}));
  const links=new context.MapLinkChooser({providers:configured}).getLinks(p);
  assert.equal(links.length,1);
  assert.equal(links[0].url,new Chooser({providers:['google']}).getLinks(p)[0].url);
  const chooser=new context.MapLinkChooser({providers:[{id:'apple',devices:[expected]}]});
  assert.equal(chooser.getLinks(p).length,1);
  assert.equal(new context.MapLinkChooser({providers:[{id:'apple',devices:['ios','android','desktop'].filter(device=>device!==expected)}]}).getLinks(p).length,0);
 }
});

test('mixed configurations preserve order, duplicates and custom provider semantics',()=>{
 const custom={id:'not-a-built-in',label:42,devices:['ios'],url:()=> 'http://example.com/'};
 const links=new Chooser({providers:[{id:'osm'},'google',{id:'google'},custom],autoDetectDevice:false}).getLinks(p);
 assert.deepEqual(links.map(link=>link.label),['OpenStreetMap','Google Maps','Google Maps','42']);
 assert.equal(links[1].url,links[2].url);assert.equal(links[3].url,'http://example.com/');
});

test('empty device overrides filter out built-ins unless detection is disabled',()=>{
 const providers=[{id:'google',devices:[]}];
 assert.deepEqual(new Chooser({providers}).getLinks(p),[]);
 assert.equal(new Chooser({providers,autoDetectDevice:false}).getLinks(p).length,1);
});

test('invalid new configurations fail at link generation even with filtering disabled',()=>{
 for(const reference of [{id:'unknown'},{id:'__proto__'},{id:'toString'},{id:null},{id:1},{id:'google',label:'Override'},{id:'google',url:'https://example.com/'},{id:'google',extra:true}]){
  const chooser=new Chooser({providers:[reference]});
  assert.throws(()=>chooser.getLinks(p),{name:'TypeError',message:'Invalid built-in provider configuration'});
 }
 for(const devices of [null,'ios',{},[null],['unknown'],['IOS'],Array(1)]){
  for(const autoDetectDevice of [true,false]){
   const chooser=new Chooser({providers:[{id:'google',devices}],autoDetectDevice});
   assert.throws(()=>chooser.getLinks(p),{name:'TypeError',message:'Invalid provider devices'});
  }
 }
});

test('overrides do not mutate shared built-ins or freeze caller settings',()=>{
 const reference=Object.freeze({id:'google',devices:Object.freeze([])});
 assert.deepEqual(new Chooser({providers:[reference]}).getLinks(p),[]);
 assert.equal(new Chooser({providers:['google']}).getLinks(p).length,1);
 const mutable={id:'google',devices:[]};const chooser=new Chooser({providers:[mutable]});
 assert.equal(chooser.getLinks(p).length,0);
 mutable.devices.push('ios','android','desktop');assert.equal(chooser.getLinks(p).length,1);
 chooser.options.providers=['apple'];assert.equal(chooser.getLinks(p)[0].label,'Apple Maps');
});

test('legacy filtered URL functions are not invoked and exceptions still propagate',()=>{
 let calls=0;const failure=new Error('Custom error');
 const provider={label:'Custom',devices:[],url:()=>{calls++;throw failure;}};
 assert.deepEqual(new Chooser({providers:[provider]}).getLinks(p),[]);assert.equal(calls,0);
 assert.throws(()=>new Chooser({providers:[provider],autoDetectDevice:false}).getLinks(p),error=>error===failure);
});

for(const point of points){
 test(`built-in coordinate serialization ${point.lat},${point.lng}`,()=>{
  const links=new Chooser({providers:ids}).getLinks(point);
  assert.equal(links.length,6);
  const urls=links.map(link=>new URL(link.url));
  urls.forEach((url,i)=>{assert.equal(url.protocol,'https:');assert.equal(url.hostname,hosts[i]);});
  const [google,apple,yahoo,navitime,osm,gsi]=urls;
  assert.equal(google.pathname,'/maps/search/');
  assert.equal(google.searchParams.get('api'),'1');
  assert.equal(google.searchParams.get('query'),`${point.lat},${point.lng}`);
  assert.equal(apple.searchParams.get('ll'),`${point.lat},${point.lng}`);
  assert.equal(apple.searchParams.get('q'),point.name);
  assert.equal(yahoo.pathname,'/');
  assert.equal(yahoo.searchParams.get('zoom'),'17');
  assert.equal(navitime.pathname,'/maps/poi');
  for(const url of [yahoo,navitime]){
   assert.equal(Number(url.searchParams.get('lat')),point.lat);
   assert.equal(Number(url.searchParams.get('lon')),point.lng);
  }
  assert.equal(Number(osm.searchParams.get('mlat')),point.lat);
  assert.equal(Number(osm.searchParams.get('mlon')),point.lng);
  assert.deepEqual(osm.hash.slice(1).split('/'),['map=17',String(point.lat),String(point.lng)]);
  assert.deepEqual(gsi.hash.slice(1).split('/'),['17',String(point.lat),String(point.lng),'']);
 });
}

test('default IDs and custom order remain available',()=>{
 const chooser=new Chooser();
 assert.deepEqual(chooser.options.providers,['google','apple','yahoo','osm']);
 assert.deepEqual(chooser.getLinks(p).map(link=>link.label),['Google Maps','Apple Maps','Yahoo!マップ','OpenStreetMap']);
 for(const id of ids){assert.equal(new Chooser({providers:[id]}).getLinks(p).length,1);}
 const reversed=[...ids].reverse();
 assert.deepEqual(new Chooser({providers:reversed}).getLinks(p).map(link=>link.label),new Chooser({providers:ids}).getLinks(p).map(link=>link.label).reverse());
 assert.deepEqual(new Chooser({providers:[]}).getLinks(p),[]);
});

test('names round-trip without adding URL parameters or fragments',()=>{
 for(const name of ['名古屋駅','日本語 & #?','<script>alert(1)</script>','',undefined,0]){
  const point={...p,name};
  const links=new Chooser({providers:ids}).getLinks(point);
  const apple=new URL(links[1].url);
  assert.equal(apple.searchParams.get('q'),String(name??'')||`${p.lat},${p.lng}`);
  assert.deepEqual([...apple.searchParams.keys()],['ll','q']);
  assert.equal(apple.hash,'');
  for(const i of [0,2,3,4,5]){
   assert.equal(links[i].url,new Chooser({providers:ids}).getLinks(p)[i].url);
  }
 }
});

test('coordinate boundaries are accepted without mutating input',()=>{
 for(const lat of [-90,0,90])for(const lng of [-180,0,180]){
  const point=Object.freeze({lat,lng});
  assert.equal(new Chooser({providers:ids}).getLinks(point).length,6);
  assert.equal(new Chooser().getLinks(point).length,4);
 }
});

test('invalid coordinate inputs fail before provider execution',()=>{
 let calls=0;
 const chooser=new Chooser({providers:[{label:'Custom',url:()=>{calls++;return 'https://example.com/';}}]});
 const invalid=[undefined,null,{}, {lat:0}, {lng:0}];
 for(const value of ['0',null,undefined,NaN,Infinity,-Infinity]){
  invalid.push({lat:value,lng:0},{lat:0,lng:value});
 }
 for(const lat of [-90.00001,90.00001])invalid.push({lat,lng:0});
 for(const lng of [-180.00001,180.00001])invalid.push({lat:0,lng});
 for(const point of invalid)assert.throws(()=>chooser.getLinks(point),{name:'RangeError',message:'Invalid coordinates'});
 assert.equal(calls,0);
});

test('unknown providers, invalid URLs and unsafe protocols fail',()=>{
 for(const provider of ['unknown','toString','__proto__',null,{}, {url:'https://example.com/'}]){
  assert.throws(()=>new Chooser({providers:[provider]}).getLinks(p),{name:'TypeError',message:'Invalid provider'});
 }
 for(const url of ['javascript:alert(1)','data:text/html,hello','file:///tmp/map','ftp://example.com/']){
  assert.throws(()=>new Chooser({providers:[{url:()=>url}]}).getLinks(p),{name:'TypeError',message:'Only HTTP(S) URLs are supported'});
 }
 assert.throws(()=>new Chooser({providers:[{url:()=>'/relative'}]}).getLinks(p),TypeError);
 const failure=new Error('Provider failure');
 assert.throws(()=>new Chooser({providers:[{url:()=>{throw failure;}}]}).getLinks(p),error=>error===failure);
});

test('custom HTTP(S) providers receive normalized coordinates and name',()=>{
 let received;
 const point=Object.freeze({lat:0,lng:-180,name:123});
 const links=new Chooser({providers:[{label:42,url:input=>{received=input;return 'http://example.com';}}]}).getLinks(point);
 assert.deepEqual(received,{lat:0,lng:-180,name:'123'});
 assert.deepEqual(links,[{label:'42',url:'http://example.com/'}]);
});

test('browser global export and device filtering work without CommonJS',()=>{
 const cases=[
  [{userAgent:'iPhone'},'ios'],
  [{userAgent:'iPad'},'ios'],
  [{userAgent:'iPod'},'ios'],
  [{userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:5},'ios'],
  [{userAgent:'Mozilla/5.0 Android'},'android'],
  [{userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:0},'desktop'],
  [undefined,'desktop']
 ];
 for(const [navigator,expected] of cases){
  const context={URL,navigator};
  runInNewContext(source,context);
  assert.equal(typeof context.MapLinkChooser,'function');
  const custom=['ios','android','desktop'].map(label=>({label,devices:[label],url:()=> 'https://example.com/'}));
  const chooser=new context.MapLinkChooser({providers:custom});
  assert.deepEqual(Array.from(chooser.getLinks(p),link=>link.label),[expected]);
  const unfiltered=new context.MapLinkChooser({providers:custom,autoDetectDevice:false});
  assert.equal(unfiltered.getLinks(p).length,3);
  assert.equal(new context.MapLinkChooser().getLinks(p).length,4);
  assert.equal(new context.MapLinkChooser({providers:ids}).getLinks(p).length,6);
 }
});
