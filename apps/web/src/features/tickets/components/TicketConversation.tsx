import { useState } from 'react';
import { Alert, Button, Checkbox, Form, Input, Space, Tag, Typography } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QueryState } from '@/shared/ui/QueryState';
import { ticketsApi, type Ticket } from '../api/tickets.api';
import { dateTime } from './TicketLabels';
export function TicketConversation({ ticket: t }: { ticket: Ticket }) {
  const [form] = Form.useForm();
  const [internal, setInternal] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ['conversation', t.id],
    queryFn: () => ticketsApi.conversation(t.id),
    refetchInterval: 30000,
  });
  const refresh = async () => {
    await Promise.all([
      cache.invalidateQueries({ queryKey: ['conversation', t.id] }),
      cache.invalidateQueries({ queryKey: ['ticket', t.id] }),
      cache.invalidateQueries({ queryKey: ['tickets'] }),
    ]);
  };
  const comment = useMutation({
    mutationFn: (values: { body: string }) =>
      ticketsApi.comment(t.id, { ...values, version: t.version, internal }),
    onSuccess: async () => {
      form.resetFields();
      await refresh();
    },
  });
  const upload = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('Chọn tệp để tải lên.');
      if (file.size > 5 * 1024 * 1024) throw new Error('Tệp tối đa 5 MB.');
      const body = new FormData();
      body.append('version', String(t.version));
      body.append('internal', String(internal));
      body.append('file', file);
      return ticketsApi.upload(t.id, body);
    },
    onSuccess: async () => {
      setFile(null);
      await refresh();
    },
  });
  const closed = ['CLOSED', 'CANCELLED'].includes(t.status);
  return (
    <section className="surface">
      <Typography.Title level={4}>Trao đổi & minh chứng</Typography.Title>
      <QueryState
        loading={query.isPending}
        error={query.error}
        retry={() => void query.refetch()}
      />
      {query.data?.comments.length === 0 && (
        <p className="muted">Chưa có trao đổi. Bạn có thể bổ sung thông tin tại đây.</p>
      )}
      {query.data?.comments.map((c) => (
        <article key={c.id} className={'comment' + (c.internal ? ' internal' : '')}>
          <div className="comment-meta">
            <strong>{c.actorName}</strong>
            <span className="small muted">{dateTime(c.createdAt)}</span>
            {c.internal && <Tag color="gold">Nội bộ IT</Tag>}
          </div>
          <div className="prose">{c.body}</div>
        </article>
      ))}
      {!!query.data?.attachments.length && (
        <>
          <Typography.Title level={5}>Tệp đính kèm</Typography.Title>
          <ul>
            {query.data.attachments.map((a) => (
              <li key={a.id}>
                <a href={'/api/tickets/' + t.id + '/attachments/' + a.id}>{a.filename}</a>{' '}
                <span className="small muted">({Math.ceil(a.size / 1024)} KB)</span>{' '}
                {a.internal && <Tag>Nội bộ IT</Tag>}
              </li>
            ))}
          </ul>
        </>
      )}
      {!closed && (
        <>
          <Form
            form={form}
            layout="vertical"
            onFinish={(v) => comment.mutate(v)}
            style={{ marginTop: 20 }}
          >
            {t.canOperate && (
              <Checkbox checked={internal} onChange={(e) => setInternal(e.target.checked)}>
                Ghi chú / tệp nội bộ IT
              </Checkbox>
            )}
            <Form.Item
              name="body"
              label={internal ? 'Ghi chú nội bộ' : 'Nội dung phản hồi công khai'}
              rules={[
                {
                  required: true,
                  min: 10,
                  whitespace: true,
                  message: 'Nhập nội dung có ý nghĩa, ít nhất 10 ký tự.',
                },
              ]}
            >
              <Input.TextArea rows={4} maxLength={5000} />
            </Form.Item>
            {comment.error && (
              <Alert type="error" title={comment.error.message} style={{ marginBottom: 12 }} />
            )}
            <Button
              htmlType="submit"
              type="primary"
              loading={comment.isPending}
              disabled={upload.isPending}
            >
              {internal ? 'Lưu ghi chú' : 'Gửi phản hồi'}
            </Button>
          </Form>
          <div style={{ marginTop: 24 }}>
            <label htmlFor="ticket-file">
              Thêm minh chứng (PNG, JPG, PDF, TXT; 5 MB/tệp, tối đa 10 tệp)
            </label>
            <div style={{ marginTop: 8 }}>
              <Space wrap>
                <Button onClick={() => document.getElementById('ticket-file')?.click()}>
                  Chọn tệp
                </Button>
                <span className="small">{file?.name ?? 'Chưa chọn tệp'}</span>
                <input
                  id="ticket-file"
                  className="sr-only"
                  type="file"
                  accept=".png,.jpg,.jpeg,.pdf,.txt"
                  key={upload.isSuccess ? 'uploaded' : 'pending'}
                  onChange={(e) => {
                    upload.reset();
                    setFile(e.target.files?.[0] ?? null);
                  }}
                />
                <Button
                  loading={upload.isPending}
                  disabled={!file || comment.isPending}
                  onClick={() => upload.mutate()}
                >
                  Tải tệp lên
                </Button>
              </Space>
            </div>
            {upload.error && (
              <Alert type="error" title={upload.error.message} style={{ marginTop: 12 }} />
            )}
          </div>
        </>
      )}
    </section>
  );
}
