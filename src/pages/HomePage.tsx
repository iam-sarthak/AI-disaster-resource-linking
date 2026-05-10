import { Link } from 'react-router-dom'
import './HomePage.css'

export function HomePage() {
  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">AI Disaster Relief Resource Matcher</p>
        <h1 className="hero-title">Match urgent needs with nearby help — fast.</h1>
        <p className="hero-lead">
          During floods, earthquakes, heatwaves, or any crisis, people describe what they need in plain language. The
          platform scores shelters, food sites, hospitals, volunteers, and official contacts by distance, capacity, and
          fit — so families get actionable options when minutes matter.
        </p>
        <div className="hero-cta">
          <Link to="/matcher" className="btn-primary btn-inline">
            Open resource matcher
          </Link>
          <Link to="/mcp" className="btn-ghost">
            How MCP connects data
          </Link>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Built for chaotic moments</h2>
        <div className="feature-grid">
          <article className="feature-card">
            <h3>Natural language in</h3>
            <p>Location hints, mobility needs, pets, language — captured from short messages and folded into matching rules.</p>
          </article>
          <article className="feature-card">
            <h3>Multi-source inventory</h3>
            <p>Shelters, kitchens, ER status, volunteer crews, and hotlines treated as one ranked view instead of siloed tabs.</p>
          </article>
          <article className="feature-card">
            <h3>MCP-ready</h3>
            <p>Swap spreadsheets, government feeds, or maps behind standard tools without rewriting the assistant logic.</p>
          </article>
        </div>
      </section>

      <section className="section flow-section">
        <h2 className="section-title">How it works</h2>
        <ol className="steps">
          <li>
            <strong>Triage input</strong>
            <span>Emergency type, area, and needs — plus optional free text for accessibility or language.</span>
          </li>
          <li>
            <strong>Context from tools</strong>
            <span>Geocoding, shelter search, hospital load, volunteer availability, and official contacts (simulated in the demo).</span>
          </li>
          <li>
            <strong>Ranked plan</strong>
            <span>Distances, phone numbers, and a short AI-style summary you can act on or share.</span>
          </li>
        </ol>
      </section>

      <section className="cta-banner">
        <div>
          <h2>Try the interactive prototype</h2>
          <p>Uses demo coordinates and sample inventory — safe to explore end-to-end in the browser.</p>
        </div>
        <Link to="/matcher" className="btn-primary btn-inline">
          Launch matcher
        </Link>
      </section>
    </div>
  )
}
