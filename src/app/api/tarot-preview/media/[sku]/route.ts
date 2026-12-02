import {NextRequest,NextResponse} from 'next/server';
import {checkRateLimit,getRequestIdentity} from '@/lib/security/rate-limit';
import {SANDBOX_COOKIE,SESSION_SECONDS} from '@/lib/sandbox/model';
import {openSandbox,readTarotMedia,writeTarotMedia} from '@/lib/sandbox/store';
import {products,tarotDefaults} from '@/lib/tarot-egypt/content';
import {tarotAllowed,TAROT_ACCESS_COOKIE} from '@/lib/tarot-egypt/access';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'};
const json=(body:object,status=200)=>NextResponse.json(body,{status,headers});
const enabled=(sku:string)=>process.env.MAVVIX_TAROT_PREVIEW==='enabled'&&products.some(p=>p.id===sku);
export async function GET(request:NextRequest,{params}:{params:Promise<{sku:string}>}){
 const {sku}=await params;if(!enabled(sku)||!tarotAllowed(request.headers,request.cookies.get(TAROT_ACCESS_COOKIE)?.value))return json({error:'unknown'},404);
 const image=readTarotMedia(request.cookies.get(SANDBOX_COOKIE)?.value,sku);
 return image?new NextResponse(Buffer.from(image),{headers:{...headers,'Content-Type':'image/webp'}}):json({error:'unknown'},404);
}
export async function POST(request:NextRequest,{params}:{params:Promise<{sku:string}>}){
 const {sku}=await params;if(!enabled(sku)||!tarotAllowed(request.headers,request.cookies.get(TAROT_ACCESS_COOKIE)?.value))return json({error:'unknown'},404);
 const host=request.headers.get('host'),origin=process.env.MAVVIX_SANDBOX_ORIGIN||(host&&request.nextUrl.protocol+'//'+host),site=request.headers.get('sec-fetch-site');
 if(!origin||request.headers.get('origin')!==origin||(site&&site!=='same-origin'))return json({error:'origin'},403);
 if(!checkRateLimit('tarot-media:'+getRequestIdentity(request),30).allowed)return json({error:'rateLimit'},429);
 const mime=request.headers.get('content-type')?.split(';')[0].trim();
 const remove=mime==='application/x-tarot-remove';
 if(!remove&&mime!=='image/webp')return json({error:'invalid'},415);
 let image:Buffer|null=null;
 if(!remove){
  const reader=request.body?.getReader();if(!reader)return json({error:'invalid'},400);
  const chunks:Buffer[]=[];let size=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>150000){await reader.cancel();return json({error:'tooLarge'},413);}chunks.push(Buffer.from(value));}}catch{return json({error:'invalid'},400);}finally{reader.releaseLock();}
  image=Buffer.concat(chunks);if(image.length<16||image.toString('ascii',0,4)!=='RIFF'||image.toString('ascii',8,12)!=='WEBP'||image.readUInt32LE(4)!==image.length-8)return json({error:'invalid'},422);
  // Bound decoding in addition to the byte limit; remove metadata and reject malformed/animated assets.
  try{const sharp=(await import('sharp')).default;const input=sharp(image,{limitInputPixels:2000000,failOn:'error'});const info=await input.metadata();if(info.format!=='webp'||(info.pages??1)!==1)return json({error:'invalid'},422);image=await input.resize({width:900,height:900,fit:'inside',withoutEnlargement:true}).webp({quality:80}).toBuffer();if(image.length>150000)return json({error:'tooLarge'},413);}catch{return json({error:'invalid'},422);}
 }
 const old=request.cookies.get(SANDBOX_COOKIE)?.value;
 const opened=openSandbox(old,'tarot-egypt',tarotDefaults);if(opened.error)return json({error:opened.error},503);
 const result=writeTarotMedia(opened.newToken??old,sku,image);
 const response='error' in result?json(result,409):json(result);
 if(opened.newToken)response.cookies.set(SANDBOX_COOKIE,opened.newToken,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:SESSION_SECONDS,path:'/'});
 return response;
}
