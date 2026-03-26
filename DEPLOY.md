# Concord — Deployment Guide

**Target VPS:** `root@72.62.20.8`

---

## Dev vs Prod Setup

The project uses Docker Compose file layering:

| Command | Files loaded | Behavior |
|---------|-------------|----------|
| `make` (or `make up`) | `docker-compose.yml` + `docker-compose.override.yml` (auto) | Dev mode: volume mounts, watch, hot reload, adminer, exposed ports |
| `make prod` | `docker-compose.yml` + `docker-compose.prod.yml` + `.env.prod` | Prod mode: built images, detached, no dev tools |

**Key differences in prod:**
- Keycloak runs `start` (not `start-dev`) — enables security features
- Backend uses `prisma migrate deploy` + `npm run start`
- Frontend is pre-built with `next build` + `next start`
- Websocket is pre-built with `tsc` + `node dist/server.js`
- No volume mounts for source code (images are self-contained)
- No adminer, no exposed postgres/websocket ports

---

## 1. VPS Setup

```bash
ssh root@72.62.20.8

apt update && apt upgrade -y
apt install -y git make curl ufw

# Install Docker
curl -fsSL https://get.docker.com | sh

# Firewall
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

---

## 2. Get the Code

```bash
cd /opt
git clone <your-repo-url> concord
cd concord
```

Or rsync from local:

```bash
# Run locally
rsync -avz --exclude 'node_modules' --exclude '.git' \
  /home/facoleur/Documents/Concord/ root@72.62.20.8:/opt/concord/
```

---

## 3. Configure Production Env

Edit `srcs/.env.prod` on the server — replace every `CHANGE_ME`:

```bash
nano /opt/concord/srcs/.env.prod
```

Make sure `DATABASE_URL` password matches `BACKEND_DB_PASSWORD`, and `POSTGRES_PASSWORD` matches `KC_DB_PASSWORD`.

---

## 4. Deploy

```bash
cd /opt/concord
make prod
```

Check status:

```bash
make prod-ps
make prod-logs
make prod-logs SERVICE=backend
```

---

## 5. Verify

- **App:** `http://72.62.20.8`
- **API:** `http://72.62.20.8/api`
- **Keycloak admin:** `http://72.62.20.8/admin/`

---

## 6. GitLab CI/CD Deployment

### 6.1 Add SSH key to GitLab

1. Generate a deploy key (locally or on the VPS):
   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/concord_deploy -N ""
   ```
2. Add the **public key** to the VPS:
   ```bash
****   ssh-copy-id -i ~/.ssh/concord_deploy.pub root@72.62.20.8
**  ** ```
3. In GitLab → **Settings → CI/CD → Variables**, add:
   - `SSH_PRIVATE_KEY` — contents of `~/.ssh/concord_deploy` (type: File, masked)
   - `PROD_HOST` — `72.62.20.8`
   - `PROD_USER` — `root`
   - `ENV_PROD` — contents of your `srcs/.env.prod` (type: File, masked)

### 6.2 Create `.gitlab-ci.yml`

```yaml
stages:
  - deploy

deploy-prod:
  stage: deploy
  image: alpine:latest
  only:
    - main
  before_script:
    - apk add --no-cache openssh-client rsync
    - eval $(ssh-agent -s)
    - chmod 600 "$SSH_PRIVATE_KEY"
    - ssh-add "$SSH_PRIVATE_KEY"
    - mkdir -p ~/.ssh
    - ssh-keyscan -H $PROD_HOST >> ~/.ssh/known_hosts
  script:
    # Sync code to VPS
    - rsync -avz --delete
        --exclude '.git'
        --exclude 'node_modules'
        --exclude 'srcs/.env'
        --exclude 'srcs/.env.prod'
        ./ $PROD_USER@$PROD_HOST:/opt/concord/

    # Copy env file
    - scp "$ENV_PROD" $PROD_USER@$PROD_HOST:/opt/concord/srcs/.env.prod

    # Build and restart
    - ssh $PROD_USER@$PROD_HOST "cd /opt/concord && make prod"
  environment:
    name: production
    url: http://72.62.20.8
```

### 6.3 How it works

1. Push to `main` → GitLab runner triggers the pipeline
2. Code is rsync'd to the VPS (excluding secrets and node_modules)
3. `.env.prod` is copied from GitLab CI variable
4. `make prod` rebuilds and restarts all containers

### 6.4 Optional: manual trigger only

Replace `only: - main` with:

```yaml
  when: manual
```

This adds a "play" button in GitLab CI instead of auto-deploying.

---

## 7. HTTPS (Optional — when you have a domain)

```bash
# On the VPS
apt install -y certbot

# Stop nginx, get cert
docker compose -f /opt/concord/srcs/docker-compose.yml -f /opt/concord/srcs/docker-compose.prod.yml stop nginx
certbot certonly --standalone -d concord.example.com

# Mount certs — add to nginx volumes in docker-compose.yml:
#   - /etc/letsencrypt:/etc/letsencrypt:ro

# Update nginx/default.conf with ssl config
# Update all URLs in .env.prod to https://concord.example.com

# Auto-renew
crontab -e
# 0 3 * * * certbot renew --pre-hook "cd /opt/concord && make prod-down" --post-hook "cd /opt/concord && make prod"
```

---

## Maintenance

```bash
make prod-logs                    # all logs
make prod-logs SERVICE=backend    # single service
make prod-restart SERVICE=backend # restart one service
make prod-rebuild                 # full rebuild
make prod-down                    # stop everything
```
