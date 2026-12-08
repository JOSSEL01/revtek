import { useState } from 'react';
import { Bot, Send, X, Terminal } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

export function AiAgentWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'Hola, soy Revtek AI. Consúltame diagnósticos técnicos, compatibilidad o el estado actual del taller.',
    },
  ]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');
      const res = await fetch(`${apiUrl}/ai-agent/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensaje: userMsg }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.respuesta || data.message || 'Sin respuesta del agente.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Error de conexión con el servidor Revtek AI.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 font-mono">
      {open ? (
        <div className="w-80 sm:w-96 bg-zinc-950 border border-emerald-500/40 rounded-lg shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-zinc-900 px-3 py-2 border-b border-emerald-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
              <Terminal className="w-4 h-4" />
              <span>revtek-ai@assistant:~$</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-zinc-400 hover:text-white"
              aria-label="Cerrar asistente"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 h-72 overflow-y-auto space-y-2 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-2 rounded ${
                  m.role === 'user'
                    ? 'bg-emerald-950/60 border border-emerald-500/30 text-emerald-100 ml-6'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-200 mr-6 whitespace-pre-wrap'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="text-emerald-400 animate-pulse">Analizando consulta...</div>
            )}
          </div>

          <form onSubmit={sendMessage} className="p-2 border-t border-zinc-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: Laptop se apaga por temperatura..."
              className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-2 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-black font-semibold px-3 py-1.5 rounded text-xs flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-500 text-black font-bold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 text-sm"
        >
          <Bot className="w-4 h-4" />
          <span>Revtek AI</span>
        </button>
      )}
    </div>
  );
}