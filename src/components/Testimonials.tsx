import { motion } from 'motion/react';
import { Quote, Star } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'testimonials'), (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTestimonials(docs.length > 0 ? docs : [
        {
          name: "Alex Johnson",
          role: "CEO at TechFlow",
          content: "Great automation solution! Shahed saved us hours of manual work with his smart scripts. Highly recommended for any AI needs.",
          image: "https://i.pravatar.cc/150?u=alex"
        },
        {
          name: "Sarah Miller",
          role: "Product Designer",
          content: "Professional and clean website design. The implementation was flawless and the performance is outstanding.",
          image: "https://i.pravatar.cc/150?u=sarah"
        }
      ]);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (testimonials.length === 0) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials]);

  return (
    <section id="testimonials" className="py-24 relative overflow-hidden">
      {/* Decorative */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-brand-pink/5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row gap-16 items-center">
          <div className="w-full md:w-1/3">
            <h2 className="text-sm font-bold tracking-[0.4em] uppercase text-brand-pink mb-4">Reviews</h2>
            <h3 className="font-display font-bold leading-tight mb-6 section-title">What My <span className="text-gradient">Clients</span> Say</h3>
            <p className="text-white/40 leading-relaxed mb-8">
              User satisfaction is at the core of my work. Here is what some of my recent clients have to say about our collaborations.
            </p>
            <div className="flex gap-2">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1 rounded-full transition-all duration-300 ${activeIndex === idx ? 'w-12 bg-brand-pink' : 'w-4 bg-white/20'}`}
                />
              ))}
            </div>
          </div>

          <div className="w-full md:w-2/3">
            <div className="relative h-[400px]">
              {testimonials.map((t, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ 
                    opacity: activeIndex === idx ? 1 : 0, 
                    x: activeIndex === idx ? 0 : 50,
                    scale: activeIndex === idx ? 1 : 0.9
                  }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className={`absolute inset-0 glass p-12 rounded-[2rem] border border-white/5 flex flex-col justify-between ${activeIndex === idx ? 'z-20' : 'z-10 pointer-events-none'}`}
                >
                  <div>
                    <div className="text-brand-pink mb-6">
                      <Quote size={48} fill="currentColor" opacity="0.2" />
                    </div>
                    <p className="text-2xl text-white/90 font-medium italic leading-relaxed">
                      "{t.content}"
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <img src={t.image} alt={t.name} className="w-16 h-16 rounded-2xl border border-white/10" referrerPolicy="no-referrer" />
                      <div>
                        <h4 className="text-lg font-bold">{t.name}</h4>
                        <p className="text-sm text-white/40">{t.role}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={18} fill="currentColor" />
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
