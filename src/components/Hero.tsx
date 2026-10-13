import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, ShieldCheck, ArrowUpRight } from 'lucide-react';

const portfolioSites = [
  {
    title: "Guiga Tech",
    category: "Página de vendas",
    url: "guigatech.com.br",
    fullUrl: "https://www.guigatech.com.br/",
    description: "Layout de alto impacto visual focado em produtos de tecnologia, projetado para atrair público qualificado e aumentar o faturamento.",
    image: "https://lh3.googleusercontent.com/d/1NT9hHVV-y_Wi4L3qGJGTim3Q-W3qEDG3",
    gradient: "from-slate-500/10 via-slate-600/5 to-transparent"
  },
  {
    title: "Empreenda com Imãs",
    category: "Página de vendas",
    url: "empreendacomimas.com.br",
    fullUrl: "https://www.empreendacomimas.com.br/",
    description: "Página de vendas estratégica desenvolvida para o curso Empreenda com Imãs, focada em alta conversão e valorização do produto.",
    image: "https://lh3.googleusercontent.com/d/1R2St94sPq7Pitw5L9x0Pf9z7MX3L5TGo",
    gradient: "from-emerald-500/10 via-emerald-600/5 to-transparent"
  },
  {
    title: "Isabelly Mariano",
    category: "Página de vendas",
    url: "isabellymariano.com.br",
    fullUrl: "https://www.isabellymariano.com.br/",
    description: "Site profissional focado no posicionamento de marca, captando clientes com um design elegante e layout focado em conversão.",
    image: "https://lh3.googleusercontent.com/d/1LZkxWC5b15fwYZlGvG9K2ys4lgpkbSCh",
    gradient: "from-purple-500/10 via-purple-600/5 to-transparent"
  },
  {
    title: "Vícios de Pipoca",
    category: "Página de vendas",
    url: "viciosdepipoca.com.br",
    fullUrl: "https://viciosdepipoca.com.br/",
    description: "Portal moderno de entretenimento e cultura pop com design imersivo focado em engajamento, retenção e monetização qualificada.",
    image: "https://lh3.googleusercontent.com/d/1kJTehz7DUisMq_vzwTo8gcFGDe_0iiEL",
    gradient: "from-rose-500/10 via-rose-600/5 to-transparent"
  },
  {
    title: "Impulso Musical",
    category: "Página de vendas",
    url: "impulsomusical.com.br",
    fullUrl: "https://www.impulsomusical.com.br/",
    description: "Interface vibrante de alta performance em modo escuro com contrastes neon, desenvolvida para conectar e converter futuros músicos.",
    image: "https://lh3.googleusercontent.com/d/1pdpcKpiTpNHJQnH5ulUvG4U7sPrWjfme",
    gradient: "from-indigo-500/10 via-indigo-600/5 to-transparent"
  },
  {
    title: "Mentoria Doces da Naty",
    category: "Página de vendas",
    url: "cursodocesdanaty.com.br",
    fullUrl: "https://www.cursodocesdanaty.com.br/",
    description: "Layout delicado em tons pastel e acabamentos dourados, estruturado cientificamente para escalar a venda de treinamentos de confeitaria.",
    image: "https://lh3.googleusercontent.com/d/11WxskkKzDNDMWd4qRICJfwUiISvpev6i",
    gradient: "from-pink-500/10 via-pink-600/5 to-transparent"
  },
  {
    title: "As Partes de Mim",
    category: "Página de vendas",
    url: "opoderdiario.com.br/aspartesdemim",
    fullUrl: "https://www.opoderdiario.com.br/aspartesdemim",
    description: "Landing page dedicada e minimalista para lançamento de livro, otimizada para envolver o leitor e maximizar vendas.",
    image: "https://lh3.googleusercontent.com/d/1M2T_zvnZIawq6eufEkj3jmsnUD6e3Jew",
    gradient: "from-indigo-500/10 via-indigo-600/5 to-transparent"
  },
  {
    title: "Doces da Naty - Mentoria",
    category: "Página de vendas",
    url: "mentoria.cursodocesdanaty.com.br",
    fullUrl: "https://mentoria.cursodocesdanaty.com.br/",
    description: "Página focada em conversão para mentoria premium, destacando autoridade e resultados.",
    image: "https://lh3.googleusercontent.com/d/1DTpOE4s7344dIke9DTWN-dUoBH5p_seK",
    gradient: "from-pink-500/10 via-pink-600/5 to-transparent"
  },
  {
    title: "O Poder Diário",
    category: "Site estilo Link in Bio",
    url: "opoderdiario.com.br",
    fullUrl: "https://www.opoderdiario.com.br/",
    description: "Página de alta conversão focada em desenvolvimento pessoal e espiritualidade, estruturada para captura de leads e vendas.",
    image: "https://lh3.googleusercontent.com/d/1X_IYRPHW9Idfn8TSazqr2vYYM6q51lSz",
    gradient: "from-blue-500/10 via-blue-600/5 to-transparent"
  },
  {
    title: "Visualização Não Dá Dinheiro",
    category: "Página de vendas",
    url: "visualizacaonaodadinheiro.com.br",
    fullUrl: "https://www.visualizacaonaodadinheiro.com.br/",
    description: "Página de vendas direta e de alta conversão para infoprodutos, focada em transformar seguidores em clientes rentáveis.",
    image: "https://lh3.googleusercontent.com/d/11YBR8ric8e8eci0Ge-0nDe9n5WH0s9h0",
    gradient: "from-purple-500/10 via-purple-600/5 to-transparent"
  },
  {
    title: "Caça Preço do Rocha",
    category: "Site estilo Link in Bio",
    url: "cacaprecodorocha.com.br",
    fullUrl: "https://www.cacaprecodorocha.com.br/",
    description: "Plataforma focada em ofertas e promoções com layout otimizado para gerar urgência e aumentar as conversões diárias.",
    image: "https://lh3.googleusercontent.com/d/1cpU6TSTC_lkd505nEyQ4VAJFdI2BljFw",
    gradient: "from-green-500/10 via-green-600/5 to-transparent"
  },
  {
    title: "Juliana Matos Nutri",
    category: "Site estilo Link in Bio",
    url: "juliana-matos-nutri.vercel.app",
    fullUrl: "https://juliana-matos-nutri.vercel.app/",
    description: "Site profissional de nutrição focado em autoridade, agendamentos online e apresentação de serviços de forma elegante e limpa.",
    image: "https://lh3.googleusercontent.com/d/1v_4rXLg3vbYjuG662cyrZjy34C7fYQOX",
    gradient: "from-emerald-500/10 via-emerald-600/5 to-transparent"
  },
  {
    title: "Doce Graça Doceria",
    category: "Site Institucional",
    url: "docegraca-doceria.vercel.app",
    fullUrl: "https://docegraca-doceria.vercel.app/",
    description: "Design acolhedor e visualmente atrativo desenvolvido para destacar os produtos da confeitaria e facilitar pedidos dos clientes.",
    image: "https://lh3.googleusercontent.com/d/1Cm2ig6iS-k5Ef9RsttlFwH-cxxlMmy_b",
    gradient: "from-orange-500/10 via-orange-600/5 to-transparent"
  },
  {
    title: "Barbearia Seu Tom",
    category: "Site Institucional Premium",
    url: "barbeariaseutom.com.br",
    fullUrl: "https://barbeariaseutom.com.br/",
    description: "Design clássico premium com tons de carvão e bronze, focado em alta captação de agendamentos com carregamento ultrarrápido.",
    image: "https://lh3.googleusercontent.com/d/1ZRcORmV_gI5r8ExCA2pIT8Hxvw2fRfZA",
    gradient: "from-amber-500/10 via-amber-600/5 to-transparent"
  }
];

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isCtaHovered, setIsCtaHovered] = useState(false);
  const [magneticCoords, setMagneticCoords] = useState({ x: 0, y: 0 });
  const [isAutoplayActive, setIsAutoplayActive] = useState(true);
  
  const autoplayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const spotlight = spotlightRef.current;
    if (!hero || !spotlight) return;

    let rafId: number;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let isHovering = false;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = hero.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      isHovering = true;
    };

    const handleMouseEnter = () => {
      isHovering = true;
      if (spotlight) {
        spotlight.style.opacity = '1';
      }
    };

    const handleMouseLeave = () => {
      isHovering = false;
      if (spotlight) {
        spotlight.style.opacity = '0';
      }
    };

    const updatePosition = () => {
      if (isHovering && spotlight) {
        // Fine interpolation for organic lag-behind momentum
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;
        spotlight.style.transform = `translate3d(${currentX - 200}px, ${currentY - 200}px, 0)`;
      }
      rafId = requestAnimationFrame(updatePosition);
    };

    hero.addEventListener('mousemove', handleMouseMove);
    hero.addEventListener('mouseenter', handleMouseEnter);
    hero.addEventListener('mouseleave', handleMouseLeave);
    
    // Setup initial sleek responsive state
    spotlight.style.opacity = '0';
    spotlight.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    
    updatePosition();

    return () => {
      hero.removeEventListener('mousemove', handleMouseMove);
      hero.removeEventListener('mouseenter', handleMouseEnter);
      hero.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Restart/Manage slider autoplay timer
  const resetAutoplayTimer = useCallback(() => {
    if (autoplayTimerRef.current) {
      clearInterval(autoplayTimerRef.current);
    }
    
    if (isAutoplayActive) {
      autoplayTimerRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % portfolioSites.length);
      }, 6000);
    }
  }, [isAutoplayActive]);

  useEffect(() => {
    resetAutoplayTimer();
    return () => {
      if (autoplayTimerRef.current) {
        clearInterval(autoplayTimerRef.current);
      }
    };
  }, [resetAutoplayTimer]);

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % portfolioSites.length);
    resetAutoplayTimer();
  };

  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + portfolioSites.length) % portfolioSites.length);
    resetAutoplayTimer();
  };

  const handleSlideSelect = (index: number) => {
    setCurrentSlide(index);
    resetAutoplayTimer();
  };

  // Magnetic cursor interaction logic for main CTA
  const handleCtaMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    // Smooth magnetic follow factor (limiting movement to max 12px for high-end feel)
    const factor = 0.3;
    setMagneticCoords({ x: x * factor, y: y * factor });
  };

  const handleCtaMouseLeave = () => {
    setIsCtaHovered(false);
    setMagneticCoords({ x: 0, y: 0 });
  };

  // Entry animation parameters with custom cubic-bezier (0.16, 1, 0.3, 1) - easeOutExponential style
  const cubicBezierEasing = [0.16, 1, 0.3, 1];

  return (
    <section id="hero" ref={heroRef} className="relative pt-32 pb-24 md:pt-48 md:pb-36 overflow-hidden bg-white">
      
      {/* 1. PLANO DE FUNDO (Figma-like grid lines with soft radial masks) */}
      <div className="absolute inset-0 bg-white pointer-events-none select-none overflow-hidden" style={{ zIndex: 0 }}>
        {/* Figma/Design Grid line overlay */}
        <div 
          className="absolute inset-0 bg-[linear-gradient(to_right,#e4e4e7_1px,transparent_1px),linear-gradient(to_bottom,#e4e4e7_1px,transparent_1px)] bg-[size:40px_40px] opacity-[0.35]" 
        />
        {/* Spotlight / Gradient Reveal Effect Layer */}
        <div 
          ref={spotlightRef}
          className="absolute w-[400px] h-[400px] rounded-full pointer-events-none select-none bg-[radial-gradient(circle,rgba(37,99,235,0.22)_0%,transparent_70%)]"
          style={{ willChange: 'transform', top: 0, left: 0, zIndex: 1 }}
        />
        {/* Soft radial overlay that focuses the contrast on the content center */}
        <div 
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#ffffff_90%)]" 
          style={{ zIndex: 2 }}
        />
        
        {/* Geometric crosshair details on Figma grid line intersections */}
        <div className="absolute top-1/4 left-1/4 w-1.5 h-1.5 rounded-full bg-zinc-400/40" />
        <div className="absolute top-1/3 right-1/4 w-1.5 h-1.5 rounded-full bg-zinc-400/40" />
        <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 rounded-full bg-zinc-400/40" />
        <div className="absolute bottom-1/3 right-1/3 w-1.5 h-1.5 rounded-full bg-zinc-400/40" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        <div className="w-full text-center">
          
          {/* 2. BADGE SUPERIOR CONVERSÃO (Status Active with ping/pulse) */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: cubicBezierEasing, delay: 0 }}
            className="flex justify-center"
          >
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-zinc-50 border border-zinc-200/75 shadow-sm text-xs font-semibold text-zinc-600 mb-8 md:mb-8 md:mt-[-66px] md:pt-[4px] md:ml-[0px] select-none">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Disponível para novos projetos</span>
            </div>
          </motion.div>
 
          {/* TITULO */}
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: cubicBezierEasing, delay: 0.12 }}
            className="text-[31px] sm:text-5xl md:text-[71px] font-extrabold text-neutral-900 tracking-tight leading-[1.12] mb-3 md:mb-5 md:mt-6 font-sans max-w-4xl mx-auto"
          >
            Transforme visitantes em <span className="text-blue-600 font-sans">clientes</span> com um site profissional
          </motion.h1>

          {/* SUBTITULO */}
          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: cubicBezierEasing, delay: 0.24 }}
            className="text-sm sm:text-base md:text-lg text-zinc-600 pt-[7px] mb-8 md:mb-8 leading-relaxed max-w-2xl mx-auto"
          >
            Criamos sites e landing pages exclusivas, ultra-velozes e otimizadas para posicionar sua empresa como autoridade e multiplicar suas vendas.
          </motion.p>

          {/* 3. CORREÇÃO DOS BOTÕES (CTA Principal "Fazer Orçamento Gratuito" com Magnetic & Glow) */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: cubicBezierEasing, delay: 0.36 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4 relative mt-3 mb-8 md:mb-10"
          >
            {/* Soft Glowing Aura backing the magnetic CTA */}
            <div 
              className={`absolute -inset-2 bg-blue-500/20 blur-xl rounded-2xl transition-all duration-700 pointer-events-none -z-10 ${
                isCtaHovered ? 'scale-110 opacity-100' : 'scale-75 opacity-0'
              }`}
            />

            {/* CTA Principal - Fazer Orçamento Gratuito */}
            <motion.a
              href="https://wa.me/5575982392535?text=Opa%2C%20Felipe!%20Gostaria%20de%20um%20or%C3%A7amento%20para%20o%20meu%20neg%C3%B3cio."
              target="_blank"
              rel="noopener noreferrer"
              animate={{ x: magneticCoords.x, y: magneticCoords.y }}
              transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
              onMouseMove={handleCtaMouseMove}
              onMouseEnter={() => setIsCtaHovered(true)}
              onMouseLeave={handleCtaMouseLeave}
              className="w-full sm:w-auto relative overflow-hidden inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-base md:text-lg font-medium px-6 py-3 md:px-8 md:py-4 rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/15 cursor-pointer"
            >
              {/* Shimmer light-sweep background */}
              <span className="absolute inset-x-0 top-0 h-full w-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:animate-[shimmer_2s_infinite]" />
              
              <span>Fazer Orçamento Gratuito</span>
              <ArrowRight className={`w-4 h-4 md:w-5 md:h-5 transition-transform duration-300 ${isCtaHovered ? 'translate-x-1.5' : ''}`} />
            </motion.a>

            {/* CTA Secundário */}
            <a
              href="#portfolio"
              className="w-full sm:w-auto inline-flex items-center justify-center bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-800 text-base md:text-lg font-medium px-6 py-3 md:px-8 md:py-4 rounded-xl transition-all"
            >
              Ver Projetos
            </a>
          </motion.div>
        </div>

        {/* 4. MOCKUP DINÂMICO (Portfólio em Fade com Slider Premium) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.3, ease: cubicBezierEasing, delay: 0.48 }}
          className="mt-20 max-w-5xl mx-auto relative group/mockup"
          onMouseEnter={() => setIsAutoplayActive(false)}
          onMouseLeave={() => setIsAutoplayActive(true)}
        >
          {/* Decorative ambient background matching active item's color pallet */}
          <div className={`absolute -inset-4 bg-gradient-to-tr ${portfolioSites[currentSlide].gradient} rounded-3xl blur-2xl opacity-75 transition-all duration-1000 -z-10`} />

          {/* Browser Window Wrapper */}
          <div className="relative rounded-2xl bg-white shadow-2xl border border-zinc-200/80 overflow-hidden aspect-[16/13] sm:aspect-[16/10] md:aspect-[16/9] flex flex-col">
            
            {/* Realistic Browser Header (Figma Minimalist Style) */}
            <div className="bg-zinc-50 flex items-center justify-between px-4 py-3 border-b border-zinc-200 select-none shrink-0">
              {/* Window buttons */}
              <div className="flex gap-2 w-16">
                <div className="w-3 h-3 rounded-full bg-red-400/80 hover:bg-red-400 transition-colors" />
                <div className="w-3 h-3 rounded-full bg-amber-400/80 hover:bg-amber-400 transition-colors" />
                <div className="w-3 h-3 rounded-full bg-green-400/80 hover:bg-green-400 transition-colors" />
              </div>

              {/* URL Address Bar with HTTPS Security */}
              <div className="flex items-center gap-2 bg-white border border-zinc-200 text-zinc-500 text-xs py-1.5 px-4 rounded-lg w-1/2 justify-center shadow-sm relative">
                <ShieldCheck size={14} className="text-emerald-500" />
                <span className="font-mono tracking-tight text-zinc-600 font-medium">
                  {portfolioSites[currentSlide].url}
                </span>
                
                {/* External direct link */}
                <a
                  href={portfolioSites[currentSlide].fullUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute right-3 hover:text-blue-600 transition-colors"
                  title="Visitar site real"
                >
                  <ExternalLink size={12} />
                </a>
              </div>

              {/* Status Indicator */}
              <div className="flex items-center gap-1.5 w-16 justify-end text-[10px] font-mono font-medium text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>ONLINE</span>
              </div>
            </div>

            {/* Slider Content Viewport */}
            <div className="relative flex-1 bg-zinc-950 overflow-hidden group">
              
              {/* Smooth Cross-Fade Image Transition via AnimatePresence */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: "easeInOut" }}
                  className="absolute inset-0 w-full h-full"
                >
                  {/* Portfolio Screenshot */}
                  <img
                    src={portfolioSites[currentSlide].image}
                    alt={portfolioSites[currentSlide].title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top select-none transition-transform duration-700 group-hover:scale-102"
                  />
                  {/* Subtle shadows / gradient overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent pointer-events-none" />
                </motion.div>
              </AnimatePresence>

              {/* Control Arrows (Only visible on slider hover, high fidelity) */}
              <button
                onClick={goToPrevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-white hover:text-zinc-900 transition-all duration-300 opacity-0 group-hover/mockup:opacity-100 shadow-lg cursor-pointer transform hover:scale-[1.05]"
                aria-label="Slide anterior"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                onClick={goToNextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-white hover:text-zinc-900 transition-all duration-300 opacity-0 group-hover/mockup:opacity-100 shadow-lg cursor-pointer transform hover:scale-[1.05]"
                aria-label="Próximo slide"
              >
                <ChevronRight size={20} />
              </button>

              {/* Floating Dynamic Project Info Tag (Desktop Only) */}
              <div className="hidden md:block absolute bottom-6 left-6 right-6 md:left-8 md:bottom-8 md:max-w-md z-20 pointer-events-none">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-5 text-white pointer-events-auto shadow-2xl"
                >
                  <span className="text-[10px] uppercase tracking-widest font-bold text-blue-400 block mb-1">
                    {portfolioSites[currentSlide].category}
                  </span>
                  
                  <h3 className="text-lg md:text-xl font-bold tracking-tight mb-2 flex items-center gap-2">
                    {portfolioSites[currentSlide].title}
                    <a
                      href={portfolioSites[currentSlide].fullUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/60 hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowUpRight size={16} />
                    </a>
                  </h3>

                  <a
                    href={portfolioSites[currentSlide].fullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-white font-medium hover:text-blue-400 transition-colors cursor-pointer group/link whitespace-nowrap"
                  >
                    <span className="shrink-0">Visitar Projeto Real</span>
                    <ExternalLink className="w-3 h-3 md:w-3.5 md:h-3.5 shrink-0 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                  </a>
                </motion.div>
              </div>

              {/* Minimalist Floating Link on Mobile Only */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 md:hidden pointer-events-auto">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <a
                    href={portfolioSites[currentSlide].fullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs bg-black/70 backdrop-blur-sm border border-white/20 px-4 py-2 rounded-full text-white font-medium hover:text-blue-400 transition-colors cursor-pointer group/link whitespace-nowrap"
                  >
                    <span className="shrink-0">Visite o projeto real</span>
                    <ExternalLink className="w-3 h-3 shrink-0 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                  </a>
                </motion.div>
              </div>

              {/* Slideshow Progress Bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/15 z-30 pointer-events-none">
                <motion.div 
                  key={currentSlide}
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 6, ease: "linear" }}
                  className="h-full bg-blue-500"
                />
              </div>

            </div>

            {/* Slider Dots Indicator */}
            <div className="bg-zinc-50 border-t border-zinc-200 py-3 flex items-center justify-center gap-2 select-none shrink-0">
              {portfolioSites.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleSlideSelect(index)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    currentSlide === index ? 'w-6 bg-blue-600' : 'w-2 bg-zinc-300 hover:bg-zinc-400'
                  }`}
                  aria-label={`Ir para slide ${index + 1}`}
                />
              ))}
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
}
