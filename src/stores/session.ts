// src/stores/session.ts
// Centralized session cookie name. The Next.js proxy (src/proxy.ts) reads
// this cookie to gate routes server-side. The backend currently does not
// set it; we set it client-side as a presence marker whenever the user is
// in the auth store.
//
// When the backend eventually sends a Set-Cookie with the real session
// (e.g. connect.sid), this client-side marker becomes redundant and can
// be removed.

export const SESSION_COOKIE = "bcm_access_token";
