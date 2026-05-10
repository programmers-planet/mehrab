import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Mail, Github, Linkedin, Facebook, Globe } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [logoText, setLogoText] = useState('SHAHED.DEV');
  const [logoImage, setLogoImage] = useState('');
  const [navLinks, setNavLinks] = useState<any[]>([]);
  const [socialLinks, setSocialLinks] = useState<any[]>([]);
  const location = useLocation();

  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const unsubLogo = onSnapshot(doc(db, 'config', 'pages'), (snapshot) => {
      if (snapshot.exists()) {
        const site = snapshot.data().site;
        if (site?.logoText) setLogoText(site.logoText);
        if (site?.logoImage) setLogoImage(site.logoImage);
        if (site?.socialLinks) setSocialLinks(site.socialLinks);
      }
    });

    const unsubNav = onSnapshot(doc(db, 'config', 'navigation'), (doc) => {
      if (doc.exists()) {
        setNavLinks(doc.data().links || []);
      } else {
        setNavLinks([
          { name: 'Home', href: '/' },
          { name: 'About', href: '#about' },
          { name: 'Services', href: '#services' },
          { name: 'Portfolio', href: '/portfolio' },
          { name: 'Blog', href: '/blog' },
          { name: 'Contact', href: '#contact' },
        ]);
      }
    });

    return () => {
      unsubLogo();
      unsubNav();
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll Lock Fix
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const NavItem = ({ link, idx, isMobile = false }: { link: any, idx: number, isMobile?: boolean }) => {
    const commonClass = isMobile 
      ? "text-4xl font-display font-black text-white hover:text-brand-pink transition-colors uppercase tracking-tight"
      : "text-[13px] font-semibold text-gray-400 hover:text-white transition-colors uppercase tracking-[0.2em]";

    const isAnchor = link.href.startsWith('#');
    const finalHref = isHomePage ? link.href : (isAnchor ? `/${link.href}` : link.href);

    if (finalHref.startsWith('/') && !finalHref.includes('#')) {
      return (
        <Link 
          to={finalHref}
          className={commonClass}
          onClick={() => isMobile && setIsMobileMenuOpen(false)}
        >
          {link.name}
        </Link>
      );
    }

    return (
      <a
        href={finalHref}
        onClick={() => isMobile && setIsMobileMenuOpen(false)}
        className={commonClass}
      >
        {link.name}
      </a>
    );
  };

  return (
    <nav 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'py-4 glass-dark shadow-2xl' : 'py-6 bg-transparent border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center"
        >
          <Link to="/" className="text-2xl font-display font-bold italic tracking-tighter">
            {logoImage ? (
              <img 
                src={logoImage} 
                alt={logoText} 
                className="h-8 md:h-10 w-auto object-contain" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-gradient underline-offset-8 transition-all hover:underline decoration-brand-pink/30">
                {logoText}
              </span>
            )}
          </Link>
        </motion.div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link, idx) => (
            <motion.div
              key={link.name}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <NavItem link={link} idx={idx} />
            </motion.div>
          ))}
          <motion.a
            href={isHomePage ? "#contact" : "/#contact"}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="px-6 py-2.5 bg-gradient text-white rounded-full text-sm font-bold glow-shadow active:scale-95 transition-all text-center"
          >
            Hire Me
          </motion.a>
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-white/70 hover:text-white"
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 h-screen w-full bg-dark-surface z-[60] flex flex-col items-center justify-center p-6"
          >
            {/* Close button inside full menu */}
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute top-8 right-8 p-3 text-white/70 hover:text-white glass rounded-full"
            >
              <X size={32} />
            </button>

            <div className="flex flex-col items-center gap-8 w-full max-w-sm">
              {navLinks.map((link, idx) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + idx * 0.1 }}
                >
                  <NavItem link={link} idx={idx} isMobile={true} />
                </motion.div>
              ))}
              <motion.a
                href={isHomePage ? "#contact" : "/#contact"}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-center py-5 bg-gradient text-white rounded-2xl font-bold text-xl glow-shadow mt-4"
              >
                Hire Me
              </motion.a>
            </div>

            {/* Socials in mobile menu */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="absolute bottom-12 flex gap-6"
            >
              {socialLinks.length > 0 ? (
                socialLinks.map((social: any, idx: number) => (
                  <a 
                    key={idx} 
                    href={social.url} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="h-8 w-8 flex items-center justify-center overflow-hidden transition-all duration-300"
                    style={{ color: social.color || '#9ca3af' }}
                    onMouseEnter={(e) => {
                      if (social.hoverColor) e.currentTarget.style.color = social.hoverColor;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = social.color || '#9ca3af';
                    }}
                  >
                    {social.faIcon ? (
                      social.faIcon.includes('<') ? (
                        <span dangerouslySetInnerHTML={{ __html: social.faIcon }} className="text-xl flex items-center justify-center h-full w-full" />
                      ) : (
                        <i className={`${social.faIcon} text-xl`}></i>
                      )
                    ) : social.icon && typeof social.icon === 'string' ? (
                      <img src={social.icon} alt={social.platform} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                    ) : (
                      <Globe size={24}/>
                    )}
                  </a>
                ))
              ) : (
                <>
                  <div className="text-white/40 hover:text-brand-pink transition-colors cursor-pointer"><Github size={24}/></div>
                  <div className="text-white/40 hover:text-brand-pink transition-colors cursor-pointer"><Linkedin size={24}/></div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
