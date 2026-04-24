const plans = [
  {
    name: "Plan Launch",
    detail:
      "Landing page premium para lanzamiento comercial con copy estrategico, analitica base y formulario conectado.",
  },
  {
    name: "Plan Growth",
    detail:
      "Sistema completo con landing optimizada, automatizaciones de seguimiento y tablero de oportunidades.",
  },
  {
    name: "Plan Scale",
    detail:
      "Arquitectura avanzada con agentes de IA, flujos multi canal y soporte continuo para crecimiento sostenido.",
  },
];

const offers = [
  "Diseno visual premium orientado a conversion",
  "Desarrollo Next.js rapido, estable y escalable",
  "Integracion de CRM, WhatsApp, email y automatizaciones",
  "Agentes de IA para ventas, soporte y operaciones",
];

const process = [
  "Diagnostico estrategico del negocio y objetivos de conversion.",
  "Propuesta clara de arquitectura, diseno y automatizaciones.",
  "Produccion en sprints con entregables visibles cada semana.",
  "Medicion y mejora continua luego del lanzamiento.",
];

export default function AgencyIntroSection() {
  return (
    <section className="-mt-px bg-[#060d1c] py-24 text-slate-100 sm:py-28">
      <div className="relative mx-auto w-full max-w-[1320px] space-y-16 px-5 sm:px-7 md:px-9 lg:px-12">
        <header className="max-w-3xl space-y-5">
          <p className="font-display text-xs tracking-[0.2em] text-slate-400 uppercase">
            Estudio digital
          </p>
          <h2 className="font-display text-balance text-3xl leading-tight font-semibold sm:text-4xl md:text-5xl">
            Combinamos diseno premium y tecnologia aplicada para crear activos
            digitales que venden.
          </h2>
          <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Esta seccion aparece despues del zoom narrativo a Montevideo, y marca
            el paso a la propuesta comercial de la agencia.
          </p>
        </header>

        <section id="planes" className="space-y-6">
          <h3 className="font-display text-2xl font-semibold">Nuestros planes y servicios</h3>
          <div className="grid gap-5 md:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className="rounded-3xl border border-slate-700/70 bg-slate-900/58 p-6 backdrop-blur-sm"
              >
                <h4 className="font-display text-xl font-semibold">{plan.name}</h4>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {plan.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="ofrecemos" className="space-y-6">
          <h3 className="font-display text-2xl font-semibold">Que ofrecemos</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {offers.map((offer) => (
              <p
                key={offer}
                className="rounded-2xl border border-slate-700/70 bg-slate-900/46 px-5 py-4 text-sm leading-relaxed text-slate-300 sm:text-base"
              >
                {offer}
              </p>
            ))}
          </div>
        </section>

        <section id="quienes" className="space-y-4">
          <h3 className="font-display text-2xl font-semibold">Quienes somos</h3>
          <p className="max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Somos dos estudiantes enfocados en construir una agencia digital
            moderna. Nuestro diferencial es unir criterio de negocio, ejecucion
            tecnica y una experiencia visual cuidada de punta a punta.
          </p>
        </section>

        <section id="proceso" className="space-y-6">
          <h3 className="font-display text-2xl font-semibold">Como trabajamos</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {process.map((step) => (
              <p
                key={step}
                className="rounded-2xl border border-slate-700/70 bg-slate-900/48 px-5 py-4 text-sm leading-relaxed text-slate-300 sm:text-base"
              >
                {step}
              </p>
            ))}
          </div>
        </section>

        <section
          id="contacto"
          className="rounded-3xl border border-slate-700/75 bg-[linear-gradient(130deg,rgba(15,26,45,0.95),rgba(8,16,31,0.95))] px-7 py-10 text-slate-100 sm:px-10"
        >
          <h3 className="font-display text-3xl font-semibold">Contacto y CTA final</h3>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Si queres una landing premium o una automatizacion con IA para tu
            negocio, coordinemos una reunion y armamos una propuesta concreta.
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <a
              href="mailto:hola@orbitastudio.com"
              className="rounded-full bg-white px-7 py-3 text-sm font-semibold text-slate-900 transition-transform duration-300 hover:scale-[1.03]"
            >
              Escribir por email
            </a>
            <a
              href="#planes"
              className="rounded-full border border-white/30 bg-white/5 px-7 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-white/12"
            >
              Volver a planes
            </a>
          </div>
        </section>
      </div>
    </section>
  );
}
