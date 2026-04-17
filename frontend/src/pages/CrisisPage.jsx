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
    { icon: '🌬️', title: 'Breathing Exercise',    desc: 'Use our guided breathing tool to calm your body right now.',     route: '/tools/breathing' },
    { icon: '📓', title: 'Write It Out',           desc: 'Journaling can help process difficult emotions safely.',          route: '/journal' },
    { icon: '💬', title: 'Talk to MindBridge',    desc: 'Our AI is here to listen without judgment, anytime.',             route: '/chat' },
  ]

  return (
    <div className="fade-up" style={{ maxWidth: '700px' }}>
      {/* urgent banner */}
      <div style={{
        background:   'rgba(224,92,122,0.1)',
        border:       '1px solid var(--depression)',
        borderRadius: 'var(--radius-lg)',
        padding:      '1.25rem 1.5rem',
        marginBottom: '2rem',
      }}>
        <h2 style={{ color: 'var(--depression)', marginBottom: '0.5rem' }}>
          🆘 You Are Not Alone
        </h2>
        <p style={{ color: 'var(--text)', fontSize: '0.95rem', lineHeight: 1.7 }}>
          If you are in immediate danger, please call <strong>112</strong> (India Emergency) right now.
          If you're having thoughts of suicide or self-harm, please reach out to one of the helplines below.
          Help is real, and people care about you.
        </p>
      </div>

      {/* helplines */}
      <h3 style={{ marginBottom: '1rem' }}>📞 Crisis Helplines (India)</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
        {RESOURCES.map(r => (
          <div key={r.name} className="card" style={{ padding: '1rem 1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{r.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  {r.hours}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--neutral)', marginTop: '0.4rem' }}>
                  {r.desc}
                </div>
              </div>
              <a
                href={r.type === 'whatsapp'
                  ? `https://wa.me/91${r.number.replace(/[^0-9]/g, '')}`
                  : `tel:${r.number}`}
                style={{
                  display:      'inline-flex',
                  alignItems:   'center',
                  gap:          '0.4rem',
                  background:   r.type === 'whatsapp' ? '#25D366' : 'var(--accent)',
                  color:        '#0f1117',
                  border:       'none',
                  borderRadius: 'var(--radius)',
                  padding:      '0.6rem 1rem',
                  fontWeight:   600,
                  fontSize:     '0.82rem',
                  textDecoration: 'none',
                  flexShrink:   0,
                  whiteSpace:   'nowrap',
                }}
              >
                {r.type === 'whatsapp' ? '💬' : '📞'} {r.number}
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* self help right now */}
      <h3 style={{ marginBottom: '1rem' }}>🧘 While You Wait — Help Yourself Right Now</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {SELF_HELP.map(s => (
          <a key={s.title} href={s.route}
            style={{
              background:    'var(--bg-card)',
              border:        '1px solid var(--border)',
              borderRadius:  'var(--radius-lg)',
              padding:       '1.25rem',
              textDecoration: 'none',
              display:       'block',
              transition:    'border-color 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <div style={{ fontSize: '1.8rem', marginBottom: '0.6rem' }}>{s.icon}</div>
            <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: '0.9rem' }}>{s.title}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.3rem', lineHeight: 1.5 }}>{s.desc}</div>
          </a>
        ))}
      </div>

      {/* safety reminder */}
      <div className="card" style={{ borderColor: 'var(--accent-soft)' }}>
        <p style={{ fontSize: '0.85rem', lineHeight: 1.8, color: 'var(--text)' }}>
          💙 <strong>Remember:</strong> What you're feeling right now is temporary, even when it doesn't feel that way.
          Reaching out takes courage. You deserve support. MindBridge is here to help, but it's not a substitute
          for professional care — please contact a helpline or trusted person if you are in crisis.
        </p>
      </div>
    </div>
  )
}
