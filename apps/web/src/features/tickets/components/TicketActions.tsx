import { useState } from 'react';
import { Alert, Button, Form, Input, Select, Space, Typography } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import type { components } from '@/shared/api/generated/schema';
import { ticketsApi, type Ticket } from '../api/tickets.api';
type Workflow = components['schemas']['WorkflowDto'];
export function TicketActions({
  ticket: t,
  actorId,
  isManager,
}: {
  ticket: Ticket;
  actorId: string;
  isManager: boolean;
}) {
  const [action, setAction] = useState('');
  const [teamId, setTeamId] = useState(t.teamId);
  const [form] = Form.useForm();
  const cache = useQueryClient();
  const navigate = useNavigate();
  const options = useQuery({
    queryKey: ['ticket-options', t.id, teamId],
    queryFn: () => ticketsApi.options(t.id, teamId),
    enabled: t.canOperate,
  });
  const catalog = useQuery({
    queryKey: ['catalog'],
    queryFn: ticketsApi.catalog,
    enabled: t.canOperate,
  });
  const mutation = useMutation({
    mutationFn: (values: Partial<Workflow>) =>
      ticketsApi.act(t.id, { ...values, version: t.version, action } as Workflow),
    onSuccess: async () => {
      setAction('');
      form.resetFields();
      await cache.invalidateQueries({ queryKey: ['tickets'] });
      if (action === 'ASSIGN' && teamId !== t.teamId) navigate('/tickets');
      else await cache.invalidateQueries({ queryKey: ['ticket', t.id] });
    },
  });
  const actions: { value: string; label: string }[] = [];
  if (!['CLOSED', 'CANCELLED', 'RESOLVED'].includes(t.status)) {
    if (t.canOperate) {
      if (isManager) actions.push({ value: 'APPLY_SLA', label: 'Áp dụng lại SLA' });
      if (t.status === 'NEW') actions.push({ value: 'ACCEPT', label: 'Tiếp nhận' });
      actions.push({ value: 'CLASSIFY', label: 'Phân loại lại' });
      if (
        ['ACCEPTED', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_USER'].includes(t.status) &&
        (isManager || !t.assigneeId || t.assigneeId === actorId)
      )
        actions.push({
          value: 'ASSIGN',
          label: isManager ? 'Phân công / chuyển giao' : 'Tự nhận xử lý',
        });
      if (['ASSIGNED', 'WAITING_USER'].includes(t.status))
        actions.push({ value: 'START', label: 'Bắt đầu / tiếp tục xử lý' });
      if (t.status === 'IN_PROGRESS')
        actions.push(
          { value: 'WAIT', label: 'Yêu cầu bổ sung' },
          { value: 'RESOLVE', label: 'Hoàn tất xử lý' },
        );
    }
    if (
      (isManager && t.canOperate) ||
      (t.status === 'NEW' && t.requesterId === actorId) ||
      (t.status === 'ACCEPTED' && t.canOperate)
    )
      actions.push({ value: 'CANCEL', label: 'Hủy yêu cầu' });
  }
  if (t.status === 'RESOLVED' && t.requesterId === actorId)
    actions.push(
      { value: 'CLOSE', label: 'Xác nhận đã khắc phục' },
      { value: 'REOPEN', label: 'Mở lại yêu cầu' },
    );
  if (!actions.length) return null;
  return (
    <section className="surface">
      <Typography.Title level={4}>Thao tác xử lý</Typography.Title>
      <Space wrap>
        {actions.map((a) => (
          <Button
            key={a.value}
            onClick={() => {
              setAction(a.value);
              mutation.reset();
              form.resetFields();
              setTeamId(t.teamId);
              form.setFieldsValue({
                type: t.type,
                impact: t.impact,
                urgency: t.urgency,
                serviceId: t.serviceId,
                teamId: t.teamId,
                assigneeId: isManager ? t.assigneeId : actorId,
              });
            }}
          >
            {a.label}
          </Button>
        ))}
      </Space>
      {action && (
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 20 }}
          onFinish={(v) => mutation.mutate(v)}
        >
          <Typography.Text strong>{actions.find((a) => a.value === action)?.label}</Typography.Text>
          {action === 'ASSIGN' && (
            <>
              <Form.Item name="teamId" label="Nhóm IT" rules={[{ required: true }]}>
                <Select
                  disabled={!isManager}
                  options={options.data?.teams.map((t) => ({ value: t.id, label: t.name }))}
                  onChange={(v) => {
                    setTeamId(v);
                    form.setFieldValue('assigneeId', undefined);
                  }}
                />
              </Form.Item>
              <Form.Item
                name="assigneeId"
                label="Người phụ trách"
                rules={[{ required: true, message: 'Chọn người phụ trách.' }]}
              >
                <Select
                  disabled={!isManager}
                  options={options.data?.operators.map((u) => ({ value: u.id, label: u.name }))}
                />
              </Form.Item>
            </>
          )}
          {action === 'CLASSIFY' && (
            <>
              <Form.Item name="serviceId" label="Dịch vụ" rules={[{ required: true }]}>
                <Select
                  options={catalog.data?.services.map((s) => ({ value: s.id, label: s.name }))}
                />
              </Form.Item>
              <Form.Item name="type" label="Loại yêu cầu" rules={[{ required: true }]}>
                <Select
                  options={[
                    { value: 'INCIDENT', label: 'Sự cố' },
                    { value: 'SERVICE_REQUEST', label: 'Yêu cầu dịch vụ' },
                  ]}
                />
              </Form.Item>
              {(['impact', 'urgency'] as const).map((key) => (
                <Form.Item
                  key={key}
                  name={key}
                  label={key === 'impact' ? 'Ảnh hưởng' : 'Khẩn cấp'}
                  rules={[{ required: true }]}
                >
                  <Select
                    options={[
                      { value: 1, label: 'Cao' },
                      { value: 2, label: 'Vừa' },
                      { value: 3, label: 'Thấp' },
                    ]}
                  />
                </Form.Item>
              ))}
            </>
          )}
          {action === 'RESOLVE' && t.type === 'INCIDENT' && (
            <Form.Item
              name="rootCauseId"
              label="Nguyên nhân"
              rules={[{ required: true, message: 'Chọn nguyên nhân sự cố.' }]}
            >
              <Select
                options={catalog.data?.rootCauses.map((c) => ({ value: c.id, label: c.name }))}
              />
            </Form.Item>
          )}
          {!['ACCEPT', 'CLOSE'].includes(action) && (
            <Form.Item
              name="note"
              label={
                action === 'WAIT'
                  ? 'Câu hỏi gửi người dùng'
                  : action === 'RESOLVE'
                    ? 'Kết quả xử lý'
                    : 'Lý do / ghi nhận'
              }
              rules={[
                {
                  required: action !== 'START' || t.status === 'WAITING_USER',
                  min: 10,
                  message: 'Nhập ít nhất 10 ký tự.',
                },
              ]}
            >
              <Input.TextArea rows={3} maxLength={5000} />
            </Form.Item>
          )}
          {mutation.error && (
            <Alert
              type="error"
              title={mutation.error.message}
              action={
                <Button
                  onClick={() => {
                    void cache.invalidateQueries({ queryKey: ['ticket', t.id] });
                    setAction('');
                  }}
                >
                  Tải lại
                </Button>
              }
              style={{ marginBottom: 16 }}
            />
          )}
          {options.error && action === 'ASSIGN' && (
            <Alert type="error" title={options.error.message} />
          )}
          <Space>
            <Button type="primary" htmlType="submit" loading={mutation.isPending}>
              Xác nhận thao tác
            </Button>
            <Button onClick={() => setAction('')}>Bỏ qua</Button>
          </Space>
        </Form>
      )}
    </section>
  );
}
