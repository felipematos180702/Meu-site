import { Monitor, Briefcase, Zap, Target, Smartphone } from 'lucide-react';

const services = [
  {
    title: 'Páginas de vendas',
    description: 'Um design exclusivo para o seu produto, focado em aumentar o numero de vendas e a experiência do seu lead.',
    icon: Zap,
  },
  {
    title: 'Páginas de captura',
    description: 'Estrutura estratégica e de alta conversão para captura de leads qualificados, cadastros e lançamentos.',
    icon: Target,
  },
  {
    title: 'Sites Institucionais',
    description: 'Uma estrutura imponente que transmite segurança, credibilidade e profissionalismo para fechar contratos de maior valor.',
    icon: Monitor,
  },
  {
    title: 'Sites link na bio',
    description: 'Página personalizada, rápida e otimizada para mobile que centraliza todos os seus links e converte seus seguidores.',
    icon: Smartphone,
  },
  {
    title: 'Catálogos e Portfólios Digitais',
    description: 'Facilite a decisão de compra do seu cliente com uma vitrine online de alto padrão.',
    icon: Briefcase,
  },
];

export default function Services() {
  return (
    <section id="servicos" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-16">
          <h2 className="text-2xl md:text-4xl font-bold text-zinc-900 mb-3 md:mb-4 tracking-tight">O que fazemos</h2>
          <p className="text-zinc-600 text-sm sm:text-base md:text-lg">
            Soluções completas de desenvolvimento e design, focadas puramente nos resultados do seu negócio.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <div
                key={index}
                className={`group p-4 md:p-8 rounded-xl md:rounded-2xl border border-zinc-100 bg-zinc-50 hover:bg-white hover:shadow-xl hover:shadow-zinc-200/40 hover:-translate-y-1 transition-all duration-300 animate-fadeIn ${
                  index === services.length - 1 ? 'col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className="w-8 h-8 md:w-12 md:h-12 rounded-lg md:rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-3 md:mb-6 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <Icon className="w-4 h-4 md:w-6 md:h-6" strokeWidth={2} />
                </div>
                <h3 className="text-sm md:text-xl font-semibold text-zinc-900 mb-1.5 md:mb-3">{service.title}</h3>
                <p className="text-zinc-500 text-xs md:text-sm leading-relaxed">{service.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
