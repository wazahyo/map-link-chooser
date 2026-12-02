'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve}=require('./browser-runner');

test('demo input, settings, themes, recovery and keyboard work at three widths',{timeout:180000},async()=>{
 const host=await serve();let browser;
 try{
  browser=await chromium.launch();
  for(const viewport of [{width:1280,height:720},{width:375,height:667},{width:320,height:480}]){
   const context=await browser.newContext({viewport});
   try{
    await context.route('**/*',route=>new URL(route.request().url()).origin===host.url?route.continue():route.abort());
    const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));page.setDefaultTimeout(5000);
    await page.goto(host.url+'/examples/index.html');
    const open=()=>page.locator('#open').click();
    const cancel=async()=>{await page.locator('.mlc-cancel').click();await page.locator('dialog').waitFor({state:'detached'});};
    await open();assert.equal(await page.locator('.mlc-link').count(),4);await page.keyboard.press('Escape');
    assert.equal(await page.locator('#open').evaluate(e=>e===document.activeElement),true);
    await page.locator('[data-id=osm] button').first().click();
    await open();assert.deepEqual(await page.locator('.mlc-link').allTextContents(),['Google Maps','Apple Maps','OpenStreetMap','Yahoo!マップ']);await cancel();
    for(const input of await page.locator('#providers input').all())await input.uncheck();
    await open();assert.equal(await page.locator('.mlc-link').count(),0);assert.match(await page.locator('.mlc-list').textContent(),/利用可能/);await cancel();
    for(const input of await page.locator('#providers input').all())await input.check();
    await open();assert.equal(await page.locator('.mlc-link').count(),6);await cancel();
    await page.locator('[value=dark]').check();await open();
    assert.equal(await page.locator('dialog').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(21, 34, 56)');await cancel();
    await page.locator('[value=default]').check();await open();
    assert.equal(await page.locator('dialog').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');await cancel();
    for(const lat of [-90,0,90])for(const lng of [-180,0,180]){
     await page.locator('#lat').fill(String(lat));await page.locator('#lng').fill(String(lng));await open();
     const url=new URL(await page.locator('.mlc-link').first().getAttribute('href'));assert.equal(url.searchParams.get('query'),lat+','+lng);await cancel();
    }
    for(const [lat,lng] of [['','0'],['0',''],['90.00001','0'],['0','-180.00001']]){
     await page.locator('#lat').fill(lat);await page.locator('#lng').fill(lng);await page.locator('#lat').press('ControlOrMeta+A');await page.locator('#lat').press('Backspace');if(lat)await page.locator('#lat').pressSequentially(lat);await open();assert.equal(await page.locator('dialog').count(),0,JSON.stringify({lat,lng,actualLat:await page.locator('#lat').inputValue(),actualLng:await page.locator('#lng').inputValue()}));assert.match(await page.locator('#error').textContent(),/数値/);
    }
    for(const [lat,lng] of [[-33.8688,151.2093],[40.7128,-74.006]]){
     await page.locator('#lat').fill(String(lat));await page.locator('#lng').fill(String(lng));
     await page.locator('#name').fill('<script>alert(1)</script> & #?');await open();
     assert.equal(await page.locator('.mlc-name').textContent(),'<script>alert(1)</script> & #?');assert.equal(await page.locator('#error').textContent(),'');await cancel();
    }
    await page.locator('#name').fill('x'.repeat(10000));await open();assert.equal(await page.locator('.mlc-name').textContent(),'x'.repeat(10000));await cancel();
    await page.locator('[type=reset]').click();assert.equal(await page.locator('#lat').inputValue(),'35.1709');assert.equal(await page.locator('#name').inputValue(),'名古屋駅');
    assert.equal(await page.locator('#providers input:checked').count(),4);assert.equal(await page.locator('[value=default]').isChecked(),true);
    await page.locator('[data-id=apple] button').first().focus();await page.keyboard.press('Enter');assert.equal(await page.locator('.provider').first().getAttribute('data-id'),'apple');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);
    console.log(JSON.stringify({viewport,status:'pass'}));
   }finally{await context.close();}
  }
 }finally{try{if(browser)await browser.close();}finally{await host.close();}}
});
