/** Maps your sheet column headers to the fields shown in the app (values stay as in the sheet). */

export type DisplayRow = {
  leadNumber: string;
  fullName: string;
  youAre: string;
  companyName: string;
  phone: string;
  email: string;
  city: string;
  lookingFor: string;
  whenLighting: string;
  /** Full row keyed by exact header text from row 1 */
  raw: Record<string, string>;
};

const HEADER_ALIASES: Record<keyof Omit<DisplayRow, "raw">, string[]> = {
  leadNumber: ["id"],
  fullName: ["full_name"],
  youAre: ["you_are:", "you_are"],
  companyName: ["company_name"],
  phone: ["phone_number"],
  email: ["email"],
  city: ["city"],
  lookingFor: ["what_are_you_looking_for?"],
  whenLighting: ["when_do_you_need_lighting_solutions_for_this_project?"],
};

function normalizeKey(k: string): string {
  return k.trim().toLowerCase();
}

function findValue(row: Record<string, string>, aliases: string[]): string {
  const keys = Object.keys(row);
  const normalized = new Map(keys.map((k) => [normalizeKey(k), k]));

  for (const alias of aliases) {
    const key = normalized.get(normalizeKey(alias));
    if (key !== undefined) {
      const v = row[key];
      if (v !== undefined && String(v).length > 0) return String(v);
    }
  }
  return "";
}

/** Sheet-backed fields for analytics (values unchanged from sheet). */
export function getLeadStatusFromRow(row: Record<string, string>): string {
  return findValue(row, ["lead_status"]) || "Unassigned";
}

export function getCreatedTimeFromRow(row: Record<string, string>): string {
  return findValue(row, ["created_time"]);
}

export function getLeadSourceFromRow(row: Record<string, string>): string {
  const v =
    findValue(row, [
      "lead_source",
      "source",
      "utm_source",
      "how_did_you_hear",
      "channel",
    ]) || "";
  return v.trim() || "Unknown";
}

export function getSalesRepFromRow(row: Record<string, string>): string {
  const v =
    findValue(row, [
      "sales_rep",
      "assigned_to",
      "owner",
      "executive",
      "sales_executive",
      "rep",
    ]) || "";
  return v.trim() || "—";
}

export function getFollowUpDateFromRow(row: Record<string, string>): string {
  return findValue(row, [
    "follow_up_date",
    "next_follow_up",
    "followup_date",
    "reminder_date",
  ]);
}

export function getTagsFromRow(row: Record<string, string>): string[] {
  const raw = findValue(row, ["tags", "labels", "tag"]);
  if (!raw.trim()) return [];
  return raw
    .split(/[,;|]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12);
}

export function getFollowUpNoteFromRow(
  row: Record<string, string>,
  n: 1 | 2 | 3,
): string {
  return findValue(row, [
    `follow_up_${n}`,
    `followup_${n}`,
    `fu_${n}`,
    n === 1 ? "first_follow_up" : n === 2 ? "second_follow_up" : "third_follow_up",
  ]);
}

export function getNotesFromRow(row: Record<string, string>): string {
  return findValue(row, ["notes", "comments", "note", "remarks"]);
}

export function rowToDisplay(row: Record<string, string>): DisplayRow {
  const display: DisplayRow = {
    leadNumber: "",
    fullName: "",
    youAre: "",
    companyName: "",
    phone: "",
    email: "",
    city: "",
    lookingFor: "",
    whenLighting: "",
    raw: { ...row },
  };

  (Object.keys(HEADER_ALIASES) as (keyof Omit<DisplayRow, "raw">)[]).forEach(
    (field) => {
      display[field] = findValue(row, HEADER_ALIASES[field]);
    },
  );

  return display;
}

export const DISPLAY_LABELS: Record<keyof Omit<DisplayRow, "raw">, string> = {
  leadNumber: "Lead number",
  fullName: "Full name",
  youAre: "You are",
  companyName: "Company name",
  phone: "Mobile number",
  email: "Email",
  city: "City",
  lookingFor: "What are you looking for",
  whenLighting: "When do you want lighting solutions",
};
