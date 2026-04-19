import { prisma } from "@/lib/prisma";

export type CrmBundle = {
  crm: {
    leadKey: string;
    notes: string;
    followUp1: string;
    followUp2: string;
    followUp3: string;
    appTags: string;
    updatedAt: string;
  } | null;
  activities: {
    id: string;
    kind: string;
    title: string;
    body: string;
    createdAt: string;
  }[];
  documents: {
    id: string;
    originalName: string;
    mime: string;
    sizeBytes: number;
    createdAt: string;
  }[];
  calls: {
    id: string;
    summary: string;
    duration: string;
    createdAt: string;
  }[];
  emails: {
    id: string;
    subject: string;
    body: string;
    createdAt: string;
  }[];
};

export async function getCrmBundle(leadKey: string): Promise<CrmBundle> {
  const [crm, activities, documents, calls, emails] = await Promise.all([
    prisma.leadCrm.findUnique({ where: { leadKey } }),
    prisma.leadActivity.findMany({
      where: { leadKey },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.leadDocument.findMany({
      where: { leadKey },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.leadCallLog.findMany({
      where: { leadKey },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.leadEmailLog.findMany({
      where: { leadKey },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return {
    crm: crm
      ? {
          leadKey: crm.leadKey,
          notes: crm.notes,
          followUp1: crm.followUp1,
          followUp2: crm.followUp2,
          followUp3: crm.followUp3,
          appTags: crm.appTags,
          updatedAt: crm.updatedAt.toISOString(),
        }
      : null,
    activities: activities.map((a) => ({
      id: a.id,
      kind: a.kind,
      title: a.title,
      body: a.body,
      createdAt: a.createdAt.toISOString(),
    })),
    documents: documents.map((d) => ({
      id: d.id,
      originalName: d.originalName,
      mime: d.mime,
      sizeBytes: d.sizeBytes,
      createdAt: d.createdAt.toISOString(),
    })),
    calls: calls.map((c) => ({
      id: c.id,
      summary: c.summary,
      duration: c.duration,
      createdAt: c.createdAt.toISOString(),
    })),
    emails: emails.map((e) => ({
      id: e.id,
      subject: e.subject,
      body: e.body,
      createdAt: e.createdAt.toISOString(),
    })),
  };
}
