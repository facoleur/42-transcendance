# Database relational model

## Notes
- Converted from the ER diagram in SVG format
- Types are [Postgres data types](https://www.postgresql.org/docs/current/datatype.html)

## Entity sets tables
### Users
- PRIMARY KEY: user_id (`uuid`)
- username: `text` not null with length 3 - 25, case insensitive => store lowercased copy
- password_hash: `text` not null => not if we use Keycloak
- email: `text` not null, with length 4 - 254, enforce uniqueness with lowercased email
- avatar (external ? see [Avatar-storage.md](Avatar-storage.md))
- bio (`text` with length 0-300)

### Servers
- PRIMARY KEY: server_id (`uuid`)
- name: `text` not null with length 3 - 25, case sensitive => store lowercased copy

### Messages
- PRIMARY KEY: message_id (`uuid`)
- content: `text` not null with length 1 - 254
- time: timestamp without timezone
password_hash: `text` not null => not if we use Keycloak

### DmConversations
- PRIMARY KEY: dm_conv_id (`uuid`)

### Channels (weak Entity)
- PRIMARY KEY: concatenate:(channel_name, server_id)
- Foreign key: server_id REFERENCES Servers ON DELETE CASCADE

## Relationship sets tables
### Server_Membership
- Foreign key: user_id (`uuid`)
- Foreign key: server_id (`uuid`)
=> form a **superkey**
- role (enum {member, admin})

### Server_Ban
- Foreign key: user_id (`uuid`)
- Foreign key: server_id (`uuid`)

### Server_Channel
- Foreign key: server_id (`uuid`)
- Foreign key: Channels(channel_name, server_id) ???

### Posted_In_Channel
- Foreign key: message_id (`uuid`)
- 

### Posted_In_Dm
- Foreign key: message_id (`uuid`)
- Foreign key: dm_conv_id (`uuid`)

### Message_Authorship
- Foreign key: user_id (`uuid`)
- Foreign key: message_id (`uuid`)

### Dm_Participation
- Foreign key: user_id (`uuid`)
- Foreign key: dm_conv_id (`uuid`)

### Friendship
- user_a_id (`uuid`) Foreign key -> Users(user_id)
- user_b_id (`uuid`) Foreign key -> Users(user_id)
- constraints: 
	- no order
	- user_a != user_b
	- {user_a, user_b} is unique (one friendship per pair)

## Questions
- Max length for:
	- username: 25 goes I guess
	- bio: 300 goes I guess
=> enforce constraints at UI level, server and DB level. Handle DB errors properly (don't dump raw DB errors to clients) 
- Timestamp: without timezone ?
- Dm status: design => put everything in UI
- How to "ON DELETE CASCADE" for Messages in Channels ?

## Notes
- UUID: Postgres has a native type, and in Typescript we can represent them as strings. Most ORMs map UUID type to a TS string. => **See [UUID-implementation.md](UUID-implementation.md)**

## References
- [What is a Relational Database? - Amazon Web Services (AWS)](https://aws.amazon.com/fr/rds/what-is-a-relational-database/)
- [PostgreSQL data types](https://www.postgresql.org/docs/current/datatype.html)