import { api, json } from '@/shared/api/http';
import type { components } from '@/shared/api/generated/schema';
export type Ticket = components['schemas']['TicketDto'];
export type CreateTicket = components['schemas']['CreateTicketDto'];
export const ticketsApi = {
  list: (query: Record<string, string>) =>
    api<components['schemas']['TicketListDto']>('/tickets?' + new URLSearchParams(query)),
  get: (id: string) => api<Ticket>('/tickets/' + id),
  create: (body: CreateTicket) => api<Ticket>('/tickets', { method: 'POST', body: json(body) }),
  catalog: () => api<components['schemas']['CatalogDto']>('/catalog'),
};
