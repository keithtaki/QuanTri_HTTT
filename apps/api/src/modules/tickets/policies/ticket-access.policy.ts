import { Prisma } from '@prisma/client';
import { Actor, isOperator } from '../../auth/auth.types';
export function ticketScope(actor: Actor, teamIds: string[]): Prisma.TicketWhereInput {
  return {
    OR: [{ requesterId: actor.id }, ...(isOperator(actor) ? [{ teamId: { in: teamIds } }] : [])],
  };
}
export function canOperateTicket(actor: Actor, teamIds: string[], ticket: { teamId: string }) {
  return isOperator(actor) && teamIds.includes(ticket.teamId);
}
