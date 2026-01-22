# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Server is manually started by the user (Do not start it yourself)
npm run build    # Production build to dist/
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

**ALWAYS** remember to run `npm run lint && npm run build` before completing the task.

## Tech Stack

- **React 19** with TypeScript
- **Vite 7** for bundling and dev server
- **Tailwind CSS 3.4** for styling
- **ESLint 9** with flat config format and TypeScript support

## Project Structure

```
agent-workspace/
├── index.html              # HTML entry point
├── package.json            # Dependencies and scripts
├── vite.config.ts          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── postcss.config.js       # PostCSS configuration
├── tsconfig.json           # TypeScript configuration
├── tsconfig.app.json       # TypeScript config for app code
├── tsconfig.node.json      # TypeScript config for Node/Vite
├── eslint.config.js        # ESLint flat config
├── public/                 # Static assets 
└── src/
    ├── main.tsx            # App entry point, mounts to #root
    ├── App.tsx             # Root component
    ├── index.css           # Global styles with Tailwind directives
    ├── assets/             # Bundled assets (images, fonts, etc.)
    └── vite-env.d.ts       # Vite type declarations
```

## Architecture

This is a minimal React SPA with a single entry point:
- `src/main.tsx` - Mounts `<App />` to `#root`
- `src/App.tsx` - Root component
- `src/index.css` - Global styles with Tailwind directives

## Configuration Notes

- Dev server runs on port 3000 with `strictPort: true`
- HMR is intentionally disabled in `vite.config.ts`
- Tailwind's `content` array in `tailwind.config.js` is empty and needs paths added when using Tailwind classes


## Core Principles

## **CRITICAL** & **IMPORTANT**: Core coding principles
- **KISS (Keep It Simple, Stupid)**: Favor simplicity over complexity. If a solution seems overly complex, there's probably a simpler way.
- **YAGNI (You Aren't Gonna Need It)**: Don't add functionality until it's actually needed. Avoid premature optimization.
- **SRP (Single Responsibility Principle)**: Each component/function should have one clear purpose and do it well.
- **DRY (Don't Repeat Yourself)**: Avoid duplication of code. If you find yourself copying and pasting code, there's probably a better way to do it.
- **SSOT (Single Source of Truth)**: Define configuration, constants, and design tokens in one authoritative place. For styling, extend your Tailwind config with brand colors, fonts, and spacing rather than hardcoding values throughout components.
- **Separation of Concerns**: Keep different aspects of your application (styling, logic, data) in their appropriate layers. Configuration belongs in config files, not scattered across components.
- **Convention over Configuration**: Follow established patterns and naming conventions (e.g., `primary`, `secondary`, `destructive` for colors) so the codebase is predictable and self-documenting.
