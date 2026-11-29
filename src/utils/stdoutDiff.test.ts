import { describe, expect, it } from 'vitest';
import { buildStdoutDiff } from './stdoutDiff';

describe('buildStdoutDiff', () => {
  it('nhận diện chính xác dòng khớp, dòng sai hoa-thường, thừa khoảng trắng và thiếu dòng', () => {
    const actual = '=== quán cà phê sáng việt ===\nCà phê sữa đá -  25000 - VNĐ\n';
    const expected = [
      '=== QUÁN CÀ PHÊ SÁNG VIỆT ===',
      'Cà phê sữa đá - 25000 - VNĐ',
      'Tổng 2 ly: 50000',
    ];

    const rows = buildStdoutDiff(actual, expected);
    expect(rows).toHaveLength(3);

    expect(rows[0]?.matched).toBe(false);
    expect(rows[0]?.reasonVi).toContain('chữ hoa / chữ thường');

    expect(rows[1]?.matched).toBe(false);
    expect(rows[1]?.reasonVi).toContain('khoảng trắng');

    expect(rows[2]?.matched).toBe(false);
    expect(rows[2]?.actualLine).toBeNull();
    expect(rows[2]?.reasonVi).toContain('Thiếu dòng');
  });

  it('trả về matched=true khi stdout khớp hoàn toàn bất kể CRLF', () => {
    const rows = buildStdoutDiff('Xin chào\r\n20\r\n', ['Xin chào', '20']);
    expect(rows.every((r) => r.matched)).toBe(true);
  });
});
