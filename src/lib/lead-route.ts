import type { DisplayRow } from "@/lib/field-map";

/** Stable CRM key (matches DB leadKey). Not URL-encoded. */
export function getLeadKey(lead: DisplayRow): string {
  return `${lead.leadNumber}|${lead.phone}|${lead.email}`;
}

/** Stable link id from sheet-backed fields (no array index). */
export function getLeadSlug(lead: DisplayRow): string {
  return encodeURIComponent(getLeadKey(lead));
}

/** Decode route param from /leads/[leadId] or API paths. */
export function slugToLeadKey(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export function findLeadBySlug(
  leads: DisplayRow[],
  slug: string,
): DisplayRow | undefined {
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    /* use raw */
  }
  const [leadNumber, phone, email] = decoded.split("|");
  return leads.find(
    (l) =>
      (l.leadNumber || "") === (leadNumber || "") &&
      (l.phone || "") === (phone || "") &&
      (l.email || "") === (email || ""),
  );
}
