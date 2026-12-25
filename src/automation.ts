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

export interface AutomationApi {
  isAvailable(): Promise<boolean>;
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
}

function defaultWebhookBase(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return env?.VITE_AUTOMATION_WEBHOOK_URL || "http://localhost:5678/webhook";
}

function heuristicTriage(req: AutomationTicketTriageRequest): AutomationTicketTriageAnalysis {
  const text = `${req.title} ${req.description}`.toLowerCase();
  const safetyHazard = /\b(fire|smoke|gas|spark|shock|flood|trapped|elevator)\b/.test(text);
  const urgency = safetyHazard || req.priority === "HIGH" ? "HIGH" : "MEDIUM";
  return {
    urgency,
    assignedDepartment: req.category || (safetyHazard ? "EMERGENCY_OPS" : "FACILITY_MAINTENANCE"),
    suggestedAction: safetyHazard
      ? "Dispatch on-duty technician immediately and notify security supervisor."
      : "Assign to next available maintenance slot and confirm resident availability.",
    estimatedResolutionHours: safetyHazard ? 2 : 12,
    safetyHazard,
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
  };
}
