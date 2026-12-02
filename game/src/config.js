// Shared tuning: logical coordinates never depend on the device resolution.
export const FIELD = { width:1280, height:720, top:112, bottom:656 };
export const STEP = 1/60;
export const PLAYER = { speed:285, radius:15, hull:3, invulnerability:1.5, dashSpeed:930, dashDuration:.17, dashCooldown:2.4, fireInterval:.16, bulletSpeed:790 };
export const COMBAT = { chainWindow:3, maxChain:8, riskRadius:140, scrapValue:10, magnetRadius:250, pickupRadius:24 };
export const WAVES = { duration:18, breather:3, baseInterval:1.18, minInterval:.35 };
export const ENEMIES = {
 ROCK:{ radius:30, hp:2, speed:44, points:25, color:'#c8a675' },
 SHARD:{ radius:14, hp:1, speed:84, points:25, color:'#dfb977' },
 CHASER:{ radius:20, hp:2, speed:92, points:40, color:'#ff626d' },
 SPINNER:{ radius:24, hp:3, speed:60, points:60, color:'#c38aff' },
 BRUISER:{ radius:58, hp:30, speed:54, points:500, color:'#ff975e' }
};
export const PALETTE = { bg:'#060b19', cyan:'#68f7ef', gold:'#ffd46b', red:'#ff626d', violet:'#c38aff', text:'#eef8ff', muted:'#8198b4', line:'#24405a' };
export const BEST_KEY = 'scrapstorm.orbital.best.v1';
// Secondary rules are centralized here as well, so balancing never requires renderer edits.
export const RULES = { surgeEvery:5, chainEvents:4, chainDecayInterval:.7, speedPerWave:.065, intervalPerWave:.09, bulletLifetime:1.3, bulletRadius:5, orbHitRadius:23, playerMargin:28, verticalMargin:18, shieldInvulnerability:.6 };
export const LOOT = { perKill:3, elite:14, clear:12, spread:45, lifetime:18, normalAttraction:105, attractionBase:140, attractionScale:330, attractionFalloff:300, powerChance:.075, powerLifetime:15, powerDuration:8, powerRadius:30, powerAttraction:250, powerPull:2 };
export const FX = { popupLifetime:1.2, popupSpeed:35, particleBaseSpeed:40, particleSpeed:180, particleMinLife:.3, particleExtraLife:.5, particleFriction:.97, hitFlash:.35, hitShake:13, shakeDecay:36, hitStop:.055, killStop:.025, trailLife:.22, bannerDuration:3 };
export const ENEMY_RULES = { spawnRadiusX:560, spawnRadiusY:230, fireBase:1, fireJitter:2, spinnerOrbit:1.1, rockDrift:1.7, eliteFire:1.25, spinnerFire:2.7, plasmaSpeed:140, plasmaLifetime:7, plasmaSpread:.26, shardOffset:17 };
