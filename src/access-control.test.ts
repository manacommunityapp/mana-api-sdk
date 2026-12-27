import { describe, expect, it, vi } from "vitest";
import { createAccessControlApi, createMyAccessApi, portalsOpenedBy } from "./access-control";
import type { ApiClient } from "./http";

describe("access control api", () => {
  it("uses the server's role endpoints", async () => {
    const client = {
      get: vi.fn(async (path: string) => path.startsWith("/users")
        ? { content: [{ id: 4, fullName: "Asha Rao", block: "A", flatNo: "101", email: "asha@example.test", role: "TREASURER, USER" }] }
        : []),
      post: vi.fn(async () => ({})), put: vi.fn(async () => undefined), delete: vi.fn(async () => undefined),
    };
    const api = createAccessControlApi(client as unknown as ApiClient);

    await api.saveRole("POOL ATTENDANT", ["View Feed"]);
    expect(client.put).toHaveBeenCalledWith("/roles/POOL%20ATTENDANT/permissions", ["View Feed"]);
    await api.deleteRole("GARDENER");
    expect(client.delete).toHaveBeenCalledWith("/roles/GARDENER");
    await api.setPersonRoles(4, ["USER"]);
    expect(client.put).toHaveBeenCalledWith("/users/4/role", { roles: ["USER"] });
    expect(await api.searchPeople("asha & co")).toEqual([
      { id: 4, name: "Asha Rao", detail: "A-101 · asha@example.test", roles: ["TREASURER", "USER"] },
    ]);
    expect(client.get).toHaveBeenLastCalledWith("/users?page=0&size=25&search=asha+%26+co");
    await api.getHistory("POOL ATTENDANT", 2);
    expect(client.get).toHaveBeenLastCalledWith("/roles/history?page=2&size=25&role=POOL+ATTENDANT");
    await api.getHistory(null, 0);
    expect(client.get).toHaveBeenLastCalledWith("/roles/history?page=0&size=25");

    await api.getRequests(true, 1);
    expect(client.get).toHaveBeenLastCalledWith("/access-requests?open=true&page=1&size=25");
    await api.approveRequest(7, "Welcome");
    expect(client.post).toHaveBeenLastCalledWith("/access-requests/7/approve", { note: "Welcome", until: null, permanent: false });
    await api.declineRequest(7, "");
    expect(client.post).toHaveBeenLastCalledWith("/access-requests/7/decline", { note: "" });
    const mine = createMyAccessApi(client as unknown as ApiClient);
    await mine.askForRole("GARDENER", "Lawn");
    expect(client.post).toHaveBeenLastCalledWith("/access-requests", { role: "GARDENER", reason: "Lawn", until: null });
    await mine.withdrawRequest(7);
    expect(client.post).toHaveBeenLastCalledWith("/access-requests/7/withdraw", {});
  });

  it("gives, changes and ends temporary roles", async () => {
    const calls: unknown[][] = [];
    const answer = (method: string) => vi.fn(async (...args: unknown[]) => { calls.push([method, ...args]); return []; });
    const client = { get: answer("GET"), post: answer("POST"), put: answer("PUT"), delete: answer("DELETE") } as never;
    const api = createAccessControlApi(client);
    await api.getTemporaryRoles();
    await api.giveTemporaryRole(4, "GARDENER", null, "2027-01-31");
    await api.changeTemporaryRole(7, "2027-02-28");
    await api.endTemporaryRole(7);
    await api.keepTemporaryRole(7);
    await api.approveRequest(3, "", "2027-01-31");
    await api.approveRequest(3, "", null);
    await api.approveRequest(3, "");
    await createMyAccessApi(client).askForRole("GARDENER", "Cover", "2027-01-31");
    await createMyAccessApi(client).getMyTemporaryRoles();
    expect(calls).toEqual([
      ["GET", "/temporary-roles"],
      ["POST", "/temporary-roles", { personId: 4, role: "GARDENER", from: null, until: "2027-01-31" }],
      ["PUT", "/temporary-roles/7", { until: "2027-02-28" }],
      ["POST", "/temporary-roles/7/end", {}],
      ["POST", "/temporary-roles/7/permanent", {}],
      ["POST", "/access-requests/3/approve", { note: "", until: "2027-01-31", permanent: false }],
      ["POST", "/access-requests/3/approve", { note: "", until: null, permanent: true }],
      ["POST", "/access-requests/3/approve", { note: "", until: null, permanent: false }],
      ["POST", "/access-requests", { role: "GARDENER", reason: "Cover", until: "2027-01-31" }],
      ["GET", "/temporary-roles/mine"],
    ]);
  });

  it("starts, decides and finishes access reviews", async () => {
    const calls: unknown[][] = [];
    const answer = (method: string) => vi.fn(async (...args: unknown[]) => { calls.push([method, ...args]); return []; });
    const api = createAccessControlApi({ get: answer("GET"), post: answer("POST"), put: answer("PUT") } as never);
    await api.getReviews();
    await api.startReview("2027-01-31");
    await api.scheduleReviews(null);
    await api.getReviewItems(5);
    await api.decideReview(5, [8, 9], false);
    await api.finishReview(5);
    expect(calls).toEqual([
      ["GET", "/access-reviews"],
      ["POST", "/access-reviews", { dueOn: "2027-01-31" }],
      ["PUT", "/access-reviews/schedule", { everyMonths: null }],
      ["GET", "/access-reviews/5/items"],
      ["POST", "/access-reviews/5/decisions", { items: [8, 9], keep: false }],
      ["POST", "/access-reviews/5/finish", {}],
    ]);
  });

  it("tells which workspaces a role opens", () => {
    expect(portalsOpenedBy("GARDENER", [])).toEqual(["Resident"]);
    expect(portalsOpenedBy("GARDENER", ["Manage Gate"])).toContain("Operations");
    expect(portalsOpenedBy("MEMBER", ["View Vendor Management"])).toEqual(["Resident"]);
    expect(portalsOpenedBy("ADMIN", [])).not.toContain("Super Admin");
  });
});
