import { z } from 'zod';
export const pagination = z.object({limit: z.coerce.number().int().min(1).max(100).default(25), cursor: z.uuid().optional()});
