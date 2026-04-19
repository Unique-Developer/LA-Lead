-- CreateTable
CREATE TABLE "LeadCrm" (
    "leadKey" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "followUp1" TEXT NOT NULL DEFAULT '',
    "followUp2" TEXT NOT NULL DEFAULT '',
    "followUp3" TEXT NOT NULL DEFAULT '',
    "appTags" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeadCrm_pkey" PRIMARY KEY ("leadKey")
);

-- CreateTable
CREATE TABLE "LeadActivity" (
    "id" TEXT NOT NULL,
    "leadKey" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadActivity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadDocument" (
    "id" TEXT NOT NULL,
    "leadKey" TEXT NOT NULL,
    "storedName" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cloudinaryResourceType" TEXT,

    CONSTRAINT "LeadDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadCallLog" (
    "id" TEXT NOT NULL,
    "leadKey" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "duration" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadCallLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeadEmailLog" (
    "id" TEXT NOT NULL,
    "leadKey" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeadEmailLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LeadActivity_leadKey_idx" ON "LeadActivity"("leadKey");

-- CreateIndex
CREATE UNIQUE INDEX "LeadDocument_storedName_key" ON "LeadDocument"("storedName");

-- CreateIndex
CREATE INDEX "LeadDocument_leadKey_idx" ON "LeadDocument"("leadKey");

-- CreateIndex
CREATE INDEX "LeadCallLog_leadKey_idx" ON "LeadCallLog"("leadKey");

-- CreateIndex
CREATE INDEX "LeadEmailLog_leadKey_idx" ON "LeadEmailLog"("leadKey");
