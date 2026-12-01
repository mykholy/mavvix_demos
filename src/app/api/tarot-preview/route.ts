import {NextRequest,NextResponse} from 'next/server';
import {checkRateLimit,getRequestIdentity} from '@/lib/security/rate-limit';
import {SANDBOX_COOKIE,SESSION_SECONDS} from '@/lib/sandbox/model';
import {openSandbox,mutateTarotCommerce} from '@/lib/sandbox/store';
import {tarotDefaults} from '@/lib/tarot-egypt/content';
import {actionSchema} from '@/lib/tarot-egypt/commerce';
import {tarotAllowed,TAROT_ACCESS_COOKIE} from '@/lib/tarot-egypt/access';
export const runtime='nodejs';
const json=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}});
export async function POST(request:NextRequest){
 if(!tarotAllowed(request.headers,request.cookies.get(TAROT_ACCESS_COOKIE)?.value))return json({error:'unknown'},404);
 const host=request.headers.get('host'),origin=process.env.MAVVIX_SANDBOX_ORIGIN||(host&&request.nextUrl.protocol+'//'+host),site=request.headers.get('sec-fetch-site');
 if(!origin||request.headers.get('origin')!==origin||(site&&site!=='same-origin'))return json({error:'origin'},403);
 if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return json({error:'invalid'},415);
 if(!checkRateLimit('tarot:'+getRequestIdentity(request),60).allowed)return json({error:'rateLimit'},429);
 const reader=request.body?.getReader();if(!reader)return json({error:'invalid'},400);
 let bytes=0,body='';const decoder=new TextDecoder('utf-8',{fatal:true});
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>160000){await reader.cancel();return json({error:'tooLarge'},413);}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();}catch{return json({error:'invalid'},400);}finally{reader.releaseLock();}
 let raw:unknown;try{raw=JSON.parse(body);}catch{return json({error:'invalid'},400);}
 const parsed=actionSchema.safeParse(raw);if(!parsed.success)return json({error:'invalid'},422);
 const old=request.cookies.get(SANDBOX_COOKIE)?.value;
 const opened=openSandbox(old,'tarot-egypt',tarotDefaults);if(opened.error)return json({error:opened.error},503);
 const token=opened.newToken??old;
 const result=mutateTarotCommerce(token,parsed.data);
 const response='error' in result?json(result,result.error==='expired'?401:409):json(result);
 if(opened.newToken)response.cookies.set(SANDBOX_COOKIE,opened.newToken,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:SESSION_SECONDS,path:'/'});
 return response;
}
