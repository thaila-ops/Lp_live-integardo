import { useEffect, useState } from 'react';
import { ArrowDown, CalendarDays, Check, Clock3, Video, X } from 'lucide-react';
import logo from './assets/logoIntegrado.png';
import logoPos from './assets/PosIntegrado.png';
import HeroBanner from './assets/live-urgencia-banner.png';
import RoneyPhoto from './assets/roney-nogueira.jpeg';
import LeadForm from './components/forms/LeadForm';

const meetLink = 'https://meet.google.com/hno-mscv-bhq';

const topics = [
  { number: '01', title: 'Os desafios da urgência e emergência', text: 'Entenda os desafios de atuar em situações críticas e tomar decisões rápidas.' },
  { number: '02', title: 'O preparo que faz a diferença', text: 'Descubra quais conhecimentos e competências fazem diferença na atuação profissional.' },
  { number: '03', title: 'Da teoria à prática profissional', text: 'Conheça as possibilidades de vivenciar o aprendizado e desenvolver segurança na prática.' },
  { number: '04', title: 'Experiências e próximos passos', text: 'Ouça quem já está na formação, converse com a coordenação e esclareça suas dúvidas.' },
];

function App() {
  const [registrationOpen, setRegistrationOpen] = useState(false);

  function openRegistration(event?: React.MouseEvent<HTMLAnchorElement>) {
    event?.preventDefault();
    setRegistrationOpen(true);
  }

  function closeRegistration() {
    setRegistrationOpen(false);
  }

  useEffect(() => {
    if (!registrationOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRegistration();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [registrationOpen]);

  return (
    <div className="min-h-screen bg-white text-integrado-black">
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-3 sm:px-8">
          <a href="#inicio" aria-label="Integrado — início" className="shrink-0">
            <img src={logo} alt="Centro Universitário Integrado" className="h-10 w-auto object-contain" />
          </a>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Navegação principal">
            <a className="text-sm font-semibold text-gray-700 transition hover:text-integrado-vibrant" href="#sobre">A live</a>
            <a className="text-sm font-semibold text-gray-700 transition hover:text-integrado-vibrant" href="#programacao">O que vamos conversar</a>
            <a onClick={openRegistration} className="rounded-lg bg-integrado-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-integrado-vibrant" href="#inscricao">Quero participar</a>
          </nav>
          <a onClick={openRegistration} className="rounded-lg bg-integrado-primary px-4 py-2.5 text-sm font-bold text-white md:hidden" href="#inscricao">Inscreva-se</a>
        </div>
      </header>

      <main>
        <section id="inicio" className="ambient-pulse relative isolate overflow-hidden bg-integrado-deep text-white">
          <div className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: `url(${HeroBanner})` }} />
          <div className="pointer-events-none absolute inset-0 -z-10" style={{ background: 'linear-gradient(90deg, rgba(34,10,68,.96) 0%, rgba(64,0,114,.88) 30%, rgba(75,14,143,.68) 54%, rgba(89,18,172,.35) 78%, rgba(34,10,68,.20) 100%), linear-gradient(0deg, rgba(34,10,68,.45), transparent 65%)', backdropFilter: 'blur(2px)' }} />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
            <div className="space-y-6 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-integrado-vibrant px-4 py-2 text-xs font-extrabold uppercase tracking-[.14em] text-white"><Video size={15} /> Encontro online e ao vivo</span>
              <p className="text-sm font-bold uppercase tracking-[.16em] text-integrado-lilac-intense">Live Urgência e Emergência · Oferta especial 2027</p>
              <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Quando a vida exige decisões rápidas, <span className="text-integrado-lilac-intense">o preparo faz a diferença.</span></h1>
              <div className="flex max-w-2xl items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 shadow-lg backdrop-blur-md sm:gap-5 sm:p-5">
                <img src={RoneyPhoto} alt="Dr. Roney Nogueira" className="h-20 w-20 shrink-0 rounded-full border-[3px] border-integrado-lilac-intense object-cover object-[center_28%] shadow-md sm:h-28 sm:w-28" />
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-[.16em] text-integrado-lilac-intense sm:text-xs">Convidado da live</span>
                  <h2 className="mt-1 text-xl font-extrabold leading-tight text-white sm:text-2xl">Dr. Roney Nogueira</h2>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-white/85 sm:text-sm">Enfermeiro especialista em Urgência e Emergência<br className="hidden sm:block" /> Mestre e Doutor em Promoção da Saúde</p>
                </div>
              </div>
              <p className="max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">Ao vivo com o Cordenador da Pós o Dr. Roney Nogueira. Conheça a metodologia, os planos de estágio e uma oferta especial para 2027.</p>
              <div className="grid max-w-xl gap-3 pt-2 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm"><CalendarDays className="shrink-0 text-integrado-lilac-intense" size={22} /><div><span className="block text-xs text-white/65">QUINTA-FEIRA</span><strong className="mt-1 block">10 de dezembro de 2026</strong></div></div>
                <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm"><Clock3 className="shrink-0 text-integrado-lilac-intense" size={22} /><div><span className="block text-xs text-white/65">HORÁRIO DE BRASÍLIA</span><strong className="mt-1 block">19h30 às 20h30</strong></div></div>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm text-white/75"><span className="inline-flex items-center gap-2"><Check size={16} className="text-integrado-lilac-intense" /> Online pelo Google Meet</span><span className="inline-flex items-center gap-2"></span></div>
            </div>

            <div className="lg:col-span-5"><LeadForm id="inscricao" /></div>
          </div>
        </section>

        <section id="sobre" className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:py-20">
          <div><span className="inline-block rounded-full bg-integrado-lavender px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-integrado-primary">Uma hora para conhecer de perto</span><h2 className="mt-5 text-3xl font-extrabold leading-tight text-integrado-deep sm:text-4xl">QUANDO CADA SEGUNDO IMPORTA Estar preparado transforma a maneira de agir</h2></div>
          <div className="rounded-2xl border border-integrado-lilac-light bg-white p-6 shadow-lg sm:p-8"><p className="text-lg leading-relaxed text-gray-700">Na urgência e emergência, cada decisão pode mudar o rumo de uma situação. Mais do que agir rapidamente, é preciso ter conhecimento, segurança e capacidade para tomar decisões assertivas mesmo diante de cenários imprevisíveis. uma conversa sobre os desafios da atuação profissional, a importância do preparo e o que faz a diferença quando cada segundo conta.</p><p className="mt-4 font-semibold text-integrado-primary">Participe dessa conversa ao vivo </p><a onClick={openRegistration} href="#inscricao" className="mt-6 inline-flex items-center gap-2 font-bold text-integrado-vibrant hover:underline">Reserve sua participação <ArrowDown size={17} /></a></div>
        </section>

        <section id="programacao" className="bg-integrado-lavender/65 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl"><span className="text-xs font-extrabold uppercase tracking-[.16em] text-integrado-vibrant">Na conversa ao vivo</span><h2 className="mt-3 text-3xl font-extrabold text-integrado-deep sm:text-4xl">O que você vai encontrar na live</h2></div>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{topics.map((topic) => <article key={topic.number} className="card-hover relative overflow-hidden rounded-2xl border border-integrado-lilac-light bg-white p-6 shadow-sm"><span className="text-sm font-extrabold tracking-wider text-integrado-vibrant">{topic.number}</span><h3 className="mt-5 text-xl font-bold text-integrado-deep">{topic.title}</h3><p className="mt-3 text-sm leading-relaxed text-gray-600">{topic.text}</p><div className="absolute bottom-0 left-0 h-1 w-full bg-integrado-vibrant" /></article>)}</div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-integrado-deep px-5 py-14 text-white sm:px-8 lg:py-16">
          <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-integrado-vibrant/40 blur-3xl" />
          <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 md:flex-row md:items-center"><div className="max-w-2xl"><span className="text-xs font-extrabold uppercase tracking-[.16em] text-integrado-lilac-intense">Oferta para 2027</span><h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Participe ao vivo e conheça as condições especiais.</h2><p className="mt-3 text-white/75">A equipe apresentará os detalhes da oferta durante a transmissão.</p></div><a onClick={openRegistration} href="#inscricao" className="shimmer-button button-interactive shrink-0 rounded-lg bg-integrado-vibrant px-7 py-4 font-bold text-white shadow-lg transition hover:bg-integrado-lilac-intense">Quero participar</a></div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-14 text-center sm:px-8 lg:py-16"><p className="text-sm font-bold uppercase tracking-[.14em] text-integrado-vibrant">Já tem o link da transmissão? Sim! Salve na sua agenda</p><h2 className="mt-3 text-2xl font-extrabold text-integrado-deep">Entre na live pelo Google Meet</h2><p className="mt-2 text-gray-600">Quinta-feira, 10 de dezembro · 19h30 · Horário de São Paulo</p><a href={meetLink} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-lg border-2 border-integrado-primary px-6 py-3.5 font-bold text-integrado-primary transition hover:bg-integrado-primary hover:text-white"><Video size={18} /> Acessar a videochamada</a></section>
      </main>

      {registrationOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#16042f]/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) closeRegistration(); }}>
          <div role="dialog" aria-modal="true" aria-label="Formulário de inscrição na live" className="relative my-auto max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl shadow-2xl">
            <button type="button" onClick={closeRegistration} aria-label="Fechar formulário" className="absolute right-3 top-3 z-10 rounded-full bg-integrado-lavender p-2 text-integrado-deep transition hover:bg-integrado-lilac-light"><X size={20} /></button>
            <LeadForm id="inscricao-modal" />
          </div>
        </div>
      )}

      <footer className="bg-[#1b0738] px-5 py-8 text-center text-sm text-white/65">
        <img src={logoPos} alt="Pós-Graduação Integrado" className="mx-auto mb-5 h-12 w-auto object-contain" />
        <p>Centro Universitário Integrado · Pós-graduação em Enfermagem</p>
        <p className="mt-2">© 2026 · Todos os direitos reservados</p>
      </footer>
    </div>
  );
}

export default App;
