'use client'

import { FormEvent, useState } from 'react'
import { ArrowUpRight, Check, ChevronRight, Code2, LockKeyhole, Mail, Menu, ShieldCheck, Sparkles, X } from 'lucide-react'

const projects = [
  { title: 'Portfolio Website', type: 'Frontend development', text: 'A responsive personal portfolio built with semantic HTML, modern CSS, and JavaScript interactions.', color: 'project-blue' },
  { title: 'Responsive Interfaces', type: 'UI engineering', text: 'Clean, accessible layouts that adapt across desktop, tablet, and mobile screen sizes.', color: 'project-lilac' },
  { title: 'Engineering Projects', type: 'Software & electrical engineering', text: 'Hands-on problem solving that connects technology, creativity, and practical impact.', color: 'project-mint' },
]

function Logo({ large = false }: { large?: boolean }) {
  return <div className={large ? 'logo-mark logo-mark-large' : 'logo-mark'} aria-label="Lisa Msuthu Nywebeni logo">LM<span>N</span></div>
}

export default function Page() {
  const [authenticated, setAuthenticated] = useState(false)
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [message, setMessage] = useState('')
  const [interestSent, setInterestSent] = useState(false)

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    if (mode === 'forgot') {
      await fetch('/api/auth/forgot-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.email }) })
      setMessage('If an account exists, password reset instructions will be sent.')
      return
    }
    if (!form.email || !form.password || (mode === 'register' && !form.name)) {
      setMessage('Please complete every required field.')
      return
    }
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (response.ok) setAuthenticated(true)
      else setMessage('MySQL is not connected yet. Add the values from .env.example to enable sign in.')
    } catch {
      setMessage('MySQL is not connected yet. Your portfolio preview is ready once the database is configured.')
    }
  }

  async function submitInterest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    await fetch('/api/visitor-messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ interestType: data.get('interestType'), email: data.get('email'), message: data.get('message') }) })
    setInterestSent(true)
  }

  if (!authenticated) return <AuthScreen mode={mode} setMode={setMode} form={form} setForm={setForm} onSubmit={handleAuth} message={message} />

  return <main className="portfolio-shell">
    <header className="site-header">
      <a className="brand" href="#top"><Logo /><span>Lisa Msuthu Nywebeni</span></a>
      <button className="menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? <X /> : <Menu />}</button>
      <nav className={mobileOpen ? 'site-nav is-open' : 'site-nav'} aria-label="Main navigation">
        {['About', 'Projects', 'Skills', 'Contact'].map(item => <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMobileOpen(false)}>{item}</a>)}
        <button className="text-button" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); setAuthenticated(false) }}>Sign out</button>
      </nav>
    </header>
    <section className="hero section-wrap" id="top">
      <div className="hero-copy"><p className="eyebrow"><Sparkles size={15} /> Product-minded developer</p><h1>Building digital spaces that feel <em>clear, human, and alive.</em></h1><p className="hero-lede">I&apos;m Lisa, a creative developer and problem solver crafting thoughtful web experiences for people, communities, and ambitious ideas.</p><div className="hero-actions"><a className="button button-primary" href="#projects">Explore my work <ArrowUpRight size={17} /></a><a className="button button-quiet" href="#contact">Let&apos;s connect <ChevronRight size={17} /></a></div></div>
      <div className="hero-card profile-card"><div className="orb orb-one" /><div className="orb orb-two" /><img className="profile-image" src="/portfolio/profile.png" alt="Lisa Msuthu Nywebeni" /><div className="profile-overlay"><Logo large /><p className="monogram-caption">Design · Code · Curiosity</p></div><div className="availability"><span className="status-dot" /> Open to meaningful opportunities</div></div>
    </section>
    <section className="stats section-wrap"><div><strong>01</strong><span>Curious mind</span></div><div><strong>03+</strong><span>Core disciplines</span></div><div><strong>∞</strong><span>Ideas to explore</span></div></section>
    <section className="section-wrap about-grid" id="about"><div><p className="eyebrow">A little about me</p><h2>Junior frontend developer with an engineering mindset.</h2></div><div className="body-copy"><p>I&apos;m Lisa Msuthu Nywebeni, a software and electrical engineering student who enjoys turning ideas into clear, responsive web experiences.</p><p>I&apos;m always learning, collaborating, and looking for opportunities where thoughtful technology can make a practical difference.</p><a className="button button-quiet resume-link" href="/portfolio/Lisa-Nywebeni-Resume.pdf" download>Download my CV <ArrowUpRight size={17} /></a></div></section>
    <section className="section-wrap" id="projects"><div className="section-heading"><div><p className="eyebrow">Selected work</p><h2>Made with intention.</h2></div><span className="section-index">01 / 03</span></div><div className="project-grid">{projects.map((project, index) => <article className={`project-card ${project.color}`} key={project.title}><div className="project-art">{index === 0 ? <img src="/portfolio/profile.png" alt="Portfolio project preview" /> : <><span>0{index + 1}</span><Code2 size={31} /></>}</div><div className="project-content"><p>{project.type}</p><h3>{project.title}</h3><span>{project.text}</span><a href="#contact" aria-label={`Discuss ${project.title}`}>View case study <ArrowUpRight size={16} /></a></div></article>)}</div></section>
    <section className="section-wrap skill-section" id="skills"><div><p className="eyebrow">My toolkit</p><h2>From first sketch to final detail.</h2></div><div className="skill-list">{['HTML · CSS · JavaScript', 'React · Next.js · Responsive UI', 'Python · Java · MySQL foundations', 'Software & electrical engineering', 'Communication · Collaboration'].map((skill, i) => <div key={skill}><span>0{i + 1}</span><strong>{skill}</strong><Check size={16} /></div>)}</div></section>
    <section className="section-wrap contact-section" id="contact"><div><p className="eyebrow">Start a conversation</p><h2>Have an opportunity in mind?</h2><p className="body-copy">Tell me a little about what you&apos;re building, learning, or looking for. I&apos;d love to hear from you.</p></div>{interestSent ? <div className="success-panel"><Check /><h3>Thanks for reaching out.</h3><p>Your note is ready to be connected to Lisa&apos;s MySQL inbox.</p></div> : <form className="interest-form" onSubmit={submitInterest}><label>How are you connected? <select name="interestType" defaultValue=""><option value="" disabled>Select one</option><option>Recruiter</option><option>Colleague or classmate</option><option>Potential collaborator</option><option>Someone interested in working together</option></select></label><label>Your email <input name="email" type="email" required placeholder="you@example.com" /></label><label>Message <textarea name="message" required placeholder="Tell me what is on your mind..." rows={4} /></label><button className="button button-primary" type="submit">Send message <ArrowUpRight size={17} /></button></form>}</section>
    <footer className="site-footer"><a className="brand" href="#top"><Logo /><span>Lisa Msuthu Nywebeni</span></a><span>Designed & built with care · 2025</span><div className="footer-links"><a href="#contact" aria-label="Email Lisa"><Mail size={18} /></a><a href="#projects" aria-label="View projects"><Code2 size={18} /></a><a href="#top" aria-label="Back to top"><ArrowUpRight size={18} /></a></div></footer>
  </main>
}

