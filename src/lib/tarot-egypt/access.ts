import {createHash,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
export const TAROT_ACCESS_COOKIE='mavvix_tarot_access';
export const TAROT_ACCESS_SECONDS=8*60*60;
function secret(){const value=process.env.MAVVIX_TAROT_PREVIEW_PASSWORD;return value&&value.length>=24&&value.length<=512?value:null;}
export function tarotAccessReady(){return process.env.MAVVIX_TAROT_PREVIEW==='enabled'&&!!secret();}
function equal(a:string,b:string){return timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());}
function signature(payload:string,key:string){return createHmac('sha256',key).update('tarot-preview-v1:'+payload).digest('base64url');}
export function tarotCookieValid(token:string|undefined,now=Date.now()){
 const key=secret();if(!key||!token||token.length>200)return false;
 const parts=token.split('.');if(parts.length!==3)return false;
 const [expiry,nonce,mac]=parts;
 const exp=Number(expiry);if(!/^\d{10,13}$/.test(expiry)||!Number.isSafeInteger(exp)||exp<=now||exp>now+TAROT_ACCESS_SECONDS*1000||!(/^[A-Za-z0-9_-]{24}$/.test(nonce)))return false;
 return equal(mac,signature(expiry+'.'+nonce,key));
}
export function tarotBasicValid(headers:Headers){
 const key=secret(),header=headers.get('authorization');
 if(!key||!header||header.length>1000||!header.startsWith('Basic '))return false;
 try{return equal(Buffer.from(header.slice(6),'base64').toString('utf8'),'tarot:'+key);}catch{return false;}
}
export function tarotAllowed(headers:Headers,token:string|undefined){return tarotAccessReady()&&(tarotCookieValid(token)||tarotBasicValid(headers));}
export function issueTarotCookie(){const key=secret();if(!key)throw Error('Preview access is not configured');const payload=String(Date.now()+TAROT_ACCESS_SECONDS*1000)+'.'+randomBytes(18).toString('base64url');return payload+'.'+signature(payload,key);}
