import { useEffect, useState } from 'react';
import type { DocumentStatusDto } from '../types/document.types';
import { getDocumentStatus } from '../services/documents.api';

export function useDocumentProcessing(documentId: string | null) {
  const [data, setData] = useState<DocumentStatusDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    async function poll() {
      if (!documentId) {
        setData(null);
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const status = await getDocumentStatus(documentId);
        if (cancelled) return;
        setData(status);
        setError(null);

        if (status.status === 'COMPLETED' || status.status === 'FAILED') {
          setLoading(false);
          if (status.status === 'FAILED') {
            setError(status.errorMessage ?? 'El procesamiento del documento falló.');
          }
          return;
        }

        timer = window.setTimeout(poll, 1200);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Error consultando el estado del documento');
        timer = window.setTimeout(poll, 2000);
      }
    }

    void poll();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [documentId]);

  return {
    ...data,
    loading,
    error,
  };
}
