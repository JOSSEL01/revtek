import { useMemo } from 'react';

export function PasswordStrength({ password }: { password: string }) {
  const strength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: 'bg-[#2a2a2a]' };
    
    let score = 0;
    if (password.length > 7) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) return { score: 1, label: 'Débil', color: 'bg-red-500' };
    if (score === 2 || score === 3) return { score: 2, label: 'Intermedio', color: 'bg-amber-400' };
    return { score: 3, label: 'Fuerte', color: 'bg-[#00ff9d]' };
  }, [password]);

  if (!password) return null;

  return (
    <div className="mt-2 font-mono">
      <div className="flex justify-between items-center gap-2 mb-1.5">
        <span className="text-[11px] sm:text-xs text-slate-400">Seguridad de la contraseña:</span>
        <span className={`text-[11px] sm:text-xs font-bold shrink-0 ${
          strength.score === 1 ? 'text-red-400' : 
          strength.score === 2 ? 'text-amber-400' : 'text-[#00ff9d]'
        }`}>
          {strength.label}
        </span>
      </div>
      <div className="flex gap-1.5 h-1.5 w-full">
        <div className={`flex-1 rounded-full transition-colors ${strength.score >= 1 ? strength.color : 'bg-[#2a2a2a]'}`} />
        <div className={`flex-1 rounded-full transition-colors ${strength.score >= 2 ? strength.color : 'bg-[#2a2a2a]'}`} />
        <div className={`flex-1 rounded-full transition-colors ${strength.score >= 3 ? strength.color : 'bg-[#2a2a2a]'}`} />
      </div>
    </div>
  );
}