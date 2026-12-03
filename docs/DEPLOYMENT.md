# Deployment and GitHub Setup

This guide covers pushing the project to GitHub and deploying it to production.

The app stores its data in **SQLite plus uploaded files on disk**, so the hosting platform must provide a **persistent filesystem**. Serverless platforms with ephemeral disks (Vercel, Netlify Functions, AWS Lambda) will lose the database on every redeploy and are not recommended unless `STORAGE_DIR` points at a mounted volume.

---

## 1. Push to GitHub

### Create the repository

```bash
# from the project root
git remote -v                      # confirm the remote points at your GitHub repo
git add .
git commit -m "Gaaba Sport ecommerce app"
git push -u origin <branch>
```

If you are starting from scratch:

```bash
git init
git branch -M main
git remote add origin https://github.com/<your-org>/<your-repo>.git
git add .
git commit -m "Initial commit"
git push -u origin main
```

### What must never be committed

The included `.gitignore` already excludes these:

| Path | Why |
| --- | --- |
| `.env`, `.env.local`, `.env*.local` | Secrets |
| `storage/`, `.cache/`, `data/` | SQLite database, uploads, generated PDFs |
| `.next/`, `node_modules/` | Build output and dependencies |
| `public/pdfjs/` | Copied from `pdfjs-dist` by the postinstall script |

Only `.env.example` (no secrets) and `.env.development` (a storage path) are tracked.

### Repository settings

1. **Settings → Branches** — protect `main`: require a pull request and status checks (`CI`).
2. **Settings → Secrets and variables → Actions** — add secrets only if you use the optional deploy workflow (for example `DEPLOY_SSH_KEY`, `DEPLOY_HOST`).
3. **Settings → Security → Code security** — enable Dependabot alerts and secret scanning.
4. **Settings → General** — set the repository description, website URL and topics.

### Continuous integration

`.github/workflows/ci.yml` runs on every push and pull request:

- `npm ci`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

No secrets are required for CI. `AUTH_SECRET` is only used at runtime.

---

## 2. Production environment

Set these variables on the host (never in the repository):

```env
NODE_ENV=production
AUTH_SECRET=<64-char random hex>          # openssl rand -hex 32
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
STORAGE_DIR=/var/lib/gaaba                # persistent volume
AUTO_SEED=1                               # 0 after the first boot if you prefer
ADMIN_EMAIL=you@yourdomain.com
ADMIN_PASSWORD=<strong password>          # only used on the very first seed
SMTP_HOST=smtp.yourprovider.com           # optional
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM="Gaaba Sport <orders@yourdomain.com>"
```

> **Important:** `ADMIN_EMAIL` / `ADMIN_PASSWORD` are only used when the database is created for the first time. Afterwards, manage admin accounts in **Admin → System → Admin users**.

---

## 3. Deployment options

### Option A — Render (recommended for simplicity)

1. **New → Web Service** → connect the GitHub repository.
2. **Environment:** Node.
3. **Build command:** `npm ci && npm run build`
4. **Start command:** `npm start`
5. **Add a Disk:** name `gaaba-data`, mount path `/var/lib/gaaba`, size 1 GB or more.
6. **Environment variables:** `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `STORAGE_DIR=/var/lib/gaaba`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
7. Deploy, then open the shell once and run `npm run setup` (optional — the first request seeds automatically).
8. Add your custom domain under **Settings → Custom Domains**; Render provisions HTTPS.

### Option B — Railway

1. **New Project → Deploy from GitHub repo**.
2. Add a **Volume** and mount it at `/data`.
3. Set `STORAGE_DIR=/data`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`.
4. Railway detects Next.js; keep `npm run build` / `npm start`.
5. Add the custom domain in the service settings.

### Option C — Fly.io

```bash
fly launch --no-deploy                 # creates the app
fly volumes create gaaba_data --size 1
fly secrets set AUTH_SECRET=$(openssl rand -hex 32) NEXT_PUBLIC_SITE_URL=https://yourdomain.com STORAGE_DIR=/data
```

In `fly.toml`:

```toml
[mounts]
  source = "gaaba_data"
  destination = "/data"

[http_service]
  internal_port = 3000
  force_https = true
```

```bash
fly deploy
```

### Option D — VPS (Ubuntu) with systemd and Nginx

