import { motion } from 'framer-motion'
import { AlertTriangle, Phone, ExternalLink, Heart, MessageSquare } from 'lucide-react'

export default function CrisisPage() {
  const RESOURCES = [
    {
      name:   'iCall — TISS',
      number: '9152987821',
      hours:  'Mon–Sat, 8am–10pm',
      desc:   'Free, confidential psychological counselling by trained professionals.',
      type:   'call',
    },
    {
      name:   'Vandrevala Foundation',
      number: '1860-2662-345',
      hours:  '24/7',
      desc:   '24/7 mental health helpline in multiple Indian languages.',
      type:   'call',
    },
    {
      name:   'iCall WhatsApp',
      number: '9152987821',
      hours:  'Mon–Sat, 8am–10pm',
      desc:   'Text support via WhatsApp for those who prefer not to call.',
      type:   'whatsapp',
    },
    {
      name:   'SNEHI',
      number: '044-24640050',
      hours:  'Mon–Fri, 8am–10pm',
      desc:   'Emotional support and suicide prevention helpline.',
      type:   'call',
    },
    {
      name:   'Fortis Stress Helpline',
      number: '8376804102',
      hours:  '24/7',
      desc:   'Dedicated mental health support from Fortis Healthcare.',
      type:   'call',
    },
  ]

  const SELF_HELP = [
    { icon: '🌬️', title: 'Breathing Circle',    desc: 'Guided breathing to anchor your nervous system.',     route: '/tools/breathing' },
    { icon: '📓', title: 'Safe Reflection',    desc: 'Externalize thoughts in your private journal.',          route: '/journal' },
    { icon: '💬', title: 'Open Dialogue',     desc: 'MindBridge AI is always here to listen.',             route: '/chat' },
  ]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}
    >
      <header>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Support Hub</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>You're taking a brave step by being here. We're here for you.</p>
      </header>

      {/* Urgent Warning */}
      <div className="zenith-card zenith-glass" style={{ 
        background: 'rgba(239, 68, 68, 0.08)', 
        borderColor: 'rgba(239, 68, 68, 0.3)',
        padding: '2rem' 
      }}>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
          <div style={{ background: 'var(--depression)', color: 'white', padding: '0.8rem', borderRadius: '12px' }}>
            <AlertTriangle size={28} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', color: 'var(--depression)', marginBottom: '0.75rem' }}>Immediate Assistance</h2>
            <p style={{ fontSize: '1rem', lineHeight: 1.6, color: 'var(--text)' }}>
              If you are in immediate danger, please dial <strong>112</strong> immediately.
              For specialized mental health emergencies, the listed helplines provide qualified, sensitive support.
            </p>
          </div>
        </div>
      </div>

      {/* Helplines List */}
      <section>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Phone size={18} className="text-accent" /> Professional Helplines
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {RESOURCES.map((r, idx) => (
            <motion.div 
              key={r.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="zenith-card zenith-glass" 
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem' }}
            >
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{r.name}</div>
                <div className="badge badge-accent" style={{ marginBottom: '0.75rem' }}>{r.hours}</div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: '450px' }}>{r.desc}</p>
              </div>
              <a
                href={r.type === 'whatsapp' ? `https://wa.me/91${r.number.replace(/[^0-9]/g, '')}` : `tel:${r.number}`}
                className="zenith-btn zenith-btn-primary"
                style={{ 
                  textDecoration: 'none', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.6rem',
                  padding: '1rem 1.5rem',
                  fontSize: '0.95rem'
                }}
              >
                {r.type === 'whatsapp' ? <MessageSquare size={18} /> : <Phone size={18} />}
                {r.number}
              </a>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Quick Acts */}
      <section>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Heart size={18} className="text-accent" /> Self-Stability Tools
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
          {SELF_HELP.map(s => (
            <motion.a 
              key={s.title} 
              href={s.route}
              whileHover={{ y: -5 }}
              className="zenith-card zenith-glass"
              style={{ padding: '1.5rem', textDecoration: 'none', textAlign: 'center' }}
            >
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{s.icon}</div>
              <div style={{ fontWeight: 800, color: 'var(--text)', fontSize: '1.1rem', marginBottom: '0.5rem' }}>{s.title}</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{s.desc}</p>
            </motion.a>
          ))}
        </div>
      </section>

      {/* Reassurance */}
      <div className="zenith-card zenith-glass" style={{ textAlign: 'center', background: 'var(--accent-soft)', border: '1px solid var(--accent)', padding: '2rem' }}>
        <p style={{ fontSize: '1rem', lineHeight: 1.8, color: 'var(--text)', fontStyle: 'italic' }}>
          "This moment of distress is a storm passing through. It does not define the landscape of your life. 
          Reaching out is an act of extreme strength, not weakness. Keep going."
        </p>
      </div>
    </motion.div>
  )
}
