import { useEffect, useState } from 'react';
import { Button, Layout, Menu, Result, Spin } from 'antd';
import {
  CustomerServiceOutlined,
  LogoutOutlined,
  InboxOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { TicketListPage, CreateTicketPage, TicketDetailPage } from '@/features/tickets';
import { ReportsPage } from '@/features/reports';
import { SlaPoliciesPage } from '@/features/sla';
import { AdminPage } from '@/features/admin';
import { useQueryClient } from '@tanstack/react-query';
import { authApi, LoginPage, type Session } from '@/features/auth';
import { setCsrf } from '@/shared/api/http';
export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const cache = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();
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
          selectedKeys={[location.pathname.startsWith('/admin') ? '/admin' : '/tickets']}
          onClick={({ key }) => navigate(key)}
          items={[
            { key: '/tickets', icon: <InboxOutlined />, label: 'Yêu cầu hỗ trợ' },
            ...(session.user.roles.includes('MANAGER')
              ? [{ key: '/reports', icon: <InboxOutlined />, label: 'Báo cáo dịch vụ' }]
              : []),
            ...(session.user.roles.includes('ADMIN')
              ? [
                  { key: '/admin', icon: <SettingOutlined />, label: 'Quản trị' },
                  { key: '/sla', icon: <SettingOutlined />, label: 'Chính sách SLA' },
                ]
              : []),
          ]}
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
          <Routes>
            <Route
              path="/reports"
              element={
                session.user.roles.includes('MANAGER') ? (
                  <ReportsPage />
                ) : (
                  <Result status="403" title="Không đủ quyền" />
                )
              }
            />
            <Route
              path="/sla"
              element={
                session.user.roles.includes('ADMIN') ? (
                  <SlaPoliciesPage />
                ) : (
                  <Result status="403" title="Không đủ quyền" />
                )
              }
            />
            <Route
              path="/admin"
              element={
                session.user.roles.includes('ADMIN') ? (
                  <AdminPage />
                ) : (
                  <Result status="403" title="Không đủ quyền" />
                )
              }
            />
            <Route path="/tickets" element={<TicketListPage />} />
            <Route path="/tickets/new" element={<CreateTicketPage />} />
            <Route
              path="/tickets/:id"
              element={
                <TicketDetailPage
                  actorId={session.user.id}
                  isManager={session.user.roles.includes('MANAGER')}
                />
              }
            />
            <Route path="*" element={<Navigate to="/tickets" replace />} />
          </Routes>
        </main>
      </Layout>
    </Layout>
  );
}
