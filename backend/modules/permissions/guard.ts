import 'server-only';
import { authenticationContext } from '../identity/context';
export async function requirePermission(request: Request, permission: string) {
  if (!/^[a-z]+\.[a-z_]+$/.test(permission)) throw new Error('FORBIDDEN');
  const context = await authenticationContext(request);
  const {data, error} = await context.client.rpc('has_permission', {requested: permission});
  if (error || data !== true) throw new Error('FORBIDDEN');
  // Resource ownership, department and approval guards are mandatory in each future module.
  return context;
}
