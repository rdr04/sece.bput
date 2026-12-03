import 'server-only';
import { z } from 'zod';
export async function validatedBody<T>(request: Request, schema: z.ZodType<T>, origins: string[]) {
  if (!origins.includes(request.headers.get('origin') || '')) throw new Error('ORIGIN_DENIED');
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new Error('UNSUPPORTED_MEDIA_TYPE');
  const reader=request.body?.getReader();
  if(!reader)throw new Error('VALIDATION_ERROR');
  const chunks: Uint8Array[]=[];let size=0;
  try {for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>65536){await reader.cancel();throw new Error('PAYLOAD_TOO_LARGE');}chunks.push(value);}}finally{reader.releaseLock();}
  return schema.parse(JSON.parse(Buffer.concat(chunks).toString('utf8')));
}
// Only explicitly allowed fields reach logs; arbitrary request bodies/errors never do.
export function logEvent(event: {requestId: string; code: string; status: number; durationMs: number}) {
  console.info(JSON.stringify({requestId:event.requestId,code:event.code,status:event.status,durationMs:event.durationMs}));
}
