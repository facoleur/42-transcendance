# Backend Lifecycle

(Of course, there is a single main entry point for the backend that lives throughout the entire execution of the process)

main.ts {
    init_config();
    init_persistence();
    init_auth();
    init_application();
    init_http();
    init_websocket();
    start_listening();
}

---

**infrastructure/config/**

Role:
    - read environment variables
    - load global parameters (ports, secret, DB)
Lifecycle:
    - Created once
    - Used everywhere
    - Immutable after initialization
C equivalent:
    struct Config config = load_config();

---

**infrastructure/persistence/orm**
**infrastructure/persistence/repositories**
**domain/**

Role:
    - create DB connection
    - instantiate concrete repositories
    - link interfaces ↔ implementations
Important:
    - repositories implement interfaces defined in domain/application
    - domain does not know which DB is used
Lifecycle:
    - DB connection: long-lived
    - Repositories: stateless singletons
C equivalent:
    DBConnection* db = db_connect();
    UserRepository repo = create_user_repo(db);

Simplified:
Repositories are abstractions of DB logic based on domain interface requirements.  
Normally, one repository object per repository type is enough for all connections, because repository objects do not store data themselves and can be used by every client. Some edge cases may require a different approach.

---

**application/**

Role:
    - create use cases
    - inject repositories
    - inject cross-cutting services (clock, ID generator, etc.)
Lifecycle:
    - Use cases = long-lived objects
    - Stateless
    - Reused by HTTP and WS
C equivalent:
    SendMessageUC uc = {
        .repo = &messageRepo,
        .presence = &presenceSvc
    };

Simplified:
Use cases are Concord's business actions: sending a message, creating a user, etc.  
They need access to DB data, so repositories are injected.  
Cross-cutting services (logger, clock) are also injected.  
Use cases are like assistants: they just receive what they need and execute the action.

---

**infrastructure/auth/jwt.ts**
**infrastructure/http/middlewares**
**infrastructure/websocket/middlewares**

Role:
    - load JWT key
    - create middlewares
    - define how a UserContext is built
Important:
    - Auth does not know the use cases
    - Only:
        - verify
        - decode
        - enrich the context
Lifecycle:
    - Middleware is long-lived
    - Executed on every HTTP request / WS message
C equivalent:
    bool authenticate(request, &user_ctx);

Explanation:
When a client logs in with correct credentials, the app issues a JWT.  
This assigns an identity to the client without storing a session on the server.  
The client can reload the page without re-entering login/password because the JWT proves identity.

Middlewares prevent entering business logic if something is invalid.  
They verify JWTs, create UserContext (ID, role, name, token expiration), validate input, log actions, parse JSON, normalize headers, etc.  
Note: This logic is applied **after login** for WS.  
For login requests (login + password), a simpler middleware handles minimal checks and forwards the request to the login use case.

---

**infrastructure/http**
**+-- routes.ts**
**+-- controllers**
**+-- middlewares**

Roles:
    - create HTTP server
    - attach routes
    - link routes → controllers → use cases
Lifecycle:
    - HTTP server long-lived
    - each request = new activation

Client HTTP
   |
   v
[infrastructure/http]
   +- Middlewares (parse, auth, logging)
   +- Route (e.g., POST /login)
   +- Controller → Use Case
           |
           v
      Repositories / Domain Objects

Middlewares: see above  
Controller: transforms request into data usable by business logic and returns response  
routes.ts: orchestrates controller functions based on route + HTTP method

---

**infrastructure/websocket**
**+-- events.ts**
**+-- handlers**

Roles:
    - create WS server
    - manage connections
    - map WS events → use cases
WS actually creates:
    - a mct HTTP and WebSocket to the same backend logic

HTTP and WS share:
    - the same use cases
    - the same repositories
    - the same domain

### Start network listening

Final actions:
    - httpServer.listen(port)
    - wsServer.attach(httpServer)

---

# Framework

Express.js:
- Minimal, extensible, easy to control
- Simple to inject use cases into controllers
- Compatible with ws for WebSocket
- No imposed structure

NestJS:
- Native TypeScript
- HTTP + WS support via Gateway
- Handles many things automatically (more assistance)

NextJS : ?

---

# Frontend

The frontend should expose bundles in /public for the HTTP server to serve on GET /.  
The bundle must be dynamic and able to react to data received via WS.
ap of active connections
    - a link socket ↔ userId

---

