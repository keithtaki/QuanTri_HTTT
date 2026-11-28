import { api, json } from '@/shared/api/http';
import type { components } from '@/shared/api/generated/schema';
export const slaApi = {
  policies: () => api<components['schemas']['SlaPolicyDto'][]>('/sla/policies'),
  catalog: () => api<components['schemas']['CatalogDto']>('/catalog'),
  create: (body: components['schemas']['SlaPolicyInputDto']) =>
    api('/sla/policies', { method: 'POST', body: json(body) }),
};
