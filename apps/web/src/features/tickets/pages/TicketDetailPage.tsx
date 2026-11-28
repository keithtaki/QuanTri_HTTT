import { TicketFeedback } from '../components/TicketFeedback';
import { TicketSla } from '../components/TicketSla';
import { TicketConversation } from '../components/TicketConversation';
import { TicketActions } from '../components/TicketActions';
import { Descriptions, Timeline, Typography } from 'antd';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { QueryState } from '@/shared/ui/QueryState';
import { ticketsApi } from '../api/tickets.api';
import {
  dateTime,
  PriorityTag,
  StatusTag,
  typeLabels,
  statusLabels,
} from '../components/TicketLabels';
export function TicketDetailPage({ actorId, isManager }: { actorId: string; isManager: boolean }) {
  const { id = '' } = useParams();
  const query = useQuery({
    queryKey: ['ticket', id],
    queryFn: () => ticketsApi.get(id),
    refetchInterval: 30000,
  });
  const t = query.data;
  return (
    <>
      <Link to="/tickets">← Danh sách yêu cầu</Link>
      <QueryState
        loading={query.isPending}
        error={query.error}
        retry={() => void query.refetch()}
      />
      {t && (
        <>
          <div className="page-heading" style={{ marginTop: 20 }}>
            <div>
              <Typography.Title level={2}>
                {t.code} · {t.title}
              </Typography.Title>
              <p>
                <StatusTag status={t.status} />
                <PriorityTag priority={t.priority} />
              </p>
            </div>
          </div>
          <div className="detail-grid">
            <div className="stack">
              <section className="surface">
                <Typography.Title level={4}>Nội dung yêu cầu</Typography.Title>
                <div className="prose">{t.description}</div>
                {t.resolution && (
                  <>
                    <Typography.Title level={4}>Kết quả xử lý</Typography.Title>
                    <div className="prose">{t.resolution}</div>
                    <p>Nguyên nhân: {t.rootCauseName ?? 'Không áp dụng'}</p>
                  </>
                )}
              </section>
              <TicketConversation ticket={t} />
              <TicketFeedback ticket={t} actorId={actorId} />
              <section className="surface">
                <Typography.Title level={4}>Lịch sử xử lý</Typography.Title>
                <Timeline
                  items={t.events.map((e) => ({
                    content: (
                      <>
                        <strong>{e.actorName}</strong>
                        <div className="prose">{eventText(e.detail)}</div>
                        <span className="muted small">{dateTime(e.createdAt)}</span>
                      </>
                    ),
                  }))}
                />
              </section>
            </div>
            <aside className="stack">
              <TicketSla ticket={t} />
              <TicketActions ticket={t} actorId={actorId} isManager={isManager} />
              <section className="surface">
                <Typography.Title level={4}>Thông tin yêu cầu</Typography.Title>
                <Descriptions
                  column={1}
                  items={[
                    { key: 'requester', label: 'Người gửi', children: t.requesterName },
                    { key: 'type', label: 'Loại', children: typeLabels[t.type] },
                    { key: 'service', label: 'Dịch vụ', children: t.serviceName },
                    { key: 'team', label: 'Nhóm IT', children: t.teamName },
                    {
                      key: 'assignee',
                      label: 'Phụ trách',
                      children: t.assigneeName ?? 'Chưa phân công',
                    },
                    { key: 'date', label: 'Ngày gửi (GMT+7)', children: dateTime(t.createdAt) },
                  ]}
                />
              </section>
            </aside>
          </div>
        </>
      )}
    </>
  );
}

function eventText(detail: string) {
  try {
    const value = JSON.parse(detail) as {
      note?: string;
      from?: { status?: string };
      to?: { status?: string };
    };
    return [
      value.to?.status
        ? (statusLabels[value.from?.status as keyof typeof statusLabels] ?? value.from?.status) +
          ' → ' +
          (statusLabels[value.to.status as keyof typeof statusLabels] ?? value.to.status)
        : 'Đã cập nhật thông tin xử lý.',
      value.note,
    ]
      .filter(Boolean)
      .join('\n');
  } catch {
    return detail;
  }
}
