// Mulberry32, with unsigned output so seeds replay identically in Node and Chrome.
export function createRandom(seed=7) {
 let cursor=seed>>>0;
 return () => {
  cursor=(cursor+0x6d2b79f5)>>>0;
  let mixed=Math.imul(cursor^(cursor>>>15),cursor|1);
  mixed^=mixed+Math.imul(mixed^(mixed>>>7),mixed|61);
  return ((mixed^(mixed>>>14))>>>0)/4294967296;
 };
}
