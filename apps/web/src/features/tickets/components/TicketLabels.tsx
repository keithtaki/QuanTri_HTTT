import { Tag } from 'antd';
import type { Ticket } from '../api/tickets.api';
export const statusLabels: Record<Ticket['status'], string> = {
  NEW: 'Mới gửi',
  ACCEPTED: 'Đã tiếp nhận',
  ASSIGNED: 'Đã phân công',
  IN_PROGRESS: 'Đang xử lý',
  WAITING_USER: 'Chờ người dùng',
  RESOLVED: 'Đã xử lý',
  CLOSED: 'Đã đóng',
  CANCELLED: 'Đã hủy',
};
export const typeLabels = { INCIDENT: 'Sự cố', SERVICE_REQUEST: 'Yêu cầu dịch vụ' };
export const dateTime = (value: string) =>
  new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date(value));
export function StatusTag({ status }: { status: Ticket['status'] }) {
  return (
    <Tag
      color={
        status === 'RESOLVED' || status === 'CLOSED'
          ? 'success'
          : status === 'WAITING_USER'
            ? 'warning'
            : status === 'IN_PROGRESS'
              ? 'processing'
              : 'default'
      }
    >
      {statusLabels[status]}
    </Tag>
  );
}
export function PriorityTag({ priority }: { priority: Ticket['priority'] }) {
  return (
    <Tag color={{ P1: 'red', P2: 'orange', P3: 'blue', P4: 'default' }[priority]}>{priority}</Tag>
  );
}
