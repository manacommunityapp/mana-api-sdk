import type { ApiClient } from "./http";
import type {
  AdTechCampaignSummary,
  AnprGateSummary,
  AssetAuditDashboard,
  BbpsBillerSummary,
  CpnDirectoryProfile,
  CpnPostSummary,
  CposLeaseSummary,
  CposOccupancySummary,
  CposPropertySummary,
  DiningEventSummary,
  FoodMealPlanSummary,
  InteriorDesignerSummary,
  JewelleryVendorSummary,
  KittyCircleSummary,
  ManaPayWalletSummary,
  MoveRequestSummary,
  PageResponse,
  PetSummary,  SchoolBusSummary,
  SmartMeterSummary,
  SosIncidentSummary,
  VehicleCareSummary,
  VoucherSummary,
  WellnessBasketPlanSummary,
  WellnessClusterSummary,
  WellnessDailyOrdersResult,
  WellnessMenuWeekSummary,
  WellnessNutritionSummary,
  WellnessPausePayload,
  WellnessProfileSummary,
  WellnessSubscribePayload,
  WellnessSubscriberSummary,
  WellnessSwapRequestPayload,
  WellnessSwapSummary,
  WellnessSwapWindowStatus,
} from "@manacommunityapp/types";

export type SosEmergencyType =
  | "MEDICAL"
  | "FIRE"
  | "SECURITY_INTRUDER"
  | "GAS_LEAK"
  | "LIFT_STUCK"
  | "GENERAL_PANIC"
  | "THEFT";
export type SmartMeterUtility = "ELECTRICITY" | "WATER" | "GAS";
export type KittyCirclePrivacy = "COMMUNITY_PUBLIC" | "PRIVATE" | "INVITE_ONLY";

export interface TurnstileVerifierStatus {
  configured: boolean;
  engine?: string;
}

export interface WalletTopUp {
  id: number;
  amount: number;
  status: string;
}

export interface TaxRuleVersion {
  ruleVersionId: string;
  ruleFamily: string;
  fyCode: string;
  versionNo: number;
  effectiveFrom: string;
  effectiveTo?: string | null;
  gazetteRef?: string | null;
  ruleSpec?: Record<string, unknown> | null;
}

export interface PublishTaxRulePayload {
  ruleFamily: "GST_MAINTENANCE";
  /** Financial year, e.g. `2026-27`. */
  fyCode: string;
  /** ISO date, e.g. `2026-04-01`. */
  effectiveFrom: string;
  gazetteRef: string;
  ruleSpec: { gstRateBps: number };
}

interface KittyCircleRecord {
  id: number;
  circleName: string;
  description?: string;
  currentMembersCount?: number;
  status?: string;
}

interface VehicleRecord {
  id: number;
  plateNumber: string;
  make?: string;
  model?: string;
  vehicleType?: string;
  isDefault?: boolean;
}

interface SmartMeterRecord {
  id: number;
  meterSerial: string;
  meterType: SmartMeterUtility;
  lastReading?: number | null;
  active?: boolean;
}

const METER_UNITS: Record<SmartMeterUtility, string> = { ELECTRICITY: "kWh", WATER: "L", GAS: "m³" };

function toKittyCircle(circle: KittyCircleRecord): KittyCircleSummary {
  return {
    id: circle.id,
    name: circle.circleName,
    description: circle.description,
    memberCount: circle.currentMembersCount,
    status: circle.status,
  };
}

function toVehicle(vehicle: VehicleRecord): VehicleCareSummary {
  return {
    id: vehicle.id,
    registrationNumber: vehicle.plateNumber,
    makeModel: [vehicle.make, vehicle.model].filter(Boolean).join(" ") || undefined,
    vehicleType: vehicle.vehicleType,
    isDefault: vehicle.isDefault,
  };
}

