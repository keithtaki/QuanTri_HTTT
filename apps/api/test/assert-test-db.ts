const url = process.env.DATABASE_URL;
if (process.env.NODE_ENV !== 'test' || !url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error('Kiểm thử DB chỉ chạy trên CSDL riêng có tên kết thúc bằng _test.');
}
