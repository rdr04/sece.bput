export function vibrationAt(amplitude: number, seconds: number) {
  return seconds >= 1.05 ? 0 : amplitude * Math.exp(-5.8 * seconds) * Math.cos(2 * Math.PI * 8.5 * seconds);
}

export function stringShape(position: number, amplitude: number) {
  if (amplitude === 0) return "M0 15L400 15";
  const peak = Math.max(.08, Math.min(.92, position)) * 400;
  return `M0 15 Q${peak / 2} ${15 + amplitude} ${peak} ${15 + amplitude} Q${peak + (400 - peak) / 2} ${15 + amplitude} 400 15`;
}

export function crossing(x0: number, y0: number, x1: number, y1: number, bounds: {left: number; top: number; width: number; height: number}) {
  if (y1 === y0 || bounds.width <= 0) return null;
  const fraction = (bounds.top + bounds.height / 2 - y0) / (y1 - y0);
  // Excluding the previous endpoint prevents duplicate hits on adjacent events.
  if (fraction <= 0 || fraction > 1) return null;
  const x = (x0 + (x1 - x0) * fraction - bounds.left) / bounds.width;
  return x >= 0 && x <= 1 ? x : null;
}
