import { priorityFor } from './priority';
describe('Ma trận ưu tiên trong tài liệu nghiệp vụ', () => {
  it.each([
    [1, 1, 'P1'],
    [1, 2, 'P2'],
    [1, 3, 'P3'],
    [2, 1, 'P2'],
    [2, 2, 'P3'],
    [2, 3, 'P3'],
    [3, 1, 'P3'],
    [3, 2, 'P3'],
    [3, 3, 'P4'],
  ])('ảnh hưởng %s, khẩn cấp %s → %s', (impact, urgency, expected) =>
    expect(priorityFor(Number(impact), Number(urgency))).toBe(expected),
  );
});
