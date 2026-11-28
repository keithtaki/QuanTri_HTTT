import { Alert, Button, Form, Input, Rate, Tag, Typography } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ticketsApi, type Ticket } from '../api/tickets.api';
import { dateTime } from './TicketLabels';
export function TicketFeedback({ ticket: t, actorId }: { ticket: Ticket; actorId: string }) {
  const [form] = Form.useForm();
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ['feedback', t.id, t.reopenCount],
    queryFn: () => ticketsApi.feedback(t.id),
  });
  const mutation = useMutation({
    mutationFn: (values: { rating: number; comment?: string }) =>
      ticketsApi.rate(t.id, {
        rating: values.rating,
        comment: values.comment ?? '',
        version: t.version,
      }),
    onSuccess: async () => {
      form.resetFields();
      await cache.invalidateQueries({ queryKey: ['feedback', t.id] });
      await cache.invalidateQueries({ queryKey: ['ticket', t.id] });
    },
  });
  return (
    <section className="surface">
      <Typography.Title level={4}>Đánh giá hỗ trợ</Typography.Title>
      {t.requesterId === actorId && ['RESOLVED', 'CLOSED'].includes(t.status) ? (
        <Form form={form} layout="vertical" onFinish={(v) => mutation.mutate(v)}>
          <Form.Item
            name="rating"
            label="Bạn hài lòng ở mức nào?"
            rules={[{ required: true, message: 'Chọn từ 1 đến 5 sao.' }]}
          >
            <Rate allowClear={false} />
          </Form.Item>
          <Form.Item name="comment" label="Góp ý">
            <Input.TextArea rows={3} maxLength={2000} />
          </Form.Item>
          {mutation.error && <Alert type="error" title={mutation.error.message} />}
          <Button type="primary" htmlType="submit" loading={mutation.isPending}>
            Lưu đánh giá
          </Button>
        </Form>
      ) : (
        <p className="muted">Người gửi có thể đánh giá khi IT hoàn tất xử lý.</p>
      )}
      {query.error && <Alert type="error" title={query.error.message} />}
      {query.data?.map((f) => (
        <article className="comment" key={f.id}>
          <Rate disabled value={f.rating} /> <Tag>{f.current ? 'Đang có hiệu lực' : 'Lịch sử'}</Tag>
          <div className="prose">{f.comment}</div>
          <span className="small muted">
            Lần xử lý {f.cycle + 1} · Bản đánh giá {f.revision} · {dateTime(f.createdAt)}
          </span>
        </article>
      ))}
    </section>
  );
}
