import {z} from 'zod';
import {products, type Lang} from './content';
const localized=z.strictObject({ar:z.string().trim().min(1).max(100),en:z.string().trim().min(1).max(100)});
const price=z.number().int().min(0).max(100000);
const hex=z.string().regex(/^#[0-9a-f]{6}$/i);
function luminance(hex:string){const channels=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4);return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;}
export const defaultFeaturedSkus=['TE-001','TE-010','TE-014','TE-024'];
export const slots=['10:00','12:00','14:00','16:00','18:00'] as const;
const media=z.string().max(70000).refine(value=>{if(value==='')return true;if(!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(value))return false;try{const data=atob(value.slice('data:image/webp;base64,'.length));return data.slice(0,4)==='RIFF'&&data.slice(8,12)==='WEBP';}catch{return false;}},{message:'Invalid WebP preview image'});
export const settingsSchema=z.strictObject({primary:hex,surface:hex,logoData:media.optional(),heroData:media.optional(),announcement:localized,sliderIds:z.array(z.enum(['hero-01','hero-02','hero-03','hero-04','hero-05'])).min(1).max(5).refine(v=>new Set(v).size===v.length).optional(),sliderAutoplay:z.boolean().optional(),featuredSkus:z.array(z.string().refine(id=>products.some(p=>p.id===id))).max(4).refine(v=>new Set(v).size===v.length).optional(),featuredTitle:localized.optional(),mobileDock:z.boolean().optional(),homeBlocks:z.array(z.enum(['featured','finder','gifts','social'])).max(4).refine(v=>new Set(v).size===v.length).optional(),shipping:price,activeSlots:z.array(z.enum(slots)).min(1).max(5).refine(v=>new Set(v).size===v.length)}).refine(v=>luminance(v.primary)<=.16&&luminance(v.surface)>=.65,{message:'Choose a dark primary and light surface for readable contrast'});
export const productSchema=z.strictObject({name:localized,price,stock:z.number().int().min(0).max(10000),visible:z.boolean()});
export type Settings=z.infer<typeof settingsSchema>;
export type ProductSettings=z.infer<typeof productSchema>;
export type Order={id:string;at:string;items:{id:string;quantity:number;unitPrice:number}[];subtotal:number;shipping:number;total:number;status:'pending'|'processing'|'completed'|'cancelled'};
export type Booking={id:string;sessionId:string;title:Record<Lang,string>;date:string;slot:string;status:'pending'|'confirmed'|'completed'|'cancelled'};
export type Commerce={revision:number;settings:Settings;overrides:Record<string,ProductSettings>;orders:Order[];bookings:Booking[]};
export const defaults:Commerce={revision:0,settings:{primary:'#160F24',surface:'#F7F2E9',announcement:{ar:'مختارات من الأحجار والإكسسوارات',en:'A curated collection of stones and accessories'},shipping:65,activeSlots:[...slots]},overrides:{},orders:[],bookings:[]};
export function catalog(state:Commerce){return products.map(p=>({...p,name:state.overrides[p.id]?.name??p.name,price:state.overrides[p.id]?.price??p.price,stock:state.overrides[p.id]?.stock??12,visible:state.overrides[p.id]?.visible??true}));}
export const actionSchema=z.discriminatedUnion('action',[
 z.strictObject({action:z.literal('settings'),revision:z.number().int().nonnegative(),settings:settingsSchema}),
 z.strictObject({action:z.literal('product'),revision:z.number().int().nonnegative(),id:z.string().max(20),product:productSchema}),
 z.strictObject({action:z.literal('checkout'),id:z.uuid(),items:z.array(z.strictObject({id:z.string().max(20),quantity:z.number().int().min(1).max(10)})).min(1).max(48).refine(v=>new Set(v.map(x=>x.id)).size===v.length)}),
 z.strictObject({action:z.literal('book'),id:z.uuid(),sessionId:z.uuid(),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),slot:z.enum(slots)}),
 z.strictObject({action:z.literal('orderStatus'),revision:z.number().int().nonnegative(),id:z.uuid(),status:z.enum(['pending','processing','completed','cancelled'])}),
 z.strictObject({action:z.literal('bookingStatus'),revision:z.number().int().nonnegative(),id:z.uuid(),status:z.enum(['pending','confirmed','completed','cancelled'])}),
]);
export type Action=z.infer<typeof actionSchema>;
export function cairoDate(now=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return ['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value??'').join('-');}
export function validBookingDate(date:string,now=new Date()){const parsed=new Date(date+'T00:00:00Z');if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)return false;const today=new Date(cairoDate(now)+'T00:00:00Z');const delta=(parsed.getTime()-today.getTime())/86400000;return delta>=1&&delta<=30;}
export function evolve(state:Commerce,action:Action,sessions:{id:string;title:Record<Lang,string>}[],now=new Date()):{state:Commerce;reference?:string}|{error:string}{
 const s:Commerce=structuredClone(state);
 const items=catalog(s);
 if('revision' in action&&action.revision!==s.revision)return {error:'conflict'};
 if(action.action==='settings'){s.settings=action.settings;}
 else if(action.action==='product'){if(!items.some(p=>p.id===action.id))return {error:'unknown'};s.overrides[action.id]=action.product;}
 else if(action.action==='checkout'){
  const existing=s.orders.find(o=>o.id===action.id);if(existing)return {state,reference:existing.id};
  if(s.orders.length>=100)return {error:'capacity'};
  const lines:Order['items']=[];
  for(const row of action.items){const p=items.find(x=>x.id===row.id);if(!p||!p.visible||p.stock<row.quantity)return {error:'stock'};lines.push({id:p.id,quantity:row.quantity,unitPrice:p.price});s.overrides[p.id]={name:p.name,price:p.price,stock:p.stock-row.quantity,visible:p.visible};}
  const subtotal=lines.reduce((sum,x)=>sum+x.quantity*x.unitPrice,0);
  s.orders.push({id:action.id,at:now.toISOString(),items:lines,subtotal,shipping:s.settings.shipping,total:subtotal+s.settings.shipping,status:'pending'});
 } else if(action.action==='book'){
  const existing=s.bookings.find(x=>x.id===action.id);if(existing)return {state,reference:existing.id};
  const session=sessions.find(x=>x.id===action.sessionId);
  if(!session||!validBookingDate(action.date,now)||!s.settings.activeSlots.includes(action.slot))return {error:'availability'};
  if(s.bookings.length>=100)return {error:'capacity'};
  if(s.bookings.some(x=>x.date===action.date&&x.slot===action.slot&&x.status!=='cancelled'))return {error:'availability'};
  s.bookings.push({id:action.id,sessionId:session.id,title:session.title,date:action.date,slot:action.slot,status:'pending'});
 } else if(action.action==='orderStatus'){
  const order=s.orders.find(x=>x.id===action.id);if(!order)return {error:'unknown'};
  if(order.status==='cancelled'||order.status==='completed')return {error:'terminal'};
  if(action.status==='cancelled'){for(const line of order.items){const p=items.find(x=>x.id===line.id);if(p){s.overrides[p.id]={name:p.name,price:p.price,stock:p.stock+line.quantity,visible:p.visible};}}}
  order.status=action.status;
 } else {
  const booking=s.bookings.find(x=>x.id===action.id);if(!booking)return {error:'unknown'};
  if(booking.status==='cancelled'||booking.status==='completed')return {error:'terminal'};
  booking.status=action.status;
 }
 s.revision+=1;return {state:s,...((action.action==='book'||action.action==='checkout')?{reference:action.id}:{})};
}
