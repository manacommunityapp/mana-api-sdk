import type { MarketplaceCheckoutOptions } from "@manacommunityapp/types";
import type { ApiClient } from "./http";

export type PaymentGateway = "CASHFREE" | "RAZORPAY" | "MANA_PAY" | "MANUAL" | "UPI_DIRECT";

export type PaymentReferenceType =
  | "MAINTENANCE_BILL" | "EVENT_REGISTRATION" | "POOJA_BOOKING"
  | "SPORTS_REGISTRATION" | "FOOD_ORDER" | "FOOD_GROCERY_ORDER"
  | "MARKETPLACE_ORDER" | "MARKET_LISTING_ORDER" | "HEALTH_BOOKING"
  | "AMENITY_BOOKING" | "TRIP_SETTLEMENT" | "HOME_SERVICE" | "VENDOR_BOOKING"
  | "KITTY_VENDOR_BOOKING" | "KITTY_EXPENSE_SHARE" | "BBPS_BILL" | "MANUAL";

export type PaymentOrderStatus = "INITIATED" | "PENDING" | "SUCCESS" | "FAILED"
  | "REFUND_PENDING" | "REFUNDED" | "PARTIALLY_REFUNDED" | "VOIDED" | "EXPIRED";

export interface UnifiedPaymentOrder {
  id: number;
  idempotencyKey: string;
  gateway: PaymentGateway;
  gatewayOrderId?: string | null;
  referenceType: PaymentReferenceType;
  referenceId: number;
  amount: number;
  currency: string;
  status: PaymentOrderStatus;
  receiptNumber?: string | null;
  failureReason?: string | null;
  refundedAmount: number;
  convenienceFeeAmount: number;
  grossAmount: number;
  createdAt: string;
  paymentSessionId?: string | null;
  gatewayAppId?: string | null;
  gatewayKeyId?: string | null;
}

export interface CreateUnifiedPaymentOrderRequest {
  communityId: number;
  gateway: PaymentGateway;
  referenceType: PaymentReferenceType;
  referenceId: number;
  amount: number;
  currency?: string;
  idempotencyKey?: string;
}

export interface RazorpayVerification {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface UnifiedPaymentApi {
  getCheckoutOptions(): Promise<MarketplaceCheckoutOptions>;
  createOrder(request: CreateUnifiedPaymentOrderRequest): Promise<UnifiedPaymentOrder>;
  getOrder(id: number): Promise<UnifiedPaymentOrder>;
  getOrdersForReference(referenceType: PaymentReferenceType, referenceId: number): Promise<UnifiedPaymentOrder[]>;
  verifyPayment(id: number, verification?: RazorpayVerification): Promise<UnifiedPaymentOrder>;
  initiateManaPay(id: number): Promise<UnifiedPaymentOrder>;
}

/** The backend creates orders, checks payer and community ownership, calculates amounts, and verifies capture. */
export function createUnifiedPaymentApi(client: ApiClient): UnifiedPaymentApi {
  const root = "/payments/orders";
  return {
    getCheckoutOptions: () => client.get<MarketplaceCheckoutOptions>("/payments/checkout-options"),
    createOrder: (request) => client.post<UnifiedPaymentOrder>(root, request),
    getOrder: (id) => client.get<UnifiedPaymentOrder>(`${root}/${id}`),
    getOrdersForReference: (referenceType, referenceId) =>
      client.get<UnifiedPaymentOrder[]>(root, { params: { referenceType, referenceId } }),
    verifyPayment: (id, verification) =>
      client.post<UnifiedPaymentOrder>(`${root}/${id}/verify`, verification),
    initiateManaPay: (id) => client.post<UnifiedPaymentOrder>(`${root}/mana-pay/initiate`, { orderId: id }),
  };
}
