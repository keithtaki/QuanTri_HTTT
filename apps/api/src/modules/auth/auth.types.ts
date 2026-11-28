import { Request } from 'express';
import { Role } from '@prisma/client';
export interface Actor {
  id: string;
  name: string;
  email: string;
  roles: Role[];
}
export interface AuthRequest extends Request {
  actor: Actor;
  sessionId: string;
  csrfToken: string;
}
export const isOperator = (actor: Actor) =>
  actor.roles.includes(Role.TECHNICIAN) || actor.roles.includes(Role.MANAGER);
