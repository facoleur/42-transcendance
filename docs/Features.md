# Minimum features

## Users
- User profile: avatar, username, bio (public profile can be accessed)
- Change password
- Change email
- status (online/offline)

## Servers
- Server icon
- Search servers
- Create server
- Join server (all servers are public)
- Leave server
- Roles: admin, user
- admins ban users (add to ban list; cannot rejoin)
- admins add/remove admins

## Friendship
- Add friend (all users can be found)
- Remove friend
- Direct messages between friends

## Text channels
- Create
- Rename
- Delete
- Send message

## Voice channels
(multiple can co-exist)
- Create
- Rename
- Delete
- Join
- Talk
- Leave
- Audio activity detection
- sound notif when someone (incl ourselves) joining or leaving

## Direct messages
(not group DMs)
- Send
- Voice chat

---


## Explicitly not shipped features
- Reactions
- invite to server
- typing indicators
- read receipt
- Notifications (optional if time)
- File uploads for messages
- Screen sharing (?)
- Bots (?)
- Roles beyond admin and user

### Real time guarantees
- Join and leave events propagated to all clients under 500 ms
- Voice latency acceptable for conversation under one second
- Presence state consistent across all connected clients
- No manual refresh required to recover state

### Accepted technical shortcuts
- No scaling strategy
- Web only
- No desktop client
- No mobile client

## Project modules 
### Certain
- **Web framework: 2**
- **Real time features: 2**
- **Interacting users: 2**
- **User management and auth: 2**
- **ORM: 1**
- **Design system: 1**
- **Multiple languages: 1**
- **Organization model: 2**
- **Backend as microservices: 2**

=> 14 points

### Additional modules
- **PWA: (1) quasi-certain (90%)** => Luca
- **Advanced analytics: 2** => Ilia
- **Log management or Monitoring system**=> Francis

=> 19 points

### Other possible modules
- **OAuth (google, github etc login): optional (1)**
- Content moderation: optional (1)
- Advanced chat: optional (1)
- Monitoring: optional (2)
- **Data export: optional (1)**
- GDPR: optional (1)