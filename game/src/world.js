// Simulation only. The supplied random source is the sole source of nondeterminism.
import {FIELD,PLAYER,COMBAT,WAVES,ENEMIES,RULES,LOOT,FX,ENEMY_RULES} from './config.js';
export const EVENT = {SHOOT:1,PICKUP:2,HIT:4,WAVE:8,CLEAR:16,OVER:32,KILL:64};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createWorld(random) {
 const state={}; let events=0;
 function reset(){Object.assign(state,{time:0,score:0,lives:PLAYER.hull,wave:1,waveTime:0,breather:0,spawnTimer:.3,chain:1,chainCount:0,chainTime:0,kills:0,collected:0,reason:'',flash:0,shake:0,hitstop:0,banner:FX.bannerDuration,over:false,bullets:[],enemies:[],orbs:[],scrap:[],powers:[],particles:[],popups:[],player:{x:640,y:390,angle:-Math.PI/2,invulnerable:0,dash:0,cooldown:0,fire:0,shield:false,rapid:0,magnet:0}});}
 function popup(text,x,y,color='#ffd46b'){state.popups.push({text,x,y,color,life:FX.popupLifetime});}
 function burst(x,y,color,count=12){for(let i=0;i<count;i++){const a=random()*Math.PI*2,s=FX.particleBaseSpeed+random()*FX.particleSpeed;state.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:FX.particleMinLife+random()*FX.particleExtraLife,color});}}
 function addScrap(x,y,count=LOOT.perKill){for(let i=0;i<count;i++)state.scrap.push({x:x+(random()-.5)*LOOT.spread,y:y+(random()-.5)*LOOT.spread,life:LOOT.lifetime,spin:random()*6});}
 function spawn(kind,x,y){const a=random()*Math.PI*2; const def=ENEMIES[kind]; const e={kind,...def,x:x??640+Math.cos(a)*ENEMY_RULES.spawnRadiusX,y:y??385+Math.sin(a)*ENEMY_RULES.spawnRadiusY,angle:random()*6,phase:random()*6,fire:ENEMY_RULES.fireBase+random()*ENEMY_RULES.fireJitter,hit:0};state.enemies.push(e);return e;}
 function reward(points,x,y,risky=false){state.chainCount++;state.chain=Math.min(COMBAT.maxChain,1+Math.floor(state.chainCount/RULES.chainEvents));state.chainTime=COMBAT.chainWindow;const value=points*state.chain*(risky?2:1);state.score+=value;popup((risky?'RISKY +':'+')+value,x,y,risky?'#ff975e':'#ffd46b');}
 function damage(reason){const p=state.player;if(p.invulnerable>0||p.dash>0||state.over)return;if(p.shield){p.shield=false;p.invulnerable=RULES.shieldInvulnerability;popup('SHIELD SAVED',p.x,p.y);burst(p.x,p.y,'#68f7ef',25);return;}state.lives--;p.invulnerable=PLAYER.invulnerability;state.reason=reason;state.flash=FX.hitFlash;state.shake=FX.hitShake;state.hitstop=FX.hitStop;state.chainCount=0;state.chain=1;events|=EVENT.HIT;burst(p.x,p.y,'#ff626d',32);if(state.lives<=0){state.over=true;events|=EVENT.OVER;}}
 function kill(e){e.dead=true;state.kills++;events|=EVENT.KILL;const risky=distance(e,state.player)<COMBAT.riskRadius;reward(e.points,e.x,e.y,risky);burst(e.x,e.y,e.color,e.kind==='BRUISER'?60:18);addScrap(e.x,e.y,e.kind==='BRUISER'?LOOT.elite:LOOT.perKill);if(e.kind==='ROCK'){spawn('SHARD',e.x-ENEMY_RULES.shardOffset,e.y);spawn('SHARD',e.x+ENEMY_RULES.shardOffset,e.y);}if(e.kind==='BRUISER'||random()<LOOT.powerChance)state.powers.push({x:e.x,y:e.y,kind:['SHIELD','RAPID','MAGNET'][Math.floor(random()*3)],life:LOOT.powerLifetime});state.hitstop=FX.killStop;}
 function step(dt,input={}){
 events=0;if(state.over)return events;state.time+=dt;if(state.hitstop>0){state.hitstop=Math.max(0,state.hitstop-dt);return events;}
 const p=state.player;
 for(const key of ['invulnerable','dash','cooldown','fire','rapid','magnet'])p[key]=Math.max(0,p[key]-dt);
 state.banner=Math.max(0,state.banner-dt);state.flash=Math.max(0,state.flash-dt);state.shake=Math.max(0,state.shake-dt*FX.shakeDecay);state.hitstop=Math.max(0,state.hitstop-dt);
 state.chainTime-=dt;if(state.chainTime<=0&&state.chain>1){state.chainCount=Math.max(0,state.chainCount-RULES.chainEvents);state.chain=Math.max(1,1+Math.floor(state.chainCount/RULES.chainEvents));state.chainTime=RULES.chainDecayInterval;}
 let mx=input.x||0,my=input.y||0;let length=Math.hypot(mx,my);if(length>1){mx/=length;my/=length;}
 p.angle=Math.atan2((input.aimY??p.y-100)-p.y,(input.aimX??p.x)-p.x);
 if(input.dash&&p.cooldown<=0){p.dash=PLAYER.dashDuration;p.cooldown=PLAYER.dashCooldown;p.dx=length?mx:Math.cos(p.angle);p.dy=length?my:Math.sin(p.angle);burst(p.x,p.y,'#68f7ef',10);}
 p.x=clamp(p.x+(p.dash>0?p.dx*PLAYER.dashSpeed:mx*PLAYER.speed)*dt,RULES.playerMargin,FIELD.width-RULES.playerMargin);p.y=clamp(p.y+(p.dash>0?p.dy*PLAYER.dashSpeed:my*PLAYER.speed)*dt,FIELD.top+RULES.verticalMargin,FIELD.bottom-RULES.verticalMargin);
 if(p.dash>0)state.particles.push({x:p.x,y:p.y,vx:0,vy:0,life:FX.trailLife,color:'#68f7ef'});
 if(input.shoot&&p.fire<=0){p.fire=PLAYER.fireInterval/(p.rapid>0?2:1);state.bullets.push({x:p.x+Math.cos(p.angle)*22,y:p.y+Math.sin(p.angle)*22,vx:Math.cos(p.angle)*PLAYER.bulletSpeed,vy:Math.sin(p.angle)*PLAYER.bulletSpeed,life:RULES.bulletLifetime});events|=EVENT.SHOOT;}
 if(state.breather>0){state.breather-=dt;if(state.breather<=0){state.wave++;state.waveTime=0;state.banner=FX.bannerDuration;events|=EVENT.WAVE;if(state.wave%RULES.surgeEvery===0)spawn('BRUISER',1050,330);}}
 else {state.waveTime+=dt;state.spawnTimer-=dt;if(state.spawnTimer<=0){state.spawnTimer=Math.max(WAVES.minInterval,WAVES.baseInterval-state.wave*RULES.intervalPerWave);const r=random();spawn(r<.45?'ROCK':r<.8||state.wave===1?'CHASER':'SPINNER');if(state.wave>=2)spawn(random()<.6?'ROCK':'CHASER');}if(state.waveTime>=WAVES.duration&&!state.enemies.some(e=>e.kind==='BRUISER')){state.breather=WAVES.breather;state.banner=FX.bannerDuration;events|=EVENT.CLEAR;addScrap(640,380,LOOT.clear);popup('SECTOR CLEAR + SALVAGE',640,300);}}
 for(const b of state.bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;for(const e of state.enemies){if(!e.dead&&b.life>0&&distance(b,e)<e.radius+RULES.bulletRadius){b.life=0;e.hp--;e.hit=.1;burst(b.x,b.y,'#eef8ff',3);if(e.hp<=0)kill(e);}}}
 for(const e of state.enemies){if(e.dead)continue;e.angle+=dt*(e.kind==='SPINNER'?2:.3);e.hit=Math.max(0,e.hit-dt);const a=Math.atan2(p.y-e.y,p.x-e.x),speed=e.speed*(1+(state.wave-1)*RULES.speedPerWave);if(e.kind==='CHASER')e.angle=a;e.x+=Math.cos(a+(e.kind==='SPINNER'?ENEMY_RULES.spinnerOrbit:e.kind==='ROCK'?Math.sin(e.phase)*ENEMY_RULES.rockDrift:0))*speed*dt;e.y+=Math.sin(a+(e.kind==='SPINNER'?ENEMY_RULES.spinnerOrbit:e.kind==='ROCK'?Math.sin(e.phase)*ENEMY_RULES.rockDrift:0))*speed*dt;e.x=clamp(e.x,12,1268);e.y=clamp(e.y,120,650);e.fire-=dt;if((e.kind==='SPINNER'||e.kind==='BRUISER')&&e.fire<=0){e.fire=e.kind==='BRUISER'?ENEMY_RULES.eliteFire:ENEMY_RULES.spinnerFire;for(let offset=-1;offset<=1;offset++)state.orbs.push({x:e.x,y:e.y,vx:Math.cos(a+offset*ENEMY_RULES.plasmaSpread)*ENEMY_RULES.plasmaSpeed,vy:Math.sin(a+offset*ENEMY_RULES.plasmaSpread)*ENEMY_RULES.plasmaSpeed,life:ENEMY_RULES.plasmaLifetime});}if(distance(e,p)<e.radius+PLAYER.radius-3)damage('Hull breached by a '+e.kind+'!');}
 for(const o of state.orbs){o.x+=o.vx*dt;o.y+=o.vy*dt;o.life-=dt;if(distance(o,p)<RULES.orbHitRadius){damage('Caught by plasma!');o.life=0;}}
 for(const s of state.scrap){s.life-=dt;s.spin+=dt*2;const d=distance(s,p);if(d<(p.magnet>0?COMBAT.magnetRadius:LOOT.normalAttraction)){const speed=LOOT.attractionBase+(1-d/LOOT.attractionFalloff)*LOOT.attractionScale;s.x+=(p.x-s.x)/Math.max(1,d)*speed*dt;s.y+=(p.y-s.y)/Math.max(1,d)*speed*dt;}if(d<COMBAT.pickupRadius){s.life=0;state.collected++;reward(COMBAT.scrapValue,s.x,s.y);burst(s.x,s.y,'#ffd46b',5);events|=EVENT.PICKUP;}}
 for(const power of state.powers){power.life-=dt;const d=distance(power,p);if(d<LOOT.powerAttraction){power.x+=(p.x-power.x)*dt*LOOT.powerPull;power.y+=(p.y-power.y)*dt*LOOT.powerPull;}if(d<LOOT.powerRadius){power.life=0;if(power.kind==='SHIELD')p.shield=true;else p[power.kind.toLowerCase()]=LOOT.powerDuration;popup(power.kind+' ONLINE',p.x,p.y-40,'#68f7ef');events|=EVENT.PICKUP;}}
 for(const a of state.particles){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vx*=FX.particleFriction;a.vy*=FX.particleFriction;a.life-=dt;}
 for(const a of state.popups){a.y-=dt*FX.popupSpeed;a.life-=dt;}
 for(const key of ['bullets','orbs','scrap','powers','particles','popups'])state[key]=state[key].filter(a=>a.life>0);state.enemies=state.enemies.filter(e=>!e.dead);
 return events;
 }
 reset();return {state,reset,step,spawn};
}
