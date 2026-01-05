# Pace App Deployment Guide

This guide outlines how to deploy the Pace full-stack app (React + Express + SQLite + file uploads) from development to production on an Ubuntu Linux server.

---

## 🚀 Overview

- Frontend (React via Vite) is served from `/pace/` using Nginx.
- Backend (Express) runs on port `3001` and is proxied through `/pace/api/`.
- SQLite is used for persistent storage.
- Multer handles file uploads, storing them under `uploads/<userId>/`.

---

## 🛠️ Development Setup

### Frontend
```bash
cd ~/Pace/frontend
npm install
npm run dev
```

Set `.env` for development:
```env
VITE_API_URL=http://localhost:5001
```

### Backend
```bash
cd ~/Pace/backend
npm install
node server.js
```

Ensure `.env` exists with:
```env
PORT=5001
UPLOADS_DIR=uploads
```

---

## 📦 Production Deployment

### Directory Structure
```bash
/var/www/
├── pace-frontend/       ← Deployed React build
├── pace-backend/        ← Copied backend server files
└── shared_libs/         ← Shared authentication module (if needed)
```

### 1. Build and Deploy Frontend

```bash
# Set API base for production
echo 'VITE_API_URL=/pace/api' > ~/Pace/frontend/.env

cd ~/Pace/frontend
npm run build

sudo rm -rf /var/www/pace-frontend
sudo mkdir -p /var/www/pace-frontend
sudo cp -r dist/* /var/www/pace-frontend/
```

### 2. Deploy Backend

```bash
sudo mkdir -p /var/www/pace-backend
sudo chown $USER:$USER /var/www/pace-backend
cp -r ~/Pace/backend/* /var/www/pace-backend/

# Create .env.production
echo -e 'PORT=3001\nUPLOADS_DIR=uploads' > /var/www/pace-backend/.env.production

# Create uploads directory
mkdir -p /var/www/pace-backend/uploads
```

### 3. Start Backend Server

```bash
cd /var/www/pace-backend
PORT=3001 UPLOADS_DIR=uploads NODE_ENV=production node server.js
```

> ✅ You can later run it via PM2 or a systemd service.

---

## Nginx Configuration

### 1. Install Nginx
```bash
sudo apt update
sudo apt install nginx
```

### 2. Create Nginx Site File
```bash
sudo nano /etc/nginx/sites-available/pace
```

Paste:
```nginx
server {
    listen 80;
    server_name _;

    location /pace/ {
        alias /var/www/pace-frontend/;
        index index.html;
        try_files $uri /index.html;
    }

    location /pace/api/ {
        rewrite ^/pace/api/(.*)$ /$1 break;
        proxy_pass http://localhost:3001/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. Enable Site and Reload
```bash
sudo ln -s /etc/nginx/sites-available/pace /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

---

## Verifying the Deployment

- Open `http://<your-server-ip>/pace/` in a browser
- Check that:
  - Frontend loads
  - Login works
  - Tasks are retrieved and created
  - File uploads succeed

---

## Notes

- Make sure any shared libraries (e.g., `/var/shared_libs/auth_service`) exist if used in your backend.
- Uploads are stored under `/var/www/pace-backend/uploads/<userId>/`.
- Auth tokens must be included in requests that require authentication.

---

### 🔧 Install PM2 Globally
```bash
npm install -g pm2
```

> If using `nvm`, install without `sudo` and ensure `npm` is in your path.

### 🚀 Start the Backend with PM2
```bash
cd /var/www/pace-backend

pm2 start server.js --name pace-api --env production -- \
  --PORT=3001
```

### Save Process List
```bash
pm2 save
```

### Enable Auto-start on Reboot
```bash
pm2 startup
```

> Follow the command that PM2 outputs (usually a `sudo env PATH=... pm2 startup systemd -u youruser`)

Then:
```bash
pm2 save
```

---

### PM2 Cheat Sheet

```bash
pm2 list                   # View all processes
pm2 logs pace-api          # Live log output
pm2 restart pace-api       # Restart process
pm2 stop pace-api          # Stop without deleting
pm2 delete pace-api        # Stop and remove from PM2
pm2 save                   # Save current process list
pm2 startup                # Register PM2 to auto-start on reboot
```


