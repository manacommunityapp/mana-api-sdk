import { describe, expect, it, vi } from 'vitest';
import { createAuthApi } from './auth';
import type { ApiClient } from './http';

function apiFor(profile: unknown) {
  return createAuthApi({ get: vi.fn().mockResolvedValue(profile) } as unknown as ApiClient);
}

describe('backend session profile compatibility', () => {
  it('maps the backend id while preserving server-reported workspace grants', async () => {
    const profile = { id: 17, communityId: 7, roles: ['MEMBER'], permissions: ['View Marketplace'], enabledModules: ['MARKETPLACE'], isActive: true };
    expect(await apiFor(profile).getMe()).toEqual({ ...profile, userId: '17' });
  });

  it('preserves the existing canonical userId contract', async () => {
    expect(await apiFor({ id: 17, userId: 'existing-id' }).getMe()).toMatchObject({ userId: 'existing-id' });
  });

  it('marks an explicitly inactive backend account as inactive', async () => {
    expect(await apiFor({ id: 17, isActive: false, status: 'ACTIVE' }).getMe()).toMatchObject({ userId: '17', status: 'INACTIVE' });
  });

  it('keeps suspended status and unloaded grants unchanged', async () => {
    const profile = await apiFor({ id: 17, status: 'SUSPENDED' }).getMe();
    expect(profile.status).toBe('SUSPENDED');
    expect(profile.permissions).toBeUndefined();
    expect(profile.enabledModules).toBeUndefined();
  });

  it.each([null, {}, { id: 0 }, { id: -1 }, { id: 1.5 }, { id: ' ' }, { id: 9007199254740992 }])('rejects an unverifiable profile %j', async (profile) => {
    await expect(apiFor(profile).getMe()).rejects.toMatchObject({ code: 'INVALID_AUTH_PROFILE' });
  });
});
