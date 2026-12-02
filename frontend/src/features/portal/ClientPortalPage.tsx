import { useEffect, useState, type FormEvent } from 'react';
import { Globe, Send, CheckCircle2, Clock, Laptop } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export interface RemoteRequestItem {
  id: string;
  name: string;
  email: string;
  country: string;
  deviceType: string;
  summary: string;
  createdAt: string;
  status: 'Pendiente' | 'En revisión';
}

const REMOTE_REQUESTS_KEY = 'revtek-remote-requests';

export function getRemoteRequests(): RemoteRequestItem[] {
  const raw = localStorage.getItem(REMOTE_REQUESTS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveRemoteRequest(
  item: Omit<RemoteRequestItem, 'id' | 'createdAt' | 'status'>,
): RemoteRequestItem {
  const current = getRemoteRequests();
  const newItem: RemoteRequestItem = {
    ...item,
    id: crypto.randomUUID(),
    createdAt: new Date().toLocaleString(),
    status: 'Pendiente',
  };
  localStorage.setItem(REMOTE_REQUESTS_KEY, JSON.stringify([newItem, ...current]));
  return newItem;
}

export function ClientPortalPage() {
  const { user } = useAuthStore();
  const [requests, setRequests] = useState<RemoteRequestItem[]>([]);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [form, setForm] = useState({
    country: '',
    deviceType: 'Laptop',
    summary: '',
  });

  useEffect(() => {
    if (!user?.email) return;
    const mine = getRemoteRequests().filter(
      (r) => r.email.toLowerCase() === user.email.toLowerCase(),
    );
    setRequests(mine);
  }, [user?.email]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;

    const created = saveRemoteRequest({
      name: user.fullName || 'Cliente',
      email: user.email.toLowerCase(),
      country: form.country.trim() || 'Remoto / Internacional',
      deviceType: form.deviceType,
      summary: form.summary.trim(),
    });

    setRequests((prev) => [created, ...prev]);
    setForm({ country: '', deviceType: 'Laptop', summary: '' });
    setSubmittedMsg('Tu consulta remota fue registrada.');
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2a2a2a] pb-4 mb-5">
          <div className="min-w-0">
            <p className="text-xs text-[#00b8ff] font-bold uppercase tracking-wider">
              // Portal de Usuario Externo / Remoto
            </p>
            <h1 className="text-lg sm:text-2xl font-bold text-white mt-1 truncate">
              Hola, {user?.fullName || 'Usuario'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 font-sans mt-1">
              Aquí puedes enviar consultas o seguimiento a distancia sin llenar
              fichas presenciales extensas.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30 shrink-0 self-start sm:self-center">
            <Globe size={14} /> Cuenta @gmail.com
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">País / Ciudad</label>
              <input
                className="input-field"
                placeholder="Ej. Bolivia, Perú, Remoto"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>

            <div>
              <label className="form-label">Tipo de Equipo</label>
              <select
                className="input-field"
                value={form.deviceType}
                onChange={(e) =>
                  setForm({ ...form, deviceType: e.target.value })
                }
              >
                <option value="Laptop">Laptop</option>
                <option value="PC">PC de Escritorio</option>
                <option value="Celular">Celular</option>
                <option value="Tablet">Tablet</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Consulta o detalle del equipo</label>
            <textarea
              required
              rows={3}
              className="input-field min-h-[84px]"
              placeholder="Describe brevemente qué necesitas consultar o reportar..."
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </div>

          {submittedMsg && (
            <div className="p-3 rounded bg-emerald-500/10 border border-emerald-500/30 text-xs text-[#00ff9d] flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{submittedMsg}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" className="btn-primary w-full sm:w-auto">
              <Send size={15} /> Registrar consulta
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 className="text-base sm:text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Clock size={18} className="text-[#00b8ff] shrink-0" /> Mis consultas
          enviadas
        </h2>

        {requests.length === 0 ? (
          <p className="text-xs sm:text-sm text-slate-400 font-sans">
            Aún no registraste consultas desde esta cuenta.
          </p>
        ) : (
          <div className="space-y-3">
            {requests.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded bg-[#1a1a1a] border border-[#2a2a2a] flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="inline-flex items-center gap-1 text-[#00ff9d] font-bold">
                      <Laptop size={13} /> {item.deviceType}
                    </span>
                    <span className="text-slate-400">• {item.country}</span>
                    <span className="text-slate-500">• {item.createdAt}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 font-sans break-words">
                    {item.summary}
                  </p>
                </div>

                <span className="text-xs px-2.5 py-1 rounded bg-[#00b8ff]/10 text-[#00b8ff] border border-[#00b8ff]/30 shrink-0 self-start sm:self-center">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}