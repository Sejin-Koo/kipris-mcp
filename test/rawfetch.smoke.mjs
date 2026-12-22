// KIPRIS 응답 지연·연결 실패 재시도 시험(2026-12-22): 25초 걸리는 응답도 받고, 연결 실패는 3회까지 다시 받는다. 실행: node test/rawfetch.smoke.mjs
import * as k from "../lib/kipris_client.js";
let calls=0; const real=globalThis.fetch;
// 1) slow 25s response → succeed now (was 20s fail)
globalThis.fetch = async (u,o)=>{calls++; await new Promise((r,j)=>{const t=setTimeout(r,25000); o.signal.addEventListener('abort',()=>{clearTimeout(t);const e=new Error('a');e.name='AbortError';j(e);});}); return new Response('<response><header><resultCode>00</resultCode></header><body><items><TotalSearchCount>0</TotalSearchCount></items></body></response>',{status:200});};
let t=Date.now(); let r=await k.searchTrademarks({applicant:"x"}); console.log("slow25", JSON.stringify(r).slice(0,80), Math.round((Date.now()-t)/1000)+"s", calls);
// 2) connection failure twice then ok
calls=0; globalThis.fetch = async ()=>{calls++; if(calls<3){const e=new TypeError('fetch failed'); e.cause={code:'ECONNRESET'}; throw e;} return new Response('<response><header><resultCode>00</resultCode></header><body><items><TotalSearchCount>0</TotalSearchCount></items></body></response>',{status:200});};
r=await k.searchTrademarks({applicant:"x"}); console.log("retry", JSON.stringify(r).slice(0,60), calls);
