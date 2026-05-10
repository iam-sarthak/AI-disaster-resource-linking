export function McpArchitectureDiagram() {
  return (
    <svg
      className="diagram-svg"
      viewBox="0 0 720 280"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-labelledby="diagram-title diagram-desc"
    >
      <title id="diagram-title">MCP flow for Disaster Relief Matcher</title>
      <desc id="diagram-desc">
        User and AI client connect through an MCP host to multiple MCP servers providing maps, shelter data, volunteers,
        and alerts.
      </desc>
      <defs>
        <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#1a2540' }} />
          <stop offset="100%" style={{ stopColor: '#141c32' }} />
        </linearGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.35" />
        </filter>
      </defs>
      <rect x="20" y="100" width="120" height="80" rx="12" fill="url(#g1)" stroke="#3d9cf0" strokeWidth="1.5" filter="url(#shadow)" />
      <text x="80" y="135" textAnchor="middle" fill="#e8ecf4" fontSize="13" fontWeight="600">
        User
      </text>
      <text x="80" y="155" textAnchor="middle" fill="#9aa6bf" fontSize="11">
        needs help
      </text>
      <path d="M 145 140 L 175 140" stroke="#5eead4" strokeWidth="2" />
      <rect x="180" y="70" width="160" height="140" rx="14" fill="url(#g1)" stroke="#5eead4" strokeWidth="1.5" filter="url(#shadow)" />
      <text x="260" y="100" textAnchor="middle" fill="#e8ecf4" fontSize="13" fontWeight="600">
        MCP host
      </text>
      <text x="260" y="120" textAnchor="middle" fill="#9aa6bf" fontSize="11">
        AI + routing
      </text>
      <text x="260" y="145" textAnchor="middle" fill="#3d9cf0" fontSize="11">
        Disaster Relief
      </text>
      <text x="260" y="162" textAnchor="middle" fill="#3d9cf0" fontSize="11">
        Resource Matcher
      </text>
      <path d="M 345 110 L 385 110 M 345 140 L 385 140 M 345 170 L 385 170" stroke="#9aa6bf" strokeWidth="1.5" strokeDasharray="4 3" />
      <rect x="390" y="30" width="130" height="50" rx="10" fill="url(#g1)" stroke="#fbbf24" strokeWidth="1.2" />
      <text x="455" y="52" textAnchor="middle" fill="#e8ecf4" fontSize="11" fontWeight="600">
        Maps / geocode
      </text>
      <text x="455" y="68" textAnchor="middle" fill="#9aa6bf" fontSize="10">
        MCP server
      </text>
      <rect x="390" y="95" width="130" height="50" rx="10" fill="url(#g1)" stroke="#fbbf24" strokeWidth="1.2" />
      <text x="455" y="117" textAnchor="middle" fill="#e8ecf4" fontSize="11" fontWeight="600">
        Shelters & food
      </text>
      <text x="455" y="133" textAnchor="middle" fill="#9aa6bf" fontSize="10">
        MCP server
      </text>
      <rect x="390" y="160" width="130" height="50" rx="10" fill="url(#g1)" stroke="#fbbf24" strokeWidth="1.2" />
      <text x="455" y="182" textAnchor="middle" fill="#e8ecf4" fontSize="11" fontWeight="600">
        Volunteers
      </text>
      <text x="455" y="198" textAnchor="middle" fill="#9aa6bf" fontSize="10">
        MCP server
      </text>
      <rect x="390" y="225" width="130" height="45" rx="10" fill="url(#g1)" stroke="#fbbf24" strokeWidth="1.2" />
      <text x="455" y="247" textAnchor="middle" fill="#e8ecf4" fontSize="11" fontWeight="600">
        Alerts / contacts
      </text>
      <text x="455" y="261" textAnchor="middle" fill="#9aa6bf" fontSize="10">
        MCP server
      </text>
      <rect x="560" y="115" width="140" height="70" rx="12" fill="url(#g1)" stroke="#f87171" strokeWidth="1.2" opacity="0.95" />
      <text x="630" y="145" textAnchor="middle" fill="#e8ecf4" fontSize="12" fontWeight="600">
        Matched plan
      </text>
      <text x="630" y="165" textAnchor="middle" fill="#9aa6bf" fontSize="11">
        routes · contacts · steps
      </text>
      <path d="M 520 140 Q 545 140 558 150" stroke="#f87171" strokeWidth="1.5" fill="none" />
    </svg>
  )
}
