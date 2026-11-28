import { useState } from 'react';
import { Alert, Button, Form, Input, Select, Typography } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QueryState } from '@/shared/ui/QueryState';
import { ticketsApi, type CreateTicket } from '../api/tickets.api';
export function CreateTicketPage() {
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const navigate = useNavigate();
  const cache = useQueryClient();
  const catalog = useQuery({ queryKey: ['catalog'], queryFn: ticketsApi.catalog });
  const save = useMutation({
    mutationFn: (values: Omit<CreateTicket, 'requestId'>) =>
      ticketsApi.create({ ...values, requestId }),
    onSuccess: async (ticket) => {
      await cache.invalidateQueries({ queryKey: ['tickets'] });
      navigate('/tickets/' + ticket.id);
    },
  });
  return (
    <>
      <Link to="/tickets">← Danh sách yêu cầu</Link>
      <Typography.Title level={2}>Gửi yêu cầu hỗ trợ</Typography.Title>
      <p className="muted">Mô tả điều đang xảy ra để bộ phận IT tiếp nhận đúng vấn đề.</p>
      <section className="surface" style={{ maxWidth: 850 }}>
        <QueryState
          loading={catalog.isPending}
          error={catalog.error}
          retry={() => void catalog.refetch()}
        />
        {catalog.data && (
          <Form
            layout="vertical"
            initialValues={{ type: 'INCIDENT', impact: 3, urgency: 2 }}
            onFinish={(v) => save.mutate(v)}
            onValuesChange={() => {
              setRequestId(crypto.randomUUID());
              save.reset();
            }}
          >
            <Form.Item
              name="title"
              label="Tiêu đề"
              rules={[
                {
                  required: true,
                  min: 5,
                  max: 180,
                  whitespace: true,
                  message: 'Nhập tiêu đề từ 5 đến 180 ký tự.',
                },
              ]}
            >
              <Input maxLength={180} placeholder="Ví dụ: Không truy cập được phần mềm kế toán" />
            </Form.Item>
            <Form.Item
              name="serviceId"
              label="Dịch vụ cần hỗ trợ"
              rules={[{ required: true, message: 'Chọn dịch vụ.' }]}
            >
              <Select
                placeholder="Chọn dịch vụ"
                options={catalog.data.services.map((s) => ({ value: s.id, label: s.name }))}
              />
            </Form.Item>
            <Form.Item name="type" label="Loại yêu cầu" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'INCIDENT', label: 'Sự cố — dịch vụ đang dùng bị lỗi' },
                  { value: 'SERVICE_REQUEST', label: 'Yêu cầu dịch vụ — cần cấp mới hoặc hỗ trợ' },
                ]}
              />
            </Form.Item>
            <Form.Item
              name="description"
              label="Mô tả chi tiết"
              extra="Nêu thời điểm, thông báo lỗi và cách đã thử. Không nhập mật khẩu."
              rules={[
                {
                  required: true,
                  min: 10,
                  max: 10000,
                  whitespace: true,
                  message: 'Nhập mô tả từ 10 đến 10.000 ký tự.',
                },
              ]}
            >
              <Input.TextArea rows={6} maxLength={10000} showCount />
            </Form.Item>
            <Form.Item name="impact" label="Phạm vi ảnh hưởng" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 1, label: 'Cao — toàn tổ chức / dịch vụ trọng yếu' },
                  { value: 2, label: 'Vừa — một phòng ban / nhóm' },
                  { value: 3, label: 'Thấp — một người / phạm vi nhỏ' },
                ]}
              />
            </Form.Item>
            <Form.Item name="urgency" label="Mức khẩn cấp" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 1, label: 'Cao — công việc bị dừng' },
                  { value: 2, label: 'Vừa — có cách làm tạm' },
                  { value: 3, label: 'Thấp — có thể lên lịch' },
                ]}
              />
            </Form.Item>
            {save.error && (
              <Alert
                type="error"
                showIcon
                title={save.error.message}
                style={{ marginBottom: 20 }}
              />
            )}
            <Button type="primary" htmlType="submit" loading={save.isPending}>
              Gửi yêu cầu
            </Button>
          </Form>
        )}
      </section>
    </>
  );
}
