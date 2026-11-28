import { api, json, setCsrf } from '@/shared/api/http';
import type { components } from '@/shared/api/generated/schema';
export type Session = components['schemas']['SessionDto'];
export type User = components['schemas']['UserDto'];
export const authApi = {
  me: () => api<Session>('/auth/me'),
  login: async (email: string, password: string) => {
    const session = await api<Session>('/auth/login', {
      method: 'POST',
      body: json({ email, password }),
    });
    setCsrf(session.csrfToken);
    return session;
  },
  logout: () => api('/auth/logout', { method: 'POST' }),
};
