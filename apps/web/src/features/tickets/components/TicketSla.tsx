import { Tag, Typography } from 'antd';
import type { Ticket } from '../api/tickets.api';
import { dateTime } from './TicketLabels';
const labels: Record<string, string> = {
  RUNNING: 'Trong hạn',
  WARNING: 'Sắp quá hạn',
  BREACHED: 'Đã vi phạm',
  PAUSED: 'Tạm dừng',
  MET: 'Đã đáp ứng',
  CANCELLED: 'Đã hủy',
};
export function TicketSla({ ticket: t }: { ticket: Ticket }) {
  const s = t.sla;
  return (
    <section className="surface">
      <Typography.Title level={4}>Cam kết dịch vụ · 24/7</Typography.Title>
      {(['response', 'resolution'] as const).map((key) => {
        const status = key === 'response' ? s.responseStatus : s.resolutionStatus;
        const remaining =
          key === 'response' ? s.responseRemainingMinutes : s.resolutionRemainingMinutes;
        const target = key === 'response' ? t.responseTargetMinutes : t.resolutionTargetMinutes;
        const due = key === 'response' ? s.responseDueAt : s.resolutionDueAt;
        return (
          <div key={key} style={{ marginBottom: 20 }}>
            <strong>{key === 'response' ? 'Phản hồi đầu tiên' : 'Hoàn tất xử lý'}</strong>
            <p>
              <Tag
                color={
                  status === 'BREACHED'
                    ? 'error'
                    : status === 'WARNING'
                      ? 'warning'
                      : status === 'MET'
                        ? 'success'
                        : 'default'
                }
              >
                {labels[status]}
              </Tag>
              {key === 'resolution' && s.paused && status === 'BREACHED' && <Tag>Tạm dừng</Tag>}
            </p>
            <div className="tabular">
              {status === 'MET' || status === 'CANCELLED'
                ? `${Math.ceil(target - remaining)} phút đã dùng / ${target} phút`
                : `${Math.ceil(Math.abs(remaining))} phút ${remaining < 0 ? 'vượt ngân sách' : 'còn lại'} / ${target} phút`}
            </div>
            {due && <div className="small muted">Hạn: {dateTime(due)} (GMT+7)</div>}
          </div>
        );
      })}
      <p className="small muted">
        Cảnh báo khi dùng {s.warningPercent}% ngân sách. Chính sách: {s.policy}. Vi phạm được giữ
        lại qua các lần xử lý.
      </p>
    </section>
  );
}
