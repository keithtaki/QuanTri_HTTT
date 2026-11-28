import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider, App as AntApp } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { App } from './app/App';
import './app/styles.css';
const client = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 15000 }, mutations: { retry: false } },
});
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#216855',
          borderRadius: 8,
          fontFamily: '"Segoe UI",system-ui,sans-serif',
          colorText: '#20332e',
          colorTextPlaceholder: '#64736c',
          colorTextSecondary: '#64736c',
          colorTextDescription: '#64736c',
          colorBgLayout: '#f4f6f5',
        },
        components: {
          Layout: { siderBg: '#123d35' },
          Menu: { darkItemBg: '#123d35', darkItemSelectedBg: '#24624f' },
        },
      }}
    >
      <AntApp>
        <QueryClientProvider client={client}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </QueryClientProvider>
      </AntApp>
    </ConfigProvider>
  </React.StrictMode>,
);
