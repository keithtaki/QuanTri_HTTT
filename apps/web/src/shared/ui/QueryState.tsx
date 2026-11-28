import { Alert, Button, Skeleton } from 'antd';
export function QueryState({
  loading,
  error,
  retry,
}: {
  loading: boolean;
  error: Error | null;
  retry: () => void;
}) {
  if (loading) return <Skeleton active paragraph={{ rows: 6 }} />;
  if (error)
    return (
      <Alert
        type="error"
        showIcon
        title="Không tải được dữ liệu"
        description={error.message}
        action={<Button onClick={retry}>Thử lại</Button>}
      />
    );
  return null;
}