function toSmartMeter(meter: SmartMeterRecord): SmartMeterSummary {
  return {
    id: meter.id,
    meterNumber: meter.meterSerial,
    utilityType: meter.meterType,
    unit: METER_UNITS[meter.meterType],
    lastReading: meter.lastReading ?? undefined,
    status: meter.active === false ? "INACTIVE" : "ACTIVE",
  };
}

export interface EcosystemApi {
  getNearbyJewelleryVendors(): Promise<JewelleryVendorSummary[]>;
  getInteriorDesigners(): Promise<InteriorDesignerSummary[]>;
  saveInteriorDesigner(providerId: number): Promise<void>;
  getFoodMealPlans(): Promise<FoodMealPlanSummary[]>;
  subscribeFoodPlan(payload: { planId: number; startDate?: string }): Promise<unknown>;
  getDiningEvents(): Promise<DiningEventSummary[]>;
  getMyKittyCircles(): Promise<KittyCircleSummary[]>;
  discoverKittyCircles(): Promise<KittyCircleSummary[]>;
  createKittyCircle(payload: { name: string; description?: string; privacyType: KittyCirclePrivacy }): Promise<KittyCircleSummary>;
  getMyPets(): Promise<PetSummary[]>;
  getMyVehicles(): Promise<VehicleCareSummary[]>;
  addVehicle(payload: { registrationNumber: string; make: string; model: string; vehicleType?: string }): Promise<VehicleCareSummary>;
  getManaPayWallet(): Promise<ManaPayWalletSummary>;
  /** Creates a top-up that still has to be paid; the balance does not change yet. */
  topUpWallet(amount: number): Promise<WalletTopUp>;
  getBbpsBillers(): Promise<BbpsBillerSummary[]>;
  getWellnessProfile(): Promise<WellnessProfileSummary>;
  updateWellnessProfile(payload: WellnessProfileSummary): Promise<WellnessProfileSummary>;
  getWellnessBasketPlans(): Promise<WellnessBasketPlanSummary[]>;
  getWellnessSubscription(): Promise<WellnessSubscriberSummary>;
  subscribeWellnessBasket(payload: WellnessSubscribePayload): Promise<WellnessSubscriberSummary>;
  pauseWellnessBasket(payload: WellnessPausePayload): Promise<WellnessSubscriberSummary>;
  resumeWellnessBasket(): Promise<WellnessSubscriberSummary>;
  cancelWellnessBasket(): Promise<{ message: string }>;
  getWellnessMenuWeek(weekStartDate?: string): Promise<WellnessMenuWeekSummary>;
  getWellnessSwapWindow(): Promise<WellnessSwapWindowStatus>;
  requestWellnessSwap(payload: WellnessSwapRequestPayload): Promise<WellnessSwapSummary>;
  getMyWellnessSwaps(): Promise<WellnessSwapSummary[]>;
  getWellnessClusters(): Promise<WellnessClusterSummary[]>;
  getWellnessClusterBySociety(societyName: string): Promise<WellnessClusterSummary>;
  getWellnessNutrition(productId: number): Promise<WellnessNutritionSummary>;
  getPendingWellnessSwaps(): Promise<WellnessSwapSummary[]>;
  approveWellnessSwap(swapId: number): Promise<WellnessSwapSummary>;
  rejectWellnessSwap(swapId: number, reason: string): Promise<WellnessSwapSummary>;
  updateWellnessClusterStatus(clusterId: number, status: string): Promise<WellnessClusterSummary>;
  triggerWellnessDailyOrders(targetDate?: string): Promise<WellnessDailyOrdersResult>;
  getSchoolBuses(): Promise<SchoolBusSummary[]>;
  getSmartMeters(): Promise<SmartMeterSummary[]>;
  createSmartMeter(payload: { meterNumber: string; utilityType: SmartMeterUtility; flatNumber: string; location?: string }): Promise<SmartMeterSummary>;
  getAdCampaigns(): Promise<AdTechCampaignSummary[]>;
  getVouchers(): Promise<VoucherSummary[]>;
  claimVoucher(voucherId: number): Promise<unknown>;
  getCpnFeed(): Promise<CpnPostSummary[]>;
  createCpnPost(payload: { title?: string; content: string }): Promise<CpnPostSummary>;
  getCpnDirectory(): Promise<CpnDirectoryProfile[]>;
  getCposProperties(communityId: number): Promise<CposPropertySummary[]>;
  createCposProperty(payload: { propertyCode: string; title: string; propertyType?: string; city?: string; price?: number; communityId?: number }): Promise<CposPropertySummary>;
  getCposOccupancy(communityId: number): Promise<CposOccupancySummary>;
  getCposLeases(): Promise<CposLeaseSummary[]>;
  getTurnstileStatus(): Promise<TurnstileVerifierStatus>;
  getAnprSummary(): Promise<AnprGateSummary>;
  triggerSos(payload: { emergencyType: SosEmergencyType; location?: string }): Promise<SosIncidentSummary>;
  getChildExitDashboard(): Promise<{ pendingRequests: number }>;
  getStatutoryTaxRules(): Promise<TaxRuleVersion[]>;
  createStatutoryTaxRule(payload: PublishTaxRulePayload): Promise<TaxRuleVersion>;
  getMoveRequests(): Promise<MoveRequestSummary[]>;
  getAssetAuditDashboard(): Promise<AssetAuditDashboard>;
}

