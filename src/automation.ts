export interface AutomationClientOptions {
  /** Base n8n webhook URL (defaults to `VITE_AUTOMATION_WEBHOOK_URL` or `http://localhost:5678/webhook`). */
  webhookBaseUrl?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface AutomationExecutionResult<T = Record<string, unknown>> {
  status: "success" | "fallback" | "error";
  workflowId: string;
  executedAt: string;
  message?: string;
  data: T;
}

export interface AutomationTicketTriageRequest {
  ticketId: string | number;
  title: string;
  description: string;
  category?: string;
  priority?: string;
  location?: string;
}

export interface AutomationTicketTriageAnalysis {
  urgency: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  assignedDepartment: string;
  suggestedAction: string;
  estimatedResolutionHours: number;
  safetyHazard: boolean;
}

export interface AutomationLeaseEscalationRequest {
  currentMonthlyRent: number;
  escalationPercentage: number;
  gstRatePercent?: number;
  tdsRatePercent?: number;
}

export interface AutomationLeaseEscalationResult {
  escalatedMonthlyRent: number;
  gstAmount: number;
  tdsDeduction: number;
  netPayableByTenant: number;
}

export interface AutomationTenantKycRequest {
  tenantName: string;
  gstin: string;
  tradeCategory?: string;
}

export interface AutomationTenantKycResult {
  gstinValid: boolean;
  kycVerdict: "CLEARED" | "MANUAL_REVIEW" | "REJECTED";
  riskRating: "LOW_RISK" | "MEDIUM_RISK" | "HIGH_RISK";
  summary: string;
}

export interface AutomationReceiptParseRequest {
  expenseId?: string | number;
  rawText: string;
  currency?: string;
}

export interface AutomationReceiptParseResult {
  merchantName: string;
  totalAmount: number;
  taxAmount: number;
  category: string;
  confidenceScore: number;
}

export interface AutomationStatutoryNoticeRequest {
  title: string;
  draftBody: string;
  priority?: "NORMAL" | "HIGH" | "URGENT";
  communityName?: string;
}

export interface AutomationStatutoryNoticeResult {
  formattedTitle: string;
  formattedBody: string;
  complianceTag: string;
  requiresAcknowledgement: boolean;
}

export interface AutomationFixtureScheduleRequest {
  tournamentName: string;
  sport: string;
  participantCount: number;
  venueName?: string;
}

export interface AutomationFixtureScheduleResult {
  format: string;
  totalRounds: number;
  estimatedDurationHours: number;
  rounds: Array<{ round: number; label: string; matchesCount: number; slotHint: string }>;
}

export interface AutomationFeedModerationRequest {
  postId?: string | number;
  content: string;
}

export interface AutomationFeedModerationResult {
  approved: boolean;
  riskScore: number;
  flags: string[];
  guidance: string;
}

export interface AutomationTrustCheckRequest {
  actionKey: string;
  summary: string;
  financialImpactInr?: number;
  broadcastsToCommunity?: boolean;
  mutatesLegalOrKyc?: boolean;
}

export interface AutomationTrustCheckDecision {
  requiresHumanApproval: boolean;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  reasons: string[];
  checklist: string[];
}

export interface AutomationApi {
  isAvailable(): Promise<boolean>;
  evaluateTrustCheck(req: AutomationTrustCheckRequest): AutomationTrustCheckDecision;
  triggerWorkflow<TReq extends object, TRes = Record<string, unknown>>(
    workflowSlug: string,
    payload: TReq,
    fallbackBuilder?: (payload: TReq) => TRes,
  ): Promise<AutomationExecutionResult<TRes>>;
  triageTicket(
    req: AutomationTicketTriageRequest,
  ): Promise<AutomationExecutionResult<AutomationTicketTriageAnalysis>>;
  calculateLeaseEscalation(
    req: AutomationLeaseEscalationRequest,
  ): Promise<AutomationExecutionResult<AutomationLeaseEscalationResult>>;
  screenCommercialTenantKyc(
    req: AutomationTenantKycRequest,
  ): Promise<AutomationExecutionResult<AutomationTenantKycResult>>;
  parseReceipt(
    req: AutomationReceiptParseRequest,
  ): Promise<AutomationExecutionResult<AutomationReceiptParseResult>>;
  formatStatutoryNotice(
    req: AutomationStatutoryNoticeRequest,
  ): Promise<AutomationExecutionResult<AutomationStatutoryNoticeResult>>;
  generateTournamentSchedule(
    req: AutomationFixtureScheduleRequest,
  ): Promise<AutomationExecutionResult<AutomationFixtureScheduleResult>>;
  moderateFeedContent(
    req: AutomationFeedModerationRequest,
  ): Promise<AutomationExecutionResult<AutomationFeedModerationResult>>;
}

function defaultWebhookBase(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return env?.VITE_AUTOMATION_WEBHOOK_URL || "http://localhost:5678/webhook";
}

function heuristicTriage(req: AutomationTicketTriageRequest): AutomationTicketTriageAnalysis {
  const text = `${req.title} ${req.description}`.toLowerCase();
  const safetyHazard = /\b(fire|smoke|gas|spark|shock|flood|trapped|elevator|seepage)\b/.test(text);
  const urgency = safetyHazard || req.priority === "HIGH" || req.priority === "CRITICAL" ? "HIGH" : "MEDIUM";
  return {
    urgency,
    assignedDepartment:
      req.category && req.category !== "GENERAL"
        ? req.category
        : /\b(water|leak|pipe|seepage)\b/.test(text)
          ? "PLUMBING"
          : /\b(lift|elevator)\b/.test(text)
            ? "ELEVATOR"
            : safetyHazard
              ? "EMERGENCY_OPS"
              : "FACILITY_MAINTENANCE",
    suggestedAction: safetyHazard
      ? "Dispatch on-duty technician immediately and notify security supervisor."
      : "Assign to next available maintenance slot and confirm resident availability.",
    estimatedResolutionHours: safetyHazard ? 2 : 12,
    safetyHazard,
  };
}

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export function evaluateTrustCheck(req: AutomationTrustCheckRequest): AutomationTrustCheckDecision {
  const reasons: string[] = [];
  const checklist: string[] = [];
  if ((req.financialImpactInr ?? 0) >= 25_000) {
    reasons.push(`Financial impact ₹${req.financialImpactInr!.toLocaleString()} exceeds ₹25,000 auto-execute threshold.`);
    checklist.push("Verify tax/GST calculation and authorized committee budget.");
  }
  if (req.broadcastsToCommunity) {
    reasons.push("Broadcasts official communication to all community residents.");
    checklist.push("Confirm statutory phrasing, dates, and target blocks before publishing.");
  }
  if (req.mutatesLegalOrKyc) {
    reasons.push("Affects tenant KYC, compliance, or contractual lease status.");
    checklist.push("Cross-check GSTIN/identity proofs against original uploaded records.");
  }

  const riskLevel: AutomationTrustCheckDecision["riskLevel"] =
    reasons.length >= 2 || (req.financialImpactInr ?? 0) >= 100_000
      ? "HIGH"
      : reasons.length === 1
        ? "MEDIUM"
        : "LOW";

  return {
    requiresHumanApproval: reasons.length > 0,
    riskLevel,
    reasons: reasons.length > 0 ? reasons : ["Read-only or low-impact operational suggestion."],
    checklist: checklist.length > 0 ? checklist : ["Review AI suggestion before applying."],
  };
}

/** Creates a typed client for self-hosted Mana n8n AI automation workflows with resilient local fallbacks. */
export function createAutomationApi(options: AutomationClientOptions = {}): AutomationApi {
  const baseUrl = (options.webhookBaseUrl || defaultWebhookBase()).replace(/\/+$/, "");
  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? 6000;

  async function isAvailable(): Promise<boolean> {
    try {
      const res = await fetchFn(`${baseUrl}/healthz`, {
        method: "GET",
        signal: AbortSignal.timeout(Math.min(timeoutMs, 2500)),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function triggerWorkflow<TReq extends object, TRes = Record<string, unknown>>(
    workflowSlug: string,
    payload: TReq,
    fallbackBuilder?: (payload: TReq) => TRes,
  ): Promise<AutomationExecutionResult<TRes>> {
    const cleanSlug = workflowSlug.replace(/^\/+/, "");
    try {
      const res = await fetchFn(`${baseUrl}/${cleanSlug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) {
        throw new Error(`n8n workflow ${cleanSlug} returned ${res.status}`);
      }
      const raw = (await res.json()) as TRes & { data?: TRes; message?: string };
      return {
        status: "success",
        workflowId: cleanSlug,
        executedAt: new Date().toISOString(),
        message: raw.message,
        data: (raw.data ?? raw) as TRes,
      };
    } catch {
      if (fallbackBuilder) {
        return {
          status: "fallback",
          workflowId: cleanSlug,
          executedAt: new Date().toISOString(),
          message: "Executed using resilient client fallback",
          data: fallbackBuilder(payload),
        };
      }
      return {
        status: "fallback",
        workflowId: cleanSlug,
        executedAt: new Date().toISOString(),
        message: "Executed using resilient client fallback",
        data: payload as unknown as TRes,
      };
    }
  }

  return {
    isAvailable,
    evaluateTrustCheck,
    triggerWorkflow,
    triageTicket: (req) => triggerWorkflow("ticket-triage", req, heuristicTriage),
    calculateLeaseEscalation: (req) =>
      triggerWorkflow("cpos-lease-rent-escalation-calculator", req, (input) => {
        const escalatedMonthlyRent = Math.round(input.currentMonthlyRent * (1 + input.escalationPercentage / 100));
        const gstRate = input.gstRatePercent ?? 18;
        const tdsRate = input.tdsRatePercent ?? 10;
        const gstAmount = Math.round((escalatedMonthlyRent * gstRate) / 100);
        const tdsDeduction = Math.round((escalatedMonthlyRent * tdsRate) / 100);
        return {
          escalatedMonthlyRent,
          gstAmount,
          tdsDeduction,
          netPayableByTenant: escalatedMonthlyRent + gstAmount - tdsDeduction,
        };
      }),
    screenCommercialTenantKyc: (req) =>
      triggerWorkflow("cpos-tenant-kyc-compliance-screener", req, (input) => {
        const normalized = input.gstin.trim().toUpperCase();
        const gstinValid = GSTIN_REGEX.test(normalized);
        return {
          gstinValid,
          // A well-formed GSTIN says nothing about the tenant, so this never clears anyone.
          kycVerdict: "MANUAL_REVIEW",
          riskRating: "MEDIUM_RISK",
          summary: gstinValid
            ? `Only the GSTIN format was checked (${normalized}). ${input.tenantName} still needs manual verification.`
            : `${input.tenantName} requires manual GSTIN verification (${normalized || "missing"}).`,
        };
      }),
    parseReceipt: (req) =>
      triggerWorkflow("receipt-parse", req, (input) => {
        const amountMatch = input.rawText.match(/(?:rs\.?|inr|₹)?\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i);
        const totalAmount = amountMatch ? Number(amountMatch[1].replace(/,/g, "")) : 0;
        const taxAmount = Math.round(totalAmount * 0.18 * 100) / 100;
        const firstLine = input.rawText.split(/\r?\n/).map((s) => s.trim()).find(Boolean) || "Community Vendor";
        const category = /electric|bulb|wire/i.test(input.rawText)
          ? "ELECTRICAL"
          : /water|tank|plumb/i.test(input.rawText)
            ? "UTILITIES"
            : /clean|housekeep/i.test(input.rawText)
              ? "HOUSEKEEPING"
              : "MAINTENANCE";
        return {
          merchantName: firstLine.slice(0, 60),
          totalAmount,
          taxAmount,
          category,
          confidenceScore: totalAmount > 0 ? 0.86 : 0.45,
        };
      }),
    formatStatutoryNotice: (req) =>
      triggerWorkflow("notice-statutory-formatter", req, (input) => {
        const urgent = input.priority === "URGENT" || input.priority === "HIGH";
        const prefix = urgent ? "[OFFICIAL CIRCULAR · ACTION REQUIRED]" : "[OFFICIAL COMMUNITY NOTICE]";
        return {
          formattedTitle: input.title.trim().startsWith("[") ? input.title.trim() : `${input.title.trim()} (Official Circular)`,
          formattedBody: `${prefix}\n\nDear Residents${input.communityName ? ` of ${input.communityName}` : ""},\n\n${input.draftBody.trim()}\n\nIssued by: Management Committee\nCompliance Ref: MC-${new Date().getFullYear()}-STAT`,
          complianceTag: urgent ? "STATUTORY_HIGH_PRIORITY" : "GENERAL_BYLAW_NOTICE",
          requiresAcknowledgement: urgent,
        };
      }),
    generateTournamentSchedule: (req) =>
      triggerWorkflow("sports-fixture-scheduler", req, (input) => {
        const players = Math.max(4, input.participantCount || 8);
        const totalRounds = Math.ceil(Math.log2(players));
        const rounds = Array.from({ length: totalRounds }, (_, i) => {
          const matchesCount = Math.max(1, Math.ceil(players / Math.pow(2, i + 1)));
          const label =
            i === totalRounds - 1
              ? "Finals"
              : i === totalRounds - 2
                ? "Semi-Finals"
                : `Round ${i + 1}`;
          return {
            round: i + 1,
            label,
            matchesCount,
            slotHint: `${input.venueName || "Main Court"} · Day ${i + 1} (${9 + i * 2}:00 AM)`,
          };
        });
        return {
          format: players <= 6 ? "Round Robin" : "Knockout Bracket",
          totalRounds,
          estimatedDurationHours: Math.max(2, Math.ceil(players * 0.5)),
          rounds,
        };
      }),
    moderateFeedContent: (req) =>
      triggerWorkflow("community-feed-moderator", req, (input) => {
        const flags: string[] = [];
        if (/\b(spam|scam|lottery|crypto giveaway)\b/i.test(input.content)) flags.push("SPAM_SIGNAL");
        if (/\b(abuse|hate|threat)\b/i.test(input.content)) flags.push("HARASSMENT_SIGNAL");
        return {
          approved: flags.length === 0,
          riskScore: flags.length * 45,
          flags,
          guidance: flags.length === 0 ? "Content aligns with community guidelines." : "Flagged for moderator review.",
        };
      }),
  };
}
