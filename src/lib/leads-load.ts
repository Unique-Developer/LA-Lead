import { rowToDisplay, type DisplayRow } from "@/lib/field-map";
import { getSheetRows } from "@/lib/sheets";

function isDisplayEmpty(lead: DisplayRow): boolean {
  return (
    !lead.leadNumber &&
    !lead.fullName &&
    !lead.youAre &&
    !lead.companyName &&
    !lead.phone &&
    !lead.email &&
    !lead.city &&
    !lead.lookingFor &&
    !lead.whenLighting
  );
}

export type LeadsLoadResult = {
  leads: DisplayRow[];
  fetchError: string | null;
};

export async function loadLeads(): Promise<LeadsLoadResult> {
  let fetchError: string | null = null;
  let rows: Record<string, string>[] = [];

  try {
    rows = await getSheetRows();
  } catch (e) {
    fetchError =
      e instanceof Error ? e.message : "Could not load your Google Sheet.";
  }

  const leads = rows.map(rowToDisplay).filter((l) => !isDisplayEmpty(l));
  return { leads, fetchError };
}
