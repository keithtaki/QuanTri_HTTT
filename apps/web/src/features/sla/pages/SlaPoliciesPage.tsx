import { Alert, Button, Form, Input, InputNumber, Select, Table, Typography } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, json } from '@/shared/api/http';
import type { components } from '@/shared/api/generated/schema';
import { QueryState } from '@/shared/ui/QueryState';
type Policy = components['schemas']['SlaPolicyDto'];
export function SlaPoliciesPage() {
  const [form] = Form.useForm();
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ['sla-policies'],
    queryFn: () => api<Policy[]>('/sla/policies'),
  });
  const catalog = useQuery({
    queryKey: ['catalog'],
    queryFn: () => api<components['schemas']['CatalogDto']>('/catalog'),
  });
  const mutation = useMutation({
    mutationFn: (body: components['schemas']['SlaPolicyInputDto']) =>
      api('/sla/policies', { method: 'POST', body: json(body) }),
    onSuccess: async () => {
      form.resetFields();
      await cache.invalidateQueries({ queryKey: ['sla-policies'] });
    },
  });
  return (
    <>
      <div className="page-heading">
        <div>
          <Typography.Title level={2}>Chính sách SLA</Typography.Title>
          <p className="muted">
            Mỗi lần lưu tạo một phiên bản mới, áp dụng cho ticket gửi sau đó. Ticket cũ giữ nguyên
            chính sách.
          </p>
        </div>
      </div>
      <div className="detail-grid">
        <section className="surface">
          <Typography.Title level={4}>Lịch sử phiên bản</Typography.Title>
          <p className="small muted">
            Mặc định P1: 15 / 240 phút; P2: 60 / 480; P3: 240 / 1440; P4: 480 / 2880. Lịch 24/7;
            cảnh báo 80%. Chính sách riêng theo dịch vụ được ưu tiên hơn chính sách chung.
          </p>
          <QueryState
            loading={query.isPending}
            error={query.error}
            retry={() => void query.refetch()}
          />
          <Table
            rowKey="id"
            dataSource={query.data}
            scroll={{ x: 650 }}
            columns={[
              {
                title: 'Dịch vụ',
                dataIndex: 'serviceId',
                render: (id) =>
                  id
                    ? (catalog.data?.services.find((s) => s.id === id)?.name ?? id)
                    : 'Tất cả dịch vụ',
              },
              { title: 'Ưu tiên', dataIndex: 'priority' },
              { title: 'Phiên bản', dataIndex: 'version' },
              { title: 'Phản hồi (phút)', dataIndex: 'responseMinutes' },
              { title: 'Xử lý (phút)', dataIndex: 'resolutionMinutes' },
              { title: 'Lý do', dataIndex: 'reason' },
            ]}
          />
        </section>
        <section className="surface">
          <Typography.Title level={4}>Tạo phiên bản</Typography.Title>
          <Form
            form={form}
            layout="vertical"
            initialValues={{
              priority: 'P3',
              responseMinutes: 240,
              resolutionMinutes: 1440,
              warningPercent: 80,
            }}
            onFinish={(v) => mutation.mutate(v)}
          >
            <Form.Item name="serviceId" label="Phạm vi dịch vụ">
              <Select
                allowClear
                placeholder="Tất cả dịch vụ"
                options={catalog.data?.services.map((s) => ({ value: s.id, label: s.name }))}
              />
            </Form.Item>
            <Form.Item name="priority" label="Ưu tiên" rules={[{ required: true }]}>
              <Select
                options={['P1', 'P2', 'P3', 'P4'].map((value) => ({ value, label: value }))}
              />
            </Form.Item>
            <Form.Item
              name="responseMinutes"
              label="Phản hồi đầu tiên (phút)"
              rules={[{ required: true }]}
            >
              <InputNumber min={1} max={525600} />
            </Form.Item>
            <Form.Item
              name="resolutionMinutes"
              label="Hoàn tất xử lý (phút)"
              rules={[{ required: true }]}
            >
              <InputNumber min={1} max={525600} />
            </Form.Item>
            <Form.Item
              name="warningPercent"
              label="Ngưỡng cảnh báo (%)"
              rules={[{ required: true }]}
            >
              <InputNumber min={1} max={99} />
            </Form.Item>
            <Form.Item name="reason" label="Lý do điều chỉnh" rules={[{ required: true, min: 10 }]}>
              <Input.TextArea rows={3} maxLength={500} />
            </Form.Item>
            {mutation.error && <Alert type="error" title={mutation.error.message} />}
            <Button type="primary" htmlType="submit" loading={mutation.isPending}>
              Lưu phiên bản mới
            </Button>
          </Form>
        </section>
      </div>
    </>
  );
}
