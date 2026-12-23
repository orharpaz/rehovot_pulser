// Edge-runtime counterpart of isValidSessionToken in ./auth.ts. Middleware cannot
// use Node's crypto, so this computes the same HMAC with Web Crypto.
// Keep the secret, password and hash in sync with computeSessionToken.
export async function isValidSessionTokenEdge(token: string): Promise<boolean> {
  const password = process.env.ADMIN_PASSWORD ?? 'admin'
  const secret = process.env.ADMIN_SESSION_SECRET ?? 'dev-session-secret'
  const encoder = new TextEncoder()

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(password))
  const expected = Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  return token === expected
}
