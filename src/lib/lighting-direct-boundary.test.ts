import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {GET} from '../app/lighting/[[...path]]/route';
const client=readFileSync('public/holiday-lighting/app.js','utf8');
test('fixed backend has no user-controlled origin override',()=>{assert.match(client,/const API = "https:\/\/pay\.wolfpackwashnc\.com\/api\/public\/holiday-lighting"/);assert.doesNotMatch(client,/API\s*=.*(?:location|searchParams|localStorage)/)});
test('browser owns backend authentication; no server API proxy',()=>{assert.match(client,/fetch\(url, \{ \.\.\.options, credentials: "include" \}\)/);assert.match(client,/assets\/\$\{assetId\}.*credentials: "include"/);assert.equal(existsSync('src/app/api/public/holiday-lighting/[[...path]]/route.ts'),false)});
test('no proxy cutoff or fresh idempotency key on unknown outcome',()=>{assert.doesNotMatch(client,/AbortSignal\.timeout/);assert.match(client,/idempotencyKey: submissionKey/);assert.match(client,/if \(error\.body\?\.sessionId\).*submissionKey = crypto\.randomUUID\(\)/s)});
test('page gated, fixed path and no data mutation',async()=>{delete process.env.LIGHTING_PUBLIC_PAGE_ENABLED; assert.equal((await GET(new Request('https://www.wolfpackwashnc.com/lighting'),{params:Promise.resolve({})})).status,503);process.env.LIGHTING_PUBLIC_PAGE_ENABLED='1';for(const host of ['wolfpackwashnc.com','www.wolfpackwashnc.com']){const r=await GET(new Request('https://'+host+'/lighting'),{params:Promise.resolve({})});assert.equal(r.status,200);assert.match(await r.text(),/Holiday Lighting Preview/)}assert.equal((await GET(new Request('https://www.wolfpackwashnc.com/lighting/extra'),{params:Promise.resolve({path:['extra']})})).status,404);delete process.env.LIGHTING_PUBLIC_PAGE_ENABLED});

