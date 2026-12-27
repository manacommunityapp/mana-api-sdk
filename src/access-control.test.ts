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
    expect(client.post).toHaveBeenLastCalledWith("/access-requests/7/approve", { note: "Welcome" });
    await api.declineRequest(7, "");
    expect(client.post).toHaveBeenLastCalledWith("/access-requests/7/decline", { note: "" });
    const mine = createMyAccessApi(client as unknown as ApiClient);
    await mine.askForRole("GARDENER", "Lawn");
    expect(client.post).toHaveBeenLastCalledWith("/access-requests", { role: "GARDENER", reason: "Lawn" });
    await mine.withdrawRequest(7);
    expect(client.post).toHaveBeenLastCalledWith("/access-requests/7/withdraw", {});
  });

  it("tells which workspaces a role opens", () => {
    expect(portalsOpenedBy("GARDENER", [])).toEqual(["Resident"]);
    expect(portalsOpenedBy("GARDENER", ["Manage Gate"])).toContain("Operations");
    expect(portalsOpenedBy("MEMBER", ["View Vendor Management"])).toEqual(["Resident"]);
    expect(portalsOpenedBy("ADMIN", [])).not.toContain("Super Admin");
  });
});
