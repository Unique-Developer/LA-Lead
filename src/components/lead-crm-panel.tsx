"use client";

import type { CrmBundle } from "@/lib/crm-service";
import { useEffect, useMemo, useState } from "react";

type Props = {
  leadId: string;
  initial: CrmBundle;
};

export function LeadCrmPanel({ leadId, initial }: Props) {
  const [bundle, setBundle] = useState<CrmBundle>(initial);
  const [notes, setNotes] = useState(
    initial.crm?.notes ?? "",
  );
  const [fu1, setFu1] = useState(initial.crm?.followUp1 ?? "");
  const [fu2, setFu2] = useState(initial.crm?.followUp2 ?? "");
  const [fu3, setFu3] = useState(initial.crm?.followUp3 ?? "");
  const [appTags, setAppTags] = useState(initial.crm?.appTags ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [actTitle, setActTitle] = useState("");
  const [actBody, setActBody] = useState("");
  const [actKind, setActKind] = useState("note");

  const [callSummary, setCallSummary] = useState("");
  const [callDuration, setCallDuration] = useState("");

  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");

  const [imagePreview, setImagePreview] = useState<{
    url: string;
    name: string;
  } | null>(null);

  const base = useMemo(() => {
    // `leadId` can already be URL-encoded depending on how the route param was produced.
    // Ensure we encode exactly once so the server derives a consistent `leadKey`.
    let raw = leadId;
    try {
      raw = decodeURIComponent(leadId);
    } catch {
      /* keep as-is */
    }
    return `/api/crm/leads/${encodeURIComponent(raw)}`;
  }, [leadId]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setImagePreview(null);
    }
    if (!imagePreview) return;
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [imagePreview]);

  async function patchCrm(payload: Record<string, string>) {
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch(base, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as CrmBundle & {
        error?: string;
      };
      if (!res.ok) {
        setErr(data.error || "Could not save");
        return;
      }
      setBundle(data as CrmBundle);
    } finally {
      setBusy(false);
    }
  }

  async function postJson(url: string, payload: unknown) {
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as CrmBundle & {
        error?: string;
      };
      if (!res.ok) {
        setErr(data.error || "Request failed");
        return;
      }
      setBundle(data as CrmBundle);
      setNotes(data.crm?.notes ?? "");
      setFu1(data.crm?.followUp1 ?? "");
      setFu2(data.crm?.followUp2 ?? "");
      setFu3(data.crm?.followUp3 ?? "");
      setAppTags(data.crm?.appTags ?? "");
    } finally {
      setBusy(false);
    }
  }

  async function saveCore() {
    await patchCrm({
      notes,
      followUp1: fu1,
      followUp2: fu2,
      followUp3: fu3,
      appTags,
    });
  }

  async function addActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!actTitle.trim()) return;
    await postJson(`${base}/activities`, {
      kind: actKind,
      title: actTitle.trim(),
      body: actBody,
    });
    setActTitle("");
    setActBody("");
  }

  async function addCall(e: React.FormEvent) {
    e.preventDefault();
    if (!callSummary.trim()) return;
    await postJson(`${base}/calls`, {
      summary: callSummary.trim(),
      duration: callDuration,
    });
    setCallSummary("");
    setCallDuration("");
  }

  async function addEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!emailSubject.trim()) return;
    await postJson(`${base}/emails`, {
      subject: emailSubject.trim(),
      body: emailBody,
    });
    setEmailSubject("");
    setEmailBody("");
  }

  async function uploadFile(file: File | null) {
    if (!file) return;
    setErr(null);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch(`${base}/documents`, {
        method: "POST",
        body: fd,
      });
      const data = (await res.json().catch(() => ({}))) as CrmBundle & {
        error?: string;
      };
      if (!res.ok) {
        setErr(data.error || "Upload failed");
        return;
      }
      setBundle(data as CrmBundle);
    } finally {
      setBusy(false);
    }
  }

  async function removeDoc(id: string) {
    if (!confirm("Delete this document?")) return;
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/crm/documents/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErr(data.error || "Could not delete");
        return;
      }
      const fresh = await fetch(base);
      if (fresh.ok) {
        const data = (await fresh.json()) as CrmBundle;
        setBundle(data);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {err ? (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-800">
          {err}
        </p>
      ) : null}

      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-accent-soft)]/40 px-4 py-3 text-sm text-[var(--color-text-muted)]">
        <span className="font-semibold text-[var(--color-accent)]">Workspace</span>{" "}
        — notes, follow-ups, files, and timeline below are saved in this app
        (SQLite on the server), not in your Google Sheet.
      </div>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
            Notes
          </h2>
          <button
            type="button"
            disabled={busy}
            onClick={() => void saveCore()}
            className="rounded-xl bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] transition hover:opacity-95 disabled:opacity-50"
          >
            Save
          </button>
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={5}
          className="mt-4 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm text-[var(--color-text)] outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25"
          placeholder="Internal notes…"
        />
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
            Follow-ups (1 · 2 · 3)
          </h2>
          <button
            type="button"
            disabled={busy}
            onClick={() => void saveCore()}
            className="rounded-xl bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] transition hover:opacity-95 disabled:opacity-50"
          >
            Save
          </button>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            { label: "Follow-up 1", value: fu1, set: setFu1 },
            { label: "Follow-up 2", value: fu2, set: setFu2 },
            { label: "Follow-up 3", value: fu3, set: setFu3 },
          ].map((f) => (
            <label key={f.label} className="block space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                {f.label}
              </span>
              <textarea
                value={f.value}
                onChange={(e) => f.set(e.target.value)}
                rows={6}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm text-[var(--color-text)] outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25"
                placeholder="What was discussed…"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
              App tags
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Comma-separated — stored in the app (separate from sheet tags).
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void saveCore()}
            className="rounded-xl bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] transition hover:opacity-95 disabled:opacity-50"
          >
            Save
          </button>
        </div>
        <input
          value={appTags}
          onChange={(e) => setAppTags(e.target.value)}
          className="mt-4 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm text-[var(--color-text)] outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25"
          placeholder="e.g. Hot, Mumbai, Retail"
        />
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
        <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
          Activity timeline
        </h2>
        <ul className="mt-4 space-y-3 border-l border-[var(--color-border)] pl-4">
          {bundle.activities.length === 0 ? (
            <li className="text-sm text-[var(--color-text-muted)]">
              No entries yet.
            </li>
          ) : (
            bundle.activities.map((a) => (
              <li key={a.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
                <p className="text-sm font-medium text-[var(--color-text)]">
                  {a.title}
                </p>
                <p className="text-[11px] uppercase tracking-wide text-[var(--color-accent)]">
                  {a.kind} ·{" "}
                  {new Date(a.createdAt).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
                {a.body ? (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--color-text-muted)]">
                    {a.body}
                  </p>
                ) : null}
              </li>
            ))
          )}
        </ul>
        <form onSubmit={addActivity} className="mt-6 space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-4">
          <p className="text-sm font-medium text-[var(--color-text)]">
            Add entry
          </p>
          <div className="flex flex-wrap gap-2">
            <select
              value={actKind}
              onChange={(e) => setActKind(e.target.value)}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-2 text-sm"
            >
              <option value="note">Note</option>
              <option value="call">Call</option>
              <option value="email">Email</option>
              <option value="meeting">Meeting</option>
              <option value="other">Other</option>
            </select>
            <input
              value={actTitle}
              onChange={(e) => setActTitle(e.target.value)}
              className="min-w-[200px] flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
              placeholder="Title"
            />
          </div>
          <textarea
            value={actBody}
            onChange={(e) => setActBody(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
            placeholder="Details (optional)"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] disabled:opacity-50"
          >
            Add to timeline
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
        <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
          Documents
        </h2>
        <ul className="mt-4 space-y-2">
          {bundle.documents.length === 0 ? (
            <li className="text-sm text-[var(--color-text-muted)]">
              No files yet.
            </li>
          ) : (
            bundle.documents.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {d.mime.startsWith("image/") ? (
                    <button
                      type="button"
                      className="shrink-0 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]"
                      onClick={() =>
                        setImagePreview({
                          url: `/api/crm/documents/${d.id}/file?inline=1`,
                          name: d.originalName,
                        })
                      }
                      aria-label={`Preview ${d.originalName}`}
                    >
                      <img
                        src={`/api/crm/documents/${d.id}/file?inline=1`}
                        alt={d.originalName}
                        className="h-14 w-14 object-cover"
                        loading="lazy"
                      />
                    </button>
                  ) : null}
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--color-text)]">
                      {d.originalName}
                    </p>
                    <p className="text-[11px] text-[var(--color-text-muted)]">
                      {(d.sizeBytes / 1024).toFixed(1)} KB ·{" "}
                      {new Date(d.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <a
                    href={`/api/crm/documents/${d.id}/file`}
                    className="rounded-lg border border-[var(--color-border)] px-3 py-1 text-xs font-semibold text-[var(--color-accent)]"
                  >
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={() => void removeDoc(d.id)}
                    className="rounded-lg border border-red-500/30 px-3 py-1 text-xs font-semibold text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
        <label className="mt-4 flex cursor-pointer flex-col gap-2 rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] px-4 py-6 text-center text-sm text-[var(--color-text-muted)]">
          <span className="font-medium text-[var(--color-text)]">
            Upload file
          </span>
          <span className="text-xs">PDF, images, spreadsheets — max 15MB</span>
          <input
            type="file"
            className="hidden"
            onChange={(e) => void uploadFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </section>

      {imagePreview ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={imagePreview.name}
          onClick={() => setImagePreview(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-[var(--color-surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
              <p className="min-w-0 truncate text-sm font-semibold text-[var(--color-text)]">
                {imagePreview.name}
              </p>
              <button
                type="button"
                className="rounded-lg border border-[var(--color-border)] px-3 py-1 text-xs font-semibold text-[var(--color-text)]"
                onClick={() => setImagePreview(null)}
              >
                Close
              </button>
            </div>
            <div className="bg-black">
              <img
                src={imagePreview.url}
                alt={imagePreview.name}
                className="max-h-[80vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      ) : null}

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
        <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
          Call logs
        </h2>
        <ul className="mt-4 space-y-2">
          {bundle.calls.length === 0 ? (
            <li className="text-sm text-[var(--color-text-muted)]">
              No calls logged.
            </li>
          ) : (
            bundle.calls.map((c) => (
              <li
                key={c.id}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm"
              >
                <p className="font-medium text-[var(--color-text)]">{c.summary}</p>
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  {c.duration ? `${c.duration} · ` : ""}
                  {new Date(c.createdAt).toLocaleString()}
                </p>
              </li>
            ))
          )}
        </ul>
        <form onSubmit={addCall} className="mt-4 space-y-2">
          <input
            value={callSummary}
            onChange={(e) => setCallSummary(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm"
            placeholder="Call summary"
          />
          <input
            value={callDuration}
            onChange={(e) => setCallDuration(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm"
            placeholder="Duration (optional)"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] disabled:opacity-50"
          >
            Log call
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-6">
        <h2 className="font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[var(--color-text)]">
          Emails sent
        </h2>
        <ul className="mt-4 space-y-2">
          {bundle.emails.length === 0 ? (
            <li className="text-sm text-[var(--color-text-muted)]">
              No emails logged.
            </li>
          ) : (
            bundle.emails.map((e) => (
              <li
                key={e.id}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm"
              >
                <p className="font-medium text-[var(--color-text)]">{e.subject}</p>
                {e.body ? (
                  <p className="mt-1 whitespace-pre-wrap text-[var(--color-text-muted)]">
                    {e.body}
                  </p>
                ) : null}
                <p className="mt-1 text-[11px] text-[var(--color-text-subtle)]">
                  {new Date(e.createdAt).toLocaleString()}
                </p>
              </li>
            ))
          )}
        </ul>
        <form onSubmit={addEmail} className="mt-4 space-y-2">
          <input
            value={emailSubject}
            onChange={(e) => setEmailSubject(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm"
            placeholder="Subject"
          />
          <textarea
            value={emailBody}
            onChange={(e) => setEmailBody(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] px-3 py-2 text-sm"
            placeholder="Body (optional)"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] disabled:opacity-50"
          >
            Log email
          </button>
        </form>
      </section>

      {bundle.crm ? (
        <p className="text-center text-[11px] text-[var(--color-text-subtle)]">
          Last saved{" "}
          {new Date(bundle.crm.updatedAt).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
      ) : null}
    </div>
  );
}
