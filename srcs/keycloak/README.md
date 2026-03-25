# Keycloak config

This document explain how to configure SMTP settings to let Keycloak send emails

## SMTP Setup (Fastmail)

**Realm Settings → Email**

| Field           | Value                    |
| --------------- | ------------------------ |
| Host            | `smtp.fastmail.com`      |
| Port            | `587`                    |
| From            | `help@concord.com`       |
| Enable StartTLS | ✅ ON                    |
| Enable SSL      | ❌ OFF                   |
| Auth            | ✅ ON                    |
| Username        | `main@lucaferro.ch`      |
| Password        | app password (see below) |

**Generate Fastmail app password:**
Settings → Privacy & Security → App Passwords → New App Password → copy and paste into Keycloak.

> ⚠️ Never use your main Fastmail password. Always use an app password.

---

## Forgot Password

**Realm Settings → Login → Forgot password → ON**

Requires SMTP to be configured and working. Test via the **"Test connection"** button in the Email tab — make sure your admin user has an email set first.

---

> ⚠️ The export does **not** include the SMTP password. Store it in `.env.keycloak` (see file) and never commit it.
