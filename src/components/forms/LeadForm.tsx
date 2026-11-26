import { useState } from 'react';

function LeadForm({ id = 'inscricao' }: { id?: string }) {
  const [form, setForm] = useState({ nome: '', email: '', whatsapp: '', graduacao: '', consentimento: false });
  const [feedback, setFeedback] = useState('');
  const [enviando, setEnviando] = useState(false);

  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? (event.target as HTMLInputElement).checked : value }));
    setFeedback('');
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEnviando(true);
    setFeedback('');
    try {
      const query = new URLSearchParams(window.location.search);
      const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].map((key) => [key, query.get(key) ?? '']));
     const response = await fetch(
  `${import.meta.env.BASE_URL}api/contatos`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', cache: 'no-store',
        body: JSON.stringify({ ...form, cursoSlug: 'live-enfermagem-urgencia-2027', pagina: window.location.href, ...utm }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Não foi possível concluir sua inscrição.');
      setForm({ nome: '', email: '', whatsapp: '', graduacao: '', consentimento: false });
      setFeedback(result.mode === 'local' ? 'Inscrição registrada! O link da transmissão está disponível nesta página.' : 'Inscrição recebida! Esperamos você na live.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Não foi possível enviar seus dados. Tente novamente.');
    } finally { setEnviando(false); }
  }

  const fieldClass = 'mt-1.5 w-full rounded-lg border border-gray-300 px-4 py-3 text-sm font-normal outline-none transition focus:border-integrado-vibrant focus:ring-2 focus:ring-integrado-vibrant/20';

  return (
    <div id={id} className="scroll-mt-24 rounded-2xl border border-integrado-lilac-light/70 bg-white p-6 text-integrado-dark shadow-2xl sm:p-8">
      <span className="text-xs font-extrabold uppercase tracking-[.16em] text-integrado-vibrant">Inscrição gratuita</span>
      <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Quero participar da live</h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-600">Deixe seus dados para registrar seu interesse na pós-graduação e na oferta especial de 2027.</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block text-sm font-semibold">Nome completo<input name="nome" autoComplete="name" required maxLength={150} value={form.nome} onChange={handleChange} placeholder="Seu nome e sobrenome" className={fieldClass} /></label>
        <label className="block text-sm font-semibold">E-mail<input name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={handleChange} placeholder="seuemail@exemplo.com" className={fieldClass} /></label>
        <label className="block text-sm font-semibold">WhatsApp<input name="whatsapp" type="tel" autoComplete="tel" required maxLength={20} value={form.whatsapp} onChange={handleChange} placeholder="(00) 00000-0000" className={fieldClass} /></label>
        <label className="block text-sm font-semibold">Qual sua situação em relação à graduação em Enfermagem?
          <select name="graduacao" required value={form.graduacao} onChange={handleChange} className={`${fieldClass} bg-white`}>
            <option value="">Selecione uma opção</option><option value="Sim">Já sou graduado(a) em Enfermagem</option><option value="Graduando">Estou cursando Enfermagem</option><option value="Não">Ainda não sou graduado(a) em Enfermagem</option>
          </select>
        </label>
        <label className="flex items-start gap-3 text-xs leading-relaxed text-gray-600"><input type="checkbox" name="consentimento" required checked={form.consentimento} onChange={handleChange} className="mt-1 accent-integrado-primary" /><span>Autorizo o Centro Universitário Integrado a entrar em contato por e-mail e WhatsApp sobre a live e a pós-graduação. Posso cancelar a qualquer momento.</span></label>
        <button type="submit" disabled={enviando} className="shimmer-button button-interactive w-full rounded-lg bg-integrado-primary px-5 py-4 font-bold text-white transition hover:bg-integrado-vibrant disabled:cursor-not-allowed disabled:opacity-60">{enviando ? 'Enviando inscrição…' : 'Reservar minha participação'}</button>
        <p className="text-center text-xs leading-relaxed text-gray-500">Seus dados serão tratados conforme a <a href="https://www.grupointegrado.br/politicas-de-privacidade" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:text-integrado-primary">Política de Privacidade</a>.</p>
        {feedback && <p role="status" aria-live="polite" className="rounded-lg bg-integrado-lavender p-4 text-sm leading-relaxed text-integrado-deep">{feedback}</p>}
      </form>
    </div>
  );
}

export default LeadForm;
