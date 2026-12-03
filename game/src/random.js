export function makeRandom(seed = 1) {
  let value = Number(seed) >>> 0;
  if (value === 0) value = 0x6d2b79f5;

  return function random() {
    value = (value + 0x6d2b79f5) >>> 0;
    let mixed = value;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(items, random = Math.random) {
  if (!Array.isArray(items)) throw new TypeError('Shuffle expects an array.');
  if (typeof random !== 'function') throw new TypeError('Shuffle expects a random-number function.');
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}
