import { api, download } from '@/shared/api/http';
import type { components } from '@/shared/api/generated/schema';
export type Report = components['schemas']['ReportDto'];
export const reportsApi = {
  summary: (query: Record<string, string>) => api<Report>('/reports?' + new URLSearchParams(query)),
  options: () => api<components['schemas']['ReportOptionsDto']>('/reports/options'),
  export: (query: Record<string, string>) =>
    download('/reports/export?' + new URLSearchParams(query), 'itsm-yeu-cau-trong-ky.csv'),
};
