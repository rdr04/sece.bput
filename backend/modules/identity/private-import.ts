import 'server-only';
import {requirePermission} from '../permissions/guard';
// Prepared boundary only. No upload/import endpoint is exposed before verified identity workflows.
export async function authorizePrivateImport(request: Request) {
  return requirePermission(request, 'members.import');
}
export const importPolicy = {bucket:'temporary-imports',maxBytes:5242880,maxRows:5000,retentionHours:24,requiresVerifiedInstitutionalSource:true} as const;