```bash
# 1. Install Node 22, Nginx and Certbot
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs nginx certbot python3-certbot-nginx python3 make g++

# 2. Create a service user and the app directory
sudo useradd --system --create-home --home-dir /opt/gaaba gaaba
sudo mkdir -p /var/lib/gaaba && sudo chown -R gaaba:gaaba /var/lib/gaaba /opt/gaaba

# 3. Deploy the code
sudo -u gaaba git clone https://github.com/<your-org>/<your-repo>.git /opt/gaaba/app
cd /opt/gaaba/app
sudo -u gaaba npm ci
sudo -u gaaba npm run build

# 4. Environment file
sudo -u gaaba tee /opt/gaaba/app/.env >/dev/null <<'EOF'
NODE_ENV=production
AUTH_SECRET=<64-char random hex>
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
STORAGE_DIR=/var/lib/gaaba
ADMIN_EMAIL=you@yourdomain.com
ADMIN_PASSWORD=<strong password>
EOF
sudo chmod 600 /opt/gaaba/app/.env

# 5. First-run setup
sudo -u gaaba env $(sudo cat /opt/gaaba/app/.env | xargs) npm run setup
```

`/etc/systemd/system/gaaba.service`:

```ini
[Unit]
Description=Gaaba Sport storefront
After=network.target

[Service]
Type=simple
User=gaaba
WorkingDirectory=/opt/gaaba/app
EnvironmentFile=/opt/gaaba/app/.env
ExecStart=/usr/bin/npm run start
Restart=always
RestartSec=5
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/var/lib/gaaba /opt/gaaba/app/.next

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable --now gaaba
```

Nginx site (`/etc/nginx/sites-available/gaaba`):

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    client_max_body_size 50M;   # PDF catalog uploads

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/gaaba /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### Option E — Docker Compose

```bash
cat > .env <<'EOF'
AUTH_SECRET=<64-char random hex>
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
ADMIN_EMAIL=you@yourdomain.com
ADMIN_PASSWORD=<strong password>
EOF

docker compose up -d --build
docker compose exec web npm run setup    # optional first-run step
```

The database and uploads live in the `gaaba-data` volume mounted at `/data`.

---

## 4. After deploying — checklist

- [ ] Sign in at `/admin` and **change the owner password**; add your own admin account.
- [ ] Confirm `AUTH_SECRET` is set (the server logs a warning if it is missing in production).
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS domain.
- [ ] Review **Admin → System → Site settings**: brand, contact details, social links, shipping, payment, SEO.
- [ ] Replace placeholder products, images, reviews, athletes and blog posts.
- [ ] Check every PDF catalog downloads and previews; regenerate if needed.
- [ ] Configure SMTP and test the password-reset flow (or read the reset link in **Admin → System → Email outbox**).
- [ ] Place a test order and walk it through the statuses.
- [ ] Set up backups (below).

---

## 5. Backups and updates

### Back up

The entire state of the store is `STORAGE_DIR`:

```bash
# consistent online backup
sqlite3 /var/lib/gaaba/gaaba.db ".backup '/backups/gaaba-$(date +%F).db'"

# uploads and generated PDFs
tar -czf /backups/gaaba-uploads-$(date +%F).tar.gz /var/lib/gaaba/uploads
```

Run these from a cron job or your platform’s snapshot feature (Render disks, Railway volumes and Fly volumes all support snapshots).

### Update

```bash
cd /opt/gaaba/app
sudo -u gaaba git pull
sudo -u gaaba npm ci
sudo -u gaaba npm run build
sudo systemctl restart gaaba
```

Schema changes are applied automatically on boot (`src/lib/schema.ts` uses `CREATE TABLE IF NOT EXISTS`). Regenerate catalogs after large product changes with `npm run generate:catalogs`.

---

## 6. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `AUTH_SECRET is not set` warning in logs | Set `AUTH_SECRET` (32+ characters) and restart. |
| Admin login loops back to the login page | Cookies need HTTPS in production; make sure the site is served over HTTPS and the proxy forwards `X-Forwarded-Proto`. |
| Catalog download returns 404 | The catalog has no file. Open **Admin → Catalog → PDF catalogs**, click **Regenerate PDF**, or upload a PDF. |
| Uploads fail with 413 | Raise the proxy body limit (`client_max_body_size 50M;` in Nginx). |
| Password-reset email never arrives | SMTP is not configured; open **Admin → System → Email outbox** and use the link stored there. |
| Changes disappear after redeploy | `STORAGE_DIR` is not on a persistent volume. |
| `better-sqlite3` fails to install | Install build tools (`python3 make g++`) or use a Node version with a prebuilt binary (20 or 22 LTS). |
