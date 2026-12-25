import type {
  BreakfastComboSummary,
  DailyBasketDeliveryPass,
  DailyBasketSummary,
  FreshCitySummary,
  FreshDeliveryRouteSummary,
  FreshFulfilmentLocationSummary,
  FreshKitchenProduct,
  FreshPendingPricing,
  FreshPicklistSummary,
  FreshPnlDashboard,
  FreshProcessingBatch,
  FreshRecallSummary,
  FreshServiceability,
  FreshStorefrontOrder,
  FreshStorefrontProduct,
  FreshSubscriptionSummary,
  FreshSubstitutionOffer,
  FreshVendorCapability,
  FreshVendorDelivery,
  FreshVendorDocument,
  FreshVendorStaffMembership,
} from "@manacommunityapp/types";
import type { ApiClient } from "./http";

export interface FreshApi {
  // Storefront & Serviceability
  resolveServiceability(postalCode?: string, communityId?: number): Promise<FreshServiceability>;
  getCities(): Promise<FreshCitySummary[]>;
  getLocations(cityId?: number): Promise<FreshFulfilmentLocationSummary[]>;
  getStorefrontCatalog(params?: { communityId?: number; category?: string; search?: string }): Promise<FreshStorefrontProduct[]>;
  checkoutStorefront(payload: {
    communityId?: number;
    items: Array<{ vendorProductId: number; skuId: string; quantity: number }>;
    deliveryAddress: string;
    deliverySlot: string;
    paymentMethod?: string;
  }): Promise<Record<string, unknown>>;
  getMyStorefrontOrders(): Promise<FreshStorefrontOrder[]>;
  cancelStorefrontOrder(orderId: number, reason?: string): Promise<Record<string, unknown>>;

  // Fresh Kitchen & Daily Basket
  getFreshKitchenProducts(category?: string): Promise<FreshKitchenProduct[]>;
  getFreshKitchenCombos(): Promise<BreakfastComboSummary[]>;
  getMyDailyBasket(): Promise<DailyBasketSummary>;
  addDailyBasketItem(payload: { productId: string; quantity: number; deliveryDaysMask?: number }): Promise<unknown>;
  removeDailyBasketItem(itemId: number): Promise<void>;
  pauseDailyBasket(payload: { pauseFrom: string; pauseTo: string; reason?: string }): Promise<DailyBasketSummary>;
  resumeDailyBasket(): Promise<DailyBasketSummary>;
  getTodayDailyBasketPass(): Promise<DailyBasketDeliveryPass | null>;
  verifyDailyBasketHandover(payload: { qrToken?: string; otp?: string; orderNumber?: string }): Promise<DailyBasketDeliveryPass>;

  // Subscriptions & Substitutions
  getMySubscriptions(): Promise<FreshSubscriptionSummary[]>;
  createSubscription(payload: {
    communityId?: number;
    deliveryDaysMask: number;
    deliverySlot: string;
    deliveryAddress: string;
    items: Array<{ vendorProductId: number; skuId?: string; quantity: number }>;
  }): Promise<FreshSubscriptionSummary>;
  pauseSubscription(id: number, payload?: { pauseFrom?: string; pauseTo?: string; reason?: string }): Promise<FreshSubscriptionSummary>;
  resumeSubscription(id: number): Promise<FreshSubscriptionSummary>;
  cancelSubscription(id: number): Promise<FreshSubscriptionSummary>;
  getMyPendingSubstitutions(): Promise<FreshSubstitutionOffer[]>;
  respondSubstitution(offerRef: string, decision: "ACCEPT" | "CANCEL_ITEM" | "FULL_REFUND"): Promise<FreshSubstitutionOffer>;

