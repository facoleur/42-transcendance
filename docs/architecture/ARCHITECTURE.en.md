# ARCHITECTURE.md — Concord

## 1. Document Objective

This document describes the software architecture of the **Transcendence** project.  
It serves as a **common reference** for the entire team to ensure a shared understanding of architectural decisions, component responsibilities, and design guidelines.

The main goals of this architecture are to:
- structure the project in a **readable and maintainable** way
- enable **efficient parallel development**
- prevent architectural drift over time
- centralize business logic and security rules

This document **does not serve as implementation documentation**.  
It defines **principles**, **boundaries**, and **constraints** that should guide all technical decisions.

---

## 2. Architectural Vision

### 2.1 Guiding Principles

- The **Domain Layer** is **independent** of any technology or framework.  
- The **monolithic backend** contains business logic, orchestration, and adapters (HTTP, WebSocket, Persistence).  
- **Adapters** (HTTP, WebSocket) only expose the domain use cases.  
- The **frontend** contains no business logic, only UI and state management.  
- **Authentication and authorization** are handled via middleware and are never mixed with business logic.  
- All persistent data is managed through **repositories** or abstract interfaces to ensure testability.  

### 2.2 Justification of Choices

- Merge HTTP + WebSocket in the same backend to reduce complexity and avoid duplicating business logic.  
- Removed separate “Realtime Service” and “Session Management” modules, as modern frameworks handle transport and ephemeral state.  
- Backend structured as **Domain / Application / Infrastructure** to separate responsibilities and simplify maintenance.  
- This approach balances **simplicity**, **academic clarity**, and **evolution potential**.

---

## 3. System Overview

### 3.1 Main Components

| Module        | Main Role                     | Exposes                        |
|---------------|-------------------------------|--------------------------------|
| Frontend      | User interface, UI state       | HTTP API calls, WebSocket      |
| Backend       | Business logic, orchestration  | HTTP and WebSocket adapters    |
| Infrastructure| Configuration and deployment   | Scripts, config files          |

---

### 3.2 Global Flow

1. **Frontend → Backend**: HTTP calls for business actions, WebSocket for real-time events.  
2. **Backend → Domain**: orchestrate use cases, validate business rules, update data.  
3. **Backend → Persistence**: access databases via abstract interfaces.  
4. **Backend → Frontend**: return state and notifications via HTTP or WebSocket.  
5. **Auth Middleware**: validate permissions on each request or event.

---

## 4. Backend — Internal Structure

### 4.1 Domain Layer

- Contains only **business objects and rules**: users, messages, social relations, presence.  
- **Depends on no technology** (no DB, no HTTP, no framework).  
- Independently testable.

### 4.2 Application Layer

- Orchestration of **use cases** (login, sending messages, adding friends).  
- Coordinates calls to domain and adapters.  
- Contains **no infrastructure logic**.

### 4.3 Infrastructure Layer

#### 4.3.1 HTTP Adapter
- Handles incoming HTTP requests.  
- Transforms data for use cases.  
- Applies middlewares (auth, logging, validation).

#### 4.3.2 WebSocket Adapter
- Handles WS connections.  
- Maps WS events to use cases.  
- Broadcasts business events to connected clients.

#### 4.3.3 Auth
- JWT / session middleware.  
- Injects UserContext into use cases.

#### 4.3.4 Persistence
- Repositories and ORM.  
- Ensures consistency and manages transactions.

---

## 5. Frontend

### 5.1 Frontend Rules

- No business logic.  
- Only UI state management (store, components).  
- API calls centralized in `services/`.  
- WebSocket communication limited to real-time events.

### 5.2 Communication with Backend

- HTTP for synchronous business actions.  
- WebSocket for notifications and real-time streams.

---

## 6. Authentication and Security

- Auth middleware validates each request or event.  
- Backend always receives a **secure UserContext**.  
- All business decisions rely on this context, never on client-sent data.

---

## 7. State Management and Real-Time

- User presence managed by use cases.  
- WebSocket connections are ephemeral.  
- Real-time events are notifications on existing use cases.

---

## 8. Data Management

- All data access goes through **repositories**.  
- Backend guarantees transactional consistency.  
- Relational database + key-value cache as needed.

---

## 9. Dependency Rules

| Can depend on  | Domain | Application | Infrastructure |
|----------------|--------|-------------|----------------|
| Domain         | yes    | no          | no             |
| Application    | yes    | yes         | no             |
| Infrastructure | yes    | yes         | yes            |

---

## 10. Scalability and Known Limits

- Architecture ready to support multiple adapters (e.g., mobile API) without changing the domain.  
- Not optimized for millions of concurrent users; horizontal scaling or microservices would be needed in the future.  
- User presence and state simplified to avoid over-architecting.

---

## 11. Glossary

- **Domain**: business objects and rules.  
- **Use Case / Application Layer**: orchestration of business operations.  
- **Adapter / Infrastructure**: HTTP, WebSocket, persistence, config.  
- **Frontend**: user interface, visual state, API calls.  
- **UserContext**: user identity and access rights.  
- **Repository**: data access interface.
