import { MatcherExperience } from '../components/MatcherExperience'
import './MatcherPage.css'

export function MatcherPage() {
  return (
    <div className="matcher-page">
      <header className="page-intro">
        <h1>Resource matcher</h1>
        <p>
          Select a demo region, emergency type, and needs. The browser scores sample shelters, food points, hospitals,
          volunteers, and contacts — then shows a summary and ranked cards (same logic as the single-file prototype, now
          in the app shell).
        </p>
      </header>
      <MatcherExperience />
    </div>
  )
}
