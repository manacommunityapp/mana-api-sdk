import { describe, expect, it, vi } from "vitest";
import { createAcademyApi } from "./academy";
import { createApiClient } from "./http";

function mockBackend(response: unknown) {
  const fetchImpl = vi.fn(async (_url: string, _init: RequestInit) =>
    new Response(JSON.stringify(response), { headers: { "content-type": "application/json" } }),
  );
  return {
    api: createAcademyApi(createApiClient({ fetchImpl: fetchImpl as unknown as typeof fetch })),
    lastRequest: () => {
      const [url, init] = fetchImpl.mock.calls[0];
      return { method: init.method, url, body: init.body ? JSON.parse(init.body as string) : undefined };
    },
  };
}

describe("Academy API contracts", () => {
  it("lists categories and unwraps paged programs with filters", async () => {
    const { api, lastRequest } = mockBackend({
      content: [{ id: "10", title: "Python for Kids" }],
    });
    const programs = await api.getPrograms({ category: "CODING", learningType: "WORKSHOP", q: "python" });
    expect(programs).toMatchObject([{ id: "10", title: "Python for Kids" }]);
    expect(lastRequest()).toEqual({
      method: "GET",
      url: "/api/academy/programs?category=CODING&learningType=WORKSHOP&q=python",
      body: undefined,
    });
  });

  it("enrolls and cancels enrollment via canonical endpoints", async () => {
    const { api: postApi, lastRequest: lastPost } = mockBackend({ id: "e1", programId: "10", status: "CONFIRMED" });
    await postApi.enrollInProgram("10", { paymentRef: "FREE", flatNumber: "A-101" });
    expect(lastPost()).toEqual({
      method: "POST",
      url: "/api/academy/programs/10/enroll",
      body: { paymentRef: "FREE", flatNumber: "A-101" },
    });

    const { api: delApi, lastRequest: lastDel } = mockBackend({});
    await delApi.cancelEnrollment("10");
    expect(lastDel()).toEqual({
      method: "DELETE",
      url: "/api/academy/programs/10/enroll",
      body: undefined,
    });
  });

  it("routes workshop creation, attendance check-in, and admin approvals", async () => {
    const { api: teachApi, lastRequest: lastTeach } = mockBackend({ id: "p9", title: "Robotics 101" });
    await teachApi.createWorkshop({ title: "Robotics 101", capacity: 15 });
    expect(lastTeach()).toEqual({
      method: "POST",
      url: "/api/academy/teaching/workshops",
      body: { title: "Robotics 101", capacity: 15 },
    });

    const { api: checkInApi, lastRequest: lastCheckIn } = mockBackend({ success: true });
    await checkInApi.checkInWithToken({ enrollmentId: "e1", token: "QR-123" });
    expect(lastCheckIn()).toEqual({
      method: "POST",
      url: "/api/academy/attendance/check-in",
      body: { enrollmentId: "e1", token: "QR-123" },
    });

    const { api: adminApi, lastRequest: lastAdmin } = mockBackend({ id: "inst-1", status: "REJECTED" });
    await adminApi.updateInstructorStatus("inst-1", "REJECTED", "Missing ID");
    expect(lastAdmin()).toEqual({
      method: "POST",
      url: "/api/academy/admin/instructors/inst-1/reject",
      body: { reason: "Missing ID" },
    });
  });
});
