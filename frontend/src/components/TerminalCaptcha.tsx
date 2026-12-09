import { useEffect, useRef, useState, useCallback } from 'react';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import { api } from '../api/api';

interface TerminalCaptchaProps {
  value: string;
  onChange: (value: string) => void;
  onTokenChange: (token: string) => void;
  refreshSignal?: number;
  error?: string;
}

export const TerminalCaptcha = ({
  value,
  onChange,
  onTokenChange,
  refreshSignal = 0,
  error,
}: TerminalCaptchaProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onChangeRef = useRef(onChange);
  const onTokenChangeRef = useRef(onTokenChange);

  const [question, setQuestion] = useState('...');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
    onTokenChangeRef.current = onTokenChange;
  }, [onChange, onTokenChange]);

  const drawCanvas = useCallback((text: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#161616';
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle =
        i % 2 === 0 ? 'rgba(0, 255, 157, 0.22)' : 'rgba(0, 184, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.lineTo(Math.random() * width, Math.random() * height);
      ctx.stroke();
    }

    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
    }

    ctx.font = 'bold 16px monospace';
    ctx.textBaseline = 'middle';
    const chars = text.split('');
    const startX = 12;
    const stepX = Math.min(13, (width - 24) / Math.max(chars.length, 1));

    chars.forEach((ch, idx) => {
      ctx.save();
      const x = startX + idx * stepX;
      const y = height / 2 + (Math.random() * 4 - 2);
      const angle = (Math.random() - 0.5) * 0.25;
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = ch === '?' ? '#00ff9d' : '#f8fafc';
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
  }, []);

  const loadCaptcha = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ pregunta: string; captchaToken: string }>(
        '/auth/captcha',
      );
      setQuestion(res.pregunta);
      onTokenChangeRef.current(res.captchaToken);
      onChangeRef.current('');
    } catch {
      setQuestion('Error');
      onTokenChangeRef.current('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCaptcha();
  }, [loadCaptcha, refreshSignal]);

  useEffect(() => {
    drawCanvas(loading ? '...' : question);
  }, [question, loading, drawCanvas]);

  return (
    <div className="bg-[#121212] p-3.5 sm:p-4 rounded border border-[#2a2a2a]">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[#00ff9d] text-xs flex items-center gap-1">
          <ShieldCheck size={12} /> CAPTCHA_VERIFY:
        </span>
        <button
          type="button"
          onClick={() => void loadCaptcha()}
          disabled={loading}
          className="p-1.5 text-slate-400 hover:text-white disabled:opacity-50"
          aria-label="Generar nuevo CAPTCHA"
          title="Generar nuevo CAPTCHA"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <canvas
          ref={canvasRef}
          width={142}
          height={38}
          className="rounded border border-[#2a2a2a] shrink-0 select-none"
          aria-label="Reto de seguridad"
        />
        <input
          type="text"
          inputMode="numeric"
          placeholder="?"
          className="w-24 min-w-0 min-h-[38px] bg-[#1a1a1a] border border-[#2a2a2a] text-white text-center outline-none focus:border-[#00ff9d] rounded py-1 text-sm font-mono"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>

      {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
    </div>
  );
};