export function createEcosystemApi(client: ApiClient): EcosystemApi {
  return {
    getNearbyJewelleryVendors: () => client.get("/jewellery/vendors/nearby"),
    getInteriorDesigners: () => client.get("/service-platform/interiors/designers"),
    saveInteriorDesigner: (providerId) => client.post(`/service-platform/interiors/designers/${providerId}/save`, {}),
    getFoodMealPlans: () => client.get("/food/meal-plans"),
    subscribeFoodPlan: (payload) => client.post("/food/subscriptions", payload),
    getDiningEvents: () => client.get("/food/dining/events"),
    getMyKittyCircles: async () =>
      (await client.get<PageResponse<KittyCircleRecord>>("/v1/kitty-circles/my")).content.map(toKittyCircle),
    discoverKittyCircles: async () =>
      (await client.get<PageResponse<KittyCircleRecord>>("/v1/kitty-circles/discover")).content.map(toKittyCircle),
    createKittyCircle: async ({ name, description, privacyType }) =>
      toKittyCircle(
        await client.post<KittyCircleRecord>("/v1/kitty-circles", {
          circleName: name,
          description,
          categoryCode: "KITTY_PARTY",
          privacyType,
        }),
      ),
    getMyPets: () => client.get("/pets/mine"),
    getMyVehicles: async () => (await client.get<VehicleRecord[]>("/vehicle-care/vehicles")).map(toVehicle),
    addVehicle: async ({ registrationNumber, make, model, vehicleType = "CAR" }) =>
      toVehicle(
        await client.post<VehicleRecord>("/vehicle-care/vehicles", {
          nickname: `${make} ${model}`.slice(0, 80),
          vehicleType,
          make,
          model,
          plateNumber: registrationNumber,
        }),
      ),
    getManaPayWallet: () => client.get("/v1/mana-pay/wallet"),
    topUpWallet: (amount) => client.post("/v1/mana-pay/topups", { amount }),
    getBbpsBillers: () => client.get("/v1/bbps/billers"),
    getWellnessProfile: () => client.get("/wellness/profile"),
    updateWellnessProfile: (payload) => client.put("/wellness/profile", payload),
    getWellnessBasketPlans: () => client.get("/v1/wellness-basket/plans"),
    getWellnessSubscription: () => client.get("/v1/wellness-basket/subscription"),
    subscribeWellnessBasket: (payload) => client.post("/v1/wellness-basket/subscribe", payload),
    pauseWellnessBasket: (payload) => client.post("/v1/wellness-basket/subscription/pause", payload),
    resumeWellnessBasket: () => client.post("/v1/wellness-basket/subscription/resume", {}),
    cancelWellnessBasket: () => client.delete("/v1/wellness-basket/subscription"),
    getWellnessMenuWeek: (weekStartDate) =>
      client.get(
        weekStartDate
          ? `/v1/wellness-basket/menu/week?weekStartDate=${encodeURIComponent(weekStartDate)}`
          : "/v1/wellness-basket/menu/week",
      ),
    getWellnessSwapWindow: () => client.get("/v1/wellness-basket/menu/swap-window"),
    requestWellnessSwap: (payload) => client.post("/v1/wellness-basket/menu/swap", payload),
    getMyWellnessSwaps: () => client.get("/v1/wellness-basket/menu/swaps"),
    getWellnessClusters: () => client.get("/v1/wellness-basket/clusters"),
    getWellnessClusterBySociety: (societyName) =>
      client.get(`/v1/wellness-basket/cluster/${encodeURIComponent(societyName)}`),
    getWellnessNutrition: (productId) => client.get(`/v1/wellness-basket/nutrition/${productId}`),
    getPendingWellnessSwaps: () => client.get("/v1/wellness-basket/admin/swaps/pending"),
    approveWellnessSwap: (swapId) => client.patch(`/v1/wellness-basket/admin/swaps/${swapId}/approve`, {}),
    rejectWellnessSwap: (swapId, reason) =>
      client.patch(`/v1/wellness-basket/admin/swaps/${swapId}/reject`, { reason }),
    updateWellnessClusterStatus: (clusterId, status) =>
      client.patch(`/v1/wellness-basket/admin/clusters/${clusterId}/status?status=${encodeURIComponent(status)}`, {}),
    triggerWellnessDailyOrders: (targetDate) =>
      client.post(
        targetDate
          ? `/v1/wellness-basket/admin/trigger-daily-orders?targetDate=${encodeURIComponent(targetDate)}`
          : "/v1/wellness-basket/admin/trigger-daily-orders",
        {},
      ),
    getSchoolBuses: () => client.get("/mobility/school-bus/buses"),
    getSmartMeters: async () => (await client.get<SmartMeterRecord[]>("/v1/iot/meters")).map(toSmartMeter),
    createSmartMeter: async ({ meterNumber, utilityType, flatNumber, location }) =>
      toSmartMeter(
        await client.post<SmartMeterRecord>("/v1/iot/meters", {
          flatNumber,
          meterType: utilityType,
          meterSerial: meterNumber,
          location,
        }),
      ),
    getAdCampaigns: () => client.get("/adtech/campaigns"),
    getVouchers: () => client.get("/vouchers"),
    claimVoucher: (voucherId) => client.post(`/vouchers/${voucherId}/claim`, {}),
    getCpnFeed: () => client.get("/cpn/feed"),
    createCpnPost: (payload) => client.post("/cpn/feed", payload),
    getCpnDirectory: () => client.get("/cpn/directory"),
    getCposProperties: (communityId) => client.get(`/v1/cpos/properties/community/${communityId}`),
    createCposProperty: (payload) => client.post("/v1/cpos/properties", payload),
    getCposOccupancy: (communityId) => client.get(`/v1/cpos/occupancy/community/${communityId}/summary`),
    getCposLeases: () => client.get("/cpos/leases"),
    getTurnstileStatus: () => client.get("/v1/access/turnstiles/verifier-status"),
    getAnprSummary: () => client.get("/parking/anpr/summary"),
    triggerSos: ({ emergencyType, location }) =>
      client.post("/emergency/sos/trigger", { emergencyType, locationDetails: location }),
    getChildExitDashboard: () => client.get("/child-security/exit/dashboard"),
    getStatutoryTaxRules: () => client.get("/accounting/tax-rules"),
    createStatutoryTaxRule: (payload) => client.post("/accounting/tax-rules", payload),
    getMoveRequests: () => client.get("/move-requests"),
    getAssetAuditDashboard: () => client.get("/asset-audit/assets/dashboard"),
  };
}
