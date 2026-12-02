// Browser orchestration only: fixed-step rules, immediate actions, storage and visibility.
import {STEP,BEST_KEY} from './config.js';
import {createRandom} from './random.js';
import {createWorld,EVENT} from './world.js';
import {createInput} from './input.js';
import {createAudio} from './audio.js';
import {createRenderer} from './render.js';
import {stageShot,autopilot} from './shots.js';
const params=new URLSearchParams(location.search),seed=Number(params.get('seed')??Math.floor(Math.random()*4294967296));
const canvas=document.getElementById('game'),status=document.getElementById('status'),world=createWorld(createRandom(seed)),renderer=createRenderer(canvas),audio=createAudio();
let best=0,screen='title',muted=false;
try{best=Math.max(0,Number(localStorage.getItem(BEST_KEY))||0);}catch{}
const announce=message=>{status.textContent=message;};
function saveBest(){best=Math.max(best,world.state.score);try{localStorage.setItem(BEST_KEY,String(best));}catch{}}
if(params.has('shot')){const scene=stageShot(params.get('shot'),world);let paints=0;const paint=()=>{renderer.draw(world.state,scene.screen,scene.best);if(++paints<2)requestAnimationFrame(paint);else window.__shotReady=true;};requestAnimationFrame(paint);}
else{
 const input=createInput(canvas);let last=performance.now(),accumulator=0;
 function start(){if(screen!=='title')saveBest();world.reset();screen='play';accumulator=STEP;announce('Playing. Three hull. Shoot rocks, collect scrap.');}
 function frame(now){requestAnimationFrame(frame);accumulator+=Math.min(.15,(now-last)/1000);last=now;const actions=input.takeActions();if(actions.size)audio.unlock();if(actions.has('mute'))muted=audio.toggle();
 if(actions.has('restart')||(actions.has('confirm')&&(screen==='title'||screen==='over')))start();
 else if(actions.has('pause')){if(screen==='play')screen='paused';else if(screen==='paused')screen='play';announce(screen==='paused'?'Paused. P to resume.':'Playing.');}
 let dash=actions.has('dash');
 while(accumulator>=STEP){accumulator-=STEP;if(screen==='play'){const flags=world.step(STEP,input.sample(world.state,dash));dash=false;audio.play(flags);if(flags&EVENT.HIT)announce(world.state.reason);if(flags&EVENT.OVER){screen='over';saveBest();announce('Game over. Final score '+world.state.score+'. '+world.state.reason);}}else if(screen==='title'){world.step(STEP,autopilot(world.state));if(world.state.over)world.reset();}}
 renderer.draw(world.state,screen,best,muted);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='play'){screen='paused';accumulator=0;announce('Paused. P to resume.');}});
 announce('Scrapstorm. Click or press Enter to start.');requestAnimationFrame(frame);
}
