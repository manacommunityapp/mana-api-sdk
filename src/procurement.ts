import type {
  BuddyRfqDraft,
  BulkBuyCampaign,
  BulkBuyCommitment,
  CreateBulkBuyCampaignRequest,
  CreateMsmeFinanceApplicationRequest,
  CreateProcurementGrnRequest,
  CreateProcurementInvoiceRequest,
  CreateProcurementProductRequest,
  CreateProcurementRfqRequest,
  CreateProcurementSupplierRequest,
  CreatePurchaseCalendarRequest,
  MsmeFinanceApplication,
  MsmeFinanceEligibility,
  ProcurementAuctionBid,
  ProcurementAuctionRfq,
  ProcurementCategory,
  ProcurementGoodsReceipt,
  ProcurementPurchaseOrder,
  ProcurementRfq,
  ProcurementStats,
  ProcurementSupplierInvoice,
  ProcurementSupplierProduct,
  ProcurementSupplierProfile,
  ProcurementSupplierQuote,
  PurchaseCalendarEntry,
  ReorderSuggestion,
  SavingsDashboard,
  SupplierCatalogProduct,
  SupplierFeedbackEvent,
  SupplierPerformanceEvent,
  SupplierPerformanceEventType,
  SupplierPortalAccount,
  SupplierPortalAuction,
  SupplierPortalPo,
  SupplierPortalQuote,
  SupplierPortalRfq,
  SupplierReliabilityScore,
} from "@manacommunityapp/types";
import type { ApiClient } from "./http";

const HUB = "/procurement-hub";
const SUPPLIER = "/procurement-hub/supplier";

export interface ProcurementHubApi {
  getStats(): Promise<ProcurementStats>;
  getSuppliers(params?: { category?: ProcurementCategory; city?: string; search?: string; verified?: boolean }): Promise<ProcurementSupplierProfile[]>;
  getSupplierProducts(supplierId: number, category?: ProcurementCategory): Promise<ProcurementSupplierProduct[]>;
  getAllProducts(params?: { category?: ProcurementCategory; search?: string }): Promise<ProcurementSupplierProduct[]>;
  createSupplier(payload: CreateProcurementSupplierRequest): Promise<ProcurementSupplierProfile>;
  verifySupplier(id: number): Promise<ProcurementSupplierProfile>;
  addSupplierProduct(supplierId: number, payload: CreateProcurementProductRequest): Promise<ProcurementSupplierProduct>;

  getRfqs(status?: string): Promise<ProcurementRfq[]>;
  getRfq(id: number): Promise<ProcurementRfq>;
  createRfq(payload: CreateProcurementRfqRequest): Promise<ProcurementRfq>;
  publishRfq(id: number): Promise<ProcurementRfq>;
  cancelRfq(id: number): Promise<ProcurementRfq>;
  getRfqQuotes(rfqId: number): Promise<ProcurementSupplierQuote[]>;
  awardQuote(rfqId: number, quoteId: number): Promise<ProcurementPurchaseOrder>;

  getPurchaseOrders(status?: string): Promise<ProcurementPurchaseOrder[]>;
  updatePoStatus(id: number, status: string, notes?: string): Promise<ProcurementPurchaseOrder>;
  getGoodsReceipts(poId: number): Promise<ProcurementGoodsReceipt[]>;
  recordGoodsReceipt(poId: number, payload: CreateProcurementGrnRequest): Promise<ProcurementGoodsReceipt>;
  getInvoices(poId: number): Promise<ProcurementSupplierInvoice[]>;
  recordInvoice(poId: number, payload: CreateProcurementInvoiceRequest): Promise<ProcurementSupplierInvoice>;
  updateInvoiceStatus(invoiceId: number, status: string, paymentVoucherRef?: string, notes?: string): Promise<ProcurementSupplierInvoice>;

  getBulkBuyCampaigns(status?: string): Promise<BulkBuyCampaign[]>;
  getBulkBuyCampaign(id: number): Promise<BulkBuyCampaign>;
  createBulkBuyCampaign(payload: CreateBulkBuyCampaignRequest): Promise<BulkBuyCampaign>;
  activateBulkBuyCampaign(id: number): Promise<BulkBuyCampaign>;
  commitToCampaign(campaignId: number, quantity: number): Promise<BulkBuyCommitment>;
  cancelCampaignCommitment(campaignId: number): Promise<void>;
  getCampaignCommitments(campaignId: number): Promise<BulkBuyCommitment[]>;

