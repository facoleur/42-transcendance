# Database ER model

---
---
**N.b.: The following is not necessarily up-to-date, the SVG diagram is the authority !**
---
---

Tools used: Draw.io VSCode extension + Github Copilot Chat (GPT5.2) for help and review


## Questions for this ER diagram
I followed Hellerstein's CS186 lectures (see picture example) and I want to know both
whether it makes sense from the point of view of my Discord clone, and from the point of view of ER diagram conventions

- naming convention: should tables names be in the plural?<br>
=> yes
- represent foreign keys as attributes and if so, using which styling (if any) ?<br>
=> we don't do that
- does Channel need channel_id ?<br>
=> no, but useful to rename channels (instead of using name as partial key)

less important:
- does DM conv need status open/closed ? Given that deducible from friendship ?
=> unclear what "open" means
=> I think we need to check friendship to enable sending messages



## Entities
### User
Attributes:
- primary key: user_id (UUID)
- Username (string) => uniqueness
- Password (string)
- Email (string) => uniqueness
- Avatar => not yet
- Bio => (string, longer)

### Messages
Attributes:
- primary key: message_id (UUID) ?
- foreign key: author_user_id (UUID)
- foreign key: Channel
- content (string)
- time => format ?
- destination (Server channel, DM)
Semantics:
- every message participates in exactly one of (Posted_In_DM, Posted_In_Channel)

### Server
Attributes:
- primary key: server_id (UUID)
- name (string)

### Channel
Attributes:
- foreign key: server_id (UUID)
- partial key: name: (string; default: general)
- channel_id (UUID)

Semantics:
- (server_id, name) must be unique (enforce this)

### DMConversation
Attributes:
- primary key: dm_conversation_id (UUID)
- Status: {open, closed}. This depends on Friendship relationship

## Relationships
### Contained_In(Channel, Server)
a Server has minimum 1 text channel. a Channel draws total participation in Server

### Membership(User, Server)
(constraint: total participation, i.e. minimum 1 User).Attribute: Role (string; domain: {member, admin}; default: member, or if only one member, admin)

### Authored_By(Messages, User)
key + total participation constraint => must have exactly one User. partial participation constraint from POV of User: may author 0 or many messages.

### Posted_In_Channel(Messages, Channel)
key + total participation constraints => must have exactly one Channel

### Posted_In_DM(Messages, DMConversation)
key + total participation constraints => must have exactly one DMConversation

### Friendship(User, User)
Constraints: minimum 0 and at most one