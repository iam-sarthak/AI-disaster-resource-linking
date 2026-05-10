import { Link } from 'react-router-dom'
import { McpArchitectureDiagram } from '../components/McpArchitectureDiagram'
import './McpPage.css'

export function McpPage() {
  return (
    <div className="mcp-page">
      <header className="page-intro">
        <h1>MCP & architecture</h1>
        <p>
          Model Context Protocol lets the assistant call tools (geocode, shelter search, volunteer lookup) and read
          resources (evacuation PDFs, ward maps) through one interface — swap backends without changing the matcher UX.
        </p>
      </header>

      <section className="card prose-card">
        <h2>Why MCP fits disaster relief</h2>
        <div className="two-col">
          <p>
            <strong>Tools, not hard-coded APIs.</strong> Each MCP server can expose functions your model invokes when
            planning a match: live inventory, routing, SMS gateways.
          </p>
          <p>
            <strong>Operational reality.</strong> During a crisis, data moves between NGOs, municipalities, and maps.
            MCP keeps those adapters pluggable so your assistant stays stable while sources change.
          </p>
        </div>
      </section>

      <section className="card diagram-card">
        <h2>Architecture overview</h2>
        <p className="muted">
          The host runs your Relief Matcher assistant; MCP servers isolate integrations for maps, shelters, volunteers,
          and alerts.
        </p>
        <McpArchitectureDiagram />
      </section>

      <section>
        <h2 className="section-heading">Example MCP capabilities</h2>
        <p className="muted tight">Representative tool names — wire to real services in production.</p>
        <div className="tools-grid">
          <article className="tool-card">
            <h3>Location & routing</h3>
            <p>Resolve addresses, safe corridors, disrupted routes.</p>
            <code>geocode · route_safe · nearest_open_facility</code>
          </article>
          <article className="tool-card">
            <h3>Shelter & supplies</h3>
            <p>Capacity, accessibility, pets, last-updated times.</p>
            <code>search_shelters · food_distribution · hospital_beds</code>
          </article>
          <article className="tool-card">
            <h3>People & coordination</h3>
            <p>Volunteers by skill, language, proximity.</p>
            <code>volunteers_nearby · register_need · confirm_arrival</code>
          </article>
          <article className="tool-card">
            <h3>Trusted information</h3>
            <p>Official hotlines and overlays as MCP resources.</p>
            <code>resource://emergency-contacts · resource://evac-zones</code>
          </article>
        </div>
      </section>

      <section className="cta-banner mcp-cta">
        <div>
          <h2>See the matcher in action</h2>
          <p>The demo uses browser-side scoring and mock inventories to illustrate the full flow.</p>
        </div>
        <Link to="/matcher" className="btn-primary btn-inline">
          Open matcher
        </Link>
      </section>
    </div>
  )
}
