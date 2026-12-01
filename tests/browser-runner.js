'use strict';
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const path=require('node:path');
const root=path.join(__dirname,'..');
const files={
 '/tests/browser.html':['tests/browser.html','text/html; charset=utf-8'],
 '/tests/browser.js':['tests/browser.js','text/javascript; charset=utf-8'],
 '/map-link-chooser.js':['map-link-chooser.js','text/javascript; charset=utf-8'],
 '/map-link-chooser.css':['map-link-chooser.css','text/css; charset=utf-8'],
 '/examples/index.html':['examples/index.html','text/html; charset=utf-8']
};

async function serve(){
 const server=createServer(async(req,res)=>{
  const file=files[req.url];
  if(!Object.hasOwn(files,req.url)||!['GET','HEAD'].includes(req.method)){
   res.writeHead(404);res.end();return;
  }
  try{
   const content=await readFile(path.join(root,file[0]));
   res.writeHead(200,{'Content-Type':file[1],'Cache-Control':'no-store'});
   res.end(req.method==='HEAD'?undefined:content);
  }catch(error){res.writeHead(500);res.end('Test file unavailable');}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 return {url:`http://127.0.0.1:${server.address().port}`,close:()=>new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()))};
}

function validateReport(text,expected){
 const report=JSON.parse(text);
 if(!expected.length||new Set(expected).size!==expected.length)throw new Error('Invalid expected browser checks');
 if(!Array.isArray(report?.checks)||report.checks.length!==expected.length)throw new Error('Missing browser checks');
 for(let i=0;i<expected.length;i++){
  const check=report.checks[i];
  if(check?.name!==expected[i]||check.status!=='pass')throw new Error(`Browser check failed: ${check?.name}: ${check?.message||check?.status}`);
 }
 return report;
}

async function runBrowser({viewports=[{width:1280,height:720},{width:375,height:667}],timeout=60000,prepare}={}){
 const {chromium}=require('playwright');
 const source=await readFile(path.join(__dirname,'browser.js'),'utf8');
 // Keep the existing ordered, literal check names as the completeness contract.
 const expected=Array.from(source.matchAll(/await check\('([^']+)'/g),match=>match[1]);
 const host=await serve();
 let browser;
 try{
  browser=await chromium.launch({timeout});
  for(const viewport of viewports){
   const context=await browser.newContext({viewport});
   try{
    await context.route('**/*',route=>new URL(route.request().url()).origin===host.url?route.continue():route.abort());
    const page=await context.newPage();
    let pageError;
    page.on('pageerror',error=>{pageError=error;});
    page.setDefaultTimeout(timeout);
    await page.goto(host.url+'/tests/browser.html');
    if(prepare)await prepare(page);
    await page.locator('#report').evaluate(element=>{element.textContent='';});
    await page.locator('#run').click();
    await page.waitForFunction(()=>document.querySelector('#report').textContent.trim()!=='',null,{timeout});
    if(pageError)throw pageError;
    const report=validateReport(await page.locator('#report').textContent(),expected);
    console.log(JSON.stringify({viewport,checks:report.checks.length,status:'pass'}));
   }finally{await context.close();}
  }
 }finally{
  try{if(browser)await browser.close();}finally{await host.close();}
 }
}

if(require.main===module){
 // Hard limit also covers startup/cleanup and unexpected pending operations.
 const deadline=setTimeout(()=>{console.error('Browser runner exceeded 180 seconds');process.exit(1);},180000);
 runBrowser().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>clearTimeout(deadline));
}
module.exports={serve,validateReport,runBrowser};
