// Static reference data for the Catalog. Skills and MCPs aren't workflow entities
// (no lifecycle, no persistence) — they're a curated showcase of what the factory
// offers alongside its delivered applications, so they live as plain constants.

export interface CatalogSkill {
  id: string;
  name: string;
  description: string;
  category: string;
  url?: string;
}

export interface CatalogMcp {
  id: string;
  name: string;
  description: string;
  category: string;
  url?: string;
}

export const CATALOG_SKILLS: CatalogSkill[] = [
  {
    id: 'skill-data-validation',
    name: 'Data validation',
    description:
      'Reusable schema + rule engine for cleaning and validating spreadsheet and form input before it reaches a system of record.',
    category: 'Data',
  },
  {
    id: 'skill-pdf-export',
    name: 'PDF export',
    description:
      'Render branded, paginated PDF documents (reports, invoices, certificates) from structured data with a shared template.',
    category: 'Documents',
  },
  {
    id: 'skill-auth-sso',
    name: 'Auth / SSO',
    description:
      'Drop-in single sign-on against the corporate identity provider, with role mapping and session handling already wired.',
    category: 'Security',
  },
  {
    id: 'skill-notifications',
    name: 'Notifications',
    description:
      'Send transactional email and chat notifications through one helper, with templating and delivery retries.',
    category: 'Messaging',
  },
  {
    id: 'skill-charting',
    name: 'Charting',
    description:
      'Shared chart primitives (trend, category, distribution) styled to the design system for any dashboard.',
    category: 'Visualization',
  },
  {
    id: 'skill-file-ingest',
    name: 'File ingestion',
    description:
      'Upload, parse and normalize CSV, XLSX and JSON files with progress, error reporting and large-file streaming.',
    category: 'Data',
  },
];

export const CATALOG_MCPS: CatalogMcp[] = [
  {
    id: 'mcp-postgres',
    name: 'Postgres',
    description:
      'Query and inspect Postgres databases — schema introspection and read access for analytics and reporting flows.',
    category: 'Database',
  },
  {
    id: 'mcp-github',
    name: 'GitHub',
    description:
      'Read repositories, issues and pull requests; automate code review and release notes against the org.',
    category: 'Developer',
  },
  {
    id: 'mcp-filesystem',
    name: 'Filesystem',
    description:
      'Scoped read/write access to a working directory for document processing and local artifact generation.',
    category: 'Storage',
  },
  {
    id: 'mcp-slack',
    name: 'Slack',
    description:
      'Post messages and read channels so workflows can notify teams and gather lightweight approvals.',
    category: 'Messaging',
  },
  {
    id: 'mcp-search',
    name: 'Web search',
    description:
      'Live web search and page fetch for research tasks and enrichment of internal records.',
    category: 'Research',
  },
];
