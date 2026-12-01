'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const http=require('node:http');
const {serve,validateReport}=require('./browser-runner');
const expected=['first','second'];
const good=expected.map(name=>({name,status:'pass'}));
test('browser report accepts only the complete ordered successful checks',()=>{
 assert.equal(validateReport(JSON.stringify({checks:good}),expected).checks.length,2);
 const invalid=[null,{}, {checks:[]}, {checks:[good[0]]}, {checks:[...good,good[0]]},
  {checks:[...good].reverse()}, {checks:[good[0],good[0]]},
  {checks:[good[0],{name:'second',status:'fail',message:'intentional'}]},
  {checks:[good[0],{name:'second',status:'skip'}]}, {checks:[good[0],null]}];
 for(const value of invalid)assert.throws(()=>validateReport(JSON.stringify(value),expected));
 assert.throws(()=>validateReport('not json',expected));
 assert.throws(()=>validateReport('{"checks":[]}',[]));
});
const request=url=>new Promise((resolve,reject)=>{
 http.get(url,res=>{res.resume();res.on('end',()=>resolve(res.statusCode));}).on('error',reject);
});
test('test server serves only listed files and closes its listener',async()=>{
 const host=await serve();
 try{
  assert.equal(await request(host.url+'/tests/browser.html'),200);
  assert.equal(await request(host.url+'/map-link-chooser.js'),200);
  for(const pathname of ['/package.json','/AGENTS.md','/../package.json','/toString','/tests/browser.html?other'])assert.equal(await request(host.url+pathname),404);
 }finally{await host.close();}
 await assert.rejects(request(host.url+'/tests/browser.html'));
});
