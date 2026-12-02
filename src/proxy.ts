import {NextRequest,NextResponse} from 'next/server';
import {tarotAccessReady,tarotBasicValid,tarotCookieValid,issueTarotCookie,TAROT_ACCESS_COOKIE,TAROT_ACCESS_SECONDS} from '@/lib/tarot-egypt/access';
import {checkRateLimit,getRequestIdentity} from '@/lib/security/rate-limit';
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow, noarchive'};
export function proxy(request:NextRequest){
 if(process.env.MAVVIX_TAROT_LIVE==='enabled'){
  const path=request.nextUrl.pathname,match=path.match(/^\/(ar|en)\/(preview|studio)\/tarot-egypt(\/.*)?$/);
  if(match){const url=request.nextUrl.clone();url.pathname='/'+match[1]+'/tarot-egypt'+(match[2]==='studio'?'/admin':match[3]??'');return NextResponse.redirect(url,307);}
  return new NextResponse('Not found',{status:404,headers});
 }
 if(!tarotAccessReady())return new NextResponse('Not found',{status:404,headers});
 const token=request.cookies.get(TAROT_ACCESS_COOKIE)?.value;
 const validCookie=tarotCookieValid(token);
 if(!validCookie&&!tarotBasicValid(request.headers)){
  if(request.headers.has('authorization')&&!checkRateLimit('tarot-access:'+getRequestIdentity(request),10).allowed)return new NextResponse('Too many attempts',{status:429,headers});
  return new NextResponse('Private preview / معاينة خاصة',{status:401,headers:{...headers,'WWW-Authenticate':'Basic realm="Tarot Egypt private preview", charset="UTF-8"'}});
 }
 const response=NextResponse.next();
 for(const [key,value] of Object.entries(headers))response.headers.set(key,value);
 if(!validCookie)response.cookies.set(TAROT_ACCESS_COOKIE,issueTarotCookie(),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',maxAge:TAROT_ACCESS_SECONDS,path:'/'});
 return response;
}
export const config={matcher:['/ar/preview/tarot-egypt/:path*','/en/preview/tarot-egypt/:path*','/ar/studio/tarot-egypt/:path*','/en/studio/tarot-egypt/:path*','/api/tarot-preview/:path*','/api/sandbox/tarot-egypt']};
