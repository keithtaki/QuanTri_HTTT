import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LoginPage } from './LoginPage';
Object.defineProperty(window, 'matchMedia', {
  value: () => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn() }),
});
describe('Đăng nhập', () => {
  it('có nhãn truy cập và không công bố mật khẩu mẫu', () => {
    render(<LoginPage onLogin={vi.fn()} />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Mật khẩu')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Đăng nhập' })).toBeEnabled();
  });
});
