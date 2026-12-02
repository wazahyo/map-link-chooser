'use strict';
const {mkdtemp,mkdir,copyFile,readFile,readdir}=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const root=path.join(__dirname,'..');
const files=['examples/index.html','map-link-chooser.js','map-link-chooser.css'];
async function validate(directory){
 const actual=(await readdir(directory,{recursive:true,withFileTypes:true})).filter(e=>e.isFile()).map(e=>path.relative(directory,path.join(e.parentPath||e.path,e.name)).split(path.sep).join('/')).sort();
 if(JSON.stringify(actual)!==JSON.stringify([...files].sort()))throw new Error('Unexpected Pages files');
 for(const file of files){if(!(await readFile(path.join(directory,file))).equals(await readFile(path.join(root,file))))throw new Error('Pages file differs: '+file);}
 const html=await readFile(path.join(directory,'examples/index.html'),'utf8');
 for(const asset of ['../map-link-chooser.js','../map-link-chooser.css'])if(!html.includes('="'+asset+'"'))throw new Error('Missing relative asset: '+asset);
}
async function prepare(){
 const directory=await mkdtemp(path.join(os.tmpdir(),'map-link-chooser-pages-'));
 await mkdir(path.join(directory,'examples'));
 for(const file of files)await copyFile(path.join(root,file),path.join(directory,file));
 await validate(directory);return directory;
}
if(require.main===module)prepare().then(directory=>console.log(directory)).catch(error=>{console.error(error);process.exitCode=1;});
module.exports={prepare,validate};
