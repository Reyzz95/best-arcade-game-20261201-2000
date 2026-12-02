// Real rule simulation, steered by a salvage-seeking pilot. No fabricated scores or entities.
import {STEP} from './config.js';
export function autopilot(s,bad=false){const p=s.player;const nearest=list=>list.reduce((a,b)=>!a||Math.hypot(b.x-p.x,b.y-p.y)<Math.hypot(a.x-p.x,a.y-p.y)?b:a,null);const enemy=nearest(s.enemies),scrap=nearest(s.scrap);let dx=0,dy=0;
 const target=bad&&s.time>12?enemy:scrap||{x:640+Math.cos(s.time*.35)*270,y:390+Math.sin(s.time*.35)*150};
 if(target){const d=Math.hypot(target.x-p.x,target.y-p.y)||1;dx=(target.x-p.x)/d*.8;dy=(target.y-p.y)/d*.8;}
 if(!bad||s.time<12){for(const e of [...s.enemies,...s.orbs]){const d=Math.hypot(p.x-e.x,p.y-e.y),safe=(e.radius||10)+155;if(d<safe){dx+=(p.x-e.x)/Math.max(1,d)*(safe-d)/45;dy+=(p.y-e.y)/Math.max(1,d)*(safe-d)/45;}}dx+=(640-p.x)/650;dy+=(390-p.y)/400;}
 return{x:dx,y:dy,aimX:enemy?.x??640,aimY:enemy?.y??100,shoot:!bad||s.time<14,dash:!bad&&enemy&&Math.hypot(enemy.x-p.x,enemy.y-p.y)<enemy.radius+70};
}
export function stageShot(name,world){world.reset();const s=world.state;const limit=name==='start'?5:name==='play'?26:name==='surge'?150:180;
 for(let i=0;i<limit/STEP&&!s.over;i++){const controls=autopilot(s,name==='end');if(name==='play'&&s.time>21)controls.shoot=Math.floor(s.time*2)%3===0;world.step(STEP,controls);if(name==='surge'&&s.wave===5&&s.waveTime>2.2)break;}
 return{screen:name==='start'?'title':s.over?'over':'play',best:s.score};}
