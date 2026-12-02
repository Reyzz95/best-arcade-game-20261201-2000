// Node 22 stdlib entry: static game and real captures become a deterministic dossier.
import { cpSync, mkdirSync, writeFileSync, readdirSync, lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';
const source = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
 text_max_bytes: 163840,
 screenshots: {max:4,max_bytes:262144},
 game_max_files:993,
 game_max_bytes:50331648,
 game_path_max_bytes:1000,
};

// Enumerate every cap refusal instead of hiding later problems behind the first error.
function inspectEntry(root:string):string[] {
 const refusals:string[]=[];let entries=0,bytes=0;
 function walk(folder:string,relative='') {
  for(const name of readdirSync(folder).sort()){
   const rel=relative?`${relative}/${name}`:name,path=join(folder,name),stat=lstatSync(path);entries++;
   if(Buffer.byteLength(rel)>1000)refusals.push(`dossier cap: game/${rel}: path exceeds 1000 bytes`);
   if(stat.isDirectory())walk(path,rel);
   else if(stat.isFile()){bytes+=stat.size;if(rel==='index.html'&&stat.size>1048576)refusals.push('dossier cap: game/index.html exceeds 1 MiB');}
   else refusals.push(`dossier: game/${rel} is not a plain file or directory`);
  }
 }
 try{walk(join(root,'game'));if(!lstatSync(join(root,'game/index.html')).isFile())refusals.push('dossier: game/index.html must be a regular file');}catch(error){refusals.push(`dossier: game tree cannot be read: ${String(error)}`);}
 if(entries>993)refusals.push(`dossier cap: game/ has ${entries} entries (max 993)`);
 if(bytes>50331648)refusals.push(`dossier cap: game/ is ${bytes} bytes (max 50331648)`);
 try{
  const names=readdirSync(join(root,'screenshots')).filter(n=>!n.startsWith('.')).sort();
  if(names.length<3||names.length>4)refusals.push(`dossier: screenshots/ has ${names.length} images; provide 3 or 4`);
  for(const name of names){const path=join(root,'screenshots',name),stat=lstatSync(path);if(!stat.isFile()){refusals.push(`dossier: screenshots/${name} must be a regular file`);continue;}
   if(!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name))refusals.push(`dossier: screenshots/${name} has an invalid filename`);
   if(stat.size>262144)refusals.push(`dossier cap: screenshots/${name} is ${stat.size} bytes (max 262144)`);
   const head=readFileSync(path).subarray(0,8),png=Buffer.from([137,80,78,71,13,10,26,10]);
   if(!head.equals(png)&&!(head[0]===255&&head[1]===216&&head[2]===255))refusals.push(`dossier: screenshots/${name} is neither PNG nor JPEG`);
  }
 }catch(error){refusals.push(`dossier: screenshots/ cannot be read: ${String(error)}`);}
 return refusals;
}
mkdirSync(output,{recursive:true});
cpSync(join(source,'game'),join(output,'game'),{recursive:true});
cpSync(join(source,'screenshots'),join(output,'screenshots'),{recursive:true});
try{
 const dossier=buildDossier(output,caps);
 const refusals=inspectEntry(output);
 if(refusals.length)throw new DossierError(refusals.join('\n'));
 if(Buffer.byteLength(dossier)>1572864)throw new DossierError('dossier cap: dossier.json exceeds 1.5 MiB');
 writeFileSync(join(output,'dossier.json'),dossier);
}catch(error){
 if(!(error instanceof DossierError))throw error;
 console.error('main.ts: no dossier.json written: buildDossier refuses this entry');
 for(const reason of inspectEntry(output))console.error(`  ${reason}`);
 console.error(`  buildDossier: ${error.message}`);process.exitCode=1;
}
