import { api, json } from '@/shared/api/http';
import type { components } from '@/shared/api/generated/schema';
export type AdminKind = 'users' | 'departments' | 'teams' | 'services' | 'root-causes';
export type AdminUser = components['schemas']['AdminUserDto'];
const path = (kind: AdminKind) =>
  kind === 'users'
    ? '/users'
    : kind === 'services' || kind === 'root-causes'
      ? '/catalog/' + kind
      : '/organization/' + kind;
export const adminApi = {
  load: async () => {
    const [users, organization, catalog] = await Promise.all([
      api<AdminUser[]>('/users'),
      api<components['schemas']['OrganizationDto']>('/organization'),
      api<components['schemas']['CatalogDto']>('/catalog/admin'),
    ]);
    return { users, ...organization, ...catalog };
  },
  save: (kind: AdminKind, body: unknown, id?: string) =>
    api(path(kind) + (id ? '/' + id : ''), { method: id ? 'PATCH' : 'POST', body: json(body) }),
};
