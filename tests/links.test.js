const test=require('node:test');const assert=require('node:assert/strict');const Chooser=require('../map-link-chooser.js');const p={lat:35.17,lng:136.88,name:'名古屋駅'};
test('provider order',()=>{const links=new Chooser({providers:['osm','google']}).getLinks(p);assert.deepEqual(links.map(x=>x.label),['OpenStreetMap','Google Maps']);assert.equal(new URL(links[1].url).searchParams.get('query'),'35.17,136.88');});
test('invalid coordinates',()=>{assert.throws(()=>new Chooser().getLinks({lat:91,lng:0}),RangeError);});
test('custom provider and unsafe URL',()=>{assert.equal(new Chooser({providers:[{label:'Custom',url:()=> 'https://example.com/'}]}).getLinks(p)[0].url,'https://example.com/');assert.throws(()=>new Chooser({providers:[{label:'Bad',url:()=> 'javascript:alert(1)'}]}).getLinks(p));});
