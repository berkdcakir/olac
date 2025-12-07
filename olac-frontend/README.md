# OLAC Frontend

OLAC (Object-Level Access Controller) Dashboard - Modern web interface for managing OLAC projects and policy packs.

## Features

- 🎯 Create and manage OLAC projects
- 📋 View project details with Move code snippets
- 🔐 Explore policy packs and use cases
- 🎨 Modern dark theme UI with TailwindCSS
- ⚡ Built with Next.js 14 (App Router)

## Getting Started

### Prerequisites

- Node.js 18+ 
- OLAC Backend running on `http://localhost:4000`

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Edit .env.local if needed (default should work)
```

### Development

```bash
# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Project Structure

```
olac-frontend/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page
│   ├── projects/           # Project pages
│   └── policy-packs/       # Policy pack pages
├── components/             # React components
├── lib/                    # Utilities and API client
│   ├── apiClient.ts       # Backend API client
│   └── types.ts           # TypeScript types
└── ...
```

## Environment Variables

- `NEXT_PUBLIC_OLAC_API_URL` - Backend API URL (default: http://localhost:4000)

## License

MIT

