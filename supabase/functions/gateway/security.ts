const bytes = new TextEncoder();
export async function verifySignature(
  raw: string,
  signature: string,
  secret: string,
) {
  if (!secret || !/^[a-fA-F0-9]{64}$/.test(signature)) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    bytes.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const sig = Uint8Array.from(signature.match(/../g)!, (x) => parseInt(x, 16));
  return crypto.subtle.verify("HMAC", key, sig, bytes.encode(raw));
}
export async function token(message: string) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", bytes.encode(message)),
    ),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
}