  getOpenAuctions(): Promise<ProcurementAuctionRfq[]>;
  enableAuctionMode(rfqId: number, auctionDeadline: string, reservePrice?: number): Promise<ProcurementAuctionRfq>;
  getAuctionBids(rfqId: number): Promise<ProcurementAuctionBid[]>;
  awardAuctionBid(rfqId: number, bidId: number): Promise<ProcurementAuctionBid>;

  getCalendarEntries(): Promise<PurchaseCalendarEntry[]>;
  createCalendarEntry(payload: CreatePurchaseCalendarRequest): Promise<PurchaseCalendarEntry>;
  deleteCalendarEntry(id: number): Promise<void>;
  createRfqFromCalendar(id: number): Promise<ProcurementRfq>;

  getSupplierPerformance(supplierId: number): Promise<SupplierPerformanceEvent[]>;
  recordPerformanceEvent(supplierId: number, payload: { poId?: number; rfqId?: number; eventType: SupplierPerformanceEventType; numericValue?: number; notes?: string }): Promise<SupplierReliabilityScore>;
  getReliabilityLeaderboard(): Promise<SupplierReliabilityScore[]>;

  parseBuddyRfq(text: string): Promise<BuddyRfqDraft>;
  getReorderSuggestions(): Promise<ReorderSuggestion[]>;
  getSavingsDashboard(): Promise<SavingsDashboard>;

  getFinanceEligibility(): Promise<MsmeFinanceEligibility>;
  getFinanceApplications(): Promise<MsmeFinanceApplication[]>;
  submitFinanceApplication(payload: CreateMsmeFinanceApplicationRequest): Promise<MsmeFinanceApplication>;
  updateFinanceApplicationStatus(id: number, status: string, partnerReference?: string, notes?: string): Promise<MsmeFinanceApplication>;
}

