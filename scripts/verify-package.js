'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {mkdtemp,readFile,writeFile,cp,rm,readdir}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const path=require('node:path');
const {createRequire}=require('node:module');
const {runInNewContext}=require('node:vm');
const root=path.join(__dirname,'..');
const expected=['LICENSE','README.en.md','README.md','map-link-chooser.css','map-link-chooser.js','package.json'];

async function validate(directory){
 assert.deepEqual((await readdir(directory)).sort(),expected.slice().sort(),'Unexpected package content');
 for(const file of expected){
  assert.deepEqual(await readFile(path.join(directory,file)),await readFile(path.join(root,file)),`Package differs: ${file}`);
 }
 const manifest=JSON.parse(await readFile(path.join(directory,'package.json'),'utf8'));
 assert.equal(manifest.main,'map-link-chooser.js');
 assert.equal(manifest.style,'map-link-chooser.css');
 assert.equal(manifest.license,'MIT');
 for(const key of ['dependencies','optionalDependencies','peerDependencies'])assert.equal(Object.keys(manifest[key]||{}).length,0,`Unexpected ${key}`);
}

async function verify(){
 const npm=process.env.npm_execpath;
 if(!npm)throw new Error('Run with npm run test:package');
 const directory=await mkdtemp(path.join(tmpdir(),'mlc-package-'));
 const run=(args,cwd,env=process.env)=>execFileSync(process.execPath,args,{cwd,env,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:180000});
 try{
  const packed=JSON.parse(run([npm,'pack','--json','--ignore-scripts','--pack-destination',directory],root))[0];
  assert.deepEqual(packed.files.map(file=>file.path).sort(),expected.slice().sort());
  await writeFile(path.join(directory,'package.json'),JSON.stringify({name:'isolated-consumer',version:'1.0.0',private:true}));
  run([npm,'install','--ignore-scripts','--no-audit','--no-fund','--package-lock=false','--offline',path.join(directory,packed.filename)],directory);
  const manifest=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
  const installed=path.join(directory,'node_modules',manifest.name);
  await validate(installed);
  const css=await readFile(path.join(installed,'map-link-chooser.css'));
  await writeFile(path.join(installed,'map-link-chooser.css'),'broken');
  await assert.rejects(validate(installed),/Package differs/);
  await writeFile(path.join(installed,'map-link-chooser.css'),css);
  await writeFile(path.join(installed,'extra.txt'),'unexpected');
  await assert.rejects(validate(installed),/Unexpected package content/);
  await rm(path.join(installed,'extra.txt'));
  const english=await readFile(path.join(installed,'README.en.md'));
  await rm(path.join(installed,'README.en.md'));
  await assert.rejects(validate(installed),/Unexpected package content/);
  await writeFile(path.join(installed,'README.en.md'),english);
  await validate(installed);
  // Confirm resolution from the consumer rather than from the source checkout.
  const resolved=run(['-p',`require.resolve(${JSON.stringify(manifest.name)})`],directory).trim();
  assert.equal(resolved,path.join(installed,'map-link-chooser.js'));
  // Reuse the full contract suites against installed files, not repository JS/CSS.
  await cp(path.join(root,'tests'),path.join(installed,'tests'),{recursive:true});
  console.log(run(['--test','tests/links.test.js'],installed));
  console.log(run(['tests/browser-runner.js'],installed,{...process.env,NODE_PATH:path.join(root,'node_modules')}));
  const consumerRequire=createRequire(path.join(directory,'package.json'));
  const {chromium}=require('playwright');
  const host=await require(path.join(installed,'tests/browser-runner.js')).serve();
  let browser;
  try{
   browser=await chromium.launch();
   for(const file of ['README.md','README.en.md']){
    const doc=await readFile(path.join(installed,file),'utf8');
    const blocks=Array.from(doc.matchAll(/```(html|js|css)\r?\n([\s\S]*?)```/g));
    assert.equal(blocks.length,4,'Missing documentation examples');
    for(const block of blocks.filter(block=>block[1]==='js'))runInNewContext(block[2],{MapLinkChooser:consumerRequire(manifest.name),require:consumerRequire,console:{log:links=>assert.equal(links.length,4)}});
    const page=await browser.newPage({viewport:{width:375,height:667}});
    try{
     await page.route('**/*',route=>new URL(route.request().url()).origin===host.url?route.continue():route.abort());
     await page.goto(host.url+'/tests/browser.html');
     const html=blocks.find(block=>block[1]==='html')[2].replace('href="map-link-chooser.css"',`href="${host.url}/map-link-chooser.css"`).replace('src="map-link-chooser.js"',`src="${host.url}/map-link-chooser.js"`);
     await page.setContent(html,{waitUntil:'load'});
     await page.addStyleTag({content:blocks.find(block=>block[1]==='css')[2]});
     await page.locator('#map').click();
     await page.locator('dialog').waitFor({state:'visible'});
     assert.equal(await page.locator('.mlc-link').count(),4);
     assert.equal(await page.locator('.mlc-cancel').textContent(),file==='README.md'?'キャンセル':'Cancel');
     assert.equal(await page.locator('dialog').evaluate(element=>getComputedStyle(element).getPropertyValue('--mlc-max-width').trim()),'32rem');
     await page.keyboard.press('Escape');
     await page.locator('dialog').waitFor({state:'detached'});
     assert.equal(await page.evaluate(()=>document.activeElement.id),'map');
     console.log(`${file}: CommonJS and browser/CSS examples passed`);
    }finally{await page.close();}
   }
  }finally{try{if(browser)await browser.close();}finally{await host.close();}}
  console.log(JSON.stringify({name:manifest.name,version:manifest.version,files:packed.files.map(file=>file.path),integrity:packed.integrity,status:'pass'}));
 }finally{
  // Only the directory returned by mkdtemp is removed.
  await rm(directory,{recursive:true,force:true});
 }
}
if(require.main===module)verify().catch(error=>{console.error(error.message);if(error.stdout)console.error(error.stdout);if(error.stderr)console.error(error.stderr);process.exitCode=1;});
module.exports={validate,verify};
