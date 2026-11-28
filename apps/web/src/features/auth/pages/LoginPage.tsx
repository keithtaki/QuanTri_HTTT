import { Alert, Button, Form, Input, Typography } from 'antd';
import { LockOutlined, MailOutlined, CustomerServiceOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { authApi, type Session } from '../api/auth.api';
export function LoginPage({ onLogin }: { onLogin: (session: Session) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(values: { email: string; password: string }) {
    setBusy(true);
    setError('');
    try {
      onLogin(await authApi.login(values.email, values.password));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không thể đăng nhập.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-page">
      <section className="login-intro">
        <div className="brand">
          <CustomerServiceOutlined aria-hidden="true" /> ITSM
        </div>
        <Typography.Title>
          Hỗ trợ đúng lúc.
          <br />
          Công việc thông suốt.
        </Typography.Title>
        <p>Một nơi để gửi yêu cầu, phối hợp xử lý và theo dõi chất lượng dịch vụ CNTT.</p>
        <div className="login-note">Trung tâm hỗ trợ nội bộ</div>
      </section>
      <section className="login-form">
        <Typography.Title level={2}>Đăng nhập</Typography.Title>
        <p className="muted">Sử dụng tài khoản được quản trị viên cung cấp.</p>
        {error && <Alert type="error" showIcon title={error} />}
        <Form layout="vertical" onFinish={submit} requiredMark={false}>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Nhập email của bạn.' },
              { type: 'email', message: 'Email chưa đúng định dạng.' },
            ]}
          >
            <Input
              prefix={<MailOutlined aria-hidden="true" />}
              autoComplete="username"
              size="large"
            />
          </Form.Item>
          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[{ required: true, message: 'Nhập mật khẩu.' }]}
          >
            <Input.Password
              prefix={<LockOutlined aria-hidden="true" />}
              autoComplete="current-password"
              size="large"
            />
          </Form.Item>
          <Button htmlType="submit" type="primary" block size="large" loading={busy}>
            Đăng nhập
          </Button>
        </Form>
        <p className="muted small">
          Cần cấp tài khoản hoặc đặt lại mật khẩu? Liên hệ bộ phận quản trị hệ thống.
        </p>
      </section>
    </main>
  );
}
