// Certificate helpers (client-side only). Records in certificates.json are encrypted with the certificate code,
// so the file never exposes student names; only someone holding the code can read a record.
const PKCert = (() => {
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  function norm(c) {
    c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length === 14 && c.startsWith('PK')) c = c.slice(2);
    return c;
  }
  function pretty(c) { return 'PK-' + c.slice(0, 4) + '-' + c.slice(4, 8) + '-' + c.slice(8, 12); }
  function gen() {
    const r = crypto.getRandomValues(new Uint8Array(12));
    return Array.from(r, x => ALPHA[x % 32]).join('');
  }
  async function hash(code) {
    const d = await crypto.subtle.digest('SHA-256', enc.encode('pk-cert:' + code));
    return Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, '0')).join('');
  }
  async function key(code, salt) {
    const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, base,
      { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function encrypt(code, obj) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const k = await key(code, salt);
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(obj)));
    return { salt: b64(salt), iv: b64(iv), data: b64(data) };
  }
  async function decrypt(code, rec) {
    const k = await key(code, unb64(rec.salt));
    const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(rec.iv) }, k, unb64(rec.data));
    return JSON.parse(dec.decode(p));
  }
  return { norm, pretty, gen, hash, encrypt, decrypt };
})();
