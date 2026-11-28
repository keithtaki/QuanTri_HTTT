import { useState } from 'react';
import { Button, DatePicker, Empty, Input, Select, Table, Typography, Grid } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { QueryState } from '@/shared/ui/QueryState';
import { ticketsApi } from '../api/tickets.api';
import {
  dateTime,
  PriorityTag,
  StatusTag,
  statusLabels,
  typeLabels,
} from '../components/TicketLabels';
export function TicketListPage() {
  const screens = Grid.useBreakpoint();
  const navigate = useNavigate();
  const [filters, setFilters] = useState<Record<string, string>>({ page: '1', pageSize: '20' });
  const change = (key: string, value?: string) =>
    setFilters((f) => {
      const n: Record<string, string> = { ...f, page: '1' };
      if (value) n[key] = value;
      else delete n[key];
      return n;
    });
  const query = useQuery({
    queryKey: ['tickets', filters],
    queryFn: () => ticketsApi.list(filters),
  });
  const catalog = useQuery({ queryKey: ['catalog'], queryFn: ticketsApi.catalog });
  return (
    <>
      <div className="page-heading">
        <div>
          <Typography.Title level={2}>Yêu cầu hỗ trợ</Typography.Title>
          <p className="muted">Theo dõi yêu cầu của bạn và hàng đợi thuộc nhóm phụ trách.</p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined aria-hidden="true" />}
          onClick={() => navigate('/tickets/new')}
        >
          Gửi yêu cầu
        </Button>
      </div>
      <section className="surface">
        <div className="toolbar">
          <Input.Search
            aria-label="Tìm yêu cầu"
            placeholder="Tìm mã hoặc tiêu đề"
            allowClear
            onSearch={(v) => change('search', v)}
            style={{ width: 260 }}
          />
          <Select
            aria-label="Trạng thái"
            placeholder="Mọi trạng thái"
            allowClear
            style={{ width: 180 }}
            options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}
            onChange={(v) => change('status', v)}
          />
          <Select
            aria-label="Loại yêu cầu"
            placeholder="Mọi loại"
            allowClear
            style={{ width: 180 }}
            options={Object.entries(typeLabels).map(([value, label]) => ({ value, label }))}
            onChange={(v) => change('type', v)}
          />
          <Select
            aria-label="Ưu tiên"
            placeholder="Ưu tiên"
            allowClear
            style={{ width: 130 }}
            options={['P1', 'P2', 'P3', 'P4'].map((value) => ({ value, label: value }))}
            onChange={(v) => change('priority', v)}
          />
          <Select
            aria-label="Dịch vụ"
            placeholder="Mọi dịch vụ"
            allowClear
            style={{ width: 200 }}
            options={catalog.data?.services.map((s) => ({ value: s.id, label: s.name }))}
            onChange={(v) => change('serviceId', v)}
          />
          <Select
            aria-label="Phân công"
            defaultValue="all"
            style={{ width: 180 }}
            options={[
              { value: 'all', label: 'Mọi phân công' },
              { value: 'me', label: 'Giao cho tôi' },
              { value: 'unassigned', label: 'Chưa phân công' },
            ]}
            onChange={(v) => change('assignment', v)}
          />
          <Select
            aria-label="SLA"
            placeholder="Mọi trạng thái SLA"
            allowClear
            style={{ width: 190 }}
            options={[
              { value: 'overdue', label: 'SLA đã vi phạm' },
              { value: 'warning', label: 'SLA sắp quá hạn' },
              { value: 'paused', label: 'SLA xử lý tạm dừng' },
            ]}
            onChange={(v) => change('sla', v)}
          />
          <DatePicker.RangePicker
            aria-label="Khoảng ngày tạo"
            onChange={(v) =>
              setFilters((f) => {
                const n: Record<string, string> = { ...f, page: '1' };
                delete n.from;
                delete n.to;
                if (v?.[0] && v?.[1]) {
                  n.from = v[0].format('YYYY-MM-DD') + 'T00:00:00+07:00';
                  n.to = v[1].format('YYYY-MM-DD') + 'T23:59:59.999+07:00';
                }
                return n;
              })
            }
          />
        </div>
        <QueryState
          loading={query.isPending}
          error={query.error}
          retry={() => void query.refetch()}
        />
        {query.data && (
          <Table
            rowKey="id"
            dataSource={query.data.items}
            scroll={screens.md ? { x: 900 } : undefined}
            locale={{
              emptyText: (
                <Empty description="Chưa có yêu cầu phù hợp. Hãy điều chỉnh bộ lọc hoặc gửi yêu cầu mới." />
              ),
            }}
            pagination={{
              current: query.data.page,
              pageSize: query.data.pageSize,
              total: query.data.total,
              showSizeChanger: true,
              showTotal: (n) => n + ' yêu cầu',
              onChange: (page, size) =>
                setFilters((f) => ({ ...f, page: String(page), pageSize: String(size) })),
            }}
            columns={[
              {
                title: 'Yêu cầu',
                key: 'title',
                render: (_, t) => (
                  <>
                    <Link to={'/tickets/' + t.id}>
                      <strong>{t.code}</strong> · {t.title}
                    </Link>
                    <div className="small muted">
                      {t.serviceName} · {typeLabels[t.type]}
                    </div>
                    <div className="mobile-ticket-meta">
                      <StatusTag status={t.status} />
                      <PriorityTag priority={t.priority} />
                      <p>
                        {t.assigneeName ?? 'Chưa phân công'} · {dateTime(t.createdAt)}
                      </p>
                    </div>
                  </>
                ),
              },
              {
                responsive: ['md'],
                title: 'Trạng thái',
                dataIndex: 'status',
                render: (s) => <StatusTag status={s} />,
              },
              {
                responsive: ['md'],
                title: 'Ưu tiên',
                dataIndex: 'priority',
                render: (p) => <PriorityTag priority={p} />,
              },
              {
                responsive: ['md'],
                title: 'Phụ trách',
                key: 'assignment',
                render: (_, t) => (
                  <>
                    {t.assigneeName ?? 'Chưa phân công'}
                    <div className="small muted">{t.teamName}</div>
                  </>
                ),
              },
              {
                responsive: ['md'],
                title: 'Ngày gửi (GMT+7)',
                dataIndex: 'createdAt',
                render: dateTime,
              },
            ]}
          />
        )}
      </section>
    </>
  );
}