  // Vendor Fresh Workspace
  getMyMemberships(): Promise<FreshVendorStaffMembership[]>;
  getVendorCapabilities(vendorId: number): Promise<FreshVendorCapability[]>;
  applyVendorCapability(payload: { vendorId: number; capabilityType: string; fssaiLicenseNumber?: string; coldStorageAvailable?: boolean }): Promise<FreshVendorCapability>;
  getVendorDocuments(vendorId: number): Promise<FreshVendorDocument[]>;
  uploadVendorDocument(payload: { vendorId: number; documentType: string; documentNumber?: string; fileUrl: string }): Promise<FreshVendorDocument>;
  saveVendorBankDetails(payload: { vendorId: number; bankAccountNumber: string; bankIfsc: string; bankAccountHolder: string; bankName: string }): Promise<Record<string, unknown>>;
  importCatalogCsv(vendorId: number, csvContent: string, communityId?: number): Promise<Array<Record<string, unknown>>>;
  ingestWhatsAppListing(payload: { vendorId: number; caption: string; photoUrl?: string; communityId?: number }): Promise<Array<Record<string, unknown>>>;
  simulatePricing(payload: { vendorProductId: number; vendorCostPrice: number; manaCommissionPct?: number; deliveryFee?: number; packagingFee?: number; gstRatePct?: number }): Promise<Record<string, unknown>>;
  getProcessingBatches(vendorId: number): Promise<FreshProcessingBatch[]>;
  createProcessingBatch(payload: { vendorId: number; recipeId?: number; vendorProductId?: number; rawMaterialInputQty: number; storageTempCelsius?: number; notes?: string }): Promise<FreshProcessingBatch>;
  releaseProcessingBatch(batchId: number, payload: { releaseDecision: "APPROVED" | "REJECTED" | "QUARANTINED"; temperatureVerifiedCelsius?: number; remarks?: string }): Promise<unknown>;
  getMyDeliveries(): Promise<FreshVendorDelivery[]>;
  verifyDeliveryHandover(groupId: number, otp: string, qrCodeToken?: string): Promise<unknown>;
  upsertWarehouseStock(payload: { skuId: string; vendorProductId?: number; locationId: number; availableQty: number }): Promise<unknown>;
  getPicklists(date?: string): Promise<FreshPicklistSummary[]>;
  getVendorSettlements(vendorId: number): Promise<Array<Record<string, unknown>>>;

