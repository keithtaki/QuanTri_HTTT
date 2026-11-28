import { api, json } from '@/shared/api/http';
import type { components } from '@/shared/api/generated/schema';
export type Ticket = components['schemas']['TicketDto'];
export type CreateTicket = components['schemas']['CreateTicketDto'];
export const ticketsApi = {
  options: (id: string, teamId: string) =>
    api<components['schemas']['WorkflowOptionsDto']>(
      '/tickets/' + id + '/options?' + new URLSearchParams({ teamId }),
    ),
  act: (id: string, body: components['schemas']['WorkflowDto']) =>
    api('/tickets/' + id + '/actions', { method: 'POST', body: json(body) }),
  list: (query: Record<string, string>) =>
    api<components['schemas']['TicketListDto']>('/tickets?' + new URLSearchParams(query)),
  get: (id: string) => api<Ticket>('/tickets/' + id),
  create: (body: CreateTicket) => api<Ticket>('/tickets', { method: 'POST', body: json(body) }),
  catalog: () => api<components['schemas']['CatalogDto']>('/catalog'),
};
