# Meeting Notes - Transcendence

## Monday 13 Jan 2026
- we discuss topics, organisation, decide on 4 members for the team
- resolve to discuss subjects on Friday 18

## Saturday 17 Jan 2026
(call pushed to Saturday)

### Topics discussed
- choice of subject
- role distribution
	
### Choice of subject
- Discord clone
- Minimal features agreed upon (see Ilia's Obsidian notes)
- 

	 => lferro Project owner, fallan Project manager, ichpakov Tech lead

- next meeting:
	- Wednesday 21 Jan - 14:00 - Discord

## Wednesday 21 Jan
### Plan
- Length: 1.5 hours, (max: 2 hours)
- Topics to discuss:
	- Name for our project
	- Deadline for the project: I want Monday 2nd March. We do what we can to hand it in at that date. If we don't manage to, then we take the time we need to finish it.
	- Tech stack discussion (led by Ilia)
	- Coordination and workflow discussion (led by Francis)
		- Meeting-notes.md + to-do list: you can view it and modify it (pull request)
		- go over Contributing.md together
		- how to contribute: Contributing.md
		- coordination and work tools: Gitlab, Linear, etc.
	- Tech stack (Ilia)
	- Design discussion: [the "Twelve factors" app design](https://12factor.net/)
	- Workflow to validate code (refer to team roles): Luca ? Ilia review code ? All of us ?
	- Assign a "To do" for next time, for each of us

### Discussion
(2h40 min)
- Name for the project: **Concord**
- Deadline: Friday 27th February. Evaluation date: Monday 2nd March.
- Tech:
	- Ilia presented the proposed structure, we discussed it, the modules, started attributing them
	- to clarify: how modules communicate (REST API ? JSON ? Microservice architecture ?)
	- Luca: first step is to do a wireframe and data schema
- Features:
	- Luca presented minimal features + additional features, we discussed them, and decided on a 18-point set of features
- Contributing: short discussion of git (conventional commits)
- Folder structure + tech discussion
- To do for next time: we assigned issues on Gitlab

## Monday 26 Jan
### Plan
- Length: ? hours, (max: 2 hours ?)
- Topics to discuss:
	- Revised tech stack discussion + backend design and model contract: research (led by Ilia)
	- Authentication and identity: research (presented by Chika)
	- Data model: MVP presentation + discussion (presented by Francis)
	- Frontend: MVP wireframes + design system components (presented by Luca)
	- Contributing.md
	- To do: go over remaining issues and assign a to do for next time

### Meeting notes
#### Detailed plan
- We decided on a times for meeting parts:
```
Ilia: 15min presentation + questions (+ we read afterwards, focus on our own part) => 25min
Chika: 5min + questions => 10min
Francis: 5min presentation + discussion => 15 min
Luca: 10-15min
Contributing: 10min
Docker: 5min
To do: 10min

Total: ~1h30
```

=> total length in practice: 2h08m

#### Topics discussed
- Architecture (Ilia): showed us the Backend lifecycle file, discussed frontend, authentication, http and websockets
- Authentication (Chika): presented research on Keyclock (Authentication as a service, with included console, etc.). Luca asks why not use something native to Typescript.
- Frontend: Luca showed the Discord-inspired wireframe + design system + we rediscussed some features (public/private server => public server with banlist)
- Data model: Francis showed his research on designing the database, explained the relational DB choice (Postgres). We re-discussed features: owner of server (no), voice channels (multiple)
- Contributing.md: we went over the issue => create merge request => review workflow on Gitlab
- To do: we self-assign
- Next call:
**Monday 2 February 2026 - 2pm (1.5 hours, max 2 hours)**

## Monday 2 Feb
### Meeting plan
- Length: **1 hour (limit: 1.5 hours, grand max: 2 hours)** (n.b. this is an optimistic target)
- Topics to discuss:
	- Plan next meeting (5min)
	- POC milestone: presentation by Luca and discussion (20min)
	- Integration roadmap: discussion (led by Ilia ?) (10-15min)
	- Workflow: discussion led by Francis (15min)
	- Organisation (if needed; 5min)

### Meeting notes
- Length: 1h45min
#### Topics discussed
- Next meeting: Sunday 8 February at 18:00 (5min) - 1.5 hours, max 2h
- POC milestone (35 min)
	- Discussion of whether the milestone is feasible for this Sunday
	- Idea (Luca): have something basic, maybe not clean, maybe AI-designed, so we have something concrete to work on
	- Discussion of authentication, websockets, VOIP vs only message implementation, database model, etc.
	- we simplified the milestone
- Integration roadmap: discussed during POC milestone
- Authentication and integration: presentation by Chika (20min)
- Frontend: Luca presented us the mock frontend (5min)
- Frontend and tech stack discussion: single page app, fastify, react, expressjs, ... (10min)
- Workflow: discussion on how to Contribute => use conventional commits also in issues, 
led by Francis (25min)
- Organisation: Docker/containerization will be done by Francis starting next week, following Ilia's documents (10min)

## Tue 10 Feb
- Time: 17:30
- Length: 1h30 limit, grand max 2h
### Plan
- Fix next meeting (5min)
- POC milestone discussion (1h)
	- Backend presentation (Ilia) (10min)
	- Frontend presentation (Luca) (10min)
	- Authentication presentation (Chika) (10min)
	- Database presentation (Francis) (10min)
- Tech stack final decisions and integration roadmap ? (Ilia) (15min)
- Workflow discussion (Francis) (15min)

### Meeting notes - Tue 10 Feb
- Effective time: 1h45

- Backend presentation (Ilia):
	- Spent time learning Typescript
	- Minimal project/folder structure
	- Made a live prototype to test Websockets and implement the architecture (no login, just a little messenger app with multiple users)
	- Chika can set up a scaffolding. What would be easy is exposing API to nginx (?). Shows us his Docker Compose. Says it would be easier to start
	with integration. 
	- Discussion on integration: nginx as request router vs microservices architecture, ... Luca: maybe there is something higher-level and easier to manage than nginx
	- Discussion on backend stack

- Frontend presentation (Luca):
	- Connection with Websockets, using Tanstack Query (great for fetching data on the frontend)
	- Sockets: 
	- DM discussion:
		- open/closed: frontend, not backend
		- if closed DM => disappears from UI, but the messages are not deleted, and if we reopen it, we see the messages again

- Authentication presentation (Chika):
	- Showed us the structure and workflow again

- Database presentation (Francis)
	- showed ER diagram and relational model
	- Chika: Prisma and Keycloak give uuid. But n.b.: Keycloak is meant as a gateway for authentication, issuing tokens. Username etc. must still be stored in the db.

- Tech stack final decisions and integration roadmap ? (Ilia):
	- tech stack final decision: for next meeting
	- integration roadmap: during/after next meeting

- Workflow discussion (Francis): not discussed

## Sun 15 Feb - Frameworks meeting
Time: 17:00
Length: 1h30, grand max 2h

### Meeting plan
- Ilia: present the frameworks decision
- Discussion: containerization + integration

### Meeting notes
- Effective time: 1h05min
- Ilia: presented the frameworks decision (see file)
- Discussion – containerization + integration: Ilia presented his vision, discussed with the others (Docker compose with many services, Devcontainers, ...). n.b.: Ilia doesn't want to split frontend and backend into different services; maybe the database
- Discussion: individual to do's and the way forward
- Next meeting set

## Thu 18 Feb - coordination meeting
- Resolve blockers around individual tasks, integration
- Merge a branch together if possible

### Meeting notes
- Chika and Ilia continue their discussion on tech stack, microservices, Redis, and peerJS (webRTC)
- Containerization: Ilia suggests separating realtime services from the rest, HTTP, business logic, something like that
- We discussed backend, integration and steps forward

## Sun 22 Feb - coordination meeting
- 11:00 am, lasted 1h40
- Chika showed us his MVP for integration, using Fastify and with various services connecting via a Docker Compose network
- Luca will check if the MVP works with his frontend work; if so we will merge coffor/auth-work into main and work from there
- **Next meeting: Sunday 22 Feb 11:00**
