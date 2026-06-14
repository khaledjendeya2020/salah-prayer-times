export function getDateKey(d = new Date()): string {
  return d.toLocaleDateString('en-GB').replace(/\//g, '-');
}
