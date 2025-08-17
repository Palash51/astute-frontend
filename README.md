# Parts Dashboard

A production-ready React + TypeScript starter built with modern tooling and a clean white SaaS design.

## 🚀 Features

- **Build Tool**: Vite with React + TypeScript
- **UI Framework**: Tailwind CSS with shadcn/ui components
- **Libraries**:
  - @tanstack/react-query (data fetching)
  - @tanstack/react-table (table management)
  - lucide-react (icons)
  - zod (schema validation)
  - react-hook-form (form handling)
  - react-router-dom (routing)
- **Tooling**: ESLint + Prettier + Husky pre-commit hooks
- **Design**: Clean white SaaS aesthetic

## 📁 Project Structure

```
src/
├── components/
│   └── ui/           # shadcn/ui components
├── lib/
│   ├── utils.ts      # Utility functions
│   └── queryClient.ts # React Query configuration
├── routes/           # Route components
└── main.tsx          # Application entry point
```

## 🛠️ Getting Started

### Prerequisites

- Node.js 20.17+ (recommended)
- npm or yarn

### Installation

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Start development server**:

   ```bash
   npm run dev
   ```

3. **Open your browser** to `http://localhost:5173`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## 🧭 Routes

- `/` - Main dashboard with component showcase
- `/health` - Health check endpoint showing system status

## 🎨 UI Components

The project includes pre-configured shadcn/ui components:

- **Button** - Multiple variants (default, outline, secondary, ghost)
- **Card** - Content containers with header, content, and footer
- **Input** - Form input fields
- **Tabs** - Tabbed navigation
- **Skeleton** - Loading state placeholders

## 🔧 Development

### Code Quality

- **ESLint**: Configured with TypeScript and React rules
- **Prettier**: Automatic code formatting
- **Husky**: Pre-commit hooks for linting and formatting
- **lint-staged**: Run linters on staged files only

### Git Hooks

Pre-commit hooks automatically:

1. Format code with Prettier
2. Lint and fix issues with ESLint

## 📦 Build & Deploy

```bash
# Build for production
npm run build

# Preview build locally
npm run preview
```

The build outputs to the `dist/` directory and is ready for deployment to any static hosting service.

## 🎯 Next Steps

1. **Add your business logic** in the main App component
2. **Create new routes** in the `src/routes/` directory
3. **Build data tables** using @tanstack/react-table
4. **Add forms** with react-hook-form and zod validation
5. **Implement data fetching** with @tanstack/react-query

## 📝 Notes

- Uses Tailwind CSS v3.4 with shadcn/ui theme variables
- Configured for modern browsers (ES2022+)
- TypeScript strict mode enabled
- Path aliases configured (`@/` points to `src/`)

---

Built with ❤️ using Vite, React, and TypeScript.
