import { Suspense, lazy, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Download, Menu, Minus, Moon, Plus, Sun, X } from 'lucide-react'
import emailjs from '@emailjs/browser'
import { PROFILE, PROJECTS, STACK, CERTS, PRINCIPLES, SOCIALS } from './data'
import { useContent } from './lib/content'
import { useTheme } from './lib/theme'
import { useIntroDone } from './lib/intro'

const Guestbook = lazy(() => import('./Guestbook.jsx'))

const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
}

const NAV = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['work', 'Work'],
  ['contact', 'Contact'],
]

function Header({ theme, toggleTheme }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    document.documentElement.classList.add('menu-open')
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onResize = () => window.innerWidth > 760 && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.documentElement.classList.remove('menu-open')
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <>
      <header className={`header ${scrolled || open ? 'is-scrolled' : ''}`}>
        <div className="wrap header-inner">
          <a href="#top" className="wordmark" onClick={() => setOpen(false)}>
            <span className="wordmark-full">{PROFILE.name}</span>
            <span className="wordmark-short">Reksa<em>.</em></span>
          </a>
          <nav className="nav nav-desktop">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`}>{label}</a>
            ))}
          </nav>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Ganti tema">
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            className="icon-btn menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav className="wrap">
              {NAV.map(([id, label], i) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                  {label}
                </motion.a>
              ))}
            </nav>
            <motion.div
              className="wrap mobile-menu-foot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              {SOCIALS.slice(0, 3).map((s) => (
                <a key={s.name} href={s.href} target="_blank" rel="noreferrer">{s.name}</a>
              ))}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}

const ease = [0.22, 1, 0.36, 1]
const heroItem = (ready, delay) => ({
  initial: { opacity: 0, y: 28 },
  animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
  transition: { duration: 0.9, ease, delay },
})

function Hero({ profile, current }) {
  const ready = useIntroDone()
  return (
    <section className="hero wrap" id="top">
      <div className="hero-text">
        <motion.p className="kicker" {...heroItem(ready, 0.05)}>
          {PROFILE.roles.join(' · ')}
        </motion.p>
        <motion.h1 className="display" {...heroItem(ready, 0.12)}>
          I keep networks <em>running</em> and build the web apps that run on them.
        </motion.h1>
        <motion.p className="lede" {...heroItem(ready, 0.22)}>
          Hands-on with IT support, network operations, and full-stack web development, from
          configuring a MikroTik on site to shipping a Next.js app.
        </motion.p>
        <motion.div className="actions" {...heroItem(ready, 0.3)}>
          {profile.cvUrl ? (
            <a className="btn btn-primary" href={profile.cvUrl} target="_blank" rel="noreferrer">
              <Download size={16} /> Download CV
            </a>
          ) : null}
          <a className="btn btn-ghost" href="#contact">
            Get in touch <ArrowUpRight size={16} />
          </a>
        </motion.div>
      </div>

      <motion.figure
        className="portrait"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <span className="portrait-label mono" aria-hidden="true">
          Portrait · {new Date().getFullYear()}
        </span>
        <motion.div
          className="portrait-frame"
          initial={{ clipPath: 'inset(100% 0 0 0)' }}
          animate={ready ? { clipPath: 'inset(0% 0 0 0)' } : undefined}
          transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1], delay: 0.1 }}
        >
          <motion.img
            src={profile.photoUrl}
            alt={`Portrait of ${PROFILE.name}`}
            initial={{ scale: 1.15 }}
            animate={ready ? { scale: 1 } : undefined}
            transition={{ duration: 1.6, ease, delay: 0.1 }}
          />
        </motion.div>
        {current ? (
          <figcaption>
            <span className="dot" /> Now: {current.role}, {current.company}
          </figcaption>
        ) : (
          <figcaption>
            <span className="dot dot-idle" /> Open to new roles
          </figcaption>
        )}
      </motion.figure>
    </section>
  )
}

function Section({ id, index, title, children, aside }) {
  return (
    <section id={id} className="section wrap">
      <motion.div className="section-head" {...reveal}>
        <span className="section-index">{index}</span>
        <h2>{title}</h2>
        {aside ? <span className="section-aside">{aside}</span> : null}
      </motion.div>
      {children}
    </section>
  )
}

function About() {
  return (
    <Section id="about" index="01" title="About">
      <div className="about">
        <motion.div className="prose" {...reveal}>
          <p>
            I'm {PROFILE.short}, an IT support and NOC engineer who also writes software. Most of my
            day-to-day has been keeping infrastructure healthy: monitoring traffic, setting up
            customer devices, tracing why a link went down, and fixing it.
          </p>
          <p>
            On the side I build web and mobile apps, mostly internal tools like inventory,
            e-learning, and messaging gateways, because I like closing the gap between the people
            who run systems and the software they have to use.
          </p>
        </motion.div>
        <motion.ol className="principles" {...reveal}>
          {PRINCIPLES.map((p, i) => (
            <li key={p}>
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
              {p}
            </li>
          ))}
        </motion.ol>
      </div>
    </Section>
  )
}

function Experience({ items }) {
  return (
    <Section id="experience" index="02" title="Experience">
      <ol className="timeline">
        {items.map((exp) => (
          <motion.li key={exp.id || exp.role + exp.period} className="timeline-row" {...reveal}>
            <div className="timeline-period mono">
              {exp.period}
              {exp.current ? <span className="tag">Current</span> : null}
            </div>
            <div className="timeline-body">
              <h3>
                {exp.role}
                {exp.company ? <span className="at"> — {exp.company}</span> : null}
              </h3>
              {exp.points?.length ? (
                <ul>
                  {exp.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </motion.li>
        ))}
      </ol>
    </Section>
  )
}

function Work() {
  const [open, setOpen] = useState(null)
  return (
    <Section id="work" index="03" title="Selected work" aside={`${PROJECTS.length} projects`}>
      <ul className="projects">
        {PROJECTS.map((p, i) => {
          const isOpen = open === i
          return (
            <motion.li key={p.title} className={`project ${isOpen ? 'is-open' : ''}`} {...reveal}>
              <button className="project-row" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                <span className="mono project-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="project-title">
                  {p.title}
                  {p.status ? <span className="tag">{p.status}</span> : null}
                </span>
                <span className="project-summary">{p.summary}</span>
                <span className="project-toggle">{isOpen ? <Minus size={18} /> : <Plus size={18} />}</span>
              </button>
              <div className="project-detail" hidden={!isOpen}>
                <p>{p.detail}</p>
                <dl>
                  <div>
                    <dt>Stack</dt>
                    <dd>{p.stack.join(', ')}</dd>
                  </div>
                  <div>
                    <dt>Features</dt>
                    <dd>{p.features.join(', ')}</dd>
                  </div>
                </dl>
                {p.github ? (
                  <a className="link" href={p.github} target="_blank" rel="noreferrer">
                    Source on GitHub <ArrowUpRight size={14} />
                  </a>
                ) : (
                  <span className="muted">Private repository</span>
                )}
              </div>
            </motion.li>
          )
        })}
      </ul>
    </Section>
  )
}

function Toolkit() {
  return (
    <Section id="stack" index="04" title="Toolkit">
      <motion.div className="stack" {...reveal}>
        {STACK.map((g) => (
          <div key={g.group} className="stack-col">
            <h3 className="mono">{g.group}</h3>
            <ul>
              {g.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        ))}
      </motion.div>
    </Section>
  )
}

function Certificates() {
  return (
    <Section id="certificates" index="05" title="Certificates">
      <motion.table className="certs" {...reveal}>
        <tbody>
          {CERTS.map((c) => (
            <tr key={c.name}>
              <td className="mono">{c.year}</td>
              <td>{c.name}</td>
              <td className="muted">{c.issuer}</td>
            </tr>
          ))}
        </tbody>
      </motion.table>
    </Section>
  )
}

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', msg: '' })
  const [state, setState] = useState('idle')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setState('sending')
    try {
      await emailjs.send(
        'service_6pbowx7',
        'template_4by4h7u',
        { from_name: form.name, from_email: form.email, message: form.msg },
        'NKZ9Zhf6GW6CN9CCL',
      )
      setForm({ name: '', email: '', msg: '' })
      setState('sent')
    } catch (err) {
      console.error(err)
      setState('error')
    }
  }

  if (state === 'sent') {
    return (
      <div className="form-done">
        <p className="display-sm">Thanks, message received.</p>
        <p className="muted">I'll reply to your email soon.</p>
        <button className="link" onClick={() => setState('idle')}>Send another</button>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>
        <span>Name</span>
        <input required value={form.name} onChange={set('name')} autoComplete="name" />
      </label>
      <label>
        <span>Email</span>
        <input required type="email" value={form.email} onChange={set('email')} autoComplete="email" />
      </label>
      <label>
        <span>Message</span>
        <textarea required rows={5} value={form.msg} onChange={set('msg')} />
      </label>
      <div className="form-foot">
        <button className="btn btn-primary" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        {state === 'error' ? <span className="error">Could not send. Try again or use LinkedIn.</span> : null}
      </div>
    </form>
  )
}

function Contact() {
  return (
    <Section id="contact" index="06" title="Contact">
      <div className="contact">
        <motion.div {...reveal}>
          <p className="display contact-line">
            Have a network to fix or an app to build? <em>Let's talk.</em>
          </p>
          <ul className="socials">
            {SOCIALS.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  <span>{s.name}</span>
                  <span className="mono muted">{s.handle}</span>
                  <ArrowUpRight size={14} />
                </a>
              </li>
            ))}
          </ul>
        </motion.div>
        <motion.div {...reveal}>
          <ContactForm />
        </motion.div>
      </div>
      <Suspense fallback={null}>
        <Guestbook />
      </Suspense>
    </Section>
  )
}

export default function App() {
  const [theme, toggleTheme] = useTheme()
  const content = useContent()
  const current = content.experience.find((e) => e.current)

  return (
    <>
      <Header theme={theme} toggleTheme={toggleTheme} />
      <main>
        <Hero profile={content.profile} current={current} />
        <About />
        <Experience items={content.experience} />
        <Work />
        <Toolkit />
        <Certificates />
        <Contact />
      </main>
      <footer className="footer wrap">
        <span>© {new Date().getFullYear()} {PROFILE.name}</span>
        <a href="#top" className="link">Back to top</a>
      </footer>
    </>
  )
}
