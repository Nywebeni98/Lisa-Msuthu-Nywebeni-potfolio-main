'use client'

import { useEffect, useState, type FormEvent } from 'react'

const visitorOptions = [
  'Recruiter / Hiring Manager',
  'Potential Employer',
  'Client',
  'Developer / Designer',
  'Potential Collaborator',
  'Business Owner',
  'Student',
  'Other',
]

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '741527957567-mkicfjd40tdfthdvm88q3j0v8p44794p.apps.googleusercontent.com'

const buildGoogleAuthUrl = () => {
  if (!googleClientId) return null

  const params = new URLSearchParams({
    client_id: googleClientId,
    redirect_uri: `${window.location.origin}/api/auth/google/callback`,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'consent',
  })

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
}

const navItems = ['Home', 'About', 'Skills', 'Projects', 'Presentations', 'Contact']
const emptyForm: AuthForm = {
  fullName: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  visitorType: '',
  reason: '',
  resetCode: '',
  newPassword: '',
}

const projectCards = [
  {
    title: 'Indwangu Wear Store',
    description: 'An e-commerce brand website designed for an online clothing business, combining elegant visuals with a user-friendly shopping experience and secure checkout flow.',
    image: 'https://i.ibb.co/qLqyjR8k/app.png',
    site: 'https://indwangu-wears-store.onrender.com/',
    tags: ['Python', 'Flask', 'Yoco', 'HTML/CSS'],
  },
  {
    title: 'Online Tech Impact',
    description: 'A responsive digital marketing website built to showcase services, improve visual storytelling, and create a polished modern online presence.',
    image: 'https://i.ibb.co/rR24TxLF/onli.png',
    site: 'https://exquisite-torte-155949.netlify.app/',
    tags: ['HTML5', 'CSS3', 'JavaScript'],
  },
  {
    title: 'Capaciti Digital Calendar',
    description: 'A practical staff birthday and reminder platform designed to keep teams connected, organised, and appreciated through thoughtful automation.',
    image: 'https://i.ibb.co/TxSws2Gd/calender-pngddd.png',
    site: 'https://capacitistuffdigitalcalender.netlify.app/',
    tags: ['TypeScript', 'JavaScript', 'HTML/CSS'],
  },
  {
    title: 'Fashion Bio',
    description: 'A fashion-focused landing page and product showcase built to highlight a premium brand identity and create a stronger digital retail story.',
    image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%20%28173%29-77CFUAhuHZq12Sd7exhyDOrtuaTUUQ.png',
    site: 'https://v0-indwangu-wear-bio.vercel.app/',
    tags: ['React', 'JavaScript', 'CSS'],
  },
  {
    title: 'Online Tutoring Website',
    description: 'A learning platform concept with secure login, payment integration, and a modern interface designed to support digital education experiences.',
    image: 'https://i.ibb.co/C5jMFHt8/Screenshot-345.png',
    site: 'https://smarttutorclone.com/',
    tags: ['React', 'Node.js', 'Supabase'],
  },
  {
    title: 'Electrical Services Website',
    description: 'A professional service website for an electrical business, built to communicate trust, expertise, and service quality in a clean digital format.',
    image: 'https://i.ibb.co/SD8qv1Rj/CAPA.png',
    site: 'http://hlathielectricalservices.com/',
    tags: ['HTML5', 'CSS3', 'JavaScript'],
  },
]

const galleryImages = [
  'https://i.ibb.co/nN2ykR1N/image.png',
  'https://i.ibb.co/ymyNBTk3/Whats-App-Image-2025-07-10-at-10-05-33-b43a1e67.jpg',
  'https://i.ibb.co/HprJnFLt/Whats-App-Image-2025-07-10-at-10-05-33-d329e769.jpg',
  'https://i.ibb.co/5hbLzB3h/Whats-App-Image-2025-07-30-at-15-39-43-7a133348.jpg',
  'https://i.ibb.co/rKvkFBWX/Whats-App-Image-2025-07-30-at-15-39-43-e949cebf.jpg',
  'https://i.ibb.co/B2HZx2Ht/Whats-App-Image-2025-07-30-at-15-39-44-6bb8f7be.jpg',
]

