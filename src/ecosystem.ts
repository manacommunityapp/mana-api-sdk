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
  PetSummary,
  SchoolBusSummary,
  SmartMeterSummary,
  SosIncidentSummary,
  StatutoryTaxRule,
  VehicleCareSummary,
  VoucherSummary,
  WellnessBasketPlanSummary,
  WellnessProfileSummary,
} from "@manacommunityapp/types";

export interface EcosystemApi {
  getNearbyJewelleryVendors(): Promise<JewelleryVendorSummary[]>;
  getInteriorDesigners(): Promise<InteriorDesignerSummary[]>;
  saveInteriorDesigner(providerId: number): Promise<void>;
  getFoodMealPlans(): Promise<FoodMealPlanSummary[]>;
  subscribeFoodPlan(payload: { planId: number; startDate?: string }): Promise<unknown>;
  getDiningEvents(): Promise<DiningEventSummary[]>;
  getMyKittyCircles(): Promise<KittyCircleSummary[]>;
  discoverKittyCircles(): Promise<KittyCircleSummary[]>;
  createKittyCircle(payload: { name: string; description?: string; monthlyContribution?: number }): Promise<KittyCircleSummary>;
  getMyPets(): Promise<PetSummary[]>;
  getMyVehicles(): Promise<VehicleCareSummary[]>;
  addVehicle(payload: { registrationNumber: string; makeModel?: string; vehicleType?: string }): Promise<VehicleCareSummary>;
  getManaPayWallet(): Promise<ManaPayWalletSummary>;
  topUpWallet(amount: number): Promise<ManaPayWalletSummary>;
  getBbpsBillers(): Promise<BbpsBillerSummary[]>;
  getWellnessProfile(): Promise<WellnessProfileSummary>;
  updateWellnessProfile(payload: WellnessProfileSummary): Promise<WellnessProfileSummary>;
  getWellnessBasketPlans(): Promise<WellnessBasketPlanSummary[]>;
  getSchoolBuses(): Promise<SchoolBusSummary[]>;
  getSmartMeters(): Promise<SmartMeterSummary[]>;
  createSmartMeter(payload: { meterNumber: string; utilityType: string; unit?: string }): Promise<SmartMeterSummary>;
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
  getTurnstileStatus(): Promise<{ status: string; activeTerminals?: number }>;
  getAnprSummary(): Promise<AnprGateSummary>;
  triggerSos(payload: { emergencyType: string; location?: string }): Promise<SosIncidentSummary>;
  getChildExitDashboard(): Promise<{ pendingCount?: number; activeExitRequests?: unknown[] }>;
  getStatutoryTaxRules(): Promise<StatutoryTaxRule[]>;
  createStatutoryTaxRule(payload: { ruleName: string; taxType: string; ratePercent: number }): Promise<StatutoryTaxRule>;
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
    getMyKittyCircles: () => client.get("/v1/kitty-circles/my"),
    discoverKittyCircles: () => client.get("/v1/kitty-circles/discover"),
    createKittyCircle: (payload) => client.post("/v1/kitty-circles", payload),
    getMyPets: () => client.get("/pets/mine"),
    getMyVehicles: () => client.get("/vehicle-care/vehicles"),
    addVehicle: (payload) => client.post("/vehicle-care/vehicles", payload),
    getManaPayWallet: () => client.get("/v1/mana-pay/wallet"),
    topUpWallet: (amount) => client.post("/v1/mana-pay/topups", { amount }),
    getBbpsBillers: () => client.get("/v1/bbps/billers"),
    getWellnessProfile: () => client.get("/wellness/profile"),
    updateWellnessProfile: (payload) => client.put("/wellness/profile", payload),
    getWellnessBasketPlans: () => client.get("/v1/wellness-basket/plans"),
    getSchoolBuses: () => client.get("/mobility/school-bus/buses"),
    getSmartMeters: () => client.get("/v1/iot/meters"),
    createSmartMeter: (payload) => client.post("/v1/iot/meters", payload),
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
    triggerSos: (payload) => client.post("/emergency/sos/trigger", payload),
    getChildExitDashboard: () => client.get("/child-security/exit/dashboard"),
    getStatutoryTaxRules: () => client.get("/accounting/tax-rules"),
    createStatutoryTaxRule: (payload) => client.post("/accounting/tax-rules", payload),
    getMoveRequests: () => client.get("/move-requests"),
    getAssetAuditDashboard: () => client.get("/asset-audit/assets/dashboard"),
  };
}
