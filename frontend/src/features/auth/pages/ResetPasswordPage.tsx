import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { api } from '../../../api/api';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [mensajeOk, setMensajeOk] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMsg('El enlace no contiene un token válido.');
      return;
    }
    if (nuevaPassword !== confirmarPassword) {
      setErrorMsg('Las contraseñas no coinciden.');
      return;
    }
    if (submitting) return;

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await api.post<{ mensaje?: string }>('/auth/restablecer-password', {
        token,
        nuevaPassword,
      });
      setMensajeOk(res?.mensaje || 'Contraseña actualizada correctamente.');
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No se pudo restablecer la contraseña.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh w-full items-center justify-center p-3 sm:p-6 bg-[#0a0a0a] font-mono overflow-x-clip">
      <div className="w-full max-w-md bg-[#121212] p-5 sm:p-8 rounded-lg shadow-2xl border border-[#2a2a2a] min-w-0">
        <div className="text-center mb-6 sm:mb-8">
          <div className="mx-auto w-12 h-12 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl flex items-center justify-center mb-4">
            <KeyRound className="h-6 w-6 text-[#00ff9d]" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Nueva Contraseña
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Define tu nueva contraseña (mínimo 8 caracteres, mayúscula, minúscula y número).
          </p>
        </div>

        {mensajeOk ? (
          <div className="text-center space-y-4">
            <div className="p-4 bg-emerald-500/10 text-emerald-300 rounded-lg text-xs sm:text-sm border border-emerald-500/30 break-words">
              <CheckCircle2 className="h-6 w-6 mx-auto mb-2 text-[#00ff9d]" />
              {mensajeOk}
            </div>
            <Link to="/login" className="btn-primary w-full">
              Ir al Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Nueva contraseña</label>
              <input
                type="password"
                minLength={8}
                className="input-field"
                placeholder="Ej. NuevaClave123"
                value={nuevaPassword}
                onChange={(e) => setNuevaPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="form-label">Confirmar nueva contraseña</label>
              <input
                type="password"
                minLength={8}
                className="input-field"
                placeholder="Repite la contraseña"
                value={confirmarPassword}
                onChange={(e) => setConfirmarPassword(e.target.value)}
                required
              />
            </div>
            {errorMsg && (
              <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/30 rounded p-2.5">
                {errorMsg}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full disabled:opacity-50"
            >
              {submitting ? 'Guardando...' : 'Actualizar contraseña'}
            </button>
          </form>
        )}

        {!mensajeOk && (
          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="text-xs sm:text-sm text-slate-400 hover:text-[#00ff9d] inline-flex items-center justify-center gap-1.5 transition font-medium py-1"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" /> Volver al login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}