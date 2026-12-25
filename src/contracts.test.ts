import { describe, expect, it, vi } from "vitest";
import { createEcosystemApi } from "./ecosystem";
import { createWorkforceApi } from "./hrm";
import { createApiClient } from "./http";
import { createHubApi } from "./hub";

/** Real client over a fake fetch, so the exact method, URL and body are what the backend would receive. */
function backend(response: unknown) {
  const fetchImpl = vi.fn(async (_url: string, _init: RequestInit) =>
    new Response(JSON.stringify(response), { headers: { "content-type": "application/json" } }),
  );
  return {
    client: createApiClient({ fetchImpl: fetchImpl as unknown as typeof fetch }),
    sent: () => {
      const [url, init] = fetchImpl.mock.calls[0];
      return { method: init.method, url, body: init.body ? JSON.parse(init.body as string) : undefined };
    },
  };
}

describe("backend contracts", () => {
  it("sends the SOS location in the field responders see", async () => {
    const { client, sent } = backend({ id: 1 });
    await createEcosystemApi(client).triggerSos({ emergencyType: "SECURITY_INTRUDER", location: "Gate 2" });
    expect(sent()).toEqual({
      method: "POST",
      url: "/api/emergency/sos/trigger",
      body: { emergencyType: "SECURITY_INTRUDER", locationDetails: "Gate 2" },
    });
  });

  it("registers a smart meter with every required field and reads it back", async () => {
    const { client, sent } = backend({ id: 4, meterSerial: "MTR-1", meterType: "WATER", lastReading: null, active: true });
    const meter = await createEcosystemApi(client).createSmartMeter({
      meterNumber: "MTR-1",
      utilityType: "WATER",
      flatNumber: "A-101",
    });
    expect(sent().body).toEqual({ meterSerial: "MTR-1", meterType: "WATER", flatNumber: "A-101" });
    expect(meter).toMatchObject({ meterNumber: "MTR-1", utilityType: "WATER", unit: "L", status: "ACTIVE" });
  });

  it("creates kitty circles with the required category and privacy", async () => {
    const { client, sent } = backend({ id: 2, circleName: "Friends", currentMembersCount: 1 });
    const circle = await createEcosystemApi(client).createKittyCircle({ name: "Friends", privacyType: "PRIVATE" });
    expect(sent().body).toEqual({ circleName: "Friends", categoryCode: "KITTY_PARTY", privacyType: "PRIVATE" });
    expect(circle).toMatchObject({ name: "Friends", memberCount: 1 });
  });

  it("reads kitty circles out of the paged response", async () => {
    const { client } = backend({ content: [{ id: 2, circleName: "Friends" }], totalElements: 1 });
    expect(await createEcosystemApi(client).getMyKittyCircles()).toMatchObject([{ id: 2, name: "Friends" }]);
  });

  it("sends the vehicle number plate, make and model", async () => {
    const { client, sent } = backend({ id: 3, plateNumber: "TS09AB1234", make: "Tata", model: "Nexon" });
    const vehicle = await createEcosystemApi(client).addVehicle({
      registrationNumber: "TS09AB1234",
      make: "Tata",
      model: "Nexon",
    });
    expect(sent().body).toEqual({
      nickname: "Tata Nexon",
      vehicleType: "CAR",
      make: "Tata",
      model: "Nexon",
      plateNumber: "TS09AB1234",
    });
    expect(vehicle).toMatchObject({ registrationNumber: "TS09AB1234", makeModel: "Tata Nexon" });
  });

  it("uses the KYC approve and reject endpoints", async () => {
    const approve = backend({ success: true, data: { id: 7, residentId: 70, verificationMethod: "AADHAAR" } });
    expect(await createHubApi(approve.client).reviewKycRequest(7, "VERIFIED")).toMatchObject({
      userId: 70,
      verificationType: "AADHAAR",
    });
    expect(approve.sent()).toMatchObject({ method: "POST", url: "/api/kyc/7/approve" });

    const reject = backend({ success: true, data: { id: 7 } });
    await createHubApi(reject.client).reviewKycRequest(7, "REJECTED", "Blurred document");
    expect(reject.sent()).toEqual({
      method: "POST",
      url: "/api/kyc/7/reject",
      body: { reason: "Blurred document" },
    });
  });

  it("supports proposals and schedules meetings from the governance fields", async () => {
    const support = backend({ supportCount: 3, hasUserSupported: true });
    await createHubApi(support.client).supportGovernanceProposal(5);
    expect(support.sent()).toMatchObject({ method: "POST", url: "/api/governance/proposals/5/support" });

    const meetings = backend([{ id: "9", title: "AGM", type: "AGM", date: "2027-01-10", time: "18:30" }]);
    expect(await createHubApi(meetings.client).getGovernanceMeetings()).toMatchObject([
      { id: 9, meetingType: "AGM", scheduledAt: "2027-01-10T18:30" },
    ]);
  });

  it("calls the search, Fresh and workforce endpoints that exist", async () => {
    const search = backend({ results: [], facets: {}, total: 0, page: 0, size: 20 });
    await createHubApi(search.client).searchCommunity("milk");
    expect(search.sent().url).toBe("/api/search?q=milk&page=0&size=20");

    const fresh = backend({
      success: true,
      data: [
        { id: 1, name: "Milk", unit: "1 L", price: 60, stock: 0, freshCategory: "DAIRY" },
        { id: 2, name: "Apple", price: 90, stock: 5, freshCategory: "FRUITS" },
      ],
    });
    const dairy = await createHubApi(fresh.client).getFreshCatalog("DAIRY");
    expect(fresh.sent().url).toBe("/api/v1/fresh/products");
    expect(dairy).toMatchObject([{ id: 1, packSize: "1 L", inStock: false }]);

    const jobs = backend([
      { id: 1, sourceModule: "MANA_FRESH" },
      { id: 2, sourceModule: "HOME_SERVICES" },
    ]);
    expect(await createWorkforceApi(jobs.client).getHomesAssignments(10)).toMatchObject([{ id: 2 }]);
    expect(jobs.sent().url).toBe("/api/v1/mw/operational/orgs/10/assignments");

    const wb = backend([
      {
        planType: "BASIC",
        displayName: "Basic Wellness Box",
        description: "Daily whole-food breakfast kit",
        pricePerMonth: 1999,
        pricePerDelivery: 77,
        deliveriesPerMonth: 26,
        includedFeatures: [],
        boxContentsSummary: [],
      },
    ]);
    const plans = await createEcosystemApi(wb.client).getWellnessBasketPlans();
    expect(wb.sent().url).toBe("/api/v1/wellness-basket/plans");
    expect(plans[0]).toMatchObject({ planType: "BASIC", displayName: "Basic Wellness Box", pricePerMonth: 1999 });
  });
});