type Notification = {
  text: string
  type: 'success' | 'error' | 'info'
}

type AuthMode = 'login' | 'register' | 'forgot'
type ThemeMode = 'day' | 'night'
type ForgotPhase = 'request' | 'verify'

type AuthForm = {
  fullName: string
  username: string
  email: string
  password: string
  confirmPassword: string
  visitorType: string
  reason: string
  resetCode: string
  newPassword: string
}

type UserProfile = {
  id: number
  full_name: string
  username: string
  email: string
  visitor_type: string
  is_admin: number
  created_at: string
  last_visit?: string | null
}

function Logo({ large = false }: { large?: boolean }) {
  return (
    <div className={large ? 'logo-mark logo-mark-large' : 'logo-mark'} aria-label="Lisa Msuthu Nywebeni logo">
      LM<span>N</span>
    </div>
  )
}

function AnimatedWords({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % words.length)
    }, 1800)

    return () => window.clearInterval(timer)
  }, [words.length])

  return <span className="word-rotator">{words[index]}</span>
}

export default function Page() {
  const [authenticated, setAuthenticated] = useState(false)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [mode, setMode] = useState<AuthMode>('login')
  const [forgotPhase, setForgotPhase] = useState<ForgotPhase>('request')
  const [themeMode, setThemeMode] = useState<ThemeMode>('night')
  const [menuOpen, setMenuOpen] = useState(false)
  const [notification, setNotification] = useState<Notification | null>(null)
  const [activeImage, setActiveImage] = useState<string | null>(null)
  const [form, setForm] = useState<AuthForm>(emptyForm)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (authenticated) return

    const clearFormOnClose = () => {
      setForm(emptyForm)
      setMessage('')
    }

    window.addEventListener('beforeunload', clearFormOnClose)
    window.addEventListener('pagehide', clearFormOnClose)

    return () => {
      window.removeEventListener('beforeunload', clearFormOnClose)
      window.removeEventListener('pagehide', clearFormOnClose)
    }
  }, [authenticated])

  async function fetchSession() {
    try {
      const response = await fetch('/api/auth/session', { cache: 'no-store' })
      const data = await response.json()
      if (data.user) {
        setUser(data.user)
        setAuthenticated(true)
      } else {
        setUser(null)
        setAuthenticated(false)
      }
    } catch {
      setUser(null)
      setAuthenticated(false)
    }
  }

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('portfolio-theme') as ThemeMode | null
    if (savedTheme === 'day' || savedTheme === 'night') {
      setThemeMode(savedTheme)
    }

    const authError = new URLSearchParams(window.location.search).get('authError')
    if (authError) {
      setMessage(authError)
      window.history.replaceState({}, '', window.location.pathname)
    }

    fetchSession()
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode)
    window.localStorage.setItem('portfolio-theme', themeMode)
    document.body.classList.add('loaded')
  }, [themeMode])

  useEffect(() => {
    if (!authenticated) return
    document.body.classList.add('loaded')
  }, [authenticated])

  useEffect(() => {
    if (!notification) return
    const timeout = window.setTimeout(() => setNotification(null), 3000)
    return () => window.clearTimeout(timeout)
  }, [notification])

  useEffect(() => {
    if (!authenticated) return

    const handleScroll = () => {
      const navbar = document.querySelector<HTMLElement>('.navbar')
      const button = document.getElementById('backToTop')
      if (navbar) {
        const isScrolled = window.scrollY > 80
        navbar.style.background = isScrolled ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.92)'
        navbar.style.boxShadow = isScrolled ? '0 6px 25px rgba(15, 23, 42, 0.10)' : '0 10px 25px rgba(15, 23, 42, 0.08)'
      }
      if (button) {
        button.classList.toggle('show', window.scrollY > 300)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const progress = entry.target as HTMLElement
            const width = progress.getAttribute('data-width') || '0%'
            progress.style.width = width
          }
        })
      },
      { threshold: 0.5 }
    )

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const element = entry.target as HTMLElement
            element.style.opacity = '1'
            element.style.transform = 'translateY(0)'
          }
        })
      },
      { threshold: 0.15 }
    )

    document.querySelectorAll('.skill-progress').forEach((bar) => observer.observe(bar))
    document.querySelectorAll('.project-card, .achievement-item, .contact-info, .contact-form').forEach((item) => {
      const node = item as HTMLElement
      node.style.opacity = '0'
      node.style.transform = 'translateY(24px)'
      revealObserver.observe(node)
    })

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const targetId = (anchor as HTMLAnchorElement).getAttribute('href')
        if (!targetId || targetId === '#') return
        const target = document.querySelector(targetId)
        if (!target) return
        event.preventDefault()
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        setMenuOpen(false)
      })
    })

    window.addEventListener('scroll', handleScroll)
    handleScroll()

    return () => {
      window.removeEventListener('scroll', handleScroll)
      observer.disconnect()
      revealObserver.disconnect()
    }
  }, [authenticated])

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    if (mode === 'forgot') {
      if (!form.email) {
        setMessage('Please enter your email address first.')
        return
      }

      if (forgotPhase === 'request') {
        try {
          const response = await fetch('/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'request', email: form.email }),
          })
          const data = await response.json().catch(() => ({}))

          if (!response.ok) {
            setMessage(data.error || 'Unable to start the password reset request.')
            return
          }

          setForgotPhase('verify')
          setMessage(data.message || 'A verification code was prepared. Please check your email and enter it below.')
          return
        } catch {
          setMessage('The reset request could not be processed right now.')
          return
        }
      }

      if (!form.resetCode || !form.newPassword) {
        setMessage('Enter the verification code and your new password to continue.')
        return
      }

      if (form.newPassword.length < 8) {
        setMessage('Your new password must be at least 8 characters long.')
        return
      }

      try {
        const response = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'reset',
            email: form.email,
            code: form.resetCode,
            newPassword: form.newPassword,
          }),
        })
        const data = await response.json().catch(() => ({}))

        if (!response.ok) {
          setMessage(data.error || 'The reset code is invalid or expired.')
          return
        }

        setMode('login')
        setForgotPhase('request')
        setForm({ ...emptyForm })
        setMessage(data.message || 'Password reset successful. Please sign in.')
        return
      } catch {
        setMessage('The password could not be reset. Please try again.')
        return
      }
    }

    if (mode === 'register') {
      if (!form.fullName || !form.username || !form.email || !form.password || !form.confirmPassword || !form.visitorType) {
        setMessage('Please complete every required field.')
        return
      }
      if (form.password.length < 8) {
        setMessage('Your password must be at least 8 characters long.')
        return
      }
      if (form.password !== form.confirmPassword) {
        setMessage('Your password confirmation does not match.')
        return
      }
    } else {
      if (!form.email || !form.password) {
        setMessage('Please enter your username or email and password.')
        return
      }
    }

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const payload = mode === 'login'
        ? { identifier: form.email, password: form.password }
        : {
            fullName: form.fullName,
            username: form.username,
            email: form.email,
            password: form.password,
            confirmPassword: form.confirmPassword,
            visitorType: form.visitorType,
            reason: form.reason,
          }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setMessage(data.error || 'Authentication failed. Please try again.')
        return
      }

      if (mode === 'register') {
        setMode('login')
        setForgotPhase('request')
        setForm({ ...emptyForm })
        setMessage('Account created. You can now sign in.')
        return
      }

      await fetchSession()
      setMessage('')
    } catch {
      setMessage('The portfolio could not complete the sign-in request. Check the database connection and schema.')
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = formData.get('name')?.toString() || ''
    const email = formData.get('email')?.toString() || ''
    const subject = formData.get('subject')?.toString() || 'Portfolio enquiry'
    const messageText = formData.get('message')?.toString() || ''

    const mailtoLink = `mailto:nywebenilm@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${messageText}`)}`
    window.location.href = mailtoLink
    setNotification({ text: 'Thank you! Your email app should open now.', type: 'success' })
    event.currentTarget.reset()
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setAuthenticated(false)
    setUser(null)
    setMenuOpen(false)
    setForm(emptyForm)
    setMessage('')
  }

  if (!authenticated) {
    return (
      <AuthScreen
        mode={mode}
        setMode={setMode}
        forgotPhase={forgotPhase}
        setForgotPhase={setForgotPhase}
        form={form}
        setForm={setForm}
        onSubmit={handleAuth}
        message={message}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
      />
    )
  }

  return (
    <>
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <h3>Lisa Msuthu</h3>
          </div>

          <div className={menuOpen ? 'nav-menu active' : 'nav-menu'} id="nav-menu">
            {navItems.map((item) => {
              const target = item === 'Home' ? '#home' : `#${item.toLowerCase()}`
              return (
                <a key={item} href={target} className="nav-link">
                  {item}
                </a>
              )
            })}
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setThemeMode((prev) => (prev === 'night' ? 'day' : 'night'))}
              aria-label="Toggle day and night mode"
            >
              {themeMode === 'night' ? 'Day ☀' : 'Night ☾'}
            </button>
            <button type="button" className="nav-logout" onClick={handleLogout}>Sign out</button>
          </div>

          <button
            type="button"
            className={menuOpen ? 'hamburger active' : 'hamburger'}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="bar" />
            <span className="bar" />
            <span className="bar" />
          </button>
        </div>
      </nav>

      <section id="home" className="hero">
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-text">
              <h1>
                Hi, I&apos;m <span className="highlight">Lisa Msuthu Nywebeni</span>
              </h1>
              <h2>Junior Frontend Developer</h2>
              <p>
                Passionate about coding and creating beautiful, meaningful digital experiences. I enjoy learning new technologies, solving practical problems, and building solutions that make a real difference in people&apos;s lives.
              </p>

              <div className="hero-buttons">
                <a href="#projects" className="btn btn-primary">
                  View My Work
                </a>
                <a href="/portfolio/Lisa-Nywebeni-Resume.pdf" download className="btn btn-secondary">
                  Download Resume
                </a>
              </div>

              <div className="social-links">
                <a href="https://github.com/Nywebeni98" target="_blank" rel="noreferrer" aria-label="GitHub">
                  <span>G</span>
                </a>
                <a href="https://www.linkedin.com/in/lisa-nywebeni-79463321b/" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <span>in</span>
                </a>
                <a href="mailto:nywebenilm@gmail.com" aria-label="Email">
                  <span>@</span>
                </a>
              </div>
            </div>

            <div className="hero-image">
              <img src="https://i.ibb.co/2frwnH4/Lisa-jpg-another-one.jpg" alt="Lisa Msuthu Nywebeni" className="profile-img" />
            </div>
          </div>
        </div>

        <div className="scroll-indicator">
          <div className="scroll-arrow" />
        </div>
      </section>

      <section id="about" className="about">
        <div className="container">
          <h2 className="section-title">About Me</h2>
          <div className="about-content">
            <div className="about-text">
              <h3>Passionate Developer &amp; Problem Solver</h3>
              <p>
                I&apos;m Lisa Msuthu Nywebeni, a software and electrical engineering student with a passion for web development and digital design. I am diligent, open-minded, and patient, and I continue to improve my skills through hands-on experience, learning, and meaningful project work.
              </p>
              <p>
                My goal is to create positive change through technology, whether that means building user-friendly websites, solving everyday problems with code, or contributing to projects that add value to people and communities. I am committed to growing beyond my limits and realising my full potential.
              </p>

              <div className="about-info">
                <div className="info-item"><span className="mini-icon">☎</span><strong>Phone:</strong> 0795123150</div>
                <div className="info-item"><span className="mini-icon">✉</span><strong>Email:</strong> nywebenilm@gmail.com</div>
                <div className="info-item"><span className="mini-icon">⌂</span><strong>Location:</strong> Cape Town, South Africa</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="skills" className="skills">
        <div className="container">
          <h2 className="section-title">Skills &amp; Technologies</h2>
          <div className="skills-grid">
            <div className="skill-category">
              <h3>Frontend Development</h3>
              <div className="skill-item">
                <span>HTML5</span>
                <div className="skill-bar"><div className="skill-progress" data-width="90%" /></div>
              </div>
              <div className="skill-item">
                <span>CSS3</span>
                <div className="skill-bar"><div className="skill-progress" data-width="85%" /></div>
              </div>
              <div className="skill-item">
                <span>JavaScript</span>
                <div className="skill-bar"><div className="skill-progress" data-width="75%" /></div>
              </div>
              <div className="skill-item">
                <span>React</span>
                <div className="skill-bar"><div className="skill-progress" data-width="70%" /></div>
              </div>
            </div>

            <div className="skill-category">
              <h3>Backend &amp; Other</h3>
              <div className="skill-item">
                <span>Python</span>
                <div className="skill-bar"><div className="skill-progress" data-width="75%" /></div>
              </div>
              <div className="skill-item">
                <span>Flask</span>
                <div className="skill-bar"><div className="skill-progress" data-width="70%" /></div>
              </div>
              <div className="skill-item">
                <span>TypeScript</span>
                <div className="skill-bar"><div className="skill-progress" data-width="65%" /></div>
              </div>
              <div className="skill-item">
                <span>GitHub</span>
                <div className="skill-bar"><div className="skill-progress" data-width="80%" /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="projects" className="projects">
        <div className="container">
          <h2 className="section-title">Featured Projects</h2>
          <div className="projects-grid">
            {projectCards.map((project) => (
              <div className="project-card" key={project.title}>
                <div className="project-image">
                  <img src={project.image} alt={project.title} />
                  <div className="project-overlay">
                    <a href={project.site} target="_blank" rel="noreferrer" className="project-link" aria-label={project.title}>
                      ↗
                    </a>
                  </div>
                </div>
                <div className="project-info">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="project-tech">
                    {project.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="presentations" className="presentations">
        <div className="container">
          <h2 className="section-title">Presentations &amp; Achievements</h2>
          <div className="presentation-content">
            <div className="presentation-video">
              <h3>Featured Presentation</h3>
              <div className="video-container">
                <iframe src="https://www.youtube.com/embed/CRmuQt7k9sQ" title="Featured presentation" allowFullScreen />
              </div>
              <p>FINAL_THE POWER OF NOW_LONG MANIFESTO_NASPERS presentation showcasing my communication and presentation skills.</p>
            </div>

            <div className="presentation-gallery">
              <h3>Presentation Gallery</h3>
              <div className="gallery-grid">
                {galleryImages.map((src) => (
                  <img key={src} src={src} alt="Presentation gallery item" className="gallery-img" onClick={() => setActiveImage(src)} />
                ))}
              </div>
            </div>
          </div>

          <div className="achievements">
            <h3>Key Achievements</h3>
            <div className="achievement-list">
              <div className="achievement-item">
                <span className="achievement-icon">🏆</span>
                <div>
                  <h4>Naspers Presentation</h4>
                  <p>Successfully delivered impactful presentations at Naspers, showcasing technical skills and clear communication.</p>
                </div>
              </div>
              <div className="achievement-item">
                <span className="achievement-icon">🎓</span>
                <div>
                  <h4>Capaciti Program Graduate</h4>
                  <p>Completed software development training with hands-on project experience and practical problem solving.</p>
                </div>
              </div>
              <div className="achievement-item">
                <span className="achievement-icon">💻</span>
                <div>
                  <h4>Full-Stack Development</h4>
                  <p>Built multiple web applications using modern technologies and clean user-centered design practices.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="contact">
        <div className="container">
          <h2 className="section-title">Get In Touch</h2>
          <div className="contact-content">
            <div className="contact-info">
              <h3>Let&apos;s Connect!</h3>
              <p>I&apos;m always happy to discuss new opportunities, collaborations, or interesting technology ideas.</p>

              <div className="contact-details">
                <div className="contact-item"><span className="contact-icon">☎</span><span>0795123150</span></div>
                <div className="contact-item"><span className="contact-icon">✉</span><span>nywebenilm@gmail.com</span></div>
                <div className="contact-item"><span className="contact-icon">⌂</span><span>Cape Town, South Africa</span></div>
              </div>

              <div className="social-links-contact">
                <a href="https://github.com/Nywebeni98" target="_blank" rel="noreferrer" aria-label="GitHub">
                  G
                </a>
                <a href="https://www.linkedin.com/in/lisa-nywebeni-79463321b/" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  in
                </a>
                <a href="mailto:nywebenilm@gmail.com" aria-label="Email">
                  @
                </a>
              </div>
            </div>

            <div className="contact-form">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <input type="text" id="name" name="name" placeholder="Your Name" required />
                </div>
                <div className="form-group">
                  <input type="email" id="email" name="email" placeholder="Your Email" required />
                </div>
                <div className="form-group">
                  <input type="text" id="subject" name="subject" placeholder="Subject" required />
                </div>
                <div className="form-group">
                  <textarea id="message" name="message" placeholder="Your Message" rows={5} required />
                </div>
                <button type="submit" className="btn btn-primary">Send Message</button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <p>&copy; 2025 Lisa Msuthu Nywebeni. Designed and developed with love.</p>
        </div>
      </footer>

      <button id="backToTop" className="back-to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        ↑
      </button>

      {activeImage ? (
        <div className="image-modal" role="dialog" aria-modal="true">
          <div className="modal-overlay" onClick={() => setActiveImage(null)} />
          <div className="modal-content">
            <img src={activeImage} alt="Portfolio presentation" />
            <button className="modal-close" onClick={() => setActiveImage(null)} aria-label="Close image">
              ×
            </button>
          </div>
        </div>
      ) : null}

      {notification ? <div className={`notification notification-${notification.type} show`}>{notification.text}</div> : null}
    </>
  )
}

function AuthScreen({ mode, setMode, forgotPhase, setForgotPhase, form, setForm, onSubmit, message, themeMode, setThemeMode }: {
  mode: AuthMode
  setMode: (mode: AuthMode) => void
  forgotPhase: ForgotPhase
  setForgotPhase: (phase: ForgotPhase) => void
  form: AuthForm
  setForm: (form: AuthForm) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  message: string
  themeMode: ThemeMode
  setThemeMode: (theme: ThemeMode | ((current: ThemeMode) => ThemeMode)) => void
}) {
  const isRegister = mode === 'register'
  const isForgot = mode === 'forgot'
  const showResetFields = isForgot && forgotPhase === 'verify'

  return (
    <main className="auth-screen">
      <div className="auth-atmosphere" />
      <button
        type="button"
        className="theme-toggle auth-theme-toggle"
        onClick={() => setThemeMode((current) => (current === 'night' ? 'day' : 'night'))}
        aria-label="Toggle day and night mode"
      >
        <span className="toggle-indicator">{themeMode === 'day' ? 'Night ☾' : 'Day ☀'}</span>
      </button>
      <div className="auth-layout">
        <div className="auth-intro">
          <div className="auth-brand">
            <Logo large />
            <span>LMN</span>
          </div>
          <p className="eyebrow">Private portfolio access</p>
          <h1>
            A portfolio built for <em>creative</em>
            <br />
            <AnimatedWords words={['ideas', 'designs', 'projects', 'growth']} />
          </h1>
          <p className="auth-hero-copy">
            Sign in to unlock Lisa&apos;s work, creative process, and the stories behind each build.
          </p>
          <div className="auth-note">
            <span>🔒</span>
            <span>Your visit stays private and your password clears when the page closes.</span>
          </div>
        </div>

        <section className={`auth-card ${isRegister ? 'auth-card-register' : ''}`}>
          <div className="auth-card-top">
            <div className="mini-mark"><Logo /></div>
            <span>{isRegister ? 'New here?' : 'Welcome back'}</span>
          </div>

          <div className="auth-toggle" role="tablist" aria-label="Authentication mode switcher">
            <button type="button" className={!isRegister && !isForgot ? 'active' : ''} onClick={() => { setMode('login'); setForgotPhase('request') }}>
              Sign In
            </button>
            <button type="button" className={isRegister ? 'active' : ''} onClick={() => { setMode('register'); setForgotPhase('request') }}>
              Sign Up
            </button>
          </div>

          <h2>{isRegister ? 'Create your visitor pass' : isForgot ? 'Reset your access' : 'Enter the portfolio'}</h2>
          <p className="auth-subtitle">
            {isRegister ? 'Tell me a little about who you are and why you&apos;re here.' : isForgot ? 'Use your email to generate a verification code and create a new password.' : 'A quick sign in keeps this work personal.'}
          </p>

          <form className="auth-form" onSubmit={onSubmit}>
            {isRegister && (
              <div className="field-row">
                <label>
                  Full name
                  <input name="fullName" autoComplete="name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Your full name" required />
                </label>
              </div>
            )}

            {isRegister && (
              <div className="field-row">
                <label>
                  Username
                  <input name="username" autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Choose a username" required />
                </label>
              </div>
            )}

            {isForgot && (
              <label>
                Email address
                <input name="email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required />
              </label>
            )}

            {!isRegister && !isForgot && (
              <label>
                Username or email
                <input name="email" autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Your username or email" required />
              </label>
            )}

            {isRegister && (
              <label>
                Email address
                <input name="email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required />
              </label>
            )}

            {isRegister && (
              <div className="field-row">
                <label>
                  Password
                  <input name="password" type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" minLength={8} required />
                </label>
                <label>
                  Confirm password
                  <input name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} placeholder="Repeat your password" minLength={8} required />
                </label>
              </div>
            )}

            {!isRegister && !isForgot && (
              <label>
                Password
                <input name="password" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" minLength={8} required />
              </label>
            )}

            {showResetFields && (
              <>
                <label>
                  Verification code
                  <input name="resetCode" value={form.resetCode} onChange={(e) => setForm({ ...form, resetCode: e.target.value })} placeholder="Enter the 6-digit code" required />
                </label>
                <label>
                  New password
                  <input name="newPassword" type="password" autoComplete="new-password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} placeholder="Choose a new password" minLength={8} required />
                </label>
              </>
            )}

            {isRegister && (
              <>
                <label>
                  What best describes you?
                  <select value={form.visitorType} onChange={(e) => setForm({ ...form, visitorType: e.target.value })} required>
                    <option value="" disabled>Select one</option>
                    {visitorOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </label>

                {form.visitorType === 'Other' && (
                  <label>
                    Tell me a little more (optional)
                    <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={3} placeholder="Add a few details about why you are visiting my portfolio..." />
                  </label>
                )}
              </>
            )}

            {message && <p className="form-message">{message}</p>}

            <button className="btn btn-primary full-width" type="submit">
              {isRegister ? 'Create account' : isForgot ? (forgotPhase === 'request' ? 'Send reset code' : 'Reset password') : 'Sign in'}
            </button>

            {!isRegister && !isForgot && (
              <button
                type="button"
                className="btn btn-secondary full-width auth-google-button"
                onClick={() => {
                  const authUrl = buildGoogleAuthUrl()
                  if (authUrl) window.location.href = authUrl
                }}
              >
                Continue with Google
              </button>
            )}

            {isForgot && (
              <button
                type="button"
                className="btn btn-secondary full-width auth-google-button"
                onClick={() => {
                  const authUrl = buildGoogleAuthUrl()
                  if (authUrl) window.location.href = authUrl
                }}
              >
                Continue with Google
              </button>
            )}
          </form>

          <div className="auth-switch">
            {isRegister ? (
              <span>
                Already have an account? <button type="button" onClick={() => { setMode('login'); setForgotPhase('request') }}>Sign In</button>
              </span>
            ) : isForgot ? (
              <span>
                Remembered your password? <button type="button" onClick={() => { setMode('login'); setForgotPhase('request') }}>Back to Sign In</button>
              </span>
            ) : (
              <span>
                Don&apos;t have an account? <button type="button" onClick={() => { setMode('register'); setForgotPhase('request') }}>Sign Up</button>
              </span>
            )}
          </div>

          {!isRegister && !isForgot && (
            <div className="auth-forgot-link">
              <button type="button" onClick={() => { setMode('forgot'); setForgotPhase('request'); setForm({ ...form, resetCode: '', newPassword: '' }) }}>
                Forgot password?
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
