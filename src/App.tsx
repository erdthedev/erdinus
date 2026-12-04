import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Asterisk, Github, Linkedin, Menu, Moon, Sun, X } from 'lucide-react'
import { experiments, journal, projects } from './data'

const navItems = ['About', 'Work', 'Journal', 'Lab', 'Now']

function App() {
  const [dark, setDark] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All')

  const categories = ['All', 'Digital tools', 'Personal finance', 'Business systems', 'Operations']
  const filteredProjects = activeFilter === 'All' ? projects : projects.filter((project) => project.category === activeFilter)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className={dark ? 'site theme-dark' : 'site'}>
      <header className="topbar">
        <a className="wordmark" href="#home" onClick={closeMenu}>ERDINUS<span>®</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => <a key={item} href={`#${item.toLowerCase()}`}>{item}</a>)}
        </nav>
        <div className="top-actions">
          <button className="icon-button theme-toggle" aria-label="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={17} /> : <Moon size={17} />}</button>
          <a className="contact-pill" href="https://github.com/erdthedev" target="_blank" rel="noreferrer">Let’s talk <ArrowUpRight size={14} /></a>
          <button className="icon-button mobile-menu-button" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </header>

      {menuOpen && <nav className="mobile-nav">{navItems.map((item) => <a key={item} href={`#${item.toLowerCase()}`} onClick={closeMenu}>{item}</a>)}<a href="mailto:hello@erdinus.web.id">Contact ↗</a></nav>}

      <main id="home">
        <section className="hero section-shell">
          <div className="eyebrow"><span className="status-dot" /> INDEPENDENT DIGITAL SPACE <span className="eyebrow-year">EST. 2026</span></div>
          <h1>A space to <em>build,</em><br />explore & document<span className="period">.</span></h1>
          <div className="hero-bottom">
            <p className="hero-copy">I’m Erdinus — an informatics graduate interested in thoughtful technology, useful systems, and the little details that make things work.</p>
            <a className="round-link" href="#work" aria-label="Explore selected work"><ArrowDownRight size={22} /></a>
          </div>
          <div className="hero-index"><span>YOGYAKARTA, ID</span><span>PERSONAL WEBSITE / 001</span></div>
        </section>

        <section className="intro-band">
          <div className="section-shell intro-grid">
            <span className="section-label">01 / THE SHORT VERSION</span>
            <p>Not just a portfolio. A <em>digital home</em> for projects, ideas, experiments, and everything in between.</p>
          </div>
        </section>

        <section className="section-shell content-section" id="about">
          <div className="section-heading"><span className="section-label">02 / ABOUT</span><span className="section-note">A LITTLE CONTEXT</span></div>
          <div className="about-grid">
            <h2>Curious by nature.<br /><em>Practical</em> by design.</h2>
            <div className="about-copy">
              <p>I enjoy working at the intersection of technology and everyday operations — turning scattered processes into clear, useful systems.</p>
              <p>My background spans informatics, IT support, and finance administration. Outside the day-to-day, I build independent projects and explore ideas that might become something useful.</p>
              <a className="text-link" href="mailto:hello@erdinus.web.id">More about me <ArrowUpRight size={15} /></a>
            </div>
          </div>
          <div className="facts-row"><div><span>BASED IN</span><strong>Yogyakarta, Indonesia</strong></div><div><span>FOCUS</span><strong>Technology · Systems · Design</strong></div><div><span>APPROACH</span><strong>Curious, calm, intentional</strong></div></div>
        </section>

        <section className="work-section" id="work">
          <div className="section-shell">
            <div className="section-heading"><span className="section-label">03 / SELECTED WORK</span><span className="section-note">A FEW THINGS IN PROGRESS</span></div>
            <div className="work-intro"><h2>Made with purpose<span className="period">.</span></h2><p>A selection of digital products and systems I’ve been building, learning from, and improving.</p></div>
            <div className="filter-row" aria-label="Filter projects">{categories.map((category) => <button key={category} className={activeFilter === category ? 'filter active' : 'filter'} onClick={() => setActiveFilter(category)}>{category}</button>)}</div>
            <div className="project-list">
              {filteredProjects.map((project) => <article className="project-row" key={project.number}>
                <span className="project-number">{project.number}</span>
                <div className="project-main"><div className="project-title-line"><h3>{project.name}</h3><span className="project-status">{project.status}</span></div><p>{project.description}</p></div>
                <div className="project-meta"><span>{project.category}</span><span>{project.year}</span></div>
                {project.url ? <a className="project-arrow" href={project.url} target="_blank" rel="noreferrer" aria-label={`Open ${project.name}`}><ArrowUpRight size={19} /></a> : <span className="project-arrow muted"><ArrowUpRight size={19} /></span>}
              </article>)}
            </div>
          </div>
        </section>

        <section className="section-shell content-section journal-section" id="journal">
          <div className="section-heading"><span className="section-label">04 / JOURNAL</span><span className="section-note">THOUGHTS, NOTES & OBSERVATIONS</span></div>
          <div className="journal-layout"><h2>Thinking<br /><em>out loud.</em></h2><div className="journal-list">{journal.map((post, index) => <article className="journal-item" key={post.title}><span className="journal-index">0{index + 1}</span><div><span className="journal-meta">{post.date} · {post.category}</span><h3>{post.title}</h3></div><ArrowUpRight size={17} /></article>)}</div></div>
        </section>

        <section className="lab-section" id="lab">
          <div className="section-shell">
            <div className="section-heading"><span className="section-label">05 / THE LAB</span><span className="section-note">CURIOSITY, IN PRACTICE</span></div>
            <div className="lab-heading"><h2>Room to <em>experiment.</em></h2><p>Not every idea needs to become a product. Some are worth exploring just because.</p></div>
            <div className="experiment-grid">{experiments.map((item) => <article className="experiment-card" key={item.id}><span>{item.id}</span><Asterisk size={18} /><h3>{item.name}</h3><p>{item.detail}</p></article>)}</div>
          </div>
        </section>

        <section className="section-shell now-section" id="now">
          <div className="section-heading"><span className="section-label">06 / NOW</span><span className="section-note">A SNAPSHOT OF THE PRESENT</span></div>
          <div className="now-grid"><h2>Currently<br /><em>in motion.</em></h2><div className="now-copy"><p>Building this space, refining a few independent projects, and learning to make technology more useful in everyday life.</p><div className="now-update"><span className="status-dot" /> UPDATED DECEMBER 2026</div></div></div>
        </section>

        <section className="contact-section" id="contact">
          <div className="section-shell contact-inner"><span className="section-label">07 / HAVE SOMETHING IN MIND?</span><h2>Let’s make<br /><em>something matter.</em></h2><a className="contact-email" href="mailto:hello@erdinus.web.id">hello@erdinus.web.id <ArrowUpRight size={22} /></a><div className="contact-bottom"><span>OPEN TO GOOD CONVERSATIONS & COLLABORATIONS</span><span>YOGYAKARTA · INDONESIA</span></div></div>
        </section>
      </main>

      <footer className="footer section-shell"><a className="wordmark" href="#home">ERDINUS<span>®</span></a><span>AN INDEPENDENT DIGITAL SPACE.</span><div className="socials"><a href="https://github.com/erdthedev" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17} /></a><a href="https://www.linkedin.com/in/erdinus-6b4a312a4" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17} /></a><a href="https://instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a><a href="mailto:hello@erdinus.web.id" aria-label="Email"><Mail size={17} /></a></div><span>© 2026 ERDINUS</span></footer>
    </div>
  )
}

export default App
