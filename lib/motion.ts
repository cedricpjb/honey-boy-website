export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const;

export const dur = { fast: 0.18, base: 0.32, slow: 0.7 } as const;

export const spring = { ui: { stiffness: 420, damping: 32 } } as const;
