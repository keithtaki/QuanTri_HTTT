import { useState } from 'react';
import { Alert, Button, DatePicker, Empty, Select, Table, Typography } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { QueryState } from '@/shared/ui/QueryState';
import { reportsApi } from '../api/reports.api';
const number = (n: number | null, suffix = '') =>
  n === null ? 'Chưa có dữ liệu' : n.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + suffix;
export function ReportsPage() {
  const [filters, setFilters] = useState<Record<string, string>>({
    from: dayjs().startOf('month').format('YYYY-MM-DD') + 'T00:00:00+07:00',
    to: dayjs().format('YYYY-MM-DD') + 'T23:59:59.999+07:00',
  });
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const query = useQuery({
    queryKey: ['reports', filters],
    queryFn: () => reportsApi.summary(filters),
  });
  const options = useQuery({ queryKey: ['report-options'], queryFn: reportsApi.options });
  const change = (key: string, value?: string) =>
    setFilters((f) => {
      const next = { ...f };
      if (value) next[key] = value;
      else delete next[key];
      return next;
    });
  const r = query.data;
  async function exportCsv() {
    setExporting(true);
    setError('');
    try {
      await reportsApi.export(filters);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setExporting(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <Typography.Title level={2}>Báo cáo dịch vụ</Typography.Title>
          <p className="muted">
            Đối chiếu khối lượng, cam kết dịch vụ và trải nghiệm của người gửi trong nhóm bạn quản
            lý.
          </p>
        </div>
        <Button
          icon={<DownloadOutlined aria-hidden="true" />}
          loading={exporting}
          onClick={() => void exportCsv()}
        >
          Xuất yêu cầu trong kỳ (CSV)
        </Button>
      </div>
      <section className="surface">
        <div className="toolbar">
          <DatePicker.RangePicker
            allowClear={false}
            defaultValue={[dayjs().startOf('month'), dayjs()]}
            onChange={(v) => {
              if (v?.[0] && v?.[1])
                setFilters((f) => ({
                  ...f,
                  from: v[0]!.format('YYYY-MM-DD') + 'T00:00:00+07:00',
                  to: v[1]!.format('YYYY-MM-DD') + 'T23:59:59.999+07:00',
                }));
            }}
          />
          {(['teams', 'services', 'departments'] as const).map((key, i) => (
            <Select
              key={key}
              style={{ width: 180 }}
              aria-label={['Nhóm', 'Dịch vụ', 'Phòng ban'][i]}
              allowClear
              placeholder={['Mọi nhóm', 'Mọi dịch vụ', 'Mọi phòng ban'][i]}
              options={options.data?.[key].map((v) => ({ value: v.id, label: v.name }))}
              onChange={(v) => change(['teamId', 'serviceId', 'departmentId'][i], v)}
            />
          ))}
          <Select
            aria-label="Ưu tiên"
            style={{ width: 130 }}
            allowClear
            placeholder="Ưu tiên"
            options={['P1', 'P2', 'P3', 'P4'].map((value) => ({ value, label: value }))}
            onChange={(v) => change('priority', v)}
          />
          <Select
            aria-label="Loại yêu cầu"
            style={{ width: 180 }}
            allowClear
            placeholder="Mọi loại"
            options={[
              { value: 'INCIDENT', label: 'Sự cố' },
              { value: 'SERVICE_REQUEST', label: 'Yêu cầu dịch vụ' },
            ]}
            onChange={(v) => change('type', v)}
          />
        </div>
        {error && <Alert type="error" title={error} />}
        <QueryState
          loading={query.isPending}
          error={query.error}
          retry={() => void query.refetch()}
        />
        {r && (
          <>
            <div className="metric-strip">
              <div>
                <span>Yêu cầu mới trong kỳ</span>
                <strong>{r.created}</strong>
                <span>
                  {r.incidents} sự cố · {r.requests} yêu cầu dịch vụ
                </span>
              </div>
              <div>
                <span>Hoàn tất trong kỳ</span>
                <strong>{r.completed}</strong>
                <span>Theo lần xử lý cuối, còn ở trạng thái hoàn tất</span>
              </div>
              <div>
                <span>Backlog hiện tại</span>
                <strong>{r.backlog}</strong>
                <span>Gồm cả yêu cầu tạo trước kỳ</span>
              </div>
              <div>
                <span>Đạt cả hai SLA</span>
                <strong style={{ fontSize: 24 }}>{number(r.slaMetPercent, '%')}</strong>
                <span>
                  {r.slaMet} / {r.completed} yêu cầu hoàn tất
                </span>
              </div>
            </div>
            <div className="report-grid">
              <section>
                <Typography.Title level={4}>Yêu cầu mới theo ngày (GMT+7)</Typography.Title>
                {r.trend.length ? (
                  <ResponsiveContainer width="100%" height={270}>
                    <LineChart data={r.trend} accessibilityLayer>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} width={36} />
                      <Tooltip />
                      <Line
                        name="Yêu cầu"
                        type="monotone"
                        dataKey="count"
                        stroke="#216855"
                        strokeWidth={2}
                        dot={r.trend.length === 1}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <Empty description="Chưa có yêu cầu mới trong kỳ" />
                )}
              </section>
              <section>
                <Typography.Title level={4}>Dịch vụ tiếp nhận nhiều yêu cầu</Typography.Title>
                {r.services.length ? (
                  <ResponsiveContainer width="100%" height={270}>
                    <BarChart data={r.services.slice(0, 8)} layout="vertical" accessibilityLayer>
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar
                        isAnimationActive={false}
                        name="Yêu cầu"
                        dataKey="count"
                        fill="#216855"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Empty description="Chưa có dữ liệu dịch vụ" />
                )}
              </section>
            </div>
            <Typography.Title level={4}>Thời gian & mức hài lòng</Typography.Title>
            <Table
              rowKey="name"
              pagination={false}
              scroll={{ x: 600 }}
              dataSource={[
                {
                  name: 'Phản hồi trung bình',
                  value: number(r.averageResponseMinutes, ' phút'),
                  basis:
                    r.responded +
                    ' ticket có phản hồi đầu tiên trong kỳ; ' +
                    r.unansweredCreated +
                    ' yêu cầu mới chưa phản hồi',
                },
                {
                  name: 'Xử lý trung bình (SLA)',
                  value: number(r.averageResolutionMinutes, ' phút'),
                  basis: r.completed + ' ticket hoàn tất; loại thời gian tạm dừng',
                },
                {
                  name: 'Thời gian lịch từ gửi đến hoàn tất',
                  value: number(r.averageCalendarMinutes, ' phút'),
                  basis: 'Cùng tập hoàn tất, gồm thời gian chờ',
                },
                {
                  name: 'Điểm hài lòng',
                  value: number(r.averageRating, ' / 5'),
                  basis: r.ratings + ' đánh giá hiệu lực',
                },
                {
                  name: 'CSAT (4–5 sao)',
                  value: number(r.csatPercent, '%'),
                  basis: 'Trong các đánh giá hiệu lực của tập hoàn tất',
                },
                {
                  name: 'Tỷ lệ được đánh giá',
                  value: number(r.ratingCoveragePercent, '%'),
                  basis: r.ratings + ' / ' + r.completed + ' ticket hoàn tất',
                },
                {
                  name: 'Tỷ lệ từng mở lại',
                  value: number(r.reopenPercent, '%'),
                  basis:
                    r.reopened +
                    ' / ' +
                    r.reopenEligible +
                    ' ticket tạo trong kỳ từng có kết quả xử lý',
                },
              ]}
              columns={[
                { title: 'Chỉ số', dataIndex: 'name' },
                { title: 'Kết quả', dataIndex: 'value' },
                { title: 'Tập đo', dataIndex: 'basis' },
              ]}
            />
            <div className="report-grid" style={{ marginTop: 28 }}>
              {[
                { name: 'Nguyên nhân của incident hoàn tất', data: r.causes },
                { name: 'Việc còn mở theo người / nhóm', data: r.workload },
                { name: 'Tuổi backlog hiện tại', data: r.backlogAge },
                { name: 'Yêu cầu mới theo nhóm', data: r.teams },
                { name: 'Yêu cầu mới theo phòng ban hiện tại', data: r.departments },
                { name: 'Yêu cầu mới theo ưu tiên', data: r.priorities },
              ].map((section) => (
                <section key={section.name}>
                  <Typography.Title level={4}>{section.name}</Typography.Title>
                  <Table
                    size="small"
                    rowKey="name"
                    dataSource={section.data}
                    pagination={{ pageSize: 6, hideOnSinglePage: true }}
                    columns={[
                      { title: 'Nhóm thống kê', dataIndex: 'name' },
                      { title: 'Số lượng', dataIndex: 'count', width: 90 },
                    ]}
                  />
                </section>
              ))}
            </div>
            <p className="small muted">
              Dữ liệu tại{' '}
              {new Intl.DateTimeFormat('vi-VN', {
                dateStyle: 'short',
                timeStyle: 'short',
                timeZone: 'Asia/Ho_Chi_Minh',
              }).format(new Date(r.asOf))}{' '}
              (GMT+7). Backlog và phân công là hiện tại, không phải ảnh chụp lịch sử cuối kỳ. CSV
              gồm ticket tạo trong kỳ theo cùng bộ lọc. Không có mẫu được hiển thị là “Chưa có dữ
              liệu”.
            </p>
          </>
        )}
      </section>
    </>
  );
}
