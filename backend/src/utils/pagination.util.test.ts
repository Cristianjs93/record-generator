import { describe, it, expect } from 'vitest';
import { parsePagination, toPaginatedResult } from './pagination.util';

describe('pagination.util', () => {
  it('parses default pagination', () => {
    const result = parsePagination({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
    expect(result.skip).toBe(0);
  });

  it('builds paginated result', () => {
    const pagination = parsePagination({ page: 2, limit: 10 });
    const result = toPaginatedResult(['a', 'b'], 25, pagination);
    expect(result.totalPages).toBe(3);
    expect(result.page).toBe(2);
  });
});
