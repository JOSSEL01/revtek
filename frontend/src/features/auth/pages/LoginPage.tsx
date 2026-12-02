import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Eye,
  EyeOff,
  LogIn,
  RefreshCw,
  AlertTriangle,
  ChevronLeft,
  Terminal,
  ShieldCheck,
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { authService } from '../authService';

const loginSchema = z.object({
  email: z.string().email('Correo inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});
type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const loginStore = useAuthStore();

  const [showPass, setShowPass] = useState(false);
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (isLocked && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
    if (isLocked && timeLeft === 0) {
      setIsLocked(false);
      setAttempts(0);
    }
  }, [isLocked, timeLeft]);

  const generateCaptcha = () => {
    setNum1(Math.floor(Math.random() * 10) + 1);
    setNum2(Math.floor(Math.random() * 10) + 1);
    setCaptchaInput('');
    setCaptchaError('');
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const onSubmit = async (data: LoginForm) => {
    if (isLocked || submitting) return;

    if (Number(captchaInput) !== num1 + num2) {
      setCaptchaError('El resultado del CAPTCHA es incorrecto.');
      generateCaptcha();
      return;
    }

    setSubmitting(true);
    try {
      const user = await authService.login(data.email, data.password);
      loginStore.login(user, 'session-active');
      navigate(user.role === 'cliente' ? '/app/portal' : '/app/dashboard');
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Credenciales incorrectas. Revisa tu correo o contraseña.';
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      generateCaptcha();

      if (message.toLowerCase().includes('bloqueada') || newAttempts >= 3) {
        setIsLocked(true);
        setTimeLeft(30);
      } else {
        alert(`${message} Intento ${newAttempts} de 3.`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (isLocked) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#0a0a0a] p-4 font-mono overflow-x-clip">
        <div className="text-center text-white max-w-sm w-full">
          <AlertTriangle className="h-16 w-16 sm:h-20 sm:w-20 text-[#ff0055] mx-auto mb-4" />
          <h1 className="text-2xl sm:text-3xl font-light mb-2 text-white">
            ACCESS_DENIED
          </h1>
          <p className="text-slate-400 text-sm mb-6 sm:mb-8">
            Too many failed attempts.
          </p>
          <div className="text-5xl sm:text-6xl font-thin mb-3 text-[#ff0055]">
            {timeLeft}
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            seconds remaining...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh relative flex flex-col items-center justify-center font-mono overflow-x-clip bg-[#0a0a0a] px-4 py-16 sm:p-6">
      <Link
        to="/"
        className="absolute top-4 left-4 sm:top-6 sm:left-6 text-xs sm:text-sm text-[#00ff9d] hover:text-white flex items-center z-20 transition-opacity py-1.5"
      >
        <ChevronLeft size={18} className="mr-1 shrink-0" /> cd ..
      </Link>

      <div className="relative z-10 w-full max-w-sm flex flex-col items-center min-w-0">
        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#121212] border border-[#2a2a2a] rounded-xl flex items-center justify-center mb-5 sm:mb-6 shadow-2xl">
          <Terminal
            size={40}
            className="text-[#00ff9d] sm:w-12 sm:h-12"
            strokeWidth={1.5}
          />
        </div>

        <h1 className="text-lg sm:text-2xl text-white mb-1.5 sm:mb-2 font-bold text-center break-words max-w-full">
          user@revtek:~# ./login.sh
        </h1>
        <p className="text-slate-500 text-xs mb-6 sm:mb-8 text-center">
          Please enter your credentials to continue.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
          <div>
            <label className="block text-xs text-[#00ff9d] mb-1">EMAIL:</label>
            <input
              type="email"
              placeholder="admin@revtek.com"
              className="w-full min-w-0 min-h-[42px] bg-[#121212] border border-[#2a2a2a] px-3.5 py-2 text-white outline-none focus:border-[#00ff9d] transition-all rounded text-sm"
              {...register('email')}
            />
            {errors.email && (
              <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs text-[#00ff9d] mb-1">
              PASSWORD:
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                className="w-full min-w-0 min-h-[42px] bg-[#121212] border border-[#2a2a2a] px-3.5 py-2 text-white outline-none focus:border-[#00ff9d] transition-all rounded pr-10 text-sm"
                {...register('password')}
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
            {errors.password && (
              <p className="text-red-400 text-xs mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          <div className="bg-[#121212] p-3.5 sm:p-4 rounded border border-[#2a2a2a] mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[#00ff9d] text-xs flex items-center gap-1">
                <ShieldCheck size={12} /> CAPTCHA_VERIFY:
              </span>
              <button
                type="button"
                onClick={generateCaptcha}
                className="p-1.5 text-slate-400 hover:text-white"
                aria-label="Generar nuevo CAPTCHA"
              >
                <RefreshCw size={13} />
              </button>
            </div>
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="text-white font-mono bg-[#1a1a1a] px-3 py-1.5 rounded border border-[#2a2a2a] select-none text-sm shrink-0">
                {num1} + {num2} =
              </span>
              <input
                type="number"
                placeholder="?"
                className="w-20 min-w-0 min-h-[38px] bg-[#1a1a1a] border border-[#2a2a2a] text-white text-center outline-none focus:border-[#00ff9d] rounded py-1 text-sm"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
              />
            </div>
            {captchaError && (
              <p className="text-red-400 text-xs mt-2">{captchaError}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full mt-6 disabled:opacity-50"
          >
            <LogIn className="h-4 w-4 shrink-0" />{' '}
            {submitting ? 'EXECUTING...' : 'EXECUTE'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-500 flex flex-col gap-2.5">
          <Link
            to="/forgot-password"
            className="hover:text-[#00ff9d] transition-colors py-0.5"
          >
            # forgot_password?
          </Link>
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            <span># no account?</span>
            <Link
              to="/register"
              className="text-[#00ff9d] hover:underline py-0.5"
            >
              ./register.sh
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}