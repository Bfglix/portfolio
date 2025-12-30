# Portfolio: AI Chat Assistant

A modular AI Chat Assistant built with **Hexagonal Architecture**, **TypeScript**, and **Express**.

## 🏗️ Architecture

This project strictly follows **Hexagonal Architecture (Ports & Adapters)** to decouple business logic from infrastructure.

### Directory Structure

```text
src/
├── core/                     <-- PURE TS, NO DEPS (The "Brain")
│   ├── entities/             <-- Domain Objects
│   ├── ports/                <-- Interfaces (ILLMProvider, IWebScraper)
│   └── use-cases/            <-- Application Logic (ChatOrchestrator)
├── adapters/                 <-- INFRASTRUCTURE (The "Body")
│   ├── primary/              <-- DRIVING (API Controllers)
│   └── secondary/            <-- DRIVEN (OpenAI, Fetch)
└── main.ts                   <-- Composition Root
```

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- npm or pnpm
- OpenAI API Key

### Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create `.env` file:
    ```env
    OPENAI_API_KEY=sk-...
    ```

### Running

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## 📏 Development Rules

- **Core Layer:** Must NEVER depend on `adapters` or external frameworks.
- **Dependency Injection:** All dependencies are injected via the Composition Root (`main.ts`).
