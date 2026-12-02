'use client';
import {useMemo,useSyncExternalStore} from 'react';
type Cart=Record<string,number>;
const key='mavvix-tarot-preview-cart-v1';
const event='mavvix-tarot-cart-change';
let fallback='{}';
function snapshot(){try{return sessionStorage.getItem(key)??'{}';}catch{return fallback;}}
function serverSnapshot(){return '{}';}
function subscribe(listener:()=>void){window.addEventListener(event,listener);window.addEventListener('storage',listener);return()=>{window.removeEventListener(event,listener);window.removeEventListener('storage',listener);};}
function parse(raw:string):Cart{try{const value:unknown=JSON.parse(raw);if(!value||typeof value!=='object'||Array.isArray(value))return {};return Object.fromEntries(Object.entries(value).filter(([id,n])=>/^TE-\d{3}$/.test(id)&&Number.isInteger(n)&&n>0&&n<=10));}catch{return {};}}
function setCart(update:Cart|((previous:Cart)=>Cart)){const previous=parse(snapshot());const next=typeof update==='function'?update(previous):update;fallback=JSON.stringify(parse(JSON.stringify(next)));try{sessionStorage.setItem(key,fallback);}catch{}window.dispatchEvent(new Event(event));}
export function usePreviewCart(){const raw=useSyncExternalStore(subscribe,snapshot,serverSnapshot);return [useMemo(()=>parse(raw),[raw]),setCart] as const;}
