import { useMemo, useState } from 'react';
import type { Gender, UpdateUserInput, UserDto, UserStatus, UsersListQuery } from '../types/user.types';
import { useUsers } from '../hooks/useUsers';
import { activateUser, deactivateUser, softDeleteUser, updateUser } from '../services/users.api';
import { Modal } from '@/components/Modal';

function statusLabel(status: UserStatus): string {
  switch (status) {
    case 'ACTIVE':
      return 'Activo';
    case 'INACTIVE':
      return 'Inactivo';
    case 'DELETED':
      return 'Eliminado';
  }
}

function genderLabel(gender: Gender): string {
  switch (gender) {
    case 'MALE':
      return 'Masculino';
    case 'FEMALE':
      return 'Femenino';
    case 'OTHER':
      return 'Otro';
    case 'UNSPECIFIED':
      return 'No especificado';
  }
}

export function UsersTable(props: { query: UsersListQuery; refreshKey?: string }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<UserStatus | ''>('');
  const [selected, setSelected] = useState<UserDto | null>(null);
  const [editing, setEditing] = useState<UserDto | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveQuery = useMemo<UsersListQuery>(
    () => ({
      ...props.query,
      search,
      status: status || undefined,
      page: 1,
      limit: 50,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    }),
    [props.query, search, status]
  );

  const { items, loading, meta, error: loadError } = useUsers(effectiveQuery, props.refreshKey);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error ejecutando la acción');
    } finally {
      setBusy(false);
      setSelected(null);
    }
  }

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <input
          className="input"
          placeholder="Buscar por nombre, email o teléfono"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ minWidth: 320, flex: 1 }}
        />
        <select
          className="select"
          value={status}
          onChange={(e) => setStatus(e.target.value as UserStatus | '')}
        >
          <option value="">Todos</option>
          <option value="ACTIVE">Activos</option>
          <option value="INACTIVE">Inactivos</option>
        </select>
        <div className="small">Total: {meta?.total ?? items.length}</div>
      </div>

      {(loadError || error) && (
        <div className="small" style={{ color: 'var(--danger)' }}>
          {loadError ?? error}
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Edad</th>
              <th>Género</th>
              <th>Estado</th>
              <th style={{ width: 90 }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="small">
                  Cargando...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="small">
                  No hay usuarios para mostrar.
                </td>
              </tr>
            ) : (
              items.map((u) => (
                <tr key={u.id}>
                  <td>{u.nombre}</td>
                  <td>{u.email}</td>
                  <td>{u.phone ?? '-'}</td>
                  <td>{u.age ?? '-'}</td>
                  <td>{genderLabel(u.gender)}</td>
                  <td>
                    <span className="badge">
                      <span
                        className={
                          'badge-dot ' +
                          (u.status === 'ACTIVE'
                            ? 'badge-dot-success'
                            : u.status === 'INACTIVE'
                              ? 'badge-dot-accent'
                              : 'badge-dot-danger')
                        }
                      />
                      {statusLabel(u.status)}
                    </span>
                  </td>
                  <td>
                    <button className="button" onClick={() => setSelected(u)} disabled={busy}>
                      ⋯
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <Modal
          title={`Acciones — ${selected.nombre}`}
          onClose={() => setSelected(null)}
          footer={
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button className="button" onClick={() => setSelected(null)}>
                Cancelar
              </button>
            </div>
          }
        >
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <button className="button button-primary" onClick={() => (setEditing(selected), setSelected(null))}>
              Editar
            </button>
            {selected.status === 'ACTIVE' ? (
              <button className="button" disabled={busy} onClick={() => run(() => deactivateUser(selected.id).then(() => undefined))}>
                Desactivar
              </button>
            ) : (
              <button className="button" disabled={busy} onClick={() => run(() => activateUser(selected.id).then(() => undefined))}>
                Activar
              </button>
            )}
            <button
              className="button button-danger"
              disabled={busy}
              onClick={() => {
                const ok = window.confirm('¿Eliminar usuario? Esto es un soft delete.');
                if (!ok) return;
                void run(() => softDeleteUser(selected.id).then(() => undefined));
              }}
            >
              Eliminar
            </button>
          </div>
          <div className="small">ID: {selected.id}</div>
        </Modal>
      )}

      {editing && (
        <EditUserModal
          user={editing}
          onClose={() => setEditing(null)}
          onSave={async (input) => {
            setBusy(true);
            try {
              await updateUser(editing.id, input);
              setEditing(null);
              // For simplicidad: refresco por cambio de estado local (search/status) o por refreshKey.
              // En un enterprise real, usaríamos React Query / SWR.
            } finally {
              setBusy(false);
            }
          }}
        />
      )}
    </div>
  );
}

function EditUserModal(props: {
  user: UserDto;
  onClose: () => void;
  onSave: (input: UpdateUserInput) => Promise<void>;
}) {
  const [nombre, setNombre] = useState(props.user.nombre);
  const [email, setEmail] = useState(props.user.email);
  const [phone, setPhone] = useState(props.user.phone ?? '');
  const [age, setAge] = useState(props.user.age?.toString() ?? '');
  const [gender, setGender] = useState<Gender>(props.user.gender);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSaving(true);
    setError(null);
    try {
      await props.onSave({
        nombre,
        email,
        phone: phone.trim() ? phone.trim() : null,
        age: age.trim() ? Number(age) : null,
        gender,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error guardando cambios');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={`Editar — ${props.user.nombre}`}
      onClose={props.onClose}
      footer={
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="button" onClick={props.onClose} disabled={saving}>
            Cancelar
          </button>
          <button className="button button-primary" onClick={() => void submit()} disabled={saving}>
            Guardar
          </button>
        </div>
      }
    >
      {error && (
        <div className="small" style={{ color: 'var(--danger)' }}>
          {error}
        </div>
      )}
      <label style={{ display: 'grid', gap: 6 }}>
        <span className="small">Nombre</span>
        <input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </label>
      <label style={{ display: 'grid', gap: 6 }}>
        <span className="small">Email</span>
        <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <label style={{ display: 'grid', gap: 6, flex: 1, minWidth: 200 }}>
          <span className="small">Teléfono</span>
          <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label style={{ display: 'grid', gap: 6, width: 160 }}>
          <span className="small">Edad</span>
          <input className="input" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} />
        </label>
      </div>
      <label style={{ display: 'grid', gap: 6 }}>
        <span className="small">Género</span>
        <select className="select" value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
          <option value="UNSPECIFIED">No especificado</option>
          <option value="MALE">Masculino</option>
          <option value="FEMALE">Femenino</option>
          <option value="OTHER">Otro</option>
        </select>
      </label>
    </Modal>
  );
}
