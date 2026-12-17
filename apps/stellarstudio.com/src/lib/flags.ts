/** Só o valor exato 'true' liga a política de privacidade revisada. */
export function isPrivacyPolicyReviewed(): boolean {
  return process.env.PRIVACY_POLICY_REVIEWED === 'true'
}
