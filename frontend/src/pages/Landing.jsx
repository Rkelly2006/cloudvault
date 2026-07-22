import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Cloud, Shield, Sparkles, Share2, Brain, Zap } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const features = [
  {
    icon: Brain,
    title: 'ML-Powered',
    desc: 'Automatic categorization, OCR, smart search, and intelligent recommendations.',
  },
  {
    icon: Shield,
    title: 'Secure by design',
    desc: 'JWT auth, role-based access, rate-limiting, helmet headers, and quota enforcement.',
  },
  {
    icon: Share2,
    title: 'Granular sharing',
    desc: 'Share with users by email, or create public links with view / download / edit permissions.',
  },
  {
    icon: Zap,
    title: 'Real-time updates',
    desc: 'Socket.IO delivers upload progress, share invites, and notifications instantly.',
  },
];

export default function Landing() {
  const token = useAuthStore((s) => s.token);
  return (
    <div className="min-h-screen bg-mesh-light dark:bg-mesh-dark">
      <nav className="px-6 lg:px-12 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-pink-500 grid place-items-center text-white shadow">
            <Cloud className="w-5 h-5" />
          </div>
          <span className="font-extrabold tracking-tight text-xl">CloudVault</span>
        </div>
        <div className="flex items-center gap-3">
          {token ? (
            <Link to="/dashboard" className="btn-primary">Open Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Sign in</Link>
              <Link to="/register" className="btn-primary">Get started</Link>
            </>
          )}
        </div>
      </nav>

      <section className="px-6 lg:px-12 pt-12 lg:pt-24 pb-20 text-center max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/60 dark:bg-slate-900/60 backdrop-blur border border-slate-200 dark:border-slate-800 text-sm"
        >
          <Sparkles className="w-4 h-4 text-brand-500" />
          Final-year project — clean architecture, ML, real-time
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight mt-6"
        >
          Your files, <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-500 via-pink-500 to-orange-400">smarter</span>.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-lg text-slate-600 dark:text-slate-300 mt-6 max-w-2xl mx-auto"
        >
          A cloud storage and sharing platform with machine-learning features:
          automatic classification, duplicate detection, OCR, and intelligent recommendations.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex items-center justify-center gap-3 mt-8"
        >
          <Link to={token ? '/dashboard' : '/register'} className="btn-primary text-base px-6 py-3">
            {token ? 'Open Dashboard' : 'Create an account'}
          </Link>
          <a href="#features" className="btn-ghost text-base px-6 py-3">
            See features
          </a>
        </motion.div>
      </section>

      <section id="features" className="px-6 lg:px-12 pb-24 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="card p-6"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 grid place-items-center mb-4">
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg">{f.title}</h3>
              <p className="text-sm text-slate-500 mt-1">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="px-6 lg:px-12 py-8 border-t border-slate-200/60 dark:border-slate-800 text-center text-sm text-slate-500">
        Built with React, Express, MongoDB & FastAPI · CloudVault {new Date().getFullYear()}
      </footer>
    </div>
  );
}
