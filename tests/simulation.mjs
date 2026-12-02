import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createWorld,EVENT} from '../game/src/world.js';
import {createRandom} from '../game/src/random.js';
import {autopilot,stageShot} from '../game/src/shots.js';
import {STEP} from '../game/src/config.js';
const fresh=()=>createWorld(createRandom(7));
await Promise.all(['input','audio','render'].map(name=>import(`../game/src/${name}.js`)));
const w=fresh();for(let i=0;i<60/STEP;i++)w.step(STEP,autopilot(w.state));
assert(w.state.score>0);assert(w.state.wave>=3);assert.equal(w.state.lives,3);
console.log('60-second autopilot:',{score:w.state.score,wave:w.state.wave,hull:w.state.lives,kills:w.state.kills});
for(let hit=0;hit<3;hit++){w.state.player.invulnerable=0;w.state.player.dash=0;w.state.player.shield=false;w.state.hitstop=0;w.spawn('CHASER',w.state.player.x,w.state.player.y);const events=w.step(STEP,{});assert(events&EVENT.HIT);assert.equal(w.state.lives,2-hit);}
assert(w.state.over);assert.match(w.state.reason,/CHASER/);w.reset();assert.equal(w.state.lives,3);assert.equal(w.state.score,0);assert(!w.state.over);
const shield=fresh();shield.state.player.shield=true;shield.spawn('ROCK',640,390);shield.step(STEP,{});assert.equal(shield.state.lives,3);assert(!shield.state.player.shield);
const dash=fresh();dash.spawn('CHASER',640,390);dash.step(STEP,{x:1,dash:true});assert.equal(dash.state.lives,3);assert(dash.state.player.x>640);assert(dash.state.player.cooldown>0);
const rock=fresh();rock.spawn('ROCK',700,390);for(let i=0;i<90;i++)rock.step(STEP,{aimX:700,aimY:390,shoot:true});assert(rock.state.kills>0);assert(rock.state.score>0);
for(const shot of ['start','play','surge','end']){const a=fresh(),b=fresh();const scene=stageShot(shot,a);stageShot(shot,b);assert.deepEqual(a.state,b.state);if(shot==='play'){assert.equal(a.state.lives,3);assert(a.state.enemies.length>=5);assert(a.state.scrap.length>=10);}if(shot==='surge'){assert.equal(a.state.wave,5);assert(a.state.enemies.some(e=>e.kind==='BRUISER'));}if(shot==='end'){assert.equal(scene.screen,'over');assert(a.state.score>0);}console.log('scene',shot,{screen:scene.screen,score:a.state.score,hull:a.state.lives,wave:a.state.wave,enemies:a.state.enemies.length,scrap:a.state.scrap.length,time:a.state.time});}
for(const name of readdirSync('game/src'))assert(!/https?:\/\/|fetch\s*\(|XMLHttpRequest|\beval\s*\(|serviceWorker|document\.cookie/.test(readFileSync(`game/src/${name}`,'utf8')));
console.log('PASS: syntax, survival, waves, scoring, collisions, game over, shield, dash, rock kills, deterministic scenes and external-reference scan');
