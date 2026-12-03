import 'server-only';
import { randomInt } from 'node:crypto';
export function executiveUid(prefix: 'GS'|'JS'|'SH'|'TS'|'TR'|'EC'|'PM'|'DD') {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return prefix + Array.from({length: 6}, () => alphabet[randomInt(alphabet.length)]).join('');
}
