import { useEffect, useState } from 'react';
import { Button, Layout, Menu, Result, Spin, Typography } from 'antd';
import { CustomerServiceOutlined, LogoutOutlined, InboxOutlined } from '@ant-design/icons';
import { useQueryClient } from '@tanstack/react-query';
import { authApi, LoginPage, type Session } from '@/features/auth';
import { setCsrf } from '@/shared/api/http';
export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const cache = useQueryClient();
  useEffect(() => {
    authApi
      .me()
      .then((s) => {
        setCsrf(s.csrfToken);
        setSession(s);
      })
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  }, []);
  if (loading)
    return (
      <div className="full-loader">
        <Spin description="Đang tải phiên đăng nhập…" />
      </div>
    );
  if (!session) return <LoginPage onLogin={setSession} />;
  async function logout() {
    await authApi.logout();
    setCsrf('');
    cache.clear();
    setSession(null);
  }
  return (
    <Layout className="app-shell">
      <Layout.Sider width={232} breakpoint="lg" collapsedWidth={0} className="sidebar">
        <div className="brand">
          <CustomerServiceOutlined /> ITSM
        </div>
        <Menu
          theme="dark"
          selectedKeys={['tickets']}
          items={[{ key: 'tickets', icon: <InboxOutlined />, label: 'Yêu cầu hỗ trợ' }]}
        />
        <div className="sidebar-footer">Trung tâm dịch vụ CNTT</div>
      </Layout.Sider>
      <Layout>
        <header className="topbar">
          <span>Không gian làm việc</span>
          <div className="account">
            <span>{session.user.name}</span>
            <Button icon={<LogoutOutlined />} onClick={() => void logout()}>
              Đăng xuất
            </Button>
          </div>
        </header>
        <main className="workspace">
          <Typography.Title level={2}>Yêu cầu hỗ trợ</Typography.Title>
          <Result
            status="info"
            title="Tài khoản đã sẵn sàng"
            subTitle="Các phân hệ nghiệp vụ đang được triển khai theo kế hoạch trên nhánh HoangGia."
          />
        </main>
      </Layout>
    </Layout>
  );
}
