import { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, MotionConfig, useScroll, useSpring } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Printer,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  MessageCircle,
} from 'lucide-react';
import {
  fetchOrcamentoBySlug,
  formatBrl,
  isProposalExpired,
  OrcamentoData,
  parseBrlToNumber,
} from '../services/orcamentos';
import { SITE_CONFIG } from '../config/siteConfig';

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Diagnóstico e Briefing',
    description:
      'Alinhamento rápido para coletar textos, identidade visual, referências e objetivos comerciais do projeto.',
  },
  {
    number: '02',
    title: 'Design UI & Conversão',
    description:
      'Criação do layout sob medida com hierarquia visual clara, leitura confortável no celular e chamadas estratégicas.',
  },
  {
    number: '03',
    title: 'Desenvolvimento e Velocidade',
    description:
      'Implementação com código limpo, carregamento rápido, SEO técnico configurado e responsividade total.',
  },
  {
    number: '04',
    title: 'Publicação e Suporte',
    description:
      'Configuração completa em domínio e hospedagem, testes finais e garantia ativa após a entrega oficial.',
  },
];

interface PlanFeature {
  lead: string;
  detail?: string;
}

interface MaintenancePlan {
  id: string;
  name: string;
  kicker: string;
  description: string;
  price: string;
  period: string;
  highlighted?: boolean;
  features: PlanFeature[];
  ctaLabel: string;
}

const MAINTENANCE_PLANS: MaintenancePlan[] = [
  {
    id: 'start',
    name: 'Start',
    kicker: 'Manutenção e Segurança',
    description:
      'Ideal para quem quer garantir alta conversão, velocidade e links sempre ativos sem se preocupar com a parte técnica.',
    price: 'R$ 149,00',
    period: '/ mês',
    ctaLabel: 'Escolher Plano Start',
    features: [
      {
        lead: 'Suporte & Manutenção Técnica:',
        detail:
          'Acompanhamento contínuo para garantir que seu site fique 100% online e sem falhas.',
      },
      {
        lead: 'Ajustes de Copy e Oferta:',
        detail:
          'Alterações rápidas em textos, preços, ofertas de bônus, datas e contadores de escassez.',
      },
      {
        lead: 'Otimização de Velocidade & Links:',
        detail:
          'Monitoramento do carregamento no celular e checagem periódica dos botões de checkout/WhatsApp.',
      },
      {
        lead: 'Relatório Mensal:',
        detail: 'Análise simples do desempenho técnico da página.',
      },
      {
        lead: 'Desconto de 30%',
        detail: 'em qualquer nova página.',
      },
    ],
  },
  {
    id: 'essencial',
    name: 'Essencial',
    kicker: 'Mais escolhido · Tráfego e Conversão',
    description:
      'Ideal para quem roda anúncios ativos e precisa de novas estruturas de captura e otimização constante de conversão.',
    price: 'R$ 197,00',
    period: '/ mês',
    highlighted: true,
    ctaLabel: 'Escolher Plano Essencial',
    features: [
      {
        lead: 'Tudo do Plano Start',
      },
      {
        lead: '+ 1 Página de Captura por trimestre:',
        detail:
          'Criação de 1 nova landing page leve focada na captura de leads (para lançamentos, minicursos ou e-books) ou reformulação total da sua LP principal a cada 3 meses.',
      },
      {
        lead: '+ Testes A/B de Conversão:',
        detail:
          'Testes contínuos em botões de CTA, chamadas do topo (headlines) e posições de elementos para aumentar as vendas.',
      },
      {
        lead: '+ Atendimento Prioritário:',
        detail: 'Ajustes e alterações aplicadas em até 24 horas úteis.',
      },
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    kicker: 'Ecossistema Completo',
    description:
      'Ideal para quem precisa de um ecossistema completo, suporte contínuo e prioridade máxima de execução.',
    price: 'R$ 397,00',
    period: '/ mês',
    ctaLabel: 'Escolher Plano Premium',
    features: [
      {
        lead: 'Tudo do Plano Essencial',
      },
      {
        lead: '+ 1 Nova Landing Page Completa a cada 2 meses:',
        detail:
          'Desenvolvimento de uma nova estrutura de vendas do zero (para novos produtos, mentorias ou relançamentos).',
      },
      {
        lead: '+ 1 Página de Captura sempre que precisar:',
        detail:
          'Estrutura leve para captação de e-mail/WhatsApp para campanhas ativas.',
      },
      {
        lead: '+ 1 Página Central "Link na Bio" (Bônus):',
        detail:
          'Você ganha um site totalmente personalizado para organizar seus links das redes sociais.',
      },
      {
        lead: '+ Suporte VIP:',
        detail:
          'Atendimento prioritário e alterações aplicadas em até 12 a 24 horas úteis.',
      },
    ],
  },
];

function getStatusPresentation(status: string, expired: boolean) {
  const normalized = status.trim().toLowerCase();

  if (normalized.includes('aprovad')) {
    return {
      label: status,
      textClass: 'text-emerald-700',
      icon: CheckCircle2,
    };
  }

  if (expired || normalized.includes('expirad') || normalized.includes('recusad')) {
    return {
      label: expired && !normalized.includes('expirad') ? 'Expirada' : status,
      textClass: 'text-amber-700',
      icon: AlertCircle,
    };
  }

  return {
    label: status || 'Pendente',
    textClass: 'text-[#2563EB]',
    icon: Clock,
  };
}

function splitWarrantyParagraphs(text: string): string[] {
  if (!text) return [];
  return text
    .replace(/\s+(?=Após os\b)/gi, '\n')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

const SCROLL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function OrcamentoPage() {
  const { slug } = useParams<{ slug: string }>();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  const [orcamento, setOrcamento] = useState<OrcamentoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [includeOptionalDomain, setIncludeOptionalDomain] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadProposal = async () => {
    if (!slug) {
      setLoading(false);
      setOrcamento(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await fetchOrcamentoBySlug(slug);
      setOrcamento(data);
      if (data) {
        const baseVal = parseBrlToNumber(data.preco_base);
        const totalVal = parseBrlToNumber(data.preco_total);
        const domainVal = parseBrlToNumber(data.dominio_opcional);
        // Default toggle to match whether preco_total already includes optional domain
        setIncludeOptionalDomain(
          domainVal > 0 ? totalVal >= baseVal + domainVal - 0.01 : false
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os dados da proposta.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    loadProposal();
  }, [slug]);

  useEffect(() => {
    const previousTitle = document.title;
    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const hadRobotsMeta = Boolean(robotsMeta);
    const previousRobots = robotsMeta?.content || '';

    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex, nofollow';

    if (orcamento) {
      document.title = `Orçamento para ${orcamento.nome_cliente} | ${SITE_CONFIG.brandName}.`;
    } else if (!loading) {
      document.title = `Proposta Comercial | ${SITE_CONFIG.brandName}.`;
    }

    return () => {
      document.title = previousTitle;
      if (robotsMeta) {
        if (hadRobotsMeta) {
          robotsMeta.content = previousRobots;
        } else {
          robotsMeta.remove();
        }
      }
    };
  }, [orcamento, loading]);

  const pricing = useMemo(() => {
    if (!orcamento) {
      return {
        base: 0,
        hosting: 0,
        domainConfig: 0,
        optionalDomain: 0,
        hasOptionalDomain: false,
        finalTotalFormatted: 'R$ 0,00',
      };
    }

    const base = parseBrlToNumber(orcamento.preco_base);
    const hosting = parseBrlToNumber(orcamento.hospedagem_configuracao);
    const domainConfig = parseBrlToNumber(orcamento.configuracao_dominio);
    const optionalDomain = parseBrlToNumber(orcamento.dominio_opcional);
    const hasOptionalDomain = optionalDomain > 0;

    const calculatedTotal =
      base + hosting + domainConfig + (includeOptionalDomain ? optionalDomain : 0);

    const finalTotalFormatted =
      base > 0 ? formatBrl(calculatedTotal) : orcamento.preco_total;

    return {
      base,
      hosting,
      domainConfig,
      optionalDomain,
      hasOptionalDomain,
      finalTotalFormatted,
    };
  }, [orcamento, includeOptionalDomain]);

  const whatsappApprovalUrl = useMemo(() => {
    if (!orcamento) {
      return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
        'Opa, Felipe! Gostaria de solicitar um orçamento personalizado.'
      )}`;
    }

    const domainNote = pricing.hasOptionalDomain
      ? includeOptionalDomain
        ? 'com registro de domínio incluso'
        : 'sem registro de domínio opcional'
      : '';

    const message = [
      `Olá, Felipe! Analisei a proposta de ${orcamento.tipo_site} para ${orcamento.nome_cliente} (${pricing.finalTotalFormatted}${domainNote ? `, ${domainNote}` : ''}) e quero avançar com o projeto.`,
    ].join(' ');

    return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }, [orcamento, pricing, includeOptionalDomain]);

  const whatsappQuestionUrl = useMemo(() => {
    const message = orcamento
      ? `Olá, Felipe! Tenho uma dúvida sobre o orçamento de ${orcamento.tipo_site} (${orcamento.nome_cliente}).`
      : 'Olá, Felipe! Gostaria de tirar uma dúvida sobre um orçamento.';

    return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }, [orcamento]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback ignored if clipboard permission is unavailable
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-white text-zinc-900 font-sans selection:bg-blue-100 selection:text-blue-900 flex flex-col">
      {/* Top Bar Contract: 3 zones (Brand - Nav Links - Primary CTA) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200/80 print:hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-16 md:h-[72px] flex items-center justify-between gap-8">
          <Link
            to="/"
            className="flex items-center text-xl md:text-2xl font-black tracking-tight whitespace-nowrap shrink-0"
          >
            <span className="bg-linear-to-r from-zinc-950 via-[#2563EB] to-zinc-950 bg-[length:300%_auto] bg-clip-text text-transparent animate-neon-flow">
              {SITE_CONFIG.brandName}
            </span>
            <span className="text-[#2563EB]">.</span>
          </Link>

          {orcamento && !loading && (
            <nav
              aria-label="Navegação da proposta"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
            >
              <a
                href="#proposta"
                className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0"
              >
                Proposta
              </a>
              <a
                href="#investimento"
                className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0"
              >
                Investimento
              </a>
              <a
                href="#metodologia"
                className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0"
              >
                Metodologia
              </a>
              <a
                href="#planos"
                className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0"
              >
                Planos
              </a>
              <a
                href="#condicoes"
                className="hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0"
              >
                Condições
              </a>
            </nav>
          )}

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={whatsappApprovalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>{orcamento ? 'Aprovar proposta' : 'Falar no WhatsApp'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </div>
        {orcamento && !loading && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX }}
            className="h-[2px] w-full bg-[#2563EB] origin-left"
          />
        )}
      </header>

      <main className="flex-1">
        {/* Loading State */}
        {loading && (
          <section className="py-16 md:py-24 bg-white">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 animate-pulse">
              <div className="h-4 w-56 bg-zinc-200 rounded mb-6" />
              <div className="h-12 w-3/4 max-w-2xl bg-zinc-200 rounded mb-4" />
              <div className="h-5 w-2/3 max-w-xl bg-zinc-100 rounded mb-14" />
              <div className="grid lg:grid-cols-12 gap-10">
                <div className="lg:col-span-7 space-y-4">
                  <div className="h-20 bg-zinc-100 rounded-xl" />
                  <div className="h-20 bg-zinc-100 rounded-xl" />
                  <div className="h-20 bg-zinc-100 rounded-xl" />
                </div>
                <div className="lg:col-span-5">
                  <div className="h-80 bg-zinc-100 rounded-2xl" />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Error State */}
        {!loading && error && (
          <section className="py-20 md:py-28 bg-white">
            <div className="max-w-2xl mx-auto px-5 sm:px-8 text-center">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-6 border border-red-100">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-zinc-950 tracking-tight mb-3">
                Não foi possível carregar este orçamento
              </h1>
              <p className="text-zinc-600 text-base leading-relaxed mb-8">
                {error} Verifique sua conexão ou tente atualizar a página. Se preferir, fale diretamente comigo pelo WhatsApp.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={loadProposal}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Tentar novamente</span>
                </button>
                <a
                  href={whatsappQuestionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-zinc-200 hover:border-zinc-300 bg-white text-zinc-800 text-sm font-semibold px-6 py-3 rounded-xl transition-colors"
                >
                  <span>Solicitar via WhatsApp</span>
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Not Found State */}
        {!loading && !error && !orcamento && (
          <section className="py-20 md:py-28 bg-white">
            <div className="max-w-2xl mx-auto px-5 sm:px-8 text-center">
              <div className="w-12 h-12 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center mx-auto mb-6 border border-zinc-200">
                <FileText className="w-6 h-6" />
              </div>
              <h1 className="text-2xl md:text-4xl font-bold text-zinc-950 tracking-tight mb-3">
                Proposta não encontrada
              </h1>
              <p className="text-zinc-600 text-base leading-relaxed mb-8">
                {slug
                  ? `Não localizamos nenhum orçamento ativo para o identificador "${slug}". O link pode estar incorreto ou a proposta foi atualizada.`
                  : 'Informe um link individual de orçamento válido para visualizar os detalhes da proposta.'}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={whatsappQuestionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors"
                >
                  <span>Solicitar nova proposta</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <Link
                  to="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-zinc-200 hover:border-zinc-300 bg-white text-zinc-800 text-sm font-semibold px-6 py-3 rounded-xl transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Voltar ao portfólio</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Proposal Content */}
        {!loading && !error && orcamento && (() => {
          const expired = isProposalExpired(orcamento.validade_proposta);
          const statusInfo = getStatusPresentation(orcamento.status, expired);
          const StatusIcon = statusInfo.icon;

          return (
            <>
              {/* SECTION 1: Light Proposal Overview & Investment Plan */}
              <section id="proposta" className="pt-8 pb-10 md:pt-14 md:pb-14 bg-white border-b border-zinc-200/70">
                <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                  {/* Back link + clean unboxed metadata row (hidden on mobile, visible on md+) */}
                  <div className="hidden md:flex items-center justify-between gap-4 pb-8 mb-10 border-b border-zinc-100">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-zinc-500">
                      <span className="font-semibold text-[#2563EB]">
                        Proposta Comercial
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-zinc-800">
                        {orcamento.tipo_site}
                      </span>
                      {orcamento.validade_proposta && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            Válida até {orcamento.validade_proposta}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${statusInfo.textClass}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>Status: {statusInfo.label}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 print:hidden">
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 border border-zinc-200 hover:border-zinc-300 px-3 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Link copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar link</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 border border-zinc-200 hover:border-zinc-300 px-3 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Imprimir</span>
                      </button>
                    </div>
                  </div>

                  {/* Two-Column Proposal Grid
                      Mobile order: 1. Intro -> 2. Itens Inclusos -> 3. Resumo de Valores -> 4. Métricas -> 5. Observações e Domínio
                      Desktop: Left column (Intro, Métricas, Itens Inclusos, Observações e Domínio) + Right sticky column (Resumo de Valores) */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-x-14 lg:gap-y-8 items-start">
                    {/* 1. Intro Block */}
                    <div className="order-1 lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-1">
                      <h1 className="text-[clamp(1.85rem,4vw,3.25rem)] font-extrabold text-zinc-950 tracking-tight leading-[1.1] text-balance mb-4 md:mb-5">
                        Proposta preparada para{' '}
                        <span className="text-[#2563EB]">
                          {orcamento.nome_cliente}
                        </span>
                      </h1>

                      <p className="text-zinc-600 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl">
                        Projeto sob medida de{' '}
                        <strong className="font-semibold text-zinc-900">
                          {orcamento.tipo_site}
                        </strong>{' '}
                        com foco em velocidade de carregamento, clareza na leitura
                        em celulares e estrutura pensada para converter visitantes
                        em clientes.
                      </p>
                    </div>

                    {/* 2 (Mobile) / Row 3 Left (Desktop): Scope / Itens Inclusos */}
                    <div className="order-2 lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-3">
                      <h2 className="text-lg md:text-xl font-bold text-zinc-950 tracking-tight mb-4 md:mb-5">
                        O que está incluso neste projeto
                      </h2>

                      {orcamento.itens_inclusos.length > 0 ? (
                        <ul className="divide-y divide-zinc-200/70 border-t border-b border-zinc-200/70">
                          {orcamento.itens_inclusos.map((item, idx) => (
                            <li
                              key={idx}
                              className="py-3.5 md:py-4 flex items-start gap-3.5"
                            >
                              <span className="mt-0.5 w-5 h-5 rounded-md bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                                <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                              </span>
                              <span className="text-zinc-800 text-sm md:text-base leading-relaxed font-medium">
                                {item}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-zinc-600 text-sm md:text-base">
                          Desenvolvimento completo de {orcamento.tipo_site} responsivo e otimizado para conversão.
                        </p>
                      )}
                    </div>

                    {/* 3 (Mobile) / Sticky Right Column (Desktop): Investment & Plan Breakdown */}
                    <div
                      id="investimento"
                      className="order-3 lg:order-none lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-4 lg:sticky lg:top-24 bg-zinc-50 border border-zinc-200/90 rounded-2xl p-6 sm:p-8"
                    >
                      <div className="pb-5 mb-5 border-b border-zinc-200/80">
                        <span className="text-xs font-semibold text-[#2563EB] block mb-1.5">
                          Investimento do Projeto
                        </span>
                        <h2 className="text-xl md:text-2xl font-bold text-zinc-950 tracking-tight">
                          Resumo de valores
                        </h2>
                      </div>

                      {/* Line Items Breakdown */}
                      <dl className="space-y-4 text-sm">
                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-zinc-700 font-medium">
                            {orcamento.tipo_site}
                          </dt>
                          <dd className="font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                            {orcamento.preco_base}
                          </dd>
                        </div>

                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-zinc-600">
                            Hospedagem e configuração
                          </dt>
                          <dd className="font-medium text-zinc-900 tabular-nums whitespace-nowrap">
                            {pricing.hosting === 0 ? (
                              <span className="text-emerald-700 font-semibold">
                                Incluso ({orcamento.hospedagem_configuracao})
                              </span>
                            ) : (
                              orcamento.hospedagem_configuracao
                            )}
                          </dd>
                        </div>

                        <div className="flex items-baseline justify-between gap-4">
                          <dt className="text-zinc-600">
                            Configuração de domínio
                          </dt>
                          <dd className="font-medium text-zinc-900 tabular-nums whitespace-nowrap">
                            {pricing.domainConfig === 0 ? (
                              <span className="text-emerald-700 font-semibold">
                                Incluso ({orcamento.configuracao_dominio})
                              </span>
                            ) : (
                              orcamento.configuracao_dominio
                            )}
                          </dd>
                        </div>

                        {pricing.hasOptionalDomain && (
                          <div className="pt-3 border-t border-zinc-200/80">
                            <div className="flex items-center justify-between gap-4">
                              <div className="pr-2">
                                <span className="text-zinc-800 font-medium block">
                                  Registro de domínio (.com.br)
                                </span>
                                <span className="text-xs text-zinc-500 block leading-snug mt-0.5">
                                  Endereço do seu site · Pago diretamente na plataforma de registro (opcional caso já possua)
                                </span>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-semibold text-zinc-900 tabular-nums whitespace-nowrap">
                                  {includeOptionalDomain
                                    ? orcamento.dominio_opcional
                                    : 'R$ 0,00'}
                                </span>
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={includeOptionalDomain}
                                  aria-label="Incluir registro de domínio opcional"
                                  onClick={() =>
                                    setIncludeOptionalDomain((prev) => !prev)
                                  }
                                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                                    includeOptionalDomain
                                      ? 'bg-[#2563EB]'
                                      : 'bg-zinc-300'
                                  }`}
                                >
                                  <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                      includeOptionalDomain
                                        ? 'translate-x-6'
                                        : 'translate-x-1'
                                    }`}
                                  />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </dl>

                      {/* Total Highlight */}
                      <div className="mt-6 pt-6 border-t border-zinc-200">
                        <div className="flex items-baseline justify-between gap-4 mb-2">
                          <span className="text-sm font-semibold text-zinc-700">
                            Total do investimento
                          </span>
                          <span className="text-3xl md:text-4xl font-extrabold text-zinc-950 tracking-tight tabular-nums">
                            {pricing.finalTotalFormatted}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                          <strong className="font-semibold text-zinc-800">
                            Pagamento:
                          </strong>{' '}
                          {orcamento.condicoes_pagamento}
                        </p>
                      </div>

                      {/* Primary Action CTA */}
                      <div className="mt-7 space-y-3 print:hidden">
                        <a
                          href={whatsappApprovalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm sm:text-base px-6 py-4 rounded-xl transition-colors"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" />
                          <span>Aprovar proposta no WhatsApp</span>
                        </a>
                        <a
                          href={whatsappQuestionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-800 font-medium text-sm px-6 py-3 rounded-xl transition-colors"
                        >
                          <span>Tirar dúvidas antes de aprovar</span>
                        </a>
                      </div>
                    </div>

                    {/* 4 (Mobile) / Row 2 Left (Desktop): Key Quick Metrics Row */}
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.45, ease: SCROLL_EASE }}
                      className="order-4 lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-2 grid grid-cols-1 gap-5 py-6 border-y border-zinc-200/80"
                    >
                      <div>
                        <span className="text-xs font-medium text-zinc-500 block mb-1">
                          Prazo de entrega
                        </span>
                        <span className="text-base font-bold text-zinc-950 tabular-nums">
                          {orcamento.prazo}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs font-medium text-zinc-500 block mb-1.5">
                          Garantia técnica
                        </span>
                        <div className="space-y-3 text-base font-bold text-zinc-950 tabular-nums leading-relaxed">
                          {splitWarrantyParagraphs(orcamento.garantia).map(
                            (paragraph, idx) => (
                              <p key={idx}>{paragraph}</p>
                            )
                          )}
                        </div>
                      </div>
                      <div>
                        <span className="text-xs font-medium text-zinc-500 block mb-1">
                          Validade da proposta
                        </span>
                        <span className="text-base font-bold text-zinc-950 tabular-nums">
                          {orcamento.validade_proposta || 'Sob consulta'}
                        </span>
                      </div>
                    </motion.div>

                    {/* 5 (Mobile) / Row 4 Left (Desktop): Observações & Domain Explanation */}
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.45, ease: SCROLL_EASE }}
                      className="order-5 lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-4"
                    >
                      {orcamento.observacoes && (
                        <div className="pt-2 mb-8">
                          <h3 className="text-sm font-semibold text-zinc-900 mb-2">
                            Observações da proposta
                          </h3>
                          <p className="text-sm md:text-base text-zinc-600 leading-relaxed">
                            {orcamento.observacoes}
                          </p>
                        </div>
                      )}

                      <div className="pt-6 border-t border-zinc-200/80">
                        <h3 className="text-sm font-semibold text-zinc-950 mb-2">
                          O que é o domínio e como funciona o pagamento?
                        </h3>
                        <p className="text-sm text-zinc-600 leading-relaxed">
                          O domínio é o endereço exclusivo do seu site na internet
                          (por exemplo,{' '}
                          <span className="font-medium text-zinc-800">
                            www.suamarca.com.br
                          </span>
                          ). O pagamento do registro é feito diretamente na própria
                          plataforma registradora (como o Registro.br), ficando em
                          seu nome e sob sua total titularidade — sem taxas extras
                          ou mensalidades da nossa parte. Toda a configuração técnica
                          para publicar o site no seu domínio já está inclusa.
                        </p>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </section>

              {/* SECTION 2: Dark Contrast Methodology & Workflow (#0A0A0A) */}
              <section
                id="metodologia"
                className="py-14 md:py-20 bg-[#0A0A0A] text-white border-b border-zinc-900"
              >
                <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, ease: SCROLL_EASE }}
                    className="max-w-2xl mb-10 md:mb-12"
                  >
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-[1.15] text-balance mb-4">
                      Como vamos tirar o seu projeto do papel
                    </h2>
                    <p className="text-zinc-300 text-sm sm:text-base md:text-lg leading-relaxed tracking-[0.01em] font-light">
                      Um processo previsível e transparente em 4 etapas. Você
                      acompanha cada evolução diretamente comigo, da coleta de
                      informações à publicação no ar.
                    </p>
                  </motion.div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
                    {WORKFLOW_STEPS.map((step, idx) => (
                      <motion.div
                        key={step.number}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.08,
                          ease: SCROLL_EASE,
                        }}
                        className="p-6 md:p-7 rounded-2xl bg-zinc-900/75 border border-zinc-800 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
                      >
                        <div>
                          <span className="font-mono text-xs font-semibold text-[#2563EB] tabular-nums block mb-4">
                            {step.number}.
                          </span>
                          <h3 className="text-lg font-bold text-white tracking-tight mb-2.5">
                            {step.title}
                          </h3>
                          <p className="text-zinc-300 text-sm leading-relaxed tracking-[0.01em] font-light">
                            {step.description}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>

              {/* SECTION 3: Optional Ongoing Plans ("Conheça os planos") */}
              <section id="planos" className="py-16 md:py-24 bg-white border-b border-zinc-200/70">
                <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, ease: SCROLL_EASE }}
                    className="max-w-2xl mb-12 md:mb-14"
                  >
                    <span className="text-[#2563EB] font-semibold text-xs sm:text-sm block mb-3 tracking-wide">
                      Acompanhamento Contínuo (Opcional)
                    </span>
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-zinc-950 tracking-tight leading-[1.15] text-balance mb-4">
                      Conheça os planos
                    </h2>
                    <p className="text-zinc-600 text-sm sm:text-base md:text-lg leading-relaxed">
                      Após a entrega do seu projeto, você pode contar com um plano mensal opcional para manter velocidade, suporte prioritário e novas estruturas de conversão sempre ativas.
                    </p>
                  </motion.div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
                    {MAINTENANCE_PLANS.map((plan, idx) => {
                      const planWhatsappMessage = `Olá, Felipe! Analisei o orçamento de ${orcamento.tipo_site} (${orcamento.nome_cliente}) e tenho interesse em contratar também o Plano ${plan.name} (${plan.price} ${plan.period}).`;
                      const planWhatsappUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(planWhatsappMessage)}`;

                      return (
                        <motion.article
                          key={plan.id}
                          initial={{ opacity: 0, y: 22 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.12 }}
                          transition={{
                            duration: 0.45,
                            delay: idx * 0.09,
                            ease: SCROLL_EASE,
                          }}
                          className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 ${
                            plan.highlighted
                              ? 'bg-zinc-50 border border-[#2563EB]'
                              : 'bg-white border border-zinc-200/90'
                          }`}
                        >
                          <div>
                            {/* Kicker + Plan Name + Description */}
                            <div className="pb-6 border-b border-zinc-200/80">
                              <span
                                className={`text-xs font-semibold block mb-2 ${
                                  plan.highlighted ? 'text-[#2563EB]' : 'text-zinc-500'
                                }`}
                              >
                                {plan.kicker}
                              </span>
                              <h3 className="text-2xl font-extrabold text-zinc-950 tracking-tight mb-3">
                                {plan.name}
                              </h3>
                              <p className="text-zinc-600 text-sm leading-relaxed">
                                {plan.description}
                              </p>
                            </div>

                            {/* Price Block */}
                            <div className="py-5 border-b border-zinc-200/80 flex items-baseline gap-1.5">
                              <span className="text-3xl font-extrabold text-zinc-950 tracking-tight tabular-nums">
                                {plan.price}
                              </span>
                              <span className="text-sm font-medium text-zinc-500 tabular-nums">
                                {plan.period}
                              </span>
                            </div>

                            {/* Features List */}
                            <ul className="py-6 space-y-4">
                              {plan.features.map((feat, featIdx) => (
                                <li key={featIdx} className="flex items-start gap-3">
                                  <span
                                    className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                                      plan.highlighted
                                        ? 'bg-blue-100/80 text-[#2563EB]'
                                        : 'bg-zinc-100 text-zinc-700'
                                    }`}
                                  >
                                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                                  </span>
                                  <p className="text-sm text-zinc-600 leading-relaxed">
                                    <strong className="font-semibold text-zinc-900">
                                      {feat.lead}
                                    </strong>
                                    {feat.detail ? ` ${feat.detail}` : ''}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Card Action Button */}
                          <div className="pt-4 mt-auto print:hidden">
                            <a
                              href={planWhatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`w-full inline-flex items-center justify-center gap-2 text-sm font-semibold px-5 py-3.5 rounded-xl transition-colors whitespace-nowrap ${
                                plan.highlighted
                                  ? 'bg-[#2563EB] hover:bg-blue-700 text-white'
                                  : 'bg-zinc-950 hover:bg-zinc-800 text-white'
                              }`}
                            >
                              <span>{plan.ctaLabel}</span>
                              <ArrowUpRight className="w-4 h-4 shrink-0" />
                            </a>
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* SECTION 4: Commercial Terms, Guarantees & Final CTA (Light Surface) */}
              <section id="condicoes" className="py-16 md:py-22 bg-zinc-50 border-b border-zinc-200/70">
                <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, ease: SCROLL_EASE }}
                    className="max-w-2xl mb-12"
                  >
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight mb-3">
                      Condições comerciais e garantias
                    </h2>
                    <p className="text-zinc-600 text-sm sm:text-base leading-relaxed">
                      Transparência total sobre prazos, forma de pagamento e suporte após o lançamento.
                    </p>
                  </motion.div>

                  <div className="grid md:grid-cols-3 gap-6 mb-14">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.45, delay: 0, ease: SCROLL_EASE }}
                      className="bg-white border border-zinc-200/80 rounded-2xl p-6"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-4">
                        <Clock className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-zinc-950 mb-1.5">
                        Prazo de entrega
                      </h3>
                      <p className="text-zinc-900 font-semibold text-sm mb-2 tabular-nums">
                        {orcamento.prazo}
                      </p>
                      <p className="text-zinc-600 text-sm leading-relaxed">
                        Contados a partir da confirmação de entrada e envio dos materiais iniciais no briefing.
                      </p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.45, delay: 0.08, ease: SCROLL_EASE }}
                      className="bg-white border border-zinc-200/80 rounded-2xl p-6"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-4">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-zinc-950 mb-1.5">
                        Suporte e garantia
                      </h3>
                      <div className="space-y-2.5 text-zinc-900 font-semibold text-sm mb-2 tabular-nums leading-relaxed">
                        {splitWarrantyParagraphs(orcamento.garantia).map(
                          (paragraph, idx) => (
                            <p key={idx}>{paragraph}</p>
                          )
                        )}
                      </div>
                      <p className="text-zinc-600 text-sm leading-relaxed">
                        Acompanhamento técnico para garantir estabilidade, ajustes finos e funcionamento completo.
                      </p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.45, delay: 0.16, ease: SCROLL_EASE }}
                      className="bg-white border border-zinc-200/80 rounded-2xl p-6"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-4">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-zinc-950 mb-1.5">
                        Condições e validade
                      </h3>
                      <p className="text-zinc-900 font-semibold text-sm mb-2">
                        {orcamento.condicoes_pagamento}
                      </p>
                      <p className="text-zinc-600 text-sm leading-relaxed tabular-nums">
                        {orcamento.validade_proposta
                          ? `Condições válidas até ${orcamento.validade_proposta}.`
                          : 'Condições válidas conforme disponibilidade de agenda.'}
                      </p>
                    </motion.div>
                  </div>

                  {/* Final Conversion Strip */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, ease: SCROLL_EASE }}
                    className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden"
                  >
                    <div className="max-w-xl">
                      <h3 className="text-xl sm:text-2xl font-bold text-zinc-950 tracking-tight mb-2">
                        Pronto para iniciar o projeto, {orcamento.nome_cliente}?
                      </h3>
                      <p className="text-zinc-600 text-sm sm:text-base leading-relaxed">
                        Clique ao lado para confirmar esta proposta diretamente no WhatsApp e agendar o alinhamento inicial.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                      <a
                        href={whatsappApprovalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-xl transition-colors whitespace-nowrap"
                      >
                        <span>Confirmar no WhatsApp</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" />
                      </a>
                      <Link
                        to="/"
                        className="inline-flex items-center justify-center gap-2 border border-zinc-200 hover:border-zinc-300 text-zinc-700 hover:text-zinc-950 font-medium text-sm px-5 py-3.5 rounded-xl transition-colors whitespace-nowrap"
                      >
                        <span>Ver portfólio completo</span>
                      </Link>
                    </div>
                  </motion.div>
                </div>
              </section>
            </>
          );
        })()}
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white py-8 border-t border-zinc-200/80 text-zinc-500 text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-bold text-zinc-900">
              {SITE_CONFIG.brandName}
              <span className="text-[#2563EB]">.</span>
            </Link>
            <span aria-hidden="true">·</span>
            <span>Proposta Comercial Digital</span>
          </div>
          <div className="flex items-center gap-5">
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="hover:text-[#2563EB] transition-colors"
            >
              {SITE_CONFIG.email}
            </a>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#2563EB] transition-colors"
            >
              {SITE_CONFIG.instagramHandle}
            </a>
          </div>
        </div>
      </footer>
    </div>
    </MotionConfig>
  );
}
