const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('skills/human-teleprompter/assets/timer.js','utf8');
function harness(storage=new Map(), start=1000000){
  let now=start, interval, expired=0;
  const handlers={};
  const nodes={};
  ['countdown','timer-minutes','timer-toggle','timer-reset','timer-note'].forEach(id=>nodes[id]={value:id==='timer-minutes'?'45':'',textContent:'',dataset:{},attrs:{},addEventListener(name,fn){handlers[id+':'+name]=fn;},setAttribute(k,v){this.attrs[k]=v;}});
  const doc={getElementById:id=>nodes[id],dispatchEvent:e=>{if(e.type==='meeting-time-up')expired++;},addEventListener(name,fn){handlers['doc:'+name]=fn;}};
  vm.runInNewContext(source,{document:doc,location:{pathname:'/guide.html'},sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},Date:{now:()=>now},Event:class{constructor(type){this.type=type;}},window:{addEventListener(){}},setInterval:fn=>{interval=fn;}});
  return {nodes,storage,click:id=>handlers[id+':click'](),minutes:v=>{nodes['timer-minutes'].value=v;handlers['timer-minutes:change']();},advance:ms=>{now+=ms;interval();},clock:()=>now,expired:()=>expired};
}
test('clock counts wall time even after a long background gap',()=>{
 const h=harness(); h.click('timer-toggle'); h.advance(600000);assert.equal(h.nodes.countdown.textContent,'35:00');
});
test('pause holds remaining time and resume preserves it',()=>{
 const h=harness();h.click('timer-toggle');h.advance(10000);h.click('timer-toggle');h.advance(60000);assert.equal(h.nodes.countdown.textContent,'44:50');h.click('timer-toggle');h.advance(10000);assert.equal(h.nodes.countdown.textContent,'44:40');
});
test('expires once, stops at zero, resets to chosen duration',()=>{
 const h=harness();h.minutes(1);h.click('timer-toggle');h.advance(61000);assert.equal(h.nodes.countdown.textContent,'00:00');assert.equal(h.expired(),1);h.advance(5000);assert.equal(h.expired(),1);assert.equal(h.nodes['timer-toggle'].disabled,true);h.click('timer-reset');assert.equal(h.nodes.countdown.textContent,'01:00');assert.equal(h.nodes['timer-toggle'].disabled,false);
});
test('same-tab refresh restores running deadline, including elapsed time',()=>{
 const h=harness();h.click('timer-toggle');const refreshed=harness(h.storage,h.clock()+120000);assert.equal(refreshed.nodes.countdown.textContent,'43:00');assert.equal(refreshed.nodes['timer-toggle'].textContent,'Pause timer');
});
test('bad input is clamped and corrupt storage does not break clock',()=>{
 const h=harness(new Map([['human-teleprompter-timer-v1:/guide.html','not-json']]));h.minutes(-1);assert.equal(h.nodes.countdown.textContent,'01:00');h.minutes(999);assert.equal(h.nodes.countdown.textContent,'240:00');
});
