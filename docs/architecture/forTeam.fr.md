# Vie du backend :

(Evidement, il y a un seul et unique main pour le backend qui vit tout le
long de l'execution du processus d'execution)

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

Role :
    - lire les variables d'environnement
    - Charger les parametres globaux (ports, secret, DB)
Cycle de vie :
    - Cree une seule fois
    - Utilise partout
    - Immuable apres init
C equivalent :
    struct Config config = load_config();

---

**infrastructure/persistence/orm**
**infrastructure/persistence/repositories**
**domain/**

Role :
    - Creer la connexion DB
    - Instancier les repositories concrets
    - Lier interfaces <-> implementations
important :
    - Les repositories implementent des interfaces indefinies cote domain/application
    - Le domain ne sait pas quelle DB est utilise
Cycle de vie :
    - Connexion DB: longue duree
    - Repositories: singletons stateless
C equivalent :
    DBConnection* db = db_connect();
    UserRepository repo = create_user_repo(db);

Pour faire plus simple, les ripositories sont des abstractions de la logique DB base sur les demandes des interfaces de domain/ 
(on vera en detail en avanceant mais normalement on doit avoir un object par repositories pour toutes les connexions car les objects-ripositories cree permettent d'acceder aux donnees sans les stoquer donc utilisable par chaque client mais j'ai des cas en tete ou ca pourrait etre faux)

---

**application/**

Role :
    - Creer les use cases
    - Injecter les repositories
    - Injecter les services transverses (clock, id generator, etc)
Cycle de vie :
    - Use cases = objets long-vivants
    - Stateless
    - Reutilises par HTTP et WS
C equivalent :
    SendMessageUC uc = {
        .repo = &messageRepo,
        .presence = &presenceSvc
    };

Pour faire simple, les uses cases sont les actions metier de concord. 
Tres basique, envoyer un message, creer un utilisateur, etc...
C'est ce que concord peut faire. Donc elle a besoin des donnees de la DB. 
Pour cela on doit injecter les repositories (explications des repositories partie DB)
En plus des donnees, l'application a besoin des services generiques utilises par
plusieurs uses cases. Exemple : Logger, clock(=obtenir date/heure)

Le use case est un peu un assister qui s'en fiche de comment ca marche,
il recoit tout ce dont il a besoin.

---

**infrastructure/auth/jwt.ts**
**infrastructure/http/middlewares**
**infrastructure/websocket/middlewares**

Role :
    - charger la cle JWT
    - Creer les middlewares
    - Definir comment un UserContext est contruit
Important :
    - L'auth ne connait pas les use cases
    - Elle ne fait que :
        - verifier 
        - decoder
        - enrichir le contexte
Cycle de vie :
    - Middleware long-vivant
    - Execute a chaque requete / message WS
Equivalent C :
    bool authenticate(request, &user_ctx);
    
Quand un client se connecte avec login + password et que celui la est valide par l'app alors il recoit un JWT (json web token).
Permet d'attribuer une identite a un client sans stocker de session cote serveur. Du coup si jamais le client recharge la page il n'a pas besoin de ce reconnecter avec login + password car le jwt prouves son identite.

Les middlewares servent a eviter de rentrer dans la logique metier si quelque chose ne va pas.
On verifie les jwt, cree un userContext (ID, role, nom, experition token), verifie que les donnees envoyer sont correctes, journalisation, parser JSON, normaliser header, etc....
A noter que cette logique est applique apres un login (websocket/middlewares). Si une requete login + password est recu alors il faut passer par un middlewares plus simple (http/middlewares) qui fait le minimum et qui envoye la demande a la logique de connection.

---

**infrastructure/http**
**+-- routes.ts**
**+-- controllers**
**+-- middlewares**

Roles :
    - Creer le serveur HTTP
    - Attacher les routes
    - Lier routes -> controllers -> use cases
Cycle de vie :
    - Serveur HTTP long-vivant
    - chaque requete = nouvelle activation

Client HTTP
   |
   v
[infrastructure/http]
   +- Middlewares (parse, auth, logging)
   +- Route (ex: POST /login)
   +- Controller -> Use Case
           |
           v
      Repositories / Domain Objects

Middlewares :
    expliquer juste au dessus
Controller :
    transforme la requete en donnees comprehensibles pour la logique metier, puis renvoie la reponse.
routes.ts :
    Orchestre les fonctions du controller en fonction de la route + methodes HTTP

---

**infrastructure/websocket**
**+--events.ts**
**+--handlers**

Roles :
    - Creer le serveur WS
    - Gerer les connexions
    - Mapper events WS -> use cases
Ce que le WS cree vraiment :
    - Une map des connexions actives
    - Un lien socket <-> userId

## main.ts

### relie HTTP et WebSocket au même backend logique

HTTP et WS utilisent :
    - les memes use cases
    - les memes repositories
    - les le meme domaine

### Lance l'ecoute reseau

Action finale :
    - httpServer.listen(port)
    - wsServer.attach(httpServer)

---

# Framework

Express.js :
- Minimal, extensible, facile à contrôler
- Très simple pour injecter tes use cases dans controllers
- Compatible avec ws pour WebSocket
- Pas de structure imposée

NestJS :
- TypeScript natif
- Support HTTP + WS via Gateway
- prends en charge beaucoup de chose donc on sera tres assister

---

# Frontend

Le frontend doit exposer des bundles dans /public pour que le serveur http les renvoie lors d'un GET / correspondant.
Ce bundle doit etre dinamique est pouvoir reagir aux donnees recu via WS.

