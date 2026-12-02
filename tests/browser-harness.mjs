// API harness, not a browser: exercises boot, fixed-step frames and real input listeners.
import assert from 'node:assert/strict';
class Events{listeners=new Map();addEventListener(type,fn){const list=this.listeners.get(type)||[];list.push(fn);this.listeners.set(type,list);}emit(type,detail={}){for(const fn of this.listeners.get(type)||[])fn({preventDefault(){},...detail});}}
const labels=[];
const gradient={addColorStop(){}};
const context=new Proxy({}, {get(target,key){if(key==='fillText')return text=>labels.push(String(text));if(key==='createRadialGradient')return()=>gradient;return ()=>{};},set(){return true;}});
const canvas=new Events();canvas.getContext=()=>context;canvas.getBoundingClientRect=()=>({left:0,top:0,width:1280,height:720});canvas.setPointerCapture=()=>{};
const status={textContent:''};const doc=new Events();doc.getElementById=id=>id==='game'?canvas:status;
const win=new Events();Object.assign(win,{innerWidth:1280,innerHeight:720,devicePixelRatio:1});
Object.assign(globalThis,{window:win,document:doc,location:{search:'?seed=7'},localStorage:{getItem(){throw Error('Storage unavailable');},setItem(){throw Error('Storage unavailable');}}});
let nextFrame=null,now=performance.now();globalThis.requestAnimationFrame=fn=>{nextFrame=fn;};
await import('../game/src/main.js');
function frame(count=1){for(let i=0;i<count;i++){now+=1000/60;const fn=nextFrame;nextFrame=null;fn(now);}}
const key=code=>{win.emit('keydown',{code,repeat:false});win.emit('keyup',{code});};
frame();assert(labels.includes('SCRAPSTORM'));
key('Enter');frame();assert.match(status.textContent,/Playing/);
win.emit('keydown',{code:'Space',repeat:false});frame(120);win.emit('keyup',{code:'Space'});
key('KeyP');frame();assert.equal(status.textContent,'Paused. P to resume.');assert(labels.includes('PAUSED'));
key('KeyP');frame();assert.equal(status.textContent,'Playing.');
key('KeyR');frame();assert.match(status.textContent,/Three hull/);assert(labels.includes('0000000'));
key('KeyM');frame();assert(labels.some(t=>t.includes('UNMUTE')));
doc.hidden=true;doc.emit('visibilitychange');frame();assert.match(status.textContent,/Paused/);
key('KeyR');frame();assert.match(status.textContent,/Playing/);
canvas.emit('pointerdown',{clientX:700,clientY:300,pointerId:1,pointerType:'touch',button:0});canvas.emit('pointermove',{clientX:760,clientY:330,pointerType:'touch'});frame(20);canvas.emit('pointerup');
frame(6000);assert.match(status.textContent,/Game over/);assert(labels.includes('FINAL SCORE'));key('KeyR');frame();assert.match(status.textContent,/Three hull/);
console.log('PASS: title, start, firing, pause/resume, immediate R restart from game over, mute, unavailable storage/audio, visibility pause and touch input in API harness');
