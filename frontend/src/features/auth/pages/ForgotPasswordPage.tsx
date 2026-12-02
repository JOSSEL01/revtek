import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, ArrowLeft, Mail } from 'lucide-react';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) setSent(true);
  };

  return (
    <div className="flex min-h-dvh w-full items-center justify-center p-3 sm:p-6 bg-[#0a0a0a] font-mono overflow-x-clip">
      <div className="w-full max-w-md bg-[#121212] p-5 sm:p-8 rounded-lg shadow-2xl border border-[#2a2a2a] min-w-0">
        
        <div className="text-center mb-6 sm:mb-8">
          <div className="mx-auto w-12 h-12 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl flex items-center justify-center mb-4">
            <KeyRound className="h-6 w-6 text-[#00ff9d]" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Recuperar Contraseña</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">Te enviaremos un enlace a tu correo.</p>
        </div>

        {sent ? (
          <div className="text-center space-y-4">
            <div className="p-4 bg-emerald-500/10 text-emerald-300 rounded-lg text-xs sm:text-sm border border-emerald-500/30 break-words">
              <Mail className="h-6 w-6 mx-auto mb-2 text-[#00ff9d]" />
              Se ha enviado un enlace de recuperación simulado a <strong className="text-white">{email}</strong>.
            </div>
            <Link to="/login" className="btn-secondary w-full">Volver al Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Correo electrónico</label>
              <input 
                type="email" 
                className="input-field" 
                placeholder="tu@correo.com" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full">Enviar enlace</button>
          </form>
        )}

        {!sent && (
          <div className="mt-6 text-center">
            <Link to="/login" className="text-xs sm:text-sm text-slate-400 hover:text-[#00ff9d] inline-flex items-center justify-center gap-1.5 transition font-medium py-1">
              <ArrowLeft className="h-4 w-4 shrink-0" /> Volver al login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}