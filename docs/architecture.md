# Hexagonal Architecture Blueprint

## Philosophy
We use Hexagonal Architecture to ensure our core business logic remains:
1.  **Independent of Frameworks:** Express, Fastify, or CLI should be interchangeable.
2.  **Testable:** Core logic can be unit tested without mocking HTTP calls or DBs.
3.  **Independent of UI:** The API is just one way to access the Core.
4.  **Independent of External Agents:** OpenAI is just an implementation detail.

## Dependency Rule
The specific rule that makes this architecture work is the **Dependency Rule**:

> Source code dependencies can only point **inward**. Nothing in an inner circle can know anything at all about something in an outer circle.

## Components

### 1. Core (Inner Layer)
- **Entities:** Enterprise-wide business rules (e.g., `Message`, `Context`).
- **Use Cases:** Application-specific business rules (e.g., "Respond to Chat").
- **Ports:** Interfaces that define *how* the Core interacts with the outside world.
    - *Driving Ports:* How the outside uses the Core (e.g., `IChatService`).
    - *Driven Ports:* How the Core uses the outside (e.g., `ILLMProvider`).

### 2. Adapters (Outer Layer)
- **Primary (Driving):** Convert requests from the outside world (HTTP, CLI) into calls to the Core.
    - Example: `ChatController` (Express).
- **Secondary (Driven):** Implement Driven Ports to interact with the world (Database, OpenAI).
    - Example: `OpenAIProvider`.

## Dependency Injection
We use **Manual Dependency Injection** strictly in the **Composition Root** (`main.ts`).

```typescript
// main.ts
const adapter = new OpenAIProvider(apiKey);
const useCase = new ChatOrchestrator(adapter);
const controller = new ChatController(useCase);
```
