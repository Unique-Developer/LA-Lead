import { PageHeader } from "@/components/page-header";
import { LogoutButton } from "@/components/logout-button";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="How this app connects to your data — no surprises, no interpretation beyond field mapping."
        action={<LogoutButton variant="ghost" />}
      />

      <div className="space-y-6">
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/85 p-6">
          <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
            App CRM (Postgres + optional Cloudinary)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
            Notes, follow-ups, and timeline entries live in your{" "}
            <code className="font-mono text-[12px] text-[var(--color-text)]">
              DATABASE_URL
            </code>{" "}
            Postgres database.             Uploaded documents use Cloudinary when{" "}
            <code className="font-mono text-[12px] text-[var(--color-text)]">
              CLOUDINARY_*
            </code>{" "}
            env vars are set (recommended on Vercel); otherwise files are written to{" "}
            <code className="rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 font-mono text-[11px]">
              data/uploads
            </code>{" "}
            for local development only. Core lead profile fields still sync from
            the sheet.
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/85 p-6">
          <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
            Google Sheet
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
            Rows are read as-is from your configured range. Column headers in row
            one are matched to the fields shown in Leads — aliases handle small
            naming differences (for example{" "}
            <code className="rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 font-mono text-[11px]">
              id
            </code>{" "}
            → Lead number).
          </p>
          <ul className="mt-4 space-y-2 text-sm text-[var(--color-text-muted)]">
            <li className="flex gap-2">
              <span className="text-[var(--color-accent)]">·</span>
              <span>
                Environment:{" "}
                <code className="font-mono text-[12px] text-[var(--color-text)]">
                  GOOGLE_SHEETS_SPREADSHEET_ID
                </code>
                ,{" "}
                <code className="font-mono text-[12px] text-[var(--color-text)]">
                  GOOGLE_SHEET_RANGE
                </code>
                , service account JSON.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--color-accent)]">·</span>
              <span>
                Share the spreadsheet with your service account email (Viewer is
                enough for read-only).
              </span>
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/85 p-6">
          <h2 className="font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[var(--color-text)]">
            Session
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Sign out on this device when you are done — especially on shared
            phones.
          </p>
          <div className="mt-5">
            <LogoutButton />
          </div>
        </section>

        <p className="text-center text-xs text-[var(--color-text-subtle)]">
          Lumière Leads · Luxury lighting pipeline
        </p>
      </div>
    </div>
  );
}
