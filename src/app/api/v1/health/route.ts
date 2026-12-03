import { success } from '../../../../../backend/http/responses';
export const dynamic = 'force-dynamic';
export function GET() { return success({status: 'ok'}); }
