// Interactive prototypes that live inside the portfolio. A project opts in with `prototype: <key>`.
export const prototypeKeys = ["glaucoseg", "referer"] as const;
export type PrototypeKey = (typeof prototypeKeys)[number];
