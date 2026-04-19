const BOM = "\uFEFF";

function stripJsonWrapping(value: string): string {
  let s = value.trim();
  if (s.startsWith(BOM)) s = s.slice(1);
  // Common .env mistake: wrapping the whole JSON in single quotes
  if (s.length >= 2 && s.startsWith("'") && s.endsWith("'")) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function parseJsonWithHint(label: string, source: string): Record<string, unknown> {
  const s = stripJsonWrapping(source);
  try {
    return JSON.parse(s) as Record<string, unknown>;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const prefix = s.slice(0, 48).replace(/\s+/g, " ");
    throw new Error(
      `${label}: ${msg}. Check that the value is valid JSON (one line, keys in double quotes). Starts with: ${prefix}${s.length > 48 ? "…" : ""}`,
    );
  }
}

/**
 * Google service account JSON stores PEM newlines as JSON escapes (`\n`). After loading from
 * `.env`, those escapes are often still the two characters `\` + `n`, which breaks OpenSSL
 * (`error:1E08010C:DECODER routines::unsupported`). Normalize to real newlines.
 *
 * Also fixes a common copy-paste bug: base64 starts with `nMII` instead of `MII` (extra `n`
 * after the header line), which makes the PEM decoder fail.
 */
function normalizeServiceAccountCredentials(creds: Record<string, unknown>): void {
  const pk = creds.private_key;
  if (typeof pk !== "string") return;

  let normalized = pk.replace(/\\n/g, "\n").trim();
  normalized = normalized.replace(
    /(-----BEGIN PRIVATE KEY-----)\r?\nn(MII)/,
    "$1\n$2",
  );
  normalized = normalized.replace(
    /(-----BEGIN RSA PRIVATE KEY-----)\r?\nn(MII)/,
    "$1\n$2",
  );
  creds.private_key = normalized;
}

export function parseServiceAccountJson(): Record<string, unknown> {
  const b64 = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_B64?.trim();
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();

  let creds: Record<string, unknown>;
  if (b64) {
    const json = Buffer.from(b64, "base64").toString("utf8");
    creds = parseJsonWithHint("GOOGLE_SERVICE_ACCOUNT_JSON_B64 decodes to invalid JSON", json);
  } else if (raw) {
    creds = parseJsonWithHint("GOOGLE_SERVICE_ACCOUNT_JSON", raw);
  } else {
    throw new Error(
      "Set GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_SERVICE_ACCOUNT_JSON_B64 in your environment",
    );
  }

  normalizeServiceAccountCredentials(creds);

  const pk = creds.private_key;
  if (typeof pk === "string") {
    const looksLikePem =
      pk.includes("BEGIN PRIVATE KEY") || pk.includes("BEGIN RSA PRIVATE KEY");
    if (!looksLikePem) {
      throw new Error(
        "Service account JSON has an invalid private_key (no PEM header). Re-download the key JSON from Google Cloud or use GOOGLE_SERVICE_ACCOUNT_JSON_B64 with the full file.",
      );
    }
  }

  return creds;
}
