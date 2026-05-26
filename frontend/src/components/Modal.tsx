import { useEffect } from 'react';

export function Modal(props: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') props.onClose();
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [props]);

  return (
    <div className="modal-overlay" onMouseDown={props.onClose} role="dialog" aria-modal="true">
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div style={{ fontWeight: 700 }}>{props.title}</div>
          <button className="button" onClick={props.onClose}>
            Cerrar
          </button>
        </div>
        <div style={{ display: 'grid', gap: 10 }}>{props.children}</div>
        {props.footer && <div style={{ marginTop: 12 }}>{props.footer}</div>}
      </div>
    </div>
  );
}