  // Admin & Operations Consoles
  launchCity(payload: { code: string; name: string; state: string; initialZoneName?: string; initialZoneCode?: string; darkStoreName?: string }): Promise<FreshCitySummary>;
  createLocation(payload: { cityId: number; zoneId?: number; name: string; locationType: string; addressLine1?: string; postalCode?: string }): Promise<FreshFulfilmentLocationSummary>;
  getPendingCapabilities(): Promise<FreshVendorCapability[]>;
  reviewCapability(capabilityId: number, approved: boolean, rejectionReason?: string): Promise<FreshVendorCapability>;
  getPendingPricingApprovals(): Promise<FreshPendingPricing[]>;
  approvePricing(pricingId: number): Promise<unknown>;
  generateManifests(date?: string): Promise<Record<string, unknown>>;
  getRoutes(date?: string): Promise<FreshDeliveryRouteSummary[]>;
  getFailedDeliveryAttempts(): Promise<Array<Record<string, unknown>>>;
  markDeliveryFailed(orderId: number, payload: { fulfilmentGroupId?: number; isPerishable: boolean; callAttempts: number; doorWaitMinutes: number; reason: string }): Promise<unknown>;
  getRecalls(): Promise<FreshRecallSummary[]>;
  initiateRecall(payload: { vendorProductId: number; batchId?: number; batchNumber?: string; severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"; reason: string; detailedRootCause?: string }): Promise<FreshRecallSummary>;
  processRecallRefunds(recallId: number): Promise<FreshRecallSummary>;
  getPnlDashboard(): Promise<FreshPnlDashboard>;
  runWeeklySettlements(periodStart?: string, periodEnd?: string): Promise<Array<Record<string, unknown>>>;
}

export function createFreshApi(client: ApiClient): FreshApi {
  return {
    resolveServiceability: (postalCode, communityId) =>
      client.get<FreshServiceability>("/v1/fresh/serviceability", { params: { postalCode, communityId } }),
    getCities: () => client.get<FreshCitySummary[]>("/v1/fresh/cities"),
    getLocations: (cityId) => client.get<FreshFulfilmentLocationSummary[]>("/v1/fresh/locations", { params: { cityId } }),
    getStorefrontCatalog: (params) =>
      client.get<FreshStorefrontProduct[]>("/v1/fresh/storefront/catalog", { params }),
    checkoutStorefront: (payload) =>
      client.post<Record<string, unknown>>("/v1/fresh/storefront/checkout", payload),
    getMyStorefrontOrders: () => client.get<FreshStorefrontOrder[]>("/v1/fresh/storefront/orders"),
    cancelStorefrontOrder: (orderId, reason) =>
      client.post<Record<string, unknown>>(`/v1/fresh/storefront/orders/${orderId}/cancel`, reason ? { reason } : {}),

    getFreshKitchenProducts: (category) =>
      client.get<FreshKitchenProduct[]>("/v1/fresh-kitchen/products", { params: { category } }),
    getFreshKitchenCombos: () => client.get<BreakfastComboSummary[]>("/v1/fresh-kitchen/combos"),
    getMyDailyBasket: () => client.get<DailyBasketSummary>("/v1/daily-basket"),
    addDailyBasketItem: (payload) => client.post("/v1/daily-basket/items", payload),
    removeDailyBasketItem: (itemId) => client.delete(`/v1/daily-basket/items/${itemId}`),
    pauseDailyBasket: (payload) => client.post<DailyBasketSummary>("/v1/daily-basket/pause", payload),
    resumeDailyBasket: () => client.post<DailyBasketSummary>("/v1/daily-basket/resume", {}),
    getTodayDailyBasketPass: () => client.get<DailyBasketDeliveryPass | null>("/v1/daily-basket/today-pass"),
    verifyDailyBasketHandover: (payload) => client.post<DailyBasketDeliveryPass>("/v1/daily-basket/handover/verify", payload),

    getMySubscriptions: () => client.get<FreshSubscriptionSummary[]>("/v1/fresh/subscriptions"),
    createSubscription: (payload) => client.post<FreshSubscriptionSummary>("/v1/fresh/subscriptions", payload),
    pauseSubscription: (id, payload) => client.post<FreshSubscriptionSummary>(`/v1/fresh/subscriptions/${id}/pause`, payload ?? {}),
    resumeSubscription: (id) => client.post<FreshSubscriptionSummary>(`/v1/fresh/subscriptions/${id}/resume`, {}),
    cancelSubscription: (id) => client.post<FreshSubscriptionSummary>(`/v1/fresh/subscriptions/${id}/cancel`, {}),
    getMyPendingSubstitutions: () => client.get<FreshSubstitutionOffer[]>("/v1/fresh/substitutions/my-pending"),
    respondSubstitution: (offerRef, decision) =>
      client.post<FreshSubstitutionOffer>(`/v1/fresh/substitutions/${encodeURIComponent(offerRef)}/respond`, { decision }),

    getMyMemberships: () => client.get<FreshVendorStaffMembership[]>("/v1/fresh/vendor/my-memberships"),
    getVendorCapabilities: (vendorId) => client.get<FreshVendorCapability[]>("/v1/fresh/vendor/capabilities", { params: { vendorId } }),
    applyVendorCapability: (payload) => client.post<FreshVendorCapability>("/v1/fresh/vendor/capabilities/apply", payload),
    getVendorDocuments: (vendorId) => client.get<FreshVendorDocument[]>("/v1/fresh/vendor/documents", { params: { vendorId } }),
    uploadVendorDocument: (payload) => client.post<FreshVendorDocument>("/v1/fresh/vendor/documents", payload),
    saveVendorBankDetails: (payload) => client.post<Record<string, unknown>>("/v1/fresh/vendor/bank-details", payload),
    importCatalogCsv: (vendorId, csvContent, communityId) =>
      client.post<Array<Record<string, unknown>>>("/v1/fresh/vendor/catalog/import-csv", { csvContent }, { params: { vendorId, communityId } }),
    ingestWhatsAppListing: (payload) => client.post<Array<Record<string, unknown>>>("/v1/fresh/vendor/catalog/whatsapp-listing", payload),
    simulatePricing: (payload) => client.post<Record<string, unknown>>("/v1/fresh/catalog/products/pricing/simulate", payload),
    getProcessingBatches: (vendorId) => client.get<FreshProcessingBatch[]>("/v1/fresh/processing/batches", { params: { vendorId } }),
    createProcessingBatch: (payload) => client.post<FreshProcessingBatch>("/v1/fresh/processing/batches", payload),
    releaseProcessingBatch: (batchId, payload) => client.post(`/v1/fresh/processing/batches/${batchId}/release`, payload),
    getMyDeliveries: () => client.get<FreshVendorDelivery[]>("/v1/fresh/fulfilment/my-deliveries"),
    verifyDeliveryHandover: (groupId, otp, qrCodeToken) =>
      client.post(`/v1/fresh/fulfilment/groups/${groupId}/verify-handover`, { otp, qrCodeToken }),
    upsertWarehouseStock: (payload) => client.post("/v1/fresh/warehouse-stock/upsert", payload),
    getPicklists: (date) => client.get<FreshPicklistSummary[]>("/v1/fresh/manifests/picklists", { params: { date } }),
    getVendorSettlements: (vendorId) => client.get<Array<Record<string, unknown>>>("/v1/fresh/dispatch/settlements", { params: { vendorId } }),

    launchCity: (payload) => client.post<FreshCitySummary>("/v1/fresh/cities/launch", payload),
    createLocation: (payload) => client.post<FreshFulfilmentLocationSummary>("/v1/fresh/locations", payload),
    getPendingCapabilities: () => client.get<FreshVendorCapability[]>("/v1/fresh/admin/capabilities/pending"),
    reviewCapability: (capabilityId, approved, rejectionReason) =>
      client.post<FreshVendorCapability>(`/v1/fresh/admin/capabilities/${capabilityId}/review`, {
        approved,
        rejectionReason,
      }),
    getPendingPricingApprovals: () => client.get<FreshPendingPricing[]>("/v1/fresh/catalog/admin/pricing/pending"),
    approvePricing: (pricingId) => client.post(`/v1/fresh/catalog/admin/pricing/${pricingId}/approve`, {}),
    generateManifests: (date) => client.post<Record<string, unknown>>("/v1/fresh/manifests/generate", {}, { params: { date } }),
    getRoutes: (date) => client.get<FreshDeliveryRouteSummary[]>("/v1/fresh/manifests/routes", { params: { date } }),
    getFailedDeliveryAttempts: () => client.get<Array<Record<string, unknown>>>("/v1/fresh/delivery-lifecycle/failed"),
    markDeliveryFailed: (orderId, payload) => client.post(`/v1/fresh/delivery-lifecycle/orders/${orderId}/failed`, payload),
    getRecalls: () => client.get<FreshRecallSummary[]>("/v1/fresh/recalls"),
    initiateRecall: (payload) => client.post<FreshRecallSummary>("/v1/fresh/recalls/initiate", payload),
    processRecallRefunds: (recallId) => client.post<FreshRecallSummary>(`/v1/fresh/recalls/${recallId}/process-refunds`, {}),
    getPnlDashboard: () => client.get<FreshPnlDashboard>("/v1/fresh/admin/analytics/pnl"),
    runWeeklySettlements: (periodStart, periodEnd) =>
      client.post<Array<Record<string, unknown>>>("/v1/fresh/admin/analytics/settlements/run-weekly", {}, { params: { periodStart, periodEnd } }),
  };
}
