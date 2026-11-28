import { useEffect, useState, lazy, Suspense } from 'react';
import { Alert, Button, Layout, Menu, Result, Spin } from 'antd';
import {
  CustomerServiceOutlined,
  LogoutOutlined,
  InboxOutlined,
  SettingOutlined,
  MenuOutlined,
  CloseOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
const TicketListPage = lazy(() =>
  import('@/features/tickets').then((m) => ({ default: m.TicketListPage })),
);
const CreateTicketPage = lazy(() =>
  import('@/features/tickets').then((m) => ({ default: m.CreateTicketPage })),
);
const TicketDetailPage = lazy(() =>
  import('@/features/tickets').then((m) => ({ default: m.TicketDetailPage })),
);
const ReportsPage = lazy(() =>
  import('@/features/reports').then((m) => ({ default: m.ReportsPage })),
);
const SlaPoliciesPage = lazy(() =>
  import('@/features/sla').then((m) => ({ default: m.SlaPoliciesPage })),
);
const AdminPage = lazy(() => import('@/features/admin').then((m) => ({ default: m.AdminPage })));
import { useQueryClient } from '@tanstack/react-query';
import { authApi, LoginPage, type Session } from '@/features/auth';
import { setCsrf } from '@/shared/api/http';
export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [logoutError, setLogoutError] = useState('');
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
  useEffect(() => {
    const expired = () => {
      setCsrf('');
      cache.clear();
      setSession(null);
    };
    window.addEventListener('itsm:unauthorized', expired);
    return () => window.removeEventListener('itsm:unauthorized', expired);
  }, [cache]);
  if (loading)
    return (
      <div className="full-loader">
        <Spin description="Đang tải phiên đăng nhập…" />
      </div>
    );
  if (!session) return <LoginPage onLogin={setSession} />;
  async function logout() {
    try {
      await authApi.logout();
    } catch (e) {
      setLogoutError((e as Error).message);
      return;
    }
    setCsrf('');
    cache.clear();
    setSession(null);
  }
  return (
    <Layout className="app-shell">
      <Layout.Sider
        width={232}
        breakpoint="lg"
        collapsedWidth={0}
        className="sidebar"
        collapsed={collapsed}
        onBreakpoint={(broken) => {
          setMobile(broken);
          setCollapsed(broken);
        }}
        trigger={null}
      >
        <div className="brand">
          <CustomerServiceOutlined aria-hidden="true" /> ITSM{' '}
          {mobile && (
            <Button
              type="text"
              aria-label="Đóng điều hướng"
              icon={<CloseOutlined aria-hidden="true" />}
              onClick={() => setCollapsed(true)}
              style={{ color: 'white' }}
            />
          )}
        </div>
        <Menu
          theme="dark"
          selectedKeys={['/' + location.pathname.split('/')[1]]}
          onClick={({ key }) => {
            navigate(key);
            if (mobile) setCollapsed(true);
          }}
          items={[
            {
              key: '/tickets',
              icon: <InboxOutlined aria-hidden="true" />,
              label: 'Yêu cầu hỗ trợ',
            },
            ...(session.user.roles.includes('MANAGER')
              ? [
                  {
                    key: '/reports',
                    icon: <BarChartOutlined aria-hidden="true" />,
                    label: 'Báo cáo dịch vụ',
                  },
                ]
              : []),
            ...(session.user.roles.includes('ADMIN')
              ? [
                  {
                    key: '/admin',
                    icon: <SettingOutlined aria-hidden="true" />,
                    label: 'Quản trị',
                  },
                  {
                    key: '/sla',
                    icon: <SettingOutlined aria-hidden="true" />,
                    label: 'Chính sách SLA',
                  },
                ]
              : []),
          ]}
        />
        <div className="sidebar-footer">Trung tâm dịch vụ CNTT</div>
      </Layout.Sider>
      <Layout>
        <header className="topbar">
          {mobile && (
            <Button
              aria-label="Mở điều hướng"
              icon={<MenuOutlined aria-hidden="true" />}
              onClick={() => setCollapsed(!collapsed)}
            />
          )}
          <span>Không gian làm việc</span>
          <div className="account">
            <span>{session.user.name}</span>
            <Button icon={<LogoutOutlined aria-hidden="true" />} onClick={() => void logout()}>
              Đăng xuất
            </Button>
          </div>
        </header>
        <main className="workspace">
          {logoutError && <Alert type="error" title={logoutError} />}
          <Suspense fallback={<Spin description="Đang tải màn hình…" />}>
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
          </Suspense>
        </main>
      </Layout>
    </Layout>
  );
}