export function createProcurementHubApi(client: ApiClient): ProcurementHubApi {
  return {
    getStats: () => client.get<ProcurementStats>(`${HUB}/stats`),
    getSuppliers: (params) => client.get<ProcurementSupplierProfile[]>(`${HUB}/suppliers`, { params }),
    getSupplierProducts: (supplierId, category) =>
      client.get<ProcurementSupplierProduct[]>(`${HUB}/suppliers/${supplierId}/products`, { params: { category } }),
    getAllProducts: (params) => client.get<ProcurementSupplierProduct[]>(`${HUB}/products`, { params }),
    createSupplier: (payload) => client.post<ProcurementSupplierProfile>(`${HUB}/suppliers`, payload),
    verifySupplier: (id) => client.put<ProcurementSupplierProfile>(`${HUB}/suppliers/${id}/verify`),
    addSupplierProduct: (supplierId, payload) =>
      client.post<ProcurementSupplierProduct>(`${HUB}/suppliers/${supplierId}/products`, payload),

    getRfqs: (status) => client.get<ProcurementRfq[]>(`${HUB}/rfqs`, { params: { status } }),
    getRfq: (id) => client.get<ProcurementRfq>(`${HUB}/rfqs/${id}`),
    createRfq: (payload) => client.post<ProcurementRfq>(`${HUB}/rfqs`, payload),
    publishRfq: (id) => client.post<ProcurementRfq>(`${HUB}/rfqs/${id}/publish`),
    cancelRfq: (id) => client.post<ProcurementRfq>(`${HUB}/rfqs/${id}/cancel`),
    getRfqQuotes: (rfqId) => client.get<ProcurementSupplierQuote[]>(`${HUB}/rfqs/${rfqId}/quotes`),
    awardQuote: (rfqId, quoteId) => client.post<ProcurementPurchaseOrder>(`${HUB}/rfqs/${rfqId}/award/${quoteId}`),

    getPurchaseOrders: (status) => client.get<ProcurementPurchaseOrder[]>(`${HUB}/purchase-orders`, { params: { status } }),
    updatePoStatus: (id, status, notes) =>
      client.post<ProcurementPurchaseOrder>(`${HUB}/purchase-orders/${id}/status`, { status, notes }),
    getGoodsReceipts: (poId) => client.get<ProcurementGoodsReceipt[]>(`${HUB}/purchase-orders/${poId}/goods-receipts`),
    recordGoodsReceipt: (poId, payload) =>
      client.post<ProcurementGoodsReceipt>(`${HUB}/purchase-orders/${poId}/goods-receipts`, payload),
    getInvoices: (poId) => client.get<ProcurementSupplierInvoice[]>(`${HUB}/purchase-orders/${poId}/invoices`),
    recordInvoice: (poId, payload) =>
      client.post<ProcurementSupplierInvoice>(`${HUB}/purchase-orders/${poId}/invoices`, payload),
    updateInvoiceStatus: (invoiceId, status, paymentVoucherRef, notes) =>
      client.post<ProcurementSupplierInvoice>(`${HUB}/invoices/${invoiceId}/status`, { status, paymentVoucherRef, notes }),

    getBulkBuyCampaigns: (status) => client.get<BulkBuyCampaign[]>(`${HUB}/bulk-buy/campaigns`, { params: { status } }),
    getBulkBuyCampaign: (id) => client.get<BulkBuyCampaign>(`${HUB}/bulk-buy/campaigns/${id}`),
    createBulkBuyCampaign: (payload) => client.post<BulkBuyCampaign>(`${HUB}/bulk-buy/campaigns`, payload),
    activateBulkBuyCampaign: (id) => client.post<BulkBuyCampaign>(`${HUB}/bulk-buy/campaigns/${id}/activate`),
    commitToCampaign: (campaignId, quantity) =>
      client.post<BulkBuyCommitment>(`${HUB}/bulk-buy/campaigns/${campaignId}/commit`, { quantity }),
    cancelCampaignCommitment: (campaignId) => client.delete<void>(`${HUB}/bulk-buy/campaigns/${campaignId}/commit`),
    getCampaignCommitments: (campaignId) =>
      client.get<BulkBuyCommitment[]>(`${HUB}/bulk-buy/campaigns/${campaignId}/commitments`),

    getOpenAuctions: () => client.get<ProcurementAuctionRfq[]>(`${HUB}/auctions`),
    enableAuctionMode: (rfqId, auctionDeadline, reservePrice) =>
      client.post<ProcurementAuctionRfq>(`${HUB}/rfqs/${rfqId}/enable-auction`, { auctionDeadline, reservePrice }),
    getAuctionBids: (rfqId) => client.get<ProcurementAuctionBid[]>(`${HUB}/auctions/${rfqId}/bids`),
    awardAuctionBid: (rfqId, bidId) => client.post<ProcurementAuctionBid>(`${HUB}/auctions/${rfqId}/bids/${bidId}/award`),

    getCalendarEntries: () => client.get<PurchaseCalendarEntry[]>(`${HUB}/calendar`),
    createCalendarEntry: (payload) => client.post<PurchaseCalendarEntry>(`${HUB}/calendar`, payload),
    deleteCalendarEntry: (id) => client.delete<void>(`${HUB}/calendar/${id}`),
    createRfqFromCalendar: (id) => client.post<ProcurementRfq>(`${HUB}/calendar/${id}/create-rfq`),

    getSupplierPerformance: (supplierId) =>
      client.get<SupplierPerformanceEvent[]>(`${HUB}/suppliers/${supplierId}/performance`),
    recordPerformanceEvent: (supplierId, payload) =>
      client.post<SupplierReliabilityScore>(`${HUB}/suppliers/${supplierId}/performance`, payload),
    getReliabilityLeaderboard: () => client.get<SupplierReliabilityScore[]>(`${HUB}/suppliers/reliability-leaderboard`),

    parseBuddyRfq: (text) => client.post<BuddyRfqDraft>(`${HUB}/mana-buddy/parse-rfq`, { text }),
    getReorderSuggestions: () => client.get<ReorderSuggestion[]>(`${HUB}/reorder-suggestions`),
    getSavingsDashboard: () => client.get<SavingsDashboard>(`${HUB}/savings-dashboard`),

    getFinanceEligibility: () => client.get<MsmeFinanceEligibility>(`${HUB}/finance/eligibility`),
    getFinanceApplications: () => client.get<MsmeFinanceApplication[]>(`${HUB}/finance/applications`),
    submitFinanceApplication: (payload) => client.post<MsmeFinanceApplication>(`${HUB}/finance/applications`, payload),
    updateFinanceApplicationStatus: (id, status, partnerReference, notes) =>
      client.post<MsmeFinanceApplication>(`${HUB}/finance/applications/${id}/status`, { status, partnerReference, notes }),
  };
}

