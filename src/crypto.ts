// Coffre-fort : chiffrement AES-GCM côté appareil.
// La clé n'est jamais enregistrée en clair. Cette première version chiffre
// un export protégé ; le chiffrement des champs dans IndexedDB est une étape suivante.
const enc = new TextEncoder();
const dec = new TextDecoder();

async function deriveKey(password: string, salt: Uint8Array) {
  const material = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  );
}
export async function encryptBackup(value: unknown, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(value)));
  return {
    format: 'nodevault-encrypted', version: 1,
    salt: toBase64(salt), iv: toBase64(iv), data: toBase64(new Uint8Array(cipher))
  };
}
export async function decryptBackup(payload: any, password: string) {
  if (payload?.format !== 'nodevault-encrypted' || payload?.version !== 1) throw new Error('Format de coffre-fort inconnu.');
  const key = await deriveKey(password, fromBase64(payload.salt));
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(payload.iv) }, key, fromBase64(payload.data));
  return JSON.parse(dec.decode(plain));
}
function toBase64(bytes: Uint8Array) {
  let binary = '';
  bytes.forEach(b => binary += String.fromCharCode(b));
  return btoa(binary);
}
function fromBase64(value: string) {
  return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}