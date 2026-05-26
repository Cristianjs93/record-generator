import { useRef, useState } from 'react';
import { uploadDocument } from '../services/documents.api';

type ProcessingState = {
  status?: string;
  progress?: number;
  recordCount?: number;
  errorMessage?: string | null;
  originalFilename?: string;
  loading?: boolean;
  error?: string | null;
};

export function FileUploadCard(props: {
  activeDocumentId: string | null;
  onUploaded: (documentId: string) => void;
  processing: ProcessingState;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  async function onSelectFile(file: File) {
    setUploading(true);
    setLocalError(null);
    try {
      const doc = await uploadDocument(file);
      props.onUploaded(doc.id);
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : 'No fue posible subir el archivo');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  const progress = props.processing.progress ?? 0;
  const status = props.processing.status;
  const hasFailed = status === 'FAILED';
  const displayError =
    localError ?? props.processing.errorMessage ?? (hasFailed ? props.processing.error : null);
  const showProgressPanel =
    uploading || props.processing.loading || Boolean(status) || Boolean(displayError);

  return (
    <div className="card">
      <div className="row-between" style={{ marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 600 }}>Carga de documento</div>
          <div className="small">Acepta CSV o Excel (XLSX/XLS). Campo multipart: <code>file</code>.</div>
        </div>

        <div className="row">
          <input
            ref={inputRef}
            type="file"
            accept={".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void onSelectFile(file);
            }}
            className="input"
            disabled={uploading}
          />
        </div>
      </div>

      {showProgressPanel && (
        <div style={{ display: 'grid', gap: 8 }}>
          <div className="row-between">
            <div className="badge">
              <span
                className={
                  'badge-dot ' +
                  (hasFailed
                    ? 'badge-dot-danger'
                    : status === 'COMPLETED'
                      ? 'badge-dot-success'
                      : 'badge-dot-accent')
                }
              />
              <span>
                {uploading
                  ? 'Subiendo...'
                  : hasFailed
                    ? 'Procesamiento fallido'
                    : status
                      ? `Estado: ${status}`
                      : props.processing.loading
                        ? 'Consultando estado...'
                        : 'Listo'}
              </span>
            </div>
            {typeof props.processing.recordCount === 'number' && status === 'COMPLETED' && (
              <div className="small">Registros: {props.processing.recordCount}</div>
            )}
          </div>

          {!hasFailed && (
            <div className="progress" aria-label="progreso">
              <div style={{ width: `${progress}%` }} />
            </div>
          )}

          {displayError && (
            <div
              className="small"
              role="alert"
              style={{
                color: 'var(--danger)',
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid rgba(255, 77, 79, 0.45)',
                background: 'rgba(255, 77, 79, 0.12)',
              }}
            >
              {displayError}
            </div>
          )}

          {props.activeDocumentId && (
            <div className="small">Documento activo: {props.activeDocumentId}</div>
          )}
        </div>
      )}
    </div>
  );
}
