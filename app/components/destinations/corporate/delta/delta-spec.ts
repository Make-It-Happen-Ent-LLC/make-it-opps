export const deltaSpec = {
  stage: { aspect: [16, 9], background: "#11100f" },
  plate: { x: 0, y: 0, width: 100, height: 100, z: 10, from: { y: 0, scale: 1 }, to: { y: 28, scale: 1.06 }, scrub: 1.4 },
  jordan: { x: 56, y: 12, width: 22, height: 85, z: 20, from: { y: 24, scale: .98, opacity: 1 }, to: { y: -56, scale: 1.04, opacity: 1 }, scrub: 1.1, opacity: 1 },
  shader: { z: 5, x: 0, y: 0, width: 100, height: 100, type: "simplex_noise_gradient", visibleBandPx: [12,10], palette: ["#F7DFB8", "#9FB5CC", "#D6A673", "#7E7B79"], sun: [.31, .30], flowSpeed: .35, noiseScale: 1.6 },
  eyebrow: { x: 6, y: 10, width: 24, height: 5, z: 30, stagger: .02 },
  title: { x: 6, y: 66, width: 46, height: 18, z: 30, delay: .2, lineStagger: .05, wordStagger: .05 },
  actions: { x: 6, y: 85, width: 36, height: 8, z: 30, stagger: .04 },
} as const;
export const deltaAssets = {
  master: "/media/rooms-preview/delta-specimen/master.webp",
  plate: "/media/rooms-preview/delta-specimen/plate.webp",
  jordan: "/media/rooms-preview/delta-specimen/jordan-alpha.webp",
  gradient: "/media/rooms-preview/delta-specimen/gradient.webp",
} as const;
export const deltaCopy = {
  eyebrow: "Corporate",
  title: [["Bring", "the", "room"], ["to", "life."]],
  primary: "Check your date",
  secondary: "Explore Corporate",
  booking: "/booking?event=corporate",
  corporate: "/preview/rooms/corporate",
} as const;
