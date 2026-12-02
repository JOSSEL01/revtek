import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  UserPlus,
  ArrowLeft,
  Terminal,
  ShieldAlert,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react';
import { PasswordStrength } from '../../../components/PasswordStrength';
import { authService } from '../authService';

const registerSchema = z
  .object({
    fullName: z.string().min(3, 'El nombre es muy corto'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Correo inválido')
      .refine((val) => /^[^\s@]+@gmail\.com$/i.test(val), {
        message: 'Solo se permiten correos @gmail.com',
      }),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const [passwordValue, setPasswordValue] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await authService.register({
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
      });
      alert('¡Usuario registrado con éxito! Ahora puedes iniciar sesión.');
      navigate('/login');
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'No se pudo registrar el usuario';
      alert(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex bg-[#0a0a0a] font-mono text-slate-300 overflow-x-clip">
      {/* Panel Lateral Izquierdo */}
      <div className="hidden lg:flex flex-col w-1/3 shrink-0 bg-[#121212] border-r border-[#2a2a2a] p-10 xl:p-12 justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 text-xl font-bold text-white mb-12">
            <Terminal size={28} className="text-[#00ff9d] shrink-0" /> REVTEK.SYS
          </div>
          <h2 className="text-3xl font-light text-white mb-4 leading-tight">
            Nueva
            <br />
            Instalación
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs font-sans">
            Configurando un nuevo entorno de usuario. Registra tu cuenta
            utilizando un correo @gmail.com.
          </p>
        </div>

        <div className="relative z-10 text-xs text-slate-500 font-mono space-y-1">
          <p className="text-[#00ff9d]">[OK] Cargando módulos...</p>
          <p className="text-[#00ff9d]">[OK] Entorno gráfico listo.</p>
          <p className="text-[#00ff9d]">
            [OK] Servicio de autenticación en línea.
          </p>
          <p className="animate-pulse text-[#00b8ff]">
            _ Esperando datos del usuario...
          </p>
        </div>
      </div>

      {/* Área del Formulario */}
      <div className="w-full lg:w-2/3 flex flex-col justify-center items-center px-4 py-6 sm:p-6 md:p-10 relative min-w-0">
        <div className="w-full max-w-md flex justify-end mb-4">
          <Link
            to="/login"
            className="text-slate-400 hover:text-[#00ff9d] flex items-center text-xs sm:text-sm transition-colors py-1"
          >
            <ArrowLeft size={16} className="mr-1.5 shrink-0" /> cd ../login
          </Link>
        </div>

        <div className="w-full max-w-md bg-[#121212] p-5 sm:p-8 rounded-lg shadow-2xl border border-[#2a2a2a] min-w-0">
          <div className="mb-6 sm:mb-8 border-b border-[#2a2a2a] pb-4">
            <h1 className="text-lg sm:text-xl text-white font-bold flex items-center gap-2">
              <UserPlus size={20} className="text-[#00ff9d] shrink-0" />{' '}
              ./register.sh
            </h1>
            <p className="text-xs text-slate-400 mt-2">
              Complete el formulario con un correo @gmail.com para crear su
              cuenta.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 sm:space-y-5"
          >
            <div>
              <label className="block text-xs font-bold text-[#00ff9d] mb-1.5 uppercase">
                Nombre Completo
              </label>
              <input
                type="text"
                className="w-full min-w-0 min-h-[42px] bg-[#1a1a1a] border border-[#2a2a2a] text-white px-3.5 py-2.5 rounded focus:border-[#00ff9d] outline-none transition-all font-sans text-sm"
                placeholder="Ej. Juan Pérez"
                {...register('fullName')}
              />
              {errors.fullName && (
                <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                  <ShieldAlert size={12} className="shrink-0" />{' '}
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#00ff9d] mb-1.5 uppercase">
                Correo Electrónico (@gmail.com)
              </label>
              <input
                type="email"
                className="w-full min-w-0 min-h-[42px] bg-[#1a1a1a] border border-[#2a2a2a] text-white px-3.5 py-2.5 rounded focus:border-[#00ff9d] outline-none transition-all font-sans text-sm"
                placeholder="tuusuario@gmail.com"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                  <ShieldAlert size={12} className="shrink-0" />{' '}
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#00ff9d] mb-1.5 uppercase">
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="w-full min-w-0 min-h-[42px] bg-[#1a1a1a] border border-[#2a2a2a] text-white px-3.5 py-2.5 rounded focus:border-[#00ff9d] outline-none transition-all font-sans text-sm pr-10"
                  placeholder="••••••••"
                  {...register('password', {
                    onChange: (e) => setPasswordValue(e.target.value),
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="p-2 absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#00ff9d]"
                  aria-label="Mostrar u ocultar contraseña"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <PasswordStrength password={passwordValue} />
              {errors.password && (
                <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                  <ShieldAlert size={12} className="shrink-0" />{' '}
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#00ff9d] mb-1.5 uppercase">
                Confirmar Contraseña
              </label>
              <input
                type="password"
                className="w-full min-w-0 min-h-[42px] bg-[#1a1a1a] border border-[#2a2a2a] text-white px-3.5 py-2.5 rounded focus:border-[#00ff9d] outline-none transition-all font-sans text-sm"
                placeholder="••••••••"
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                  <ShieldAlert size={12} className="shrink-0" />{' '}
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full mt-6 sm:mt-8 disabled:opacity-50"
            >
              <CheckCircle2 size={18} className="shrink-0" />{' '}
              {submitting ? 'CREANDO...' : 'CREAR CUENTA'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}