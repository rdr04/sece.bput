import { z } from 'zod';
export const uploadMetadata = z.object({size: z.number().int().positive().max(5 * 1024 * 1024), type: z.enum(['image/png', 'image/jpeg', 'image/webp', 'application/pdf', 'text/csv'])});
export function objectName(owner: string, extension: 'png'|'jpg'|'webp'|'pdf'|'csv') {
  z.uuid().parse(owner);
  return `${owner}/${crypto.randomUUID()}.${extension}`;
}
