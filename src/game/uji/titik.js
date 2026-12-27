// Ruang uji: titik simpan, momen yang diingat sendiri, dan kode untuk dikirim.
const POINTS = "audit-lab-points";
const MOMENTS = "audit-lab-moments";
const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};
const write = (key, list) => {
  // Kalau penuh, yang paling lama dibuang dulu.
  for (let n = list.length; n > 0; n = Math.floor(n / 2))
    try {
      return void localStorage.setItem(key, JSON.stringify(list.slice(0, n)));
    } catch {}
};
export const points = () => read(POINTS);
export const moments = () => read(MOMENTS);
export const savePoint = (one) => write(POINTS, [one, ...points().filter((p) => p.name !== one.name)]);
export const dropPoint = (name) => write(POINTS, points().filter((p) => p.name !== name));
export function remember(one) {
  const [last] = moments();
  if (last && one.when - last.when < 1500) return;
  write(MOMENTS, [one, ...moments()].slice(0, 30));
}

const HEAD = "UJI1:";
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
export async function toCode(state) {
  const small = await through(new TextEncoder().encode(JSON.stringify(state)), new CompressionStream("deflate-raw"));
  return HEAD + btoa(String.fromCharCode(...small));
}
export const isCode = (text) => text.trim().startsWith(HEAD);
export async function fromCode(text) {
  try {
    const small = Uint8Array.from(atob(text.trim().slice(HEAD.length)), (c) => c.charCodeAt(0));
    const state = JSON.parse(new TextDecoder().decode(await through(small, new DecompressionStream("deflate-raw"))));
    return Array.isArray(state?.flags) ? state : null;
  } catch {
    return null;
  }
}
