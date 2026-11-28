import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  App,
  Button,
  Drawer,
  Form,
  Input,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { QueryState } from '@/shared/ui/QueryState';
import { adminApi, type AdminKind } from '../api/admin.api';
import type { components } from '@/shared/api/generated/schema';
type Row = {
  id: string;
  name: string;
  active: boolean;
  email?: string;
  roles?: string[];
  departmentId?: string | null;
  teamIds?: string[];
  description?: string;
  teamId?: string;
  teamName?: string;
};
type Values = Partial<components['schemas']['CreateUserDto']> & {
  name: string;
  description?: string;
  teamId?: string;
};
const labels: Record<AdminKind, string> = {
  users: 'Tài khoản',
  departments: 'Phòng ban',
  teams: 'Nhóm IT',
  services: 'Dịch vụ',
  'root-causes': 'Nguyên nhân',
};
const roleNames: Record<string, string> = {
  USER: 'Người dùng',
  TECHNICIAN: 'Kỹ thuật viên',
  MANAGER: 'Quản lý IT',
  ADMIN: 'Quản trị',
};
export function AdminPage() {
  const [kind, setKind] = useState<AdminKind>('users');
  const [editing, setEditing] = useState<Row | null | undefined>();
  const [form] = Form.useForm<Values>();
  const { message } = App.useApp();
  const cache = useQueryClient();
  const query = useQuery({ queryKey: ['admin'], queryFn: adminApi.load });
  const mutation = useMutation({
    mutationFn: (values: Values) => {
      const payload: Record<string, unknown> = { name: values.name, active: values.active };
      if (kind === 'users')
        Object.assign(payload, {
          email: values.email,
          roles: values.roles,
          departmentId: values.departmentId ?? null,
          teamIds: values.teamIds ?? [],
          ...(values.password ? { password: values.password } : {}),
        });
      if (kind === 'services')
        Object.assign(payload, { teamId: values.teamId, description: values.description ?? '' });
      return adminApi.save(kind, payload, editing?.id);
    },
    onSuccess: () => {
      void cache.invalidateQueries({ queryKey: ['admin'] });
      void cache.invalidateQueries({ queryKey: ['catalog'] });
      setEditing(undefined);
      void message.success('Đã lưu thay đổi.');
    },
    onError: (e: Error) => void message.error(e.message),
  });
  function edit(row: Row | null) {
    form.resetFields();
    form.setFieldsValue(
      row
        ? { ...row, roles: row.roles as Values['roles'] }
        : { active: true, roles: ['USER'], teamIds: [] },
    );
    setEditing(row);
  }
  const data = query.data;
  const rows: Row[] = data ? (kind === 'root-causes' ? data.rootCauses : data[kind]) : [];
  return (
    <>
      <div className="page-heading">
        <div>
          <Typography.Title level={2}>Quản trị hệ thống</Typography.Title>
          <p className="muted">Tài khoản, đơn vị hỗ trợ và danh mục dùng chung.</p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined aria-hidden="true" />}
          onClick={() => edit(null)}
        >
          Thêm {labels[kind].toLowerCase()}
        </Button>
      </div>
      <section className="surface">
        <Tabs
          activeKey={kind}
          onChange={(key) => setKind(key as AdminKind)}
          items={Object.entries(labels).map(([key, label]) => ({ key, label }))}
        />
        <QueryState
          loading={query.isLoading}
          error={query.error}
          retry={() => void query.refetch()}
        />
        {data && (
          <Table<Row>
            rowKey="id"
            dataSource={rows}
            scroll={{ x: 650 }}
            pagination={{ pageSize: 10, showSizeChanger: false }}
            columns={[
              {
                title: 'Tên',
                dataIndex: 'name',
                render: (name: string, row) => (
                  <>
                    <strong>{name}</strong>
                    {row.email && <div className="muted small">{row.email}</div>}
                  </>
                ),
              },
              ...(kind === 'users'
                ? [
                    {
                      title: 'Vai trò',
                      dataIndex: 'roles',
                      render: (roles: string[]) =>
                        roles.map((role) => <Tag key={role}>{roleNames[role]}</Tag>),
                    },
                  ]
                : []),
              ...(kind === 'services' ? [{ title: 'Nhóm phụ trách', dataIndex: 'teamName' }] : []),
              {
                title: 'Trạng thái',
                dataIndex: 'active',
                render: (active: boolean) => (
                  <Tag color={active ? 'green' : 'default'}>
                    {active ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                  </Tag>
                ),
              },
              {
                title: 'Thao tác',
                render: (_, row) => (
                  <Button icon={<EditOutlined aria-hidden="true" />} onClick={() => edit(row)}>
                    Sửa
                  </Button>
                ),
              },
            ]}
          />
        )}
      </section>
      <Drawer
        title={(editing ? 'Sửa ' : 'Thêm ') + labels[kind].toLowerCase()}
        open={editing !== undefined}
        onClose={() => setEditing(undefined)}
        size={480}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(v) => mutation.mutate(v)}
          requiredMark={false}
        >
          <Form.Item
            name="name"
            label="Tên"
            rules={[{ required: true, min: 2, max: 120, message: 'Nhập tên từ 2–120 ký tự.' }]}
          >
            <Input />
          </Form.Item>
          {kind === 'users' && (
            <>
              <Form.Item
                name="email"
                label="Email"
                rules={[{ required: true, type: 'email', message: 'Nhập email hợp lệ.' }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="password"
                label={editing ? 'Mật khẩu mới (để trống để giữ nguyên)' : 'Mật khẩu'}
                rules={[
                  {
                    required: !editing,
                    min: 12,
                    max: 128,
                    message: 'Mật khẩu cần từ 12–128 ký tự.',
                  },
                ]}
              >
                <Input.Password autoComplete="new-password" />
              </Form.Item>
              <Form.Item
                name="roles"
                label="Vai trò"
                rules={[{ required: true, message: 'Chọn ít nhất một vai trò.' }]}
              >
                <Select
                  mode="multiple"
                  options={Object.entries(roleNames).map(([value, label]) => ({ value, label }))}
                />
              </Form.Item>
              <Form.Item name="departmentId" label="Phòng ban">
                <Select
                  allowClear
                  options={data?.departments
                    .filter((d) => d.active)
                    .map((d) => ({ value: d.id, label: d.name }))}
                />
              </Form.Item>
              <Form.Item name="teamIds" label="Nhóm IT phụ trách">
                <Select
                  mode="multiple"
                  options={data?.teams
                    .filter((t) => t.active)
                    .map((t) => ({ value: t.id, label: t.name }))}
                />
              </Form.Item>
            </>
          )}
          {kind === 'services' && (
            <>
              <Form.Item name="description" label="Mô tả dịch vụ">
                <Input.TextArea rows={3} maxLength={2000} />
              </Form.Item>
              <Form.Item
                name="teamId"
                label="Nhóm phụ trách"
                rules={[{ required: true, message: 'Chọn nhóm IT.' }]}
              >
                <Select
                  options={data?.teams
                    .filter((t) => t.active)
                    .map((t) => ({ value: t.id, label: t.name }))}
                />
              </Form.Item>
            </>
          )}
          <Form.Item name="active" label="Đang hoạt động" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={mutation.isPending}>
              Lưu thay đổi
            </Button>
            <Button onClick={() => setEditing(undefined)}>Hủy</Button>
          </Space>
        </Form>
      </Drawer>
    </>
  );
}
