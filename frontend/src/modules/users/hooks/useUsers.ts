import { useEffect, useMemo, useState } from 'react';
import type { UserDto, UsersListQuery } from '../types/user.types';
import { listUsers } from '../services/users.api';

export function useUsers(query: UsersListQuery, refreshKey?: string) {
  const [items, setItems] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ total?: number; page?: number; totalPages?: number } | undefined>();

  const stableQuery = useMemo(() => ({
    page: query.page ?? 1,
    limit: query.limit ?? 20,
    search: query.search,
    status: query.status,
    gender: query.gender,
    documentId: query.documentId,
    sortBy: query.sortBy ?? 'createdAt',
    sortOrder: query.sortOrder ?? 'desc',
  }), [
    query.page,
    query.limit,
    query.search,
    query.status,
    query.gender,
    query.documentId,
    query.sortBy,
    query.sortOrder,
  ]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await listUsers(stableQuery);
        if (cancelled) return;
        setItems(res.items);
        setMeta({
          total: res.meta?.total,
          page: res.meta?.page,
          totalPages: res.meta?.totalPages,
        });
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Error cargando usuarios');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [stableQuery, refreshKey]);

  return { items, loading, error, meta, reloadKey: refreshKey };
}