test('pending generation uses one POST and capability-scoped GET recovery beyond proxy timeout',async()=>{
  const {runInNewContext}=await import('node:vm');
  const source=client.slice(client.indexOf('async function createOrPollSession(body) {'),client.indexOf('async function assetUrl'));
  const calls:any[]=[];let saved=0;let clock=0;
  const ctx:any={API:'https://pay.wolfpackwashnc.com/api/public/holiday-lighting',publicSession:null,activeRequest:{signal:new AbortController().signal},saveSession:()=>saved++,authHeaders:()=>({authorization:'Bearer fixture-capability'}),$:()=>({}),setTimeout:(f:()=>void,n:number)=>{clock+=n;f()},api:async(url:string,options:any={})=>{calls.push({url,options});return {response:{status:calls.length===1?202:200},body:{sessionId:'fixture',capability:'fixture-capability',generationStatus:calls.length<80?'pending':'succeeded'}}}};
  runInNewContext(source+'\nthis.run=createOrPollSession;',ctx);
  const result=await ctx.run({idempotencyKey:'unchanged'});
  assert.equal(result.generationStatus,'succeeded');assert.equal(calls.filter(c=>c.options.method==='POST').length,1);assert.equal(calls.length,80);assert.ok(clock>120000);assert.ok(saved>1);assert.equal(calls[1].options.headers.authorization,'Bearer fixture-capability');
});
test('unknown initial network outcome is not automatically retried',async()=>{
 const {runInNewContext}=await import('node:vm');const source=client.slice(client.indexOf('async function createOrPollSession(body) {'),client.indexOf('async function assetUrl'));let calls=0;
 const ctx:any={API:'https://pay.wolfpackwashnc.com/api/public/holiday-lighting',publicSession:null,activeRequest:{signal:new AbortController().signal},api:async()=>{calls++;throw new Error('connection lost')}};runInNewContext(source+'\nthis.run=createOrPollSession;',ctx);await assert.rejects(ctx.run({idempotencyKey:'same'}));assert.equal(calls,1);
});
test('saved pending capability resumes after reload without a POST',async()=>{
 const {runInNewContext}=await import('node:vm');const source=client.slice(client.indexOf('async function createOrPollSession(body) {'),client.indexOf('async function assetUrl'));const calls:any[]=[];let clock=0;
 const ctx:any={API:'https://pay.wolfpackwashnc.com/api/public/holiday-lighting',publicSession:{sessionId:'saved',capability:'secret',generationStatus:'pending'},activeRequest:{signal:new AbortController().signal},saveSession:()=>{},authHeaders:()=>({authorization:'Bearer secret'}),$:()=>({}),setTimeout:(f:()=>void,n:number)=>{clock+=n;f()},api:async(url:string,options:any)=>{calls.push({url,options});return{body:{generationStatus:calls.length<245?'pending':'succeeded'}}}};
 runInNewContext(source+'\nthis.run=createOrPollSession;',ctx);const result=await ctx.run(null);assert.equal(result.generationStatus,'succeeded');assert.equal(calls.length,245);assert.equal(clock,490000);assert.ok(calls.every(c=>c.options.method!=='POST' && c.options.headers.authorization==='Bearer secret'));
});
test('unknown generation outcome is terminal and never automatically resubmitted',async()=>{
 const {runInNewContext}=await import('node:vm');const source=client.slice(client.indexOf('async function createOrPollSession(body) {'),client.indexOf('async function assetUrl'));let calls=0;
 const ctx:any={publicSession:{sessionId:'saved',capability:'secret',generationStatus:'unknown'},saveSession:()=>{},api:async()=>{calls++;throw new Error('must not call')}};
 runInNewContext(source+'\nthis.run=createOrPollSession;',ctx);await assert.rejects(ctx.run({idempotencyKey:'new-key'}),/generation_outcome_unknown/);assert.equal(calls,0);
 assert.match(client,/cannot confirm the preview result/);assert.match(client,/Contact our team before starting another preview/);
});
test('reload unknown status shows independent recovery panel and disables new preview',async()=>{
 const {runInNewContext}=await import('node:vm');
 for(const file of ['public/holiday-lighting/app.js']) {
  const js=readFileSync(file,'utf8');const init=js.slice(js.indexOf('async function init() {'),js.indexOf('\n$("#start").onclick'));const recovery=js.slice(js.indexOf('function showUnknownOutcome() {'),js.indexOf('function showStep'));
  const nodes:any={};const $=(id:string)=>nodes[id]??=( {hidden:true,disabled:false,style:{},scrollIntoView(){}} );let saved=0;let posts=0;
  const savedSession={publicSession:{sessionId:'saved',capability:'secret',generationStatus:'pending'},lightingInterest:'seasonal'};
  const ctx:any={API:'https://fixture.test',publicSession:null,config:null,chosenStyle:'',lightingInterest:'',activeRequest:null,STORAGE:'test',$,CSS:{escape:(s:string)=>s},document:{title:'',documentElement:{style:{setProperty(){}}},querySelector:()=>null},sessionStorage:{getItem:()=>JSON.stringify(savedSession)},api:async()=>({body:{tenant:{name:'Fixture'},consent:{text:'test'},generationAvailable:true}}),saveSession:()=>saved++,refreshSession:async()=>{ctx.publicSession.generationStatus='unknown'},renderResults:()=>{throw new Error('must not render results')},applyBookedState:()=>{},createOrPollSession:()=>{posts++;throw new Error('must not submit')},setError:()=>{throw new Error('warning must not be in hidden wizard')}};
  runInNewContext(recovery+init+'\nthis.run=init;',ctx);await ctx.run();assert.equal($('#recovery').hidden,false);assert.equal($('#wizard').hidden,true);assert.equal($('#results').hidden,true);assert.equal($('#start').disabled,true);assert.match($('#recovery-status').textContent,/cannot confirm/);assert.equal(posts,0);assert.equal(saved,1);assert.equal(ctx.publicSession.capability,'secret');
 }
 for(const file of ['src/lib/lighting-page.html']) {const html=readFileSync(file,'utf8');assert.match(html,/<section id="recovery"[^>]*>[\s\S]*?<\/section>\s*<section id="wizard"/);}
});

test('Railway internal URL uses exact direct Host and rejects forwarded spoofing',async()=>{process.env.LIGHTING_PUBLIC_PAGE_ENABLED='1';try{for(const host of ['wolfpackwashnc.com','www.wolfpackwashnc.com'])assert.equal((await GET(new Request('http://internal.railway:5000/lighting',{headers:{host}}),{params:Promise.resolve({})})).status,200);assert.equal((await GET(new Request('http://internal.railway:5000/lighting',{headers:{host:'evil.invalid','x-forwarded-host':'www.wolfpackwashnc.com'}}),{params:Promise.resolve({})})).status,404);}finally{delete process.env.LIGHTING_PUBLIC_PAGE_ENABLED}});
