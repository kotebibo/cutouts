// Base58 addresses: validation (32 bytes, as analysis/lookup.py valid_address), FNV-1a shards (lookup.shard_of and
// wallet_index.fnv_shard) and the 6-byte wallet key used by data/hosted/wallet_k.bin and token_lists/.
import { createHash } from "node:crypto";

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const B58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/** Base58 address -> its 32 bytes, or null when it does not decode to exactly 32 bytes. */
export function decode32(s) {
  const bytes = [];
  for (const ch of s) {
    let carry = B58.indexOf(ch);
    if (carry < 0) return null;
    for (let i = 0; i < bytes.length; i++) {
      carry += bytes[i] * 58;
      bytes[i] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  for (let i = 0; i < s.length && s[i] === "1"; i++) bytes.push(0);
  if (bytes.length !== 32) return null;
  return Uint8Array.from(bytes.reverse());
}

export function isAddress(s) {
  return typeof s === "string" && B58_RE.test(s) && decode32(s) !== null;
}

/** FNV-1a 32-bit of the address. */
export function fnv(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** web/public/data/lookup_static/NN.json: two decimal digits, 64 shards. */
export const lookupShardName = (a) => String(fnv(a) % 64).padStart(2, "0");
/** data/hosted/token_lists/NN.json: two hex digits, 256 shards (same as token_static/). */
export const hexShardName = (a) => (fnv(a) % 256).toString(16).padStart(2, "0");

/** First 6 bytes of SHA-256(the 32 address bytes) as {hi: uint32, lo: uint16}, or null. A hash, not the address's own
 *  leading bytes: vanity addresses share those (4 of 787,564 wallets collided on a 6-byte prefix, none on the hash). */
export function walletKey(a) {
  const raw = decode32(a);
  if (!raw) return null;
  const b = createHash("sha256").update(raw).digest();
  return { hi: b.readUInt32BE(0), lo: b.readUInt16BE(4) };
}