function AuthScreen({ mode, setMode, form, setForm, onSubmit, message }: { mode: 'login' | 'register' | 'forgot'; setMode: (mode: 'login' | 'register' | 'forgot') => void; form: { name: string; email: string; password: string }; setForm: (form: { name: string; email: string; password: string }) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void; message: string }) {
  return <main className="auth-screen"><div className="auth-atmosphere" /><div className="auth-layout"><div className="auth-intro"><div className="auth-brand"><Logo large /><span>LMN</span></div><p className="eyebrow"><ShieldCheck size={15} /> Private portfolio access</p><h1>A portfolio made for <em>meaningful connections.</em></h1><p>Sign in to explore Lisa&apos;s work, process, and the ideas behind the interfaces.</p><div className="auth-note"><LockKeyhole size={17} /><span>Your visit is private and your details stay secure.</span></div></div><section className="auth-card"><div className="auth-card-top"><div className="mini-mark"><Logo /></div><span>{mode === 'register' ? 'New here?' : 'Welcome back'}</span></div><h2>{mode === 'register' ? 'Create your visitor pass' : mode === 'forgot' ? 'Reset your password' : 'Enter the portfolio'}</h2><p className="auth-subtitle">{mode === 'forgot' ? 'We&apos;ll help you get back in.' : 'A quick sign in keeps this work personal.'}</p><form onSubmit={onSubmit}>{mode === 'register' && <label>Username<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" required /></label>}<label>Email address<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required /></label>{mode !== 'forgot' && <label>Password<input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" minLength={8} required /></label>}{message && <p className="form-message">{message}</p>}<button className="button button-primary full-width" type="submit">{mode === 'register' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : 'Sign in'} <ArrowUpRight size={17} /></button></form><div className="auth-switch">{mode === 'login' && <button onClick={() => setMode('forgot')}>Forgot password?</button>}{mode === 'forgot' && <button onClick={() => setMode('login')}>Back to sign in</button>}{mode !== 'forgot' && <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Create a visitor account' : 'I already have an account'}</button>}</div></section></div></main>
}
