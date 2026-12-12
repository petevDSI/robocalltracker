/** SHA-256 of a file as lowercase hex. Runs in the browser; the file is never uploaded. */
export const sha256Hex = async (blob: Blob) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

/** Pulls a 64-character fingerprint out of pasted text, or returns "" when there is not exactly one. */
export const cleanFingerprint = (text: string) => {
  const found = text.toLowerCase().match(/[0-9a-f]{64}/g);
  return found && new Set(found).size === 1 ? found[0] : "";
};
