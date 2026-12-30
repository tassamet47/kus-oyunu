// Kurallar: çizim yok, node ile de çalışır (tools/denge.mjs). Metre ve saniye.
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const D = { yer: -21, cirp: 7.1, suz: -2.1, dus: -14, tavan: 11.5, cikis: 8.6, tasi: 9, kac: 2.4, r: .34, kr: 1.05, derin: 8.6 };
// Nehir ağzından kaynağa altı bölge, her bölgede iki yuva. boş: geçidin açıklığı, hız m/sn, ara: geçitler arası, oynak: açıklığı sallanan geçit payı
export const BOLGE = [
  { ad: 'Söğütlü Kıyı', bos: 4.6, hiz: 8.6, ara: 15.5, fark: 2.4, oynak: 0 },
  { ad: 'Şelaleli Kanyon', bos: 4.05, hiz: 9.0, ara: 15, fark: 3.1, oynak: 0 },
  { ad: 'Gökkuşağı Çağlayanı', bos: 3.9, hiz: 9.4, ara: 15, fark: 3.2, oynak: .3 },
  { ad: 'Ulu Orman', bos: 3.7, hiz: 9.6, ara: 14.8, fark: 3.6, oynak: .15 },
  { ad: 'Nilüfer Gölü', bos: 3.6, hiz: 10.2, ara: 15.4, fark: 3.8, oynak: .3 },
  { ad: 'Nehrin Kaynağı', bos: 3.45, hiz: 10.4, ara: 15, fark: 3.6, oynak: .45 },
  // kaynaktan sonrası sonsuz: önce yeni yerler, sonra hepsi karışık sırayla
  { ad: 'Karlı Vadi', bos: 3.8, hiz: 9.6, ara: 15, fark: 3.4, oynak: .2 },
  { ad: 'Palmiye Koyu', bos: 3.8, hiz: 9.8, ara: 15.2, fark: 3.4, oynak: .25 },
  { ad: 'Lavanta Tepeleri', bos: 3.7, hiz: 10, ara: 15.2, fark: 3.6, oynak: .3 },
  { ad: 'Kaktüs Kanyonu', bos: 3.7, hiz: 9.8, ara: 15, fark: 3.6, oynak: .3 },
  { ad: 'Kristal Vadi', bos: 3.7, hiz: 9.8, ara: 15, fark: 3.6, oynak: .4 },
  { ad: 'Şeker Diyarı', bos: 3.7, hiz: 10, ara: 15.2, fark: 3.6, oynak: .35 },
  { ad: 'Fenerli Gece', bos: 3.8, hiz: 9.6, ara: 15.2, fark: 3.4, oynak: .25 },
  { ad: 'Bambu Korusu', bos: 3.7, hiz: 9.8, ara: 15, fark: 3.6, oynak: .3 },
  { ad: 'Balkabağı Tarlası', bos: 3.7, hiz: 10, ara: 15.2, fark: 3.6, oynak: .35 },
  { ad: 'Mercan Bahçesi', bos: 3.6, hiz: 10.2, ara: 15.4, fark: 3.6, oynak: .4 },
  { ad: 'Kor Vadisi', bos: 3.6, hiz: 10.2, ara: 15.2, fark: 3.6, oynak: .45 }];
