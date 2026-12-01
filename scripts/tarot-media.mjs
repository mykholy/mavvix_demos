import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
const manifest=JSON.parse(await fs.readFile('src/lib/tarot-egypt/reference-photos.json','utf8'));
const dir='public/assets/tarot-egypt/reference';
await fs.mkdir(dir,{recursive:true});
const report=[];
for(const asset of manifest){
 try{
  const url=new URL(asset.url);
  if(url.protocol!=='https:'||url.hostname!=='upload.wikimedia.org'||!/^[-a-z]+$/.test(asset.id))throw Error('invalid source');
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(45000),headers:{'User-Agent':'MavvixMedia/1.0 (https://mavvix.com; curated educational photos)'}});
  if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))throw Error('source '+response.status);
  const stream=response.body.getReader();const chunks=[];let size=0;
  try{for(;;){const {done,value}=await stream.read();if(done)break;size+=value.byteLength;if(size>12*1024*1024){await stream.cancel();throw Error('oversize');}chunks.push(Buffer.from(value));}}finally{stream.releaseLock();}
  const source=Buffer.concat(chunks);
  const image=await sharp(source,{limitInputPixels:30000000}).rotate().resize({width:960,height:960,fit:'inside',withoutEnlargement:true}).webp({quality:83}).toBuffer();
  await fs.writeFile(path.join(dir,asset.id+'.webp'),image);
  report.push({...asset,status:'downloaded',sha256:createHash('sha256').update(image).digest('hex'),bytes:image.length,changes:'Resize, orientation normalization and WebP encoding; same CC BY-SA license'});
 }catch(error){report.push({...asset,status:'unavailable',error:String(error)});}
}
await fs.writeFile(path.join(dir,'credits.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify(report.map(({id,status,bytes,error})=>({id,status,bytes,error})),null,2));
if(report.some(a=>a.status!=='downloaded'))process.exitCode=1;
