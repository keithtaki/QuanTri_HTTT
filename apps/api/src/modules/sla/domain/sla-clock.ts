import { Ticket, TicketStatus, Prisma } from '@prisma/client';
export const runningStatuses: TicketStatus[] = ['NEW', 'ACCEPTED', 'ASSIGNED', 'IN_PROGRESS'];
const ms = 60000;
export function clock(row: Ticket, now = new Date()) {
  const end = row.firstResponseAt ?? row.cancelledAt ?? row.closedAt ?? now;
  const responseElapsed = Math.max(0, end.getTime() - row.createdAt.getTime());
  const resolutionElapsed =
    row.resolutionElapsedMs +
    (row.activeSince ? Math.max(0, now.getTime() - row.activeSince.getTime()) : 0);
  const responseBreach =
    row.responseBreachedAt ??
    (responseElapsed > row.responseTargetMinutes * ms ? row.responseDueAt : null);
  const resolutionBreach =
    row.resolutionBreachedAt ??
    (resolutionElapsed > row.resolutionTargetMinutes * ms ? (row.resolutionDueAt ?? now) : null);
  const status = (
    elapsed: number,
    target: number,
    breach: Date | null,
    met: boolean,
    paused: boolean,
  ) => {
    if (breach) return 'BREACHED';
    if (row.status === 'CANCELLED') return 'CANCELLED';
    if (met) return 'MET';
    if (paused) return 'PAUSED';
    return elapsed >= (target * ms * row.slaWarningPercent) / 100 ? 'WARNING' : 'RUNNING';
  };
  return {
    policy: row.slaPolicyLabel,
    calendar: '24/7',
    warningPercent: row.slaWarningPercent,
    responseStatus: status(
      responseElapsed,
      row.responseTargetMinutes,
      responseBreach,
      !!row.firstResponseAt,
      false,
    ),
    resolutionStatus: status(
      resolutionElapsed,
      row.resolutionTargetMinutes,
      resolutionBreach,
      ['RESOLVED', 'CLOSED'].includes(row.status),
      row.status === 'WAITING_USER',
    ),
    responseElapsedMinutes: responseElapsed / ms,
    resolutionElapsedMinutes: resolutionElapsed / ms,
    responseRemainingMinutes: (row.responseTargetMinutes * ms - responseElapsed) / ms,
    resolutionRemainingMinutes: (row.resolutionTargetMinutes * ms - resolutionElapsed) / ms,
    responseDueAt: row.responseDueAt.toISOString(),
    resolutionDueAt: row.resolutionDueAt?.toISOString() ?? null,
    responseBreachedAt: responseBreach?.toISOString() ?? null,
    resolutionBreachedAt: resolutionBreach?.toISOString() ?? null,
    paused: row.status === 'WAITING_USER',
  };
}
export function transition(
  row: Ticket,
  nextStatus: TicketStatus,
  now: Date,
  respond = false,
): { data: Prisma.TicketUncheckedUpdateInput; events: string[] } {
  const state = clock(row, now);
  const elapsed = state.resolutionElapsedMinutes * ms;
  const active = runningStatuses.includes(nextStatus);
  const responseAt = row.firstResponseAt ?? (respond ? now : null);
  const cancelledAt = row.cancelledAt ?? (nextStatus === 'CANCELLED' ? now : null);
  const events: string[] = [];
  if (!row.responseBreachedAt && state.responseBreachedAt) events.push('Đã vi phạm SLA phản hồi.');
  if (!row.resolutionBreachedAt && state.resolutionBreachedAt) events.push('Đã vi phạm SLA xử lý.');
  if (!row.firstResponseAt && responseAt)
    events.push('Đã ghi nhận phản hồi công khai đầu tiên từ IT.');
  if (row.status !== nextStatus) {
    if (nextStatus === 'WAITING_USER')
      events.push('Tạm dừng SLA xử lý; SLA phản hồi vẫn tiếp tục.');
    if (active && !runningStatuses.includes(row.status))
      events.push('Tiếp tục SLA xử lý với ngân sách còn lại.');
    if (nextStatus === 'RESOLVED') events.push('Dừng SLA xử lý, chờ người gửi xác nhận.');
  }
  return {
    data: {
      resolutionElapsedMs: elapsed,
      activeSince: active ? now : null,
      firstResponseAt: responseAt,
      cancelledAt,
      responseBreachedAt: state.responseBreachedAt ? new Date(state.responseBreachedAt) : null,
      resolutionBreachedAt: state.resolutionBreachedAt
        ? new Date(state.resolutionBreachedAt)
        : null,
      resolutionDueAt: active
        ? new Date(now.getTime() + row.resolutionTargetMinutes * ms - elapsed)
        : null,
      resolutionWarnAt: active
        ? new Date(
            now.getTime() +
              (row.resolutionTargetMinutes * ms * row.slaWarningPercent) / 100 -
              elapsed,
          )
        : null,
    },
    events,
  };
}