export interface SupplierProcurementApi {
  me(): Promise<SupplierPortalAccount[]>;
  openRfqs(): Promise<SupplierPortalRfq[]>;
  submitQuote(rfqId: number, payload: {
    items: Array<{ rfqItemId: number; pricePerUnit: number; gstPercent?: number; leadTimeDays?: number }>;
    deliveryCharge?: number;
    validUntil: string;
    deliveryDate: string;
    paymentTerms?: string;
    notes?: string;
  }): Promise<SupplierPortalQuote>;
  withdrawQuote(quoteId: number): Promise<SupplierPortalQuote>;
  myQuotes(): Promise<SupplierPortalQuote[]>;
  auctions(): Promise<SupplierPortalAuction[]>;
  bid(rfqId: number, bidAmount: number, deliveryDays?: number): Promise<SupplierPortalAuction>;
  withdrawBid(rfqId: number): Promise<SupplierPortalAuction>;
  purchaseOrders(): Promise<SupplierPortalPo[]>;
  acknowledge(poId: number): Promise<SupplierPortalPo>;
  products(): Promise<SupplierCatalogProduct[]>;
  createProduct(payload: {
    supplierId?: number;
    name: string;
    description?: string;
    category: string;
    unit: string;
    wholesalePrice: number;
    retailPrice?: number;
    moq?: number;
    gstPercent?: number;
    leadTimeDays?: number;
    inStock?: boolean;
  }): Promise<SupplierCatalogProduct>;
  updateProduct(productId: number, payload: Partial<{ inStock: boolean; wholesalePrice: number; moq: number }>): Promise<SupplierCatalogProduct>;
  performance(): Promise<SupplierFeedbackEvent[]>;
  respondPerformance(eventId: number, response: string): Promise<SupplierFeedbackEvent>;
}

export function createSupplierProcurementApi(client: ApiClient): SupplierProcurementApi {
  return {
    me: () => client.get<SupplierPortalAccount[]>(`${SUPPLIER}/me`),
    openRfqs: () => client.get<SupplierPortalRfq[]>(`${SUPPLIER}/rfqs`),
    submitQuote: (rfqId, payload) => client.post<SupplierPortalQuote>(`${SUPPLIER}/rfqs/${rfqId}/quotes`, payload),
    withdrawQuote: (quoteId) => client.post<SupplierPortalQuote>(`${SUPPLIER}/quotes/${quoteId}/withdraw`),
    myQuotes: () => client.get<SupplierPortalQuote[]>(`${SUPPLIER}/quotes`),
    auctions: () => client.get<SupplierPortalAuction[]>(`${SUPPLIER}/auctions`),
    bid: (rfqId, bidAmount, deliveryDays) =>
      client.post<SupplierPortalAuction>(`${SUPPLIER}/auctions/${rfqId}/bids`, { bidAmount, deliveryDays }),
    withdrawBid: (rfqId) => client.delete<SupplierPortalAuction>(`${SUPPLIER}/auctions/${rfqId}/bids`),
    purchaseOrders: () => client.get<SupplierPortalPo[]>(`${SUPPLIER}/purchase-orders`),
    acknowledge: (poId) => client.post<SupplierPortalPo>(`${SUPPLIER}/purchase-orders/${poId}/acknowledge`),
    products: () => client.get<SupplierCatalogProduct[]>(`${SUPPLIER}/products`),
    createProduct: (payload) => client.post<SupplierCatalogProduct>(`${SUPPLIER}/products`, payload),
    updateProduct: (productId, payload) => client.put<SupplierCatalogProduct>(`${SUPPLIER}/products/${productId}`, payload),
    performance: () => client.get<SupplierFeedbackEvent[]>(`${SUPPLIER}/performance`),
    respondPerformance: (eventId, response) =>
      client.post<SupplierFeedbackEvent>(`${SUPPLIER}/performance/${eventId}/response`, { response }),
  };
}
