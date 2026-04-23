import React from 'react';
import { motion } from 'framer-motion';
import { 
  MessageCircle, 
  Brain, 
  Wind, 
  BookText, 
  AlertCircle, 
  LineChart, 
  ArrowRight,
  Shield,
  Heart,
  Users
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { NeuralNoise } from '../components/ui/neural-noise';
import FeatureCarouselDemo from '../components/ui/feature-carousel-demo';
import prabhImage from '../assets/prabh.jpg';
import garvitImage from '../assets/garvit.jpg';


const LandingPage = () => {
  const navigate = useNavigate();
  const { token } = useAuth();

  const features = [
    {
      icon: <MessageCircle className="w-6 h-6 text-blue-500" />,
      title: "AI Companion",
      description: "Engage in meaningful, empathetic conversations with our localized AI assistant tuned for mental support."
    },
    {
      icon: <Brain className="w-6 h-6 text-purple-500" />,
      title: "Emotion Detection",
      description: "Advanced MentalRoBERTa engine analyzes your feelings to provide nuanced, data-driven insights."
    },
    {
      icon: <LineChart className="w-6 h-6 text-emerald-500" />,
      title: "Mood Tracking",
      description: "Visualize your emotional journey over time with detailed charts and trend analysis."
    },
    {
      icon: <Wind className="w-6 h-6 text-sky-400" />,
      title: "Guided Breathing",
      description: "Interactive tools designed to help you ground yourself and manage stress in real-time."
    },
    {
      icon: <BookText className="w-6 h-6 text-amber-500" />,
      title: "Encrypted Journal",
      description: "A secure, private space to document your thoughts, protected by industry-standard encryption."
    },
    {
      icon: <AlertCircle className="w-6 h-6 text-rose-500" />,
      title: "Crisis Support",
      description: "Immediate detection of traumatic triggers with instant access to crisis resources."
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="landing-container bg-[var(--bg)] min-h-screen text-[var(--text)] overflow-hidden">
      <NeuralNoise opacity={0.4} />
      {/* ──  Hero Section  ── */}
      <section className="relative pt-20 pb-16 px-6 flex flex-col items-center text-center">

        
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="badge badge-neutral mb-6"
        >
          MindBridge | v1.0
        </motion.div>

        <motion.h1 
          className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-[var(--text)] to-[var(--accent)] bg-clip-text text-transparent mb-6 max-w-4xl"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          Your Bridge to <br/> Mental Clarity
        </motion.h1>

        <motion.p 
          className="text-lg text-[var(--text-muted)] max-w-2xl mb-10"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          An AI-powered sanctuary designed to understand, support, and guide you through your emotional journey. Built with empathy at its core.
        </motion.p>

        <motion.div 
          className="flex gap-4"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {token ? (
            <button 
              onClick={() => navigate('/dashboard')} 
              className="btn btn-primary px-8 py-4 text-lg"
            >
              Go to Dashboard <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <>
              <button 
                onClick={() => navigate('/auth')} 
                className="btn btn-primary px-8 py-4 text-lg"
              >
                Get Started
              </button>
              <button 
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="btn btn-ghost px-8 py-4 text-lg"
              >
                Learn More
              </button>
            </>
          )}
        </motion.div>
      </section>

      {/* ──  About Section  ── */}
      <section className="py-24 px-6 max-w-6xl mx-auto border-y border-[var(--border)]">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ x: -30, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold mb-6">What is MindBridge?</h2>
            <p className="text-[var(--text-muted)] mb-6 text-lg leading-relaxed">
              MindBridge is more than just a chatbot. It's an AI-Based Mental Health Support System that bridges the gap between digital accessibility and human-like empathy. 
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[var(--accent)]/10 rounded-lg">
                  <Shield className="w-5 h-5 text-[var(--accent)]" />
                </div>
                <span>Privacy-first, encrypted infrastructure</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Heart className="w-5 h-5 text-emerald-500" />
                </div>
                <span>Trained for high-empathy interactions</span>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ x: 30, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="card bg-gradient-to-br from-[var(--bg-elevated)] to-[var(--bg-card)] p-10"
          >
            <h3 className="text-xl font-bold mb-4 italic text-[var(--accent)]">"Why do we need it?"</h3>
            <p className="text-[var(--text-muted)] italic text-lg">
              "Traditional AI often lacks emotional depth, and professional help can be inaccessible. MindBridge provides an immediate, safe, and semi-human bridge for those who need a voice to listen, anytime, anywhere."
            </p>
          </motion.div>
        </div>
      </section>

      {/* ──  Features Section  ── */}
      <section id="features" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Powerful Features</h2>
          <p className="text-[var(--text-muted)]">Everything you need for your mental well-being in one place.</p>
        </div>
        
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-8"
        >
          {features.map((feature, idx) => (
            <motion.div 
              key={idx}
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className="card group hover:border-[var(--accent)] transition-all"
            >
              <div className="mb-4 inline-block p-3 rounded-xl bg-[var(--bg-elevated)] group-hover:bg-[var(--accent)]/10 transition-colors">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
              <p className="text-[var(--text-muted)] text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ──  Feature Carousel  ── */}
      <section className="py-8 px-4 max-w-7xl mx-auto">
        <FeatureCarouselDemo />
      </section>

      {/* ──  Team Section  ── */}
      <section className="py-24 px-6 bg-[var(--bg-elevated)]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block p-4 bg-white/5 rounded-2xl mb-8 backdrop-blur-sm border border-white/10">
            <Users className="w-10 h-10 text-[var(--accent)]" />
          </div>
          <h2 className="text-3xl font-bold mb-12">The Developers</h2>
          <div className="flex flex-wrap justify-center gap-12">
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-[var(--accent)] shadow-lg shadow-[var(--accent)]/20">
                <img src={garvitImage} alt="Garvit Rana" className="w-full h-full object-cover" />
              </div>
              <p className="font-bold">Garvit Rana</p>
              <p className="text-sm text-[var(--text-muted)]">3rd Year AIML</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-[var(--accent)] shadow-lg shadow-[var(--accent)]/20">
                <img src={prabhImage} alt="Prabh Deep Singh" className="w-full h-full object-cover" />
              </div>
              <p className="font-bold">Prabh Deep Singh</p>
              <p className="text-sm text-[var(--text-muted)]">3rd Year AIML</p>
            </div>
          </div>
          <div className="mt-12 text-[var(--text-muted)]">
            <p>Guided by: <strong>Dr. Mohammad Ahsan</strong></p>
          </div>
        </div>
      </section>

      {/* ──  Footer CTA  ── */}
      <section className="py-24 px-6 text-center">
        <h2 className="text-4xl font-bold mb-8">Start your journey today.</h2>
        {!token && (
          <button 
            onClick={() => navigate('/auth')} 
            className="btn btn-primary px-12 py-5 text-xl rounded-2xl shadow-xl shadow-blue-500/20"
          >
            Create Your Free Account
          </button>
        )}
      </section>

      <footer className="py-8 px-6 border-t border-[var(--border)] text-center text-sm text-[var(--text-muted)]">
        &copy; {new Date().getFullYear()} MindBridge. All rights reserved.
      </footer>
    </div>
  );
};

export default LandingPage;
