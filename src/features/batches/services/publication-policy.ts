/** Inputs must be established by server-side verification, never browser flags. */
export interface PublicationAuthorization {
  accountActive: boolean; ownerVerified: boolean; consentRecorded: boolean;
  safeguarding: 'adult-verified' | 'minor-approved' | 'pending'; reviewerApproved: boolean; withdrawn: boolean;
}
export function mayPublish(a: PublicationAuthorization) {
  return a.accountActive && a.ownerVerified && a.consentRecorded && a.reviewerApproved && !a.withdrawn && a.safeguarding !== 'pending';
}
