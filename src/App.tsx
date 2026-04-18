/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, useScroll, useTransform, AnimatePresence, useMotionValueEvent, useMotionValue, useSpring } from "framer-motion";
import { 
  Phone, 
  Mail, 
  MapPin, 
  Instagram, 
  Facebook, 
  Linkedin, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  TreePine,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  MessageSquare,
  Menu,
  X,
  Map
} from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import { db } from "./firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

// Importação de Assets Locais
// Nota: Certifique-se de que os arquivos estejam na pasta src/assets
import logoImg from "./assets/logo.png";
import inicioImg from "./assets/inicio.png";
import tabuaImg from "./assets/tabua.png";
import compensado1Img from "./assets/compensado1.png";
import compensado2Img from "./assets/compensado2.png";
import compensado3Img from "./assets/compensado3.png";
import florestal1Img from "./assets/florestal1.png";
import florestal2Img from "./assets/florestal2.png";
import localImg from "./assets/local.png";
import pessoasImg from "./assets/pessoas.png";
import introVideo from "./assets/intro.mp4";

const WHATSAPP_COMERCIAL = "https://wa.me/5542999447875?text=Olá! Acessei o site do Grupo Iratim e gostaria de solicitar um orçamento.";
const WHATSAPP_ADM = "https://wa.me/554284083057";
const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61573351701971";
const LINKEDIN_URL = "https://www.linkedin.com/company/grupo-iratim";

