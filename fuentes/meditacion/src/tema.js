/* Tokens de color, iguales a los del diseño (Med-App) */
export const ACC = {
  "Ámbar": { d: [240, 179, 107], dc: [255, 214, 160], lb: "#B9692A", lt: "#8A4F12", lg: [214, 140, 70], lc: [240, 170, 100] },
  "Lavanda": { d: [185, 167, 242], dc: [226, 216, 255], lb: "#6E55C9", lt: "#4F37A8", lg: [140, 110, 220], lc: [170, 145, 240] },
  "Salvia": { d: [156, 201, 164], dc: [208, 236, 212], lb: "#3F7A52", lt: "#2D5E3D", lg: [90, 160, 110], lc: [125, 190, 140] },
  "Rosa": { d: [239, 163, 179], dc: [255, 216, 224], lb: "#B4486A", lt: "#8E2F50", lg: [220, 120, 150], lc: [240, 150, 175] },
  "Azul": { d: [151, 180, 240], dc: [212, 225, 255], lb: "#3D63C9", lt: "#2848A0", lg: [100, 140, 230], lc: [130, 165, 240] },
};
export const ACENTOS = Object.keys(ACC);
const hex = (c) => "#" + c.map((x) => ("0" + Math.round(x).toString(16)).slice(-2)).join("").toUpperCase();
const rgb = (c) => c.join(",");
const mix = (c, to, w) => c.map((x, i) => x + (to[i] - x) * w);

export function tokens(dark, acento) {
  const A = ACC[acento] || ACC["Ámbar"];
  const t = dark
    ? { dark: true, ink: "#EEEBE4", ink2: "#C9C5BC", muted: "#8F8B83", line: "#24221F", soft: "#1D1C1A", on: "#33312D", warn: "#F29A8A", plain: "#0C0B0A", sheet: "#171513", scrim: "rgba(0,0,0,0.6)" }
    : { dark: false, ink: "#24211C", ink2: "#4D4840", muted: "#7A7469", line: "#E6DFD3", soft: "#EFE8DC", on: "#FFFFFF", warn: "#A8321F", plain: "#F6F2EC", sheet: "#FFFFFF", scrim: "rgba(36,33,28,0.35)" };
  t.glow = dark
    ? `radial-gradient(130% 60% at 50% 58%, ${hex(mix(A.d, [12, 11, 10], 0.84))} 0%, #14110E 48%, #0C0B0A 100%)`
    : `radial-gradient(130% 60% at 50% 58%, ${hex(mix(A.lc, [255, 255, 255], 0.62))} 0%, #F7F1E8 50%, #F6F2EC 100%)`;
  const acc = dark
    ? { btn: hex(A.d), onBtn: "#16130E", text: hex(A.d), halo: `rgba(${rgb(A.d)},0.10)`, glow: `rgba(${rgb(A.d)},0.35)`, core: `rgba(${rgb(A.dc)},0.9)` }
    : { btn: A.lb, onBtn: "#FFFFFF", text: A.lt, halo: `rgba(${rgb(A.lg)},0.12)`, glow: `rgba(${rgb(A.lg)},0.35)`, core: `rgba(${rgb(A.lc)},0.95)` };
  // La sesión es siempre oscura: usa la versión del acento para fondo oscuro
  const sx = { rgb: rgb(A.d), core: rgb(A.dc), hex: hex(A.d) };
  return { t, acc, sx, swatch: (k) => (dark ? hex(ACC[k].d) : ACC[k].lb) };
}

export const I = {
  play: "M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z", pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
  back: "m15 18-6-6 6-6", chevR: "m9 18 6-6-6-6", chevD: "m6 9 6 6 6-6", close: "M18 6 6 18M6 6l12 12", menu: "M5 9h14M5 15h14",
  bell: "M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  heart: "M12 20s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14", check: "m5 12 5 5 9-10", skip: "M5 5.5v13l8.5-6.5zM13 5.5v13l8.5-6.5z",
  minus: "M5 12h14", plus: "M12 5v14M5 12h14",
};
