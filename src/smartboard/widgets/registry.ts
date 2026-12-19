/**
 * Small hooks that let the ink layer talk to widgets without importing them.
 * A 3D widget registers a function that turns a line drawn over it into a cutting plane.
 */
export type ScreenPoint = { x: number; y: number };

/** `a`, `b`: the ends of a drawn line in screen (client) pixels. Returns true if it was used. */
type CutHandler = (a: ScreenPoint, b: ScreenPoint) => boolean;

export const cutHandlers = new Map<string, CutHandler>();
