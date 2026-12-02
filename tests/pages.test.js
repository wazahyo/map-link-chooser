'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {writeFile,unlink,rm}=require('node:fs/promises');const path=require('node:path');
const {prepare,validate}=require('../scripts/prepare-pages');
test('Pages contains only current demo assets and rejects extra, changed and missing files',async()=>{
 const directory=await prepare();
 try{
  await validate(directory);
  await writeFile(path.join(directory,'extra.txt'),'extra');await assert.rejects(validate(directory),/Unexpected/);await unlink(path.join(directory,'extra.txt'));
  await writeFile(path.join(directory,'map-link-chooser.css'),'changed');await assert.rejects(validate(directory),/differs/);
  await unlink(path.join(directory,'map-link-chooser.css'));await assert.rejects(validate(directory),/Unexpected/);
 }finally{await rm(directory,{recursive:true,force:true});}
});
