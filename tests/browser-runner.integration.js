'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {runBrowser}=require('./browser-runner');
const {spawnSync}=require('node:child_process');
const viewport={width:1280,height:720};
test('browser failure reaches the child process exit code',()=>{
 const code="require('./tests/browser-runner').runBrowser({viewports:[{width:1280,height:720}],prepare:page=>page.evaluate(()=>{MapLinkChooser.prototype.getLinks=()=>[];})}).catch(error=>{console.error(error.message);process.exitCode=1;})";
 const child=spawnSync(process.execPath,['-e',code],{cwd:require('node:path').join(__dirname,'..'),encoding:'utf8',timeout:20000});
 assert.ifError(child.error);assert.equal(child.status,1);assert.match(child.stderr,/Browser check failed/);
});
test('real browser assertion failure is rejected and a subsequent run succeeds',async()=>{
 await assert.rejects(runBrowser({viewports:[viewport],prepare:page=>page.evaluate(()=>{MapLinkChooser.prototype.getLinks=()=>[];})}),/Browser check failed/);
 await runBrowser({viewports:[viewport]});
});
test('missing completion times out instead of accepting stale success',async()=>{
 await assert.rejects(runBrowser({viewports:[viewport],timeout:1000,prepare:page=>page.evaluate(()=>{
  document.querySelector('#report').textContent=JSON.stringify({checks:[{name:'stale',status:'pass'}]});
  const button=document.querySelector('#run');button.replaceWith(button.cloneNode(true));
 })}),/Timeout/);
});
test('uncaught page error is rejected',async()=>{
 await assert.rejects(runBrowser({viewports:[viewport],prepare:page=>page.evaluate(()=>{
  document.querySelector('#run').addEventListener('click',()=>{throw new Error('Intentional page error');});
 })}),/Intentional page error/);
});
