import { describe, expect, it, vi } from "vitest";
import { createUnifiedPaymentApi } from "./payments";
import type { ApiClient } from "./http";

describe("unified payment API", () => {
  it("uses reference-scoped order lookup and the backend checkout configuration", async () => {
    const client = { get: vi.fn().mockResolvedValue([]) } as unknown as ApiClient;
    const payments = createUnifiedPaymentApi(client);

    await payments.getCheckoutOptions();
    await payments.getOrdersForReference("AMENITY_BOOKING", 12);
    await payments.getOrder(34);

    expect(client.get).toHaveBeenCalledWith("/payments/checkout-options");
    expect(client.get).toHaveBeenCalledWith("/payments/orders", { params: { referenceType: "AMENITY_BOOKING", referenceId: 12 } });
    expect(client.get).toHaveBeenCalledWith("/payments/orders/34");
  });

  it("passes the order reference and returns server verification without treating client callbacks as success", async () => {
    const response = { id: 34, status: "PENDING" };
    const client = { post: vi.fn().mockResolvedValue(response) } as unknown as ApiClient;
    const payments = createUnifiedPaymentApi(client);
    const request = { communityId: 5, gateway: "RAZORPAY" as const, referenceType: "AMENITY_BOOKING" as const, referenceId: 12, amount: 100, idempotencyKey: "amenity-12-first" };
    const verification = { razorpayOrderId: "test-order", razorpayPaymentId: "test-payment", razorpaySignature: "test-signature" };

    await payments.createOrder(request);
    expect(await payments.verifyPayment(34, verification)).toEqual(response);
    expect(await payments.verifyPayment(34)).toEqual(response);
    expect(client.post).toHaveBeenCalledWith("/payments/orders", request);
    expect(client.post).toHaveBeenCalledWith("/payments/orders/34/verify", verification);
    expect(client.post).toHaveBeenCalledWith("/payments/orders/34/verify", undefined);
  });
});
