-- AlterTable
ALTER TABLE "Ticket" ADD COLUMN     "cancelledAt" TIMESTAMP(3),
ADD COLUMN     "resolutionDueAt" TIMESTAMP(3),
ADD COLUMN     "resolutionWarnAt" TIMESTAMP(3),
ADD COLUMN     "responseDueAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "responseWarnAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "slaPolicyLabel" TEXT NOT NULL DEFAULT 'Mặc định v1',
ADD COLUMN     "slaSnapshot" JSONB NOT NULL DEFAULT '{}',
ADD COLUMN     "slaWarningPercent" INTEGER NOT NULL DEFAULT 80;

-- CreateTable
CREATE TABLE "SlaPolicy" (
    "id" TEXT NOT NULL,
    "scopeKey" TEXT NOT NULL,
    "serviceId" TEXT,
    "priority" "Priority" NOT NULL,
    "version" INTEGER NOT NULL,
    "responseMinutes" INTEGER NOT NULL,
    "resolutionMinutes" INTEGER NOT NULL,
    "warningPercent" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SlaPolicy_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SlaPolicy_scopeKey_priority_version_key" ON "SlaPolicy"("scopeKey", "priority", "version");
-- Preserve the time origin of existing tickets when introducing materialized SLA deadlines.
UPDATE "Ticket" SET
 "responseDueAt" = "createdAt" + "responseTargetMinutes" * interval '1 minute',
 "responseWarnAt" = "createdAt" + "responseTargetMinutes" * interval '0.8 minute',
 "resolutionDueAt" = CASE WHEN "activeSince" IS NOT NULL THEN "activeSince" + "resolutionTargetMinutes" * interval '1 minute' - "resolutionElapsedMs" * interval '1 millisecond' END,
 "resolutionWarnAt" = CASE WHEN "activeSince" IS NOT NULL THEN "activeSince" + "resolutionTargetMinutes" * interval '0.8 minute' - "resolutionElapsedMs" * interval '1 millisecond' END,
 "slaSnapshot" = jsonb_build_object('policyId','default','version',1,'priority',"priority",'responseMinutes',"responseTargetMinutes",'resolutionMinutes',"resolutionTargetMinutes",'warningPercent',80,'calendar','24/7');