const products = [
  {
    title: "TÁBUAS DE PINUS",
    description: "Madeira de reflorestamento com secagem controlada para maior estabilidade.",
    image: tabuaImg,
  },
  {
    title: "COMPENSADO PLASTIFICADO",
    description: "Ideal para fôrmas de concreto com alta exigência de acabamento e reuso.",
    image: compensado3Img,
  },
  {
    title: "COMPENSADO COLA FENÓLICA",
    description: "Resistente à umidade, perfeito para uso externo e naval.",
    image: compensado2Img,
  },
  {
    title: "COMPENSADO COLA BRANCA",
    description: "Excelente para mobiliário, forros e divisórias internas.",
    image: compensado1Img,
  }
];

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showFloatingButton, setShowFloatingButton] = useState(false);
  const [showScrollIndicator, setShowScrollIndicator] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  
  // Status de envio dos formulários
  const [leadStatus, setLeadStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [jobStatus, setJobStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  const heroRef = useRef(null);
  const timelineRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    // Aumentamos o tempo para 7 segundos conforme solicitado
    // O vídeo também encerrará a tela automaticamente ao chegar no fim (via evento onEnded no componente video)
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 7000); // 7 segundos para garantir a visualização da intro UHD
    return () => clearTimeout(timer);
  }, []);
  
  const { scrollY } = useScroll();
  const [hasScrolled, setHasScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setHasScrolled(latest > 50);
  });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const timelineX = useMotionValue(0);
  const scrollContentRef = useRef<HTMLDivElement>(null);
  const [dragConstraints, setDragConstraints] = useState({ left: 0, right: 0 });

  useEffect(() => {
    const updateConstraints = () => {
      if (timelineRef.current && scrollContentRef.current) {
        const containerWidth = timelineRef.current.offsetWidth;
        const contentWidth = scrollContentRef.current.scrollWidth;
        // Adding extra padding for the last item visibility
        setDragConstraints({
          left: -(contentWidth - containerWidth + 60),
          right: 0
        });
      }
    };

    updateConstraints();
    window.addEventListener("resize", updateConstraints);
    // Intersection observer or simple timeout to catch layout shifts
    const timer = setTimeout(updateConstraints, 500);

    const timeline = timelineRef.current;
    if (!timeline || isMobile) return;

    const handleWheel = (e: WheelEvent) => {
      const delta = e.deltaY * 0.8 || e.deltaX;
      const currentX = timelineX.get();
      
      const content = scrollContentRef.current;
      if (!content) return;

      const contentWidth = content.scrollWidth;
      const containerWidth = timeline.offsetWidth;
      const minX = -(contentWidth - containerWidth + 80);
      const maxX = 0;

      // Check boundaries to allow page scroll when timeline is at ends
      const isAtStart = currentX >= maxX && delta < 0;
      const isAtEnd = currentX <= minX && delta > 0;

      if (!isAtStart && !isAtEnd) {
        // Only prevent default if we're actually moving the timeline
        if (e.cancelable) {
          e.preventDefault();
        }
        timelineX.set(Math.max(minX, Math.min(maxX, currentX - delta)));
      }
    };

    timeline.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      timeline.removeEventListener("wheel", handleWheel);
      window.removeEventListener("resize", updateConstraints);
      clearTimeout(timer);
    };
  }, [isMobile, timelineX]);

  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.4]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;
      
      // Calculate if near bottom (e.g., footer area)
      const isNearBottom = currentScroll + clientHeight > scrollHeight - 400;

      if (currentScroll > 150 && !isNearBottom) {
        setShowFloatingButton(true);
      } else {
        setShowFloatingButton(false);
      }

      if (currentScroll > 20) {
        setShowScrollIndicator(false);
      } else {
        setShowScrollIndicator(true);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const revealVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const staggerItem = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  const sectionReveal = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 1, ease: [0.22, 1, 0.36, 1] }
    }
  };

  // Handlers para os formulários
  const handleLeadSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLeadStatus('sending');
    const formData = new FormData(e.currentTarget);
    try {
      await addDoc(collection(db, "leads"), {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        product: formData.get('product'),
        message: formData.get('message'),
        createdAt: serverTimestamp(),
      });
      setLeadStatus('success');
      (e.target as HTMLFormElement).reset();
      setTimeout(() => setLeadStatus('idle'), 5000);
    } catch (error) {
      console.error("Erro ao enviar lead:", error);
      setLeadStatus('error');
      setTimeout(() => setLeadStatus('idle'), 5000);
    }
  };

  const handleJobSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setJobStatus('sending');
    const formData = new FormData(e.currentTarget);
    try {
      await addDoc(collection(db, "applications"), {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        area: formData.get('area'),
        experience: formData.get('experience'),
        createdAt: serverTimestamp(),
      });
      setJobStatus('success');
      (e.target as HTMLFormElement).reset();
      setTimeout(() => {
        setJobStatus('idle');
        setIsJobModalOpen(false);
      }, 3000);
    } catch (error) {
      console.error("Erro ao enviar candidatura:", error);
      setJobStatus('error');
      setTimeout(() => setJobStatus('idle'), 5000);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ 
              y: "-100%",
              transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] }
            }}
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-white"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="relative w-full h-full flex items-center justify-center overflow-hidden"
            >
              <video
                autoPlay
                muted
                playsInline
                onEnded={() => setIsLoading(false)}
                className="w-screen h-screen object-cover"
              >
                <source src={introVideo} type="video/mp4" />
                Seu navegador não suporta vídeos.
              </video>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        animate={isLoading ? { y: 100, opacity: 0 } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1], delay: 0.1 }}
        className="min-h-screen bg-pantano font-sans text-white selection:bg-fosforo selection:text-pantano overflow-x-hidden"
      >
      {/* Navigation */}
      <nav className={`fixed top-0 z-50 w-full transition-all duration-500 ${hasScrolled ? 'bg-pantano/90 border-b border-fosforo/10 backdrop-blur-xl py-0' : 'bg-transparent border-b border-transparent py-2'}`}>
        <div className="mx-auto flex h-16 md:h-20 max-w-7xl items-center justify-center md:justify-between px-4 md:px-6">
          <motion.a 
            href="#inicio"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 group"
            onClick={() => setIsMenuOpen(false)}
          >
            <img 
              src={logoImg} 
              alt="Grupo Iratim" 
              className="h-8 md:h-12 w-auto object-contain transition-transform group-hover:scale-105" 
            />
          </motion.a>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden text-white p-2 z-50"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className="hidden items-center gap-10 md:flex">
            {[
              { label: "INÍCIO", href: "#inicio" },
              { label: "PRODUTOS", href: "#produtos" },
              { label: "SOBRE NÓS", href: "#sobre-nos" },
              { label: "TRABALHE CONOSCO", onClick: () => setIsJobModalOpen(true) },
              { label: "ONDE ESTAMOS", href: "#onde-estamos" }
            ].map((item) => (
              item.href ? (
                <a 
                  key={item.label}
                  href={item.href} 
                  className="group relative text-[11px] font-bold tracking-[0.2em] text-white/70 transition hover:text-fosforo uppercase"
                >
                  {item.label}
                  <span className="absolute -bottom-1 left-0 h-px w-0 bg-fosforo transition-all duration-300 group-hover:w-full" />
                </a>
              ) : (
                <button 
                  key={item.label}
                  onClick={item.onClick}
                  className="group relative text-[11px] font-bold tracking-[0.2em] text-white/70 transition hover:text-fosforo uppercase cursor-pointer"
                >
                  {item.label}
                  <span className="absolute -bottom-1 left-0 h-px w-0 bg-fosforo transition-all duration-300 group-hover:w-full" />
                </button>
              )
            ))}
            <motion.a 
              whileHover={{ scale: 1.05, backgroundColor: "rgba(145, 230, 0, 0.2)" }}
              whileTap={{ scale: 0.95 }}
              href={WHATSAPP_COMERCIAL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border-2 border-fosforo/50 bg-fosforo/10 backdrop-blur-md px-8 py-3 text-xs font-bold tracking-[0.1em] text-fosforo shadow-[0_0_20px_rgba(145,230,0,0.2)] transition-all uppercase"
            >
              SOLICITE SEU ORÇAMENTO
            </motion.a>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-pantano flex flex-col items-center justify-center p-6 md:hidden"
          >
            <div className="flex flex-col items-center gap-8 w-full">
              {[
                { label: "INÍCIO", href: "#inicio" },
                { label: "PRODUTOS", href: "#produtos" },
                { label: "SOBRE NÓS", href: "#sobre-nos" },
                { label: "ONDE ESTAMOS", href: "#onde-estamos" }
              ].map((item) => (
                <motion.a 
                  key={item.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  href={item.href} 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-2xl font-bold tracking-[0.2em] text-white hover:text-fosforo transition-colors uppercase"
                >
                  {item.label}
                </motion.a>
              ))}
              <motion.a 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                href={WHATSAPP_COMERCIAL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 rounded-full border-2 border-fosforo px-10 py-5 text-sm font-bold tracking-[0.1em] text-fosforo uppercase text-center w-full"
              >
                SOLICITE SEU ORÇAMENTO
              </motion.a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Sticky Button */}
      <AnimatePresence>
        {showFloatingButton && (
          <motion.div 
            initial={{ opacity: 0, y: 100, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 100, x: "-50%" }}
            className="fixed bottom-8 md:bottom-10 left-1/2 z-[9999] w-max max-w-[95vw]"
          >
            <motion.a 
              href={WHATSAPP_COMERCIAL}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05, y: -5, backgroundColor: "rgba(145, 230, 0, 0.2)" }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 md:gap-3 rounded-full border-2 border-fosforo/50 bg-fosforo/10 backdrop-blur-md px-5 md:px-8 py-3 md:py-4 font-display text-[10px] md:text-sm tracking-[0.15em] md:tracking-[0.2em] text-fosforo shadow-[0_0_30px_rgba(145,230,0,0.3)] transition-all uppercase whitespace-nowrap"
            >
              <MessageSquare size={16} className="animate-pulse md:w-[18px] md:h-[18px]" />
              SOLICITE SEU ORÇAMENTO
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section ref={heroRef} id="inicio" className="relative flex min-h-screen items-center overflow-hidden">
        <motion.div 
          style={{ y: heroY, opacity: heroOpacity }}
          className="absolute inset-0 z-0"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-pantano/20 via-pantano/60 to-pantano z-10" />
          <img 
            src={inicioImg} 
            alt="Floresta Grupo Iratim"
            className="h-[120%] w-full object-cover scale-110"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        <div className="relative z-20 mx-auto w-full max-w-7xl px-6 pt-32 pb-16 md:pt-48 md:pb-24 flex flex-col items-center justify-center min-h-screen">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={revealVariants}
            className="max-w-5xl mx-auto text-center"
          >
            <h1 className="mb-8 font-display text-xl sm:text-3xl md:text-5xl lg:text-6xl leading-[1.3] md:leading-[1.2] text-white break-words mx-auto">
              Seja bem-vindo ao <span className="font-normal text-fosforo">Grupo Iratim</span>. <br /> 
              <span className="font-semibold text-white inline-block whitespace-nowrap">Qualidade, Agilidade e Confiança.</span>
            </h1>
            <p className="mb-16 md:mb-24 max-w-3xl mx-auto text-base md:text-xl leading-relaxed font-light text-white/70">
              Há quase vinte anos de excelência no mercado madeireiro.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center">
              <motion.a 
                whileHover={{ scale: 1.05, backgroundColor: "rgba(145, 230, 0, 0.2)" }}
                whileTap={{ scale: 0.95 }}
                href={WHATSAPP_COMERCIAL}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-center gap-2 md:gap-4 rounded-full border-2 border-fosforo/50 bg-fosforo/10 backdrop-blur-md px-8 py-4 md:py-6 text-[11px] md:text-sm font-bold tracking-[0.2em] text-fosforo shadow-[0_0_20px_rgba(145,230,0,0.2)] transition-all uppercase text-center"
              >
                SOLICITE SEU ORÇAMENTO <ChevronRight className="transition group-hover:translate-x-1" size={16} />
              </motion.a>
              <a 
                href="#sobre-nos"
                className="flex items-center justify-center gap-2 md:gap-4 rounded-[4px] border border-white/20 px-8 py-4 md:py-6 text-[11px] md:text-sm font-bold tracking-[0.2em] text-white transition hover:bg-white hover:text-pantano uppercase text-center"
              >
                CONHEÇA A EMPRESA
              </a>
            </div>
          </motion.div>
          
          {/* Scroll Indicator */}
          <AnimatePresence>
            {showScrollIndicator && (
              <motion.div
                initial={{ opacity: 0, y: 10, x: "-50%" }}
                animate={{ opacity: 1, y: 0, x: "-50%" }}
                exit={{ opacity: 0, y: 20, x: "-50%" }}
                transition={{ duration: 0.5 }}
                className="absolute bottom-10 left-1/2 z-30 flex flex-col items-center gap-2"
              >
                <span className="text-[10px] font-bold tracking-[0.3em] text-fosforo/60 uppercase">ROLE</span>
                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="rounded-full border border-fosforo/30 bg-fosforo/5 p-2 text-fosforo/70 backdrop-blur-sm"
                >
                  <ChevronDown size={14} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Products Section */}
      <motion.section 
        id="produtos" 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, margin: "-100px", amount: 0.1 }}
        variants={sectionReveal}
        className="relative z-10 bg-white py-20 md:py-32 px-6"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, margin: "-100px", amount: 0.2 }}
            variants={revealVariants}
            className="mb-12 md:mb-20"
          >
            <div className="mb-8 flex items-center gap-6">
              <h2 className="shrink-0 font-display text-xs tracking-[0.3em] text-pantano uppercase">NOSSOS PRODUTOS</h2>
              <div className="h-px flex-1 bg-pantano/10" />
            </div>

            <div className="mb-12">
              <h3 className="font-display font-black text-3xl md:text-5xl mb-4 uppercase leading-tight text-pantano">CATÁLOGO</h3>
              <p className="max-w-2xl text-pantano text-base md:text-lg leading-relaxed font-light">
                Soluções técnicas em tábuas e compensados fabricados com madeira de reflorestamento e rigoroso controle de qualidade.
              </p>
            </div>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, margin: "-50px", amount: 0.1 }}
            className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {products.map((product, idx) => (
              <motion.div 
                key={idx}
                variants={staggerItem}
                whileHover="hover"
                className="group relative flex flex-col overflow-hidden rounded-[8px] border border-pantano/5 bg-pantano/[0.03] p-6 md:p-8 transition-all hover:bg-pantano/[0.05] hover:border-pantano/20"
              >
                <div className="mb-8 aspect-[5/4] overflow-hidden rounded-md">
                  <motion.img 
                    initial={{ filter: "grayscale(100%)", scale: 1 }}
                    whileInView={isMobile ? { filter: "grayscale(0%)" } : {}}
                    variants={{
                      hover: { filter: "grayscale(0%)", scale: 1.1 }
                    }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    viewport={{ once: false, margin: "-50px", amount: 0.5 }}
                    src={product.image} 
                    alt={product.title}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <motion.h3 
                  whileInView={isMobile ? { color: "#91E600" } : {}}
                  viewport={{ once: false, amount: 0.8 }}
                  className="mb-4 font-display font-black text-2xl tracking-wide uppercase leading-tight text-pantano group-hover:text-fosforo transition-colors"
                >
                  {product.title}
                </motion.h3>
                <p className="mb-10 text-[11px] text-pantano/50 leading-relaxed tracking-wider lowercase">
                  {product.description}
                </p>
                <motion.a 
                  whileHover={{ scale: 1.05, backgroundColor: "#13261D", color: "#FFFFFF", borderColor: "#13261D" }}
                  whileTap={{ scale: 0.95 }}
                  href={WHATSAPP_COMERCIAL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto block rounded-full border-2 border-fosforo bg-fosforo py-3 md:py-4 text-center text-[9px] md:text-[10px] font-bold tracking-[0.25em] text-pantano transition-all uppercase px-2 shadow-[0_5px_15px_rgba(145,230,0,0.3)]"
                >
                  SOLICITE SEU ORÇAMENTO
                </motion.a>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Stats / Dynamic Quote */}
      <motion.section 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, margin: "-100px", amount: 0.3 }}
        variants={sectionReveal}
        className="bg-fosforo py-24 px-6 overflow-hidden"
      >
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-16">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.5 }}
            className="flex-1 text-center md:text-left"
          >
            <h2 className="font-display font-black text-2xl sm:text-4xl lg:text-7xl text-pantano leading-[1.1] md:leading-[0.95] uppercase break-words">
              Recurso renovável, <br className="hidden md:block" /> valor <span className="text-pantano/40">permanente.</span>
            </h2>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.5 }}
            className="max-w-sm"
          >
            <p className="text-pantano font-medium text-base md:text-lg leading-relaxed italic border-l-4 border-pantano pl-4 md:pl-6 text-center md:text-left">
              "Nossa maior força está no respeito às nossas origens e no olhar atento ao futuro tecnológico da indústria."
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* About Section - Bento Style */}
      <motion.section 
        id="sobre-nos" 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, margin: "-100px", amount: 0.1 }}
        variants={sectionReveal}
        className="bg-pantano py-20 md:py-32 px-6"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.5 }}
            variants={revealVariants}
            className="mb-16 md:mb-20"
          >
            <div className="mb-8 flex items-center gap-6">
              <h2 className="shrink-0 font-display text-xs tracking-[0.3em] text-fosforo uppercase">HISTÓRIA E VISÃO</h2>
              <div className="h-px flex-1 bg-fosforo/20" />
            </div>
            
            <div className="mb-12">
              <h3 className="font-display font-black text-3xl md:text-5xl mb-4 uppercase leading-tight">NOSSAS TRAJETÓRIA</h3>
              <p className="text-white/40 text-[10px] uppercase tracking-[0.2em] animate-pulse">
                {isMobile ? "ARRATE PARA OS LADOS PARA NAVEGAR •••" : "ROLE O MOUSE SOBRE ESTE BOX PARA NAVEGAR NA HISTÓRIA •••"}
              </p>
            </div>
            
            <div ref={timelineRef} className="relative py-10 overflow-hidden">
              {/* Timeline Fades - Isolated to the scrollable area */}
              <div className="absolute inset-y-0 left-0 w-12 md:w-32 bg-gradient-to-r from-pantano via-pantano/80 to-transparent z-20 pointer-events-none" />
              <div className="absolute inset-y-0 right-0 w-12 md:w-32 bg-gradient-to-l from-pantano via-pantano/80 to-transparent z-20 pointer-events-none" />

              <motion.div 
                ref={scrollContentRef}
                style={{ x: timelineX }}
                drag="x"
                dragConstraints={dragConstraints}
                dragElastic={0.2}
                dragMomentum={true}
                dragTransition={{ power: 0.1, timeConstant: 200 }}
                className="flex gap-12 md:gap-24 cursor-grab active:cursor-grabbing pb-12 px-12 md:px-32"
              >
                {[
                  { year: "1980", title: "Fundação", desc: "Início das atividades com foco na extração consciente em Inácio Martins-PR." },
                  { year: "1995", title: "Unidade Industrial", desc: "Inauguração da primeira planta de processamento de grande porte." },
                  { year: "2008", title: "Manejo Certificado", desc: "Consolidação das práticas sustentáveis com certificações ambientais rigorosas." },
                  { year: "2018", title: "Inovação Digital", desc: "Integração de tecnologia de ponta para otimização da produção de Plywood." },
                  { year: "Hoje", title: "Referência Global", desc: "Liderança no mercado nacional e exportação para os principais pólos mundiais." }
                ].map((item, index) => (
                  <div 
                    key={index}
                    className="min-w-[280px] md:min-w-[350px] relative"
                  >
                    <div className="absolute top-0 left-0 w-full h-px bg-white/10" title="Linha do tempo" />
                    <div className="pt-8 text-left">
                      <span className="font-display text-4xl md:text-6xl font-black text-fosforo opacity-50 block mb-4">{item.year}</span>
                      <h4 className="font-display font-bold text-xl md:text-2xl uppercase mb-3 text-white">{item.title}</h4>
                      <p className="text-white/50 text-sm md:text-base font-light leading-relaxed">{item.desc}</p>
                    </div>
                    <div className="absolute top-[-4px] left-0 w-2 h-2 bg-fosforo rounded-full shadow-[0_0_10px_#91E600]" />
                  </div>
                ))}
              </motion.div>
            </div>
          </motion.div>

          <div className="grid gap-6 lg:grid-cols-3 lg:grid-rows-2">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              className="lg:col-span-2 bg-white/[0.03] p-8 sm:p-10 md:p-12 rounded-[12px] border border-white/5 group"
            >
              <motion.div
                whileInView={isMobile ? { scale: 1.1, color: "#91E600" } : {}}
                viewport={{ amount: 0.8 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-start"
              >
                <ShieldCheck className="text-fosforo mb-6 md:mb-8 transition-transform group-hover:scale-110 duration-300 w-10 h-10 md:w-12 md:h-12" />
                <h4 className="font-display font-black text-xl sm:text-2xl md:text-4xl mb-4 md:mb-6 uppercase transition-colors duration-300 group-hover:text-fosforo">VERTICALIZAÇÃO TOTAL</h4>
              </motion.div>
              <p className="text-white/60 text-sm sm:text-base md:text-lg leading-relaxed font-light text-left">
                Do manejo florestal certificado à industrialização do Plywood, o Grupo Iratim garante rastreabilidade e qualidade em cada centímetro de madeira produzida. Nossa força industrial é movida pela tradição regional de Inácio Martins.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ delay: 0.1 }}
              className="bg-bock/10 p-8 sm:p-10 md:p-12 rounded-[12px] border border-bock/20 flex flex-col group"
            >
              <motion.div
                whileInView={isMobile ? { scale: 1.05, color: "#91E600" } : {}}
                viewport={{ amount: 0.8 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-start"
              >
                <TreePine className="text-fosforo mb-6 md:mb-8 transition-transform group-hover:scale-110 duration-300 w-8 h-8 md:w-10 md:h-10" />
                <h4 className="font-display font-black text-xl sm:text-2xl md:text-3xl mb-3 md:mb-4 uppercase transition-colors duration-300 group-hover:text-fosforo">MISSÃO</h4>
              </motion.div>
              <div>
                <p className="text-white/60 text-sm sm:text-base md:text-lg leading-relaxed font-light text-left">
                  Entregar o mais alto padrão técnico, honrando a confiança de nossos parceiros comerciais.
                </p>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ delay: 0.2 }}
              className="bg-white/5 p-8 sm:p-10 md:p-12 rounded-[12px] border border-white/10 group"
            >
              <motion.div
                whileInView={isMobile ? { scale: 1.05, color: "#91E600" } : {}}
                viewport={{ amount: 0.8 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-start"
              >
                <Zap className="text-fosforo mb-6 md:mb-8 transition-transform group-hover:scale-110 duration-300 w-8 h-8 md:w-10 md:h-10" />
                <h4 className="font-display font-black text-xl sm:text-2xl md:text-3xl mb-3 md:mb-4 uppercase transition-colors duration-300 text-white group-hover:text-fosforo">VISÃO</h4>
              </motion.div>
              <p className="text-white/60 text-sm sm:text-base md:text-lg leading-relaxed font-light text-left">
                Ser o benchmark nacional em Plywood e sustentabilidade florestal até 2030.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-2 bg-pantano border border-white/10 rounded-[12px] overflow-hidden relative group h-[300px] md:h-full min-h-[300px]"
            >
              <motion.img 
                initial={{ filter: "grayscale(100%)", opacity: 0.3 }}
                whileInView={isMobile ? { filter: "grayscale(0%)", opacity: 0.5 } : {}}
                whileHover={{ filter: "grayscale(0%)", opacity: 0.5, scale: 1.05 }}
                transition={{ duration: 1, ease: "easeOut" }}
                viewport={{ once: false, amount: 0.5 }}
                src={pessoasImg} 
                alt="Equipe" 
                className="absolute inset-0 w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-pantano via-pantano/20 to-transparent p-8 sm:p-10 md:p-12 flex flex-col justify-end pointer-events-none">
                <motion.div
                  whileInView={isMobile ? { scale: 1.05, color: "#91E600" } : {}}
                  viewport={{ amount: 0.8 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col items-start"
                >
                  <MessageSquare className="text-fosforo mb-4 md:mb-6 transition-transform group-hover:scale-110 duration-300 w-10 h-10 md:w-12 md:h-12" />
                  <h4 className="font-display font-black text-xl sm:text-2xl md:text-3xl uppercase mb-1 md:mb-2 text-white transition-colors duration-300 group-hover:text-fosforo">VALORIZAÇÃO HUMANA</h4>
                </motion.div>
                <p className="text-white/60 text-sm sm:text-base md:text-lg leading-relaxed font-light text-left">O motor da nossa excelência industrial.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Forestry Section - Parallax Reveal */}
      <motion.section 
        id="sustentabilidade" 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, margin: "-100px", amount: 0.1 }}
        variants={sectionReveal}
        className="relative py-20 md:py-40 px-6 bg-white text-pantano overflow-hidden border-b border-pantano/5"
      >
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-16 md:mb-24 flex flex-col md:flex-row items-baseline gap-8">
            <h2 className="font-display font-black text-4xl sm:text-5xl md:text-[100px] leading-none uppercase tracking-tighter text-pantano break-words">FLORESTAL</h2>
            <div className="hidden md:block h-4 w-4 bg-fosforo rounded-full animate-ping" />
            <p className="max-w-lg text-sm md:text-lg text-pantano/60 font-medium tracking-wider">
              Gestão consciente de recursos em Inácio Martins-PR, conciliando alta produtividade industrial com regeneração ambiental.
            </p>
          </div>

          <div className="grid gap-12 lg:grid-cols-2">
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              className="group space-y-8"
            >
              <div className="aspect-video overflow-hidden rounded-[16px]">
                <motion.img 
                  initial={{ filter: "grayscale(100%)", scale: 1 }}
                  whileInView={isMobile ? { filter: "grayscale(0%)" } : {}}
                  whileHover={{ filter: "grayscale(0%)", scale: 1.05 }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  viewport={{ once: false, margin: "-100px", amount: 0.5 }}
                  src={florestal1Img} 
                  alt="Manejo" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex gap-6">
                <span className="font-display text-4xl text-fosforo">01</span>
                <div>
                  <h4 className="font-display font-black text-2xl uppercase mb-3 text-fosforo">MANEJO SUSTENTÁVEL</h4>
                  <p className="text-pantano/70 text-sm leading-relaxed tracking-wider">
                    Ciclos de colheita otimizados e replantio imediato para garantir a perenidade do ecossistema e do negócio.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ delay: 0.2 }}
              className="group space-y-8 lg:pt-20"
            >
              <div className="aspect-video overflow-hidden rounded-[16px]">
                <motion.img 
                  initial={{ filter: "grayscale(100%)", scale: 1 }}
                  whileInView={isMobile ? { filter: "grayscale(0%)" } : {}}
                  whileHover={{ filter: "grayscale(0%)", scale: 1.05 }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  viewport={{ once: false, margin: "-100px", amount: 0.5 }}
                  src={florestal2Img} 
                  alt="Social" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex gap-6">
                <span className="font-display text-4xl text-fosforo">02</span>
                <div>
                  <h4 className="font-display font-black text-2xl uppercase mb-3 text-fosforo">IMPACTO SOCIAL</h4>
                  <p className="text-pantano/70 text-sm leading-relaxed tracking-wider">
                    Geramos valor direto para Inácio Martins e região, priorizando mão de obra local e projetos comunitários.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Onde Estamos Section */}
      <motion.section 
        id="onde-estamos" 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, margin: "-100px", amount: 0.1 }}
        variants={sectionReveal}
        className="relative py-20 md:py-32 px-6 bg-white text-pantano"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="space-y-10">
              <div className="flex items-center gap-4">
                <h2 className="font-display text-xs tracking-[0.3em] text-fosforo uppercase font-bold">ONDE ESTAMOS</h2>
                <div className="h-px flex-1 bg-fosforo/20" />
              </div>
              <h3 className="font-display font-black text-4xl md:text-6xl uppercase leading-[0.9] text-pantano">NOSSA SEDE ADMINISTRATIVA</h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-fosforo/10 p-3 rounded-full text-fosforo">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold uppercase tracking-widest text-sm mb-1">LOCALIZAÇÃO PRINCIPAL</h4>
                    <p className="text-pantano/60 text-lg">Góis Artigas, s/n, Zona Rural <br /> Inácio Martins - PR, 84550-000</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-fosforo/10 p-3 rounded-full text-fosforo">
                    <TreePine size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold uppercase tracking-widest text-sm mb-1">POLO MADEIREIRO</h4>
                    <p className="text-pantano/60 text-lg tracking-wide">Uma das regiões mais ricas em recursos florestais de alta qualidade do Brasil.</p>
                  </div>
                </div>
              </div>
              <motion.a 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                href="https://www.google.com/maps/search/?api=1&query=Iratim+Madeiras+e+Compensados+Inacio+Martins+PR"
                target="_blank"
                rel="noopener noreferrer"
                className="flex md:inline-flex items-center justify-center md:justify-start gap-4 rounded-full bg-pantano px-10 py-5 text-sm font-bold tracking-[0.2em] text-white transition-all hover:bg-pantano/90 uppercase mx-auto md:mx-0 w-fit"
              >
                ABRIR NO GOOGLE MAPS <ExternalLink size={18} />
              </motion.a>
            </div>
            <div className="relative group overflow-hidden rounded-[24px] shadow-2xl">
              <div className="absolute inset-0 bg-fosforo/5 mix-blend-multiply transition-opacity group-hover:opacity-0" />
              <motion.img 
                initial={{ filter: "grayscale(100%)", scale: 1.05 }}
                whileInView={isMobile ? { filter: "grayscale(0%)", scale: 1.1 } : {}}
                variants={{
                  hover: { filter: "grayscale(0%)", scale: 1.1 }
                }}
                viewport={{ once: false, amount: 0.5 }}
                src={localImg} 
                alt="Localização Iratim" 
                className="w-full h-full object-cover transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="relative">
                  <div className="absolute inset-0 bg-fosforo animate-ping rounded-full opacity-40" />
                  <div className="bg-fosforo text-pantano p-4 rounded-full relative z-10 shadow-lg cursor-pointer">
                    <MapPin size={32} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Interessado Form Section */}
      <motion.section 
        id="conversa"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="bg-pantano py-20 md:py-32 px-6 border-t border-white/5"
      >
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="font-display font-black text-3xl md:text-5xl uppercase mb-4">INTERESSE EM NOSSOS PRODUTOS?</h2>
            <p className="text-white/60 font-light tracking-widest text-sm uppercase">Deixe seus dados e nossa equipe comercial entrará em contato.</p>
          </div>

          <form onSubmit={handleLeadSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/[0.02] p-8 md:p-12 rounded-2xl border border-white/5 backdrop-blur-sm">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-fosforo tracking-widest uppercase">NOME COMPLETO</label>
              <input 
                required
                name="name"
                type="text" 
                placeholder="Seu nome aqui"
                className="w-full bg-pantano border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-fosforo outline-none transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-fosforo tracking-widest uppercase">E-MAIL</label>
              <input 
                required
                name="email"
                type="email" 
                placeholder="seu@email.com"
                className="w-full bg-pantano border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-fosforo outline-none transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-fosforo tracking-widest uppercase">TELEFONE / WHATSAPP</label>
              <input 
                required
                name="phone"
                type="tel" 
                placeholder="(00) 00000-0000"
                className="w-full bg-pantano border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-fosforo outline-none transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-fosforo tracking-widest uppercase">PRODUTO DE INTERESSE</label>
              <select 
                required
                name="product"
                defaultValue=""
                className="w-full bg-pantano border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-fosforo outline-none transition-colors appearance-none"
              >
                <option value="" disabled>Selecione um produto</option>
                <option value="Tabuas de Pinus">Tábuas de Pinus</option>
                <option value="Compensado Plastificado">Compensado Plastificado</option>
                <option value="Compensado Fenolico">Compensado Cola Fenólica</option>
                <option value="Compensado Branco">Compensado Cola Branca</option>
                <option value="Outros">Outros</option>
              </select>
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-bold text-fosforo tracking-widest uppercase">MENSAGEM (OPCIONAL)</label>
              <textarea 
                name="message"
                placeholder="Como podemos ajudar?"
                rows={4}
                className="w-full bg-pantano border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-fosforo outline-none transition-colors resize-none"
              />
            </div>
            <div className="md:col-span-2 pt-4">
              <motion.button
                whileHover={{ scale: 1.02, backgroundColor: "#91E600", color: "#13261D" }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={leadStatus === 'sending'}
                className="w-full bg-fosforo/20 border-2 border-fosforo text-fosforo font-bold py-4 rounded-full tracking-[0.2em] text-sm uppercase transition-all shadow-lg hover:shadow-fosforo/20 disabled:opacity-50"
              >
                {leadStatus === 'sending' ? 'ENVIANDO...' : leadStatus === 'success' ? 'ENVIADO COM SUCESSO!' : leadStatus === 'error' ? 'ERRO AO ENVIAR. TENTE NOVAMENTE.' : 'ENVIAR SOLICITAÇÃO'}
              </motion.button>
            </div>
          </form>
        </div>
      </motion.section>

      {/* Mountain Silhouette Divider */}
      <div className="relative h-20 sm:h-32 md:h-48 w-full bg-pantano -mb-px pointer-events-none">
        <svg 
          viewBox="0 0 1440 320" 
          preserveAspectRatio="none" 
          className="absolute bottom-0 left-0 w-full h-full fill-black"
        >
          <path d="M0,320 L0,260 L40,240 L80,265 L120,230 L160,255 L220,180 L280,240 L340,210 L400,260 L460,110 L520,220 L580,180 L640,250 L710,130 L780,210 L850,160 L920,260 L990,120 L1060,230 L1130,190 L1200,260 L1280,70 L1360,200 L1440,150 L1440,320 Z" />
        </svg>
      </div>

      {/* Footer */}
      <footer className="bg-black pt-16 md:pt-32 pb-16 px-6 text-white border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-fosforo/5 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="mx-auto max-w-7xl relative z-10">
          <div className="grid gap-16 md:grid-cols-2 lg:grid-cols-3 mb-24">
            <div>
              <div className="flex items-center gap-2 mb-8">
                <img 
                  src={logoImg} 
                  alt="Grupo Iratim" 
                  className="h-10 md:h-16 w-auto object-contain" 
                />
              </div>
              <p className="text-[11px] text-white/40 leading-relaxed mb-10 max-w-xs tracking-[0.25em]">
                Força industrial do campo ao produto final. Excelência técnica em Pinus e Plywood.
              </p>
              <div className="flex gap-6">
                {[
                  { icon: Instagram, url: "https://instagram.com/grupo_iratim", label: "Instagram" },
                  { icon: Facebook, url: FACEBOOK_URL, label: "Facebook" },
                  { icon: Linkedin, url: LINKEDIN_URL, label: "Linkedin" },
                  { icon: Map, url: "https://www.google.com/maps/search/?api=1&query=Iratim+Madeiras+e+Compensados+Inacio+Martins+PR", label: "Google" }
                ].map((social) => (
                  <motion.a 
                    key={social.label}
                    whileHover={{ scale: 1.1, color: "#91E600" }}
                    href={social.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex flex-col items-center gap-2 text-white/40 transition group text-center"
                  >
                    <social.icon size={20} />
                    <span className="text-[8px] font-bold tracking-widest">{social.label}</span>
                  </motion.a>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-8">
              <div>
                <span className="block text-[10px] font-bold text-white uppercase mb-4 tracking-[0.4em] opacity-40">LOCALIZAÇÃO</span>
                <a 
                  href="https://www.google.com/maps/search/?api=1&query=Iratim+Madeiras+e+Compensados+Inacio+Martins+PR"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-white/70 font-light leading-loose flex items-start gap-3 hover:text-fosforo transition"
                >
                  <MapPin size={18} className="text-fosforo shrink-0" />
                  Góis Artigas, Inácio Martins - PR
                </a>
              </div>
              
              <div className="pt-6 border-t border-white/5 space-y-4">
                <div>
                  <span className="block text-[10px] font-bold text-white uppercase mb-2 tracking-[0.4em] opacity-40">E-MAIL</span>
                  <a href="mailto:iratimplywood@gmail.com" className="text-sm text-white/70 font-light flex items-center gap-3 hover:text-fosforo transition">
                    <Mail size={18} className="text-fosforo shrink-0" />
                    iratimplywood@gmail.com
                  </a>
                </div>

                <div className="pt-4">
                  <span className="block text-[10px] font-bold text-white uppercase mb-2 tracking-[0.4em] opacity-40">CONTATO</span>
                  <div className="space-y-3">
                    <a href={WHATSAPP_COMERCIAL} target="_blank" rel="noopener noreferrer" className="text-sm text-white/70 font-light flex items-center gap-3 hover:text-fosforo transition">
                      <Phone size={18} className="text-fosforo shrink-0" />
                      Comercial: (42) 99944-7875
                    </a>
                    <a href={WHATSAPP_ADM} target="_blank" rel="noopener noreferrer" className="text-sm text-white/70 font-light flex items-center gap-3 hover:text-fosforo transition">
                      <Phone size={18} className="text-fosforo shrink-0" />
                      Administrativo: (42) 8408-3057
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/5">
                <span className="block text-[10px] font-bold text-white uppercase mb-4 tracking-[0.4em] opacity-40">HORÁRIO DE ATENDIMENTO</span>
                <p className="text-xs text-white/50 font-light leading-relaxed">
                  Segunda a Quinta: 08h às 12h | 13h às 18h <br />
                  Sexta: 08h às 12h | 13h às 17h <br />
                  Sábados: Fechados conforme o quarto mandamento bíblico
                </p>
              </div>
            </div>

            <div className="lg:text-right flex flex-col justify-between items-center lg:items-end">
              <div className="flex flex-col gap-4 items-center lg:items-end w-full">
                <motion.a 
                  whileHover={{ scale: 1.05, backgroundColor: "rgba(145, 230, 0, 0.2)" }}
                  whileTap={{ scale: 0.95 }}
                  href={WHATSAPP_COMERCIAL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-full border-2 border-fosforo/50 bg-fosforo/10 backdrop-blur-md px-6 md:px-10 py-4 md:py-5 text-[10px] md:text-sm font-bold tracking-[0.2em] text-fosforo shadow-[0_0_20px_rgba(145,230,0,0.2)] transition-all uppercase text-center w-full md:w-auto"
                >
                  SOLICITE SEU ORÇAMENTO
                </motion.a>
                <motion.button 
                  whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.05)" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsJobModalOpen(true)}
                  className="inline-block rounded-full border border-white/20 bg-transparent px-6 md:px-10 py-3 text-[9px] md:text-xs font-bold tracking-[0.2em] text-white/60 transition-all uppercase text-center w-full md:w-auto cursor-pointer"
                >
                  TRABALHE CONOSCO
                </motion.button>
              </div>
              <p className="mt-12 text-[10px] text-white/20 tracking-[0.4em] font-bold text-center lg:text-right">
                © {new Date().getFullYear()} Grupo Iratim. <br /> Todos os direitos reservados.
              </p>
            </div>
          </div>

          <div className="text-center pt-8 md:pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
            <span className="text-[8px] text-white/10 tracking-[1em] uppercase">INÁCIO MARTINS • PARANÁ • BRASIL</span>
            <p className="text-[9px] text-white/20 tracking-wider italic">
              Desenvolvido por <span className="font-bold not-italic text-white/30">Luan Ribeiro</span>
            </p>
          </div>
        </div>
      </footer>
      </motion.div>

      {/* Trabalhe Conosco Modal */}
      <AnimatePresence>
        {isJobModalOpen && (
          <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4 md:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsJobModalOpen(false)}
              className="absolute inset-0 bg-pantano/90 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl"
            >
              <div className="bg-pantano p-8 md:p-12 text-white relative">
                <button 
                  onClick={() => setIsJobModalOpen(false)}
                  className="absolute top-6 right-6 text-white/40 hover:text-fosforo transition-colors"
                >
                  <X size={24} />
                </button>
                <span className="inline-block text-[10px] font-bold text-fosforo tracking-[0.3em] uppercase mb-4">VENHA CRESCER COM A GENTE</span>
                <h2 className="font-display font-black text-3xl md:text-5xl uppercase leading-tight">TRABALHE <br /> CONOSCO</h2>
              </div>
              
              <div className="p-8 md:p-12">
                <form onSubmit={handleJobSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold text-pantano/40 tracking-widest uppercase">NOME COMPLETO</label>
                    <input 
                      required
                      name="name"
                      type="text" 
                      placeholder="Seu nome"
                      className="w-full bg-pantano/[0.03] border border-pantano/10 rounded-lg px-4 py-3 text-sm text-pantano focus:border-fosforo outline-none transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold text-pantano/40 tracking-widest uppercase">E-MAIL</label>
                    <input 
                      required
                      name="email"
                      type="email" 
                      placeholder="seu@email.com"
                      className="w-full bg-pantano/[0.03] border border-pantano/10 rounded-lg px-4 py-3 text-sm text-pantano focus:border-fosforo outline-none transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold text-pantano/40 tracking-widest uppercase">TELEFONE</label>
                    <input 
                      required
                      name="phone"
                      type="tel" 
                      placeholder="(00) 00000-0000"
                      className="w-full bg-pantano/[0.03] border border-pantano/10 rounded-lg px-4 py-3 text-sm text-pantano focus:border-fosforo outline-none transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold text-pantano/40 tracking-widest uppercase">ÁREA DE INTERESSE</label>
                    <select 
                      required
                      name="area"
                      defaultValue=""
                      className="w-full bg-pantano/[0.03] border border-pantano/10 rounded-lg px-4 py-3 text-sm text-pantano focus:border-fosforo outline-none transition-colors appearance-none"
                    >
                      <option value="" disabled>Selecione</option>
                      <option value="Producao">Produção</option>
                      <option value="Logistica">Logística</option>
                      <option value="Administrativo">Administrativo</option>
                      <option value="Comercial">Comercial</option>
                      <option value="Outros">Outros</option>
                    </select>
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-[9px] font-bold text-pantano/40 tracking-widest uppercase">EXPERIÊNCIAS ANTERIORES</label>
                    <textarea 
                      required
                      name="experience"
                      placeholder="Conte-nos um pouco sobre você..."
                      rows={3}
                      className="w-full bg-pantano/[0.03] border border-pantano/10 rounded-lg px-4 py-3 text-sm text-pantano focus:border-fosforo outline-none transition-colors resize-none"
                    />
                  </div>
                  <div className="md:col-span-2 pt-4">
                    <motion.button
                      whileHover={{ scale: 1.02, backgroundColor: "#13261D", color: "#FFF" }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={jobStatus === 'sending'}
                      className="w-full bg-pantano text-white font-bold py-4 rounded-full tracking-[0.2em] text-sm uppercase transition-all shadow-xl disabled:opacity-50"
                    >
                      {jobStatus === 'sending' ? 'ENVIANDO...' : jobStatus === 'success' ? 'CURRÍCULO ENVIADO!' : 'ENVIAR CANDIDATURA'}
                    </motion.button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
