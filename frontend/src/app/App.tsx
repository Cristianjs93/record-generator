import { useMemo, useState } from 'react';
import { FileUploadCard } from '@/modules/documents/components/FileUploadCard';
import { useDocumentProcessing } from '@/modules/documents/hooks/useDocumentProcessing';
import { UsersTable } from '@/modules/users/components/UsersTable';
import type { UserStatus } from '@/modules/users/types/user.types';

export function App() {
  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
  const processing = useDocumentProcessing(activeDocumentId);

  const usersQuery = useMemo(
    () => ({
      search: '',
      status: undefined as UserStatus | undefined,
      documentId: activeDocumentId ?? undefined,
    }),
    [activeDocumentId]
  );

  return (
    <div className="container">
      <div className="row-between" style={{ marginBottom: 16 }}>
        <div>
          <h1 className="h1">Record Generator</h1>
          <div className="small">
            Sube un CSV/XLSX, el backend lo guarda en S3 y genera usuarios con Google Gemini.
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        <FileUploadCard
          activeDocumentId={activeDocumentId}
          onUploaded={(docId) => setActiveDocumentId(docId)}
          processing={processing}
        />

        <div className="card">
          <div className="row-between" style={{ marginBottom: 10 }}>
            <div>
              <div style={{ fontWeight: 600 }}>Usuarios generados</div>
              <div className="small">
                Puedes buscar, filtrar, editar, desactivar o eliminar (soft delete).
              </div>
            </div>
          </div>

          <UsersTable
            query={usersQuery}
            refreshKey={processing?.status === 'COMPLETED' ? (activeDocumentId ?? undefined) : undefined}
          />
        </div>
      </div>
    </div>
  );
}