export const YUVA = 13, GECIT = 14, BAS = 24, SON = 20; // 0. yuva nehir ağzında, 12. yuva kaynakta
// b. çift yuvanın teması: ilk tur sırayla, sonra her tur yeniden karılır; aynı tema arka arkaya gelmez
const KAR = new Map(), karma = t => { if (!KAR.has(t)) { const N = BOLGE.length, L = [...Array(N).keys()], r = rng(t * 7717 + 3); if (t) { for (let i = N - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } const o = karma(t - 1)[N - 1]; if (L[0] === o) [L[0], L[1]] = [L[1], L[0]]; } KAR.set(t, L); } return KAR.get(t); };
export const temaNo = b => b <= 0 ? 0 : karma(b / BOLGE.length | 0)[b % BOLGE.length], bolgeNo = y => temaNo(y >> 1), uz = y => BAS + (GECIT - 1) * BOLGE[bolgeNo(y)].ara + SON;
// yuvaların yeri gerektikçe hesaplanır; uçuş hep 0 yakınından başlar ki uzakta sayılar bozulmasın
const ZL = [0]; let tb = 0; const zl = y => { while (ZL.length <= y) ZL.push(ZL[ZL.length - 1] + uz(ZL.length - 1)); return ZL[y]; };
export const taban = y => { const d = zl(y) !== tb; tb = zl(y); return d; }, yuvaZ = y => zl(y) - tb;
let yi = 0; export const bolgeZ = z => { const q = z + tb; while (yi > 0 && ZL[yi] > q) yi--; while (zl(yi + 1) <= q) yi++; const y = yi, b = y >> 1, a = y ? (y - 1) >> 1 : 0, u = Math.min(1, Math.max(0, (q - ZL[y]) / 34)); return { y, a, b, u: a === b ? 1 : u * u * (3 - 2 * u) }; };
// y. yuvadan sonrakine kadar olan geçitler ve balıklar
export function parkur(y) {
  const b = BOLGE[bolgeNo(y)], ek = y < 12 ? (y % 2) * .16 : .08 + Math.min(.34, (y - 12) * .012), r = rng(y * 977 + 31), g = [], bos = b.bos - ek; let m = 4.4, f = [];
  for (let i = 0; i < GECIT; i++) { const h = bos / 2 + .55, u = 8.6 - bos / 2 + .4; let yeni = m; for (let k = 0; k < 12; k++) { yeni = h + r() * (u - h); const d = Math.abs(yeni - m); if (d <= b.fark && d > b.fark * .25) break; yeni = Math.max(h, Math.min(u, m + (r() < .5 ? -1 : 1) * b.fark * .6)); } m = i ? yeni : 4.4; const o = i > 2 && r() < b.oynak ? .55 + r() * .35 : 0; g.push({ z: yuvaZ(y) + BAS + i * b.ara, m, bos: bos + o * .5, o, w: 1.1 + r() * .5, f: r() * 6.28, i, gec: 0, tur: r() }); }
  // Balık: kuş yaklaşınca uçuş çizgisinin biraz altına sıçrar. Altın alabalık daha alçaktır, iki balık sayılır.
  let son = -2; for (let i = 0; i < GECIT - 1; i++) { const n = g[i + 1], yol = (g[i].m + n.m) / 2; if (i - son < 2 && r() < .3) continue; if (r() < .85) { son = i; const alt = i > 2 && r() < .28; f.push({ z: g[i].z + b.ara * .5, alt: alt ? 1 : 0, te: Math.max(1.2, Math.min(5, alt ? yol - 1.9 : Math.max(yol - 1, n.m - n.bos / 2 + .5))), t: r() * 3, al: 0, y: 0 }); } }
  // Dipteki iri balık: ancak yüksekten, süzülmeden dalınca erişilir. Hep yüksek bir geçidin ardında ve inilebilir bir geçidin önünde durur.
  const aday = g.map((q, i) => i).filter(i => i > 0 && i < GECIT - 1 && g[i].m >= 4.1 && g[i + 1].m - g[i + 1].bos / 2 < (y ? 2.7 : 2.2)).sort((p, q) => g[q].m - g[p].m).slice(0, 2); for (const i of aday) { f = f.filter(q => q.z < g[i].z || q.z > g[i + 1].z); f.push({ z: g[i].z + b.ara * .43, alt: 0, der: 1, t: r() * 3, al: 0, y: 0 }); } f.sort((p, q) => p.z - q.z);
  return { g, f, hiz: b.hiz * (y < 12 ? 1 : 1 + Math.min(.08, (y - 12) * .003)), bit: yuvaZ(y + 1) };
}
export const merkez = (g, t) => g.o ? g.m + Math.sin(t * g.w + g.f) * g.o : g.m;
export const balikY = (f, t, dz = 99) => { if (f.der) return -1.15 + .08 * Math.sin(t * 1.3 + f.t); return Math.max(-.5, f.te * (1 - ((dz - .2) / 6) ** 2)); }; export const BY = 1.75;
export function kur(y, suru) { return { y0: y, y, z: yuvaZ(y), h: 3.9, v: 0, t: 0, st: 'uc', P: parkur(y), gaga: 0, suru, kac: 0, sayi: 0, bas: 0, su: 0, olay: [], fren: 0 }; }
export const cirp = W => { if (W.st !== 'uc' || W.su > 0) return; W.v = Math.max(W.v, D.cirp); W.olay.push(['cirp']); };
export function adim(W, dt) {
  W.t += dt; if (W.st !== 'uc') return; const P = W.P, kal = P.bit - W.z, b = P.hiz;
  if (kal < 13) { W.st = 'kon'; W.olay.push(['kon']); return; }
  W.kac = Math.max(0, W.kac - dt); W.z += b * dt * (W.su > 0 ? .82 : 1);
  if (W.su > 0) { W.su -= dt; W.h += ((W.derin ? -1.5 : -.75) - W.h) * Math.min(1, dt * 14); if (W.su <= 0) { W.v = W.derin ? D.cikis + 5 : D.cikis; W.olay.push(['cik']); } }
  else { W.v = Math.max(D.dus, W.v + D.yer * dt); if (W.bas && W.v < D.suz) W.v += (D.suz - W.v) * Math.min(1, dt * 16); W.h += W.v * dt; if (W.h > D.tavan) { W.h = D.tavan; W.v = Math.min(0, W.v); } if (W.h < 0 && W.v <= 0) { W.derin = W.v <= -D.derin ? 1 : 0; W.su = W.derin ? .3 : .2; W.v = 0; W.olay.push(['dal', W.derin]); } }
  for (const f of P.f) { if (f.al) continue; const dz = f.z - W.z; if (dz > 3 || dz < -1.6) continue; const y = balikY(f, W.t, dz); if (Math.abs(dz) < (f.der ? 2.9 : 1.5) && (f.der ? W.su > 0 && W.derin : Math.abs(y - W.h) < BY || W.h < 1)) { f.al = 1; const n = Math.min(D.tasi - W.gaga, f.der ? 3 : f.alt ? 2 : 1); W.gaga += n; W.olay.push(['balik', f, n]); } }
  for (const g of P.g) { const dz = g.z - W.z; if (dz > 2 || g.gec) continue; if (dz < -D.kr) { g.gec = 1; W.sayi++; W.olay.push(['gecit', g, g.pay ?? 9]); continue; } if (Math.abs(dz) > D.kr || W.kac > 0) continue; const m = merkez(g, W.t); g.pay = Math.min(g.pay ?? 9, W.h - D.r - m + g.bos / 2, m + g.bos / 2 - W.h - D.r); if (W.h - D.r < m - g.bos / 2 || W.h + D.r > m + g.bos / 2) { carp(W, g); return; } }
}
function carp(W, g) { W.olay.push(['carp', g]); if (W.suru > 0) { W.suru--; W.kac = D.kac; W.gaga = Math.max(0, W.gaga - 1); W.h = Math.max(3, Math.min(6, merkez(g, W.t))); W.v = 3; W.su = 0; W.olay.push(['devral']); } else { W.st = 'son'; W.olay.push(['son']); } }
// Yuvaya varış: balıklar yavrulara sırayla gider; üç balık yiyen yavru uçar.
export const yavru = (n, i) => Math.max(0, Math.min(3, n - i * 3)), ucan = n => Math.min(3, n / 3 | 0);
export function var_(W, yem) { const o = yem[W.y + 1] || 0, y = Math.min(9, o + W.gaga); yem[W.y + 1] = y; const yeni = ucan(y) - ucan(o); W.suru = Math.min(3, Math.max(W.suru + yeni, ucan(y))); const g = W.gaga; W.gaga = 0; return { o, y, yeni, g }; }
export function devam(W) { W.y++; W.P = parkur(W.y); W.z = yuvaZ(W.y); W.h = 3.9; W.v = 0; W.st = 'uc'; W.su = 0; W.kac = 0; }
