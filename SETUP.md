# 🛠️ JSC CA Workflow Manager — Complete Setup Guide

> This guide walks you through **installing every required software** and getting the project running from scratch, on **macOS**, **Windows**, and **Linux**.

---

## 📋 Table of Contents

1. [Prerequisites Overview](#-prerequisites-overview)
2. [Install Node.js](#-step-1-install-nodejs)
3. [Install PostgreSQL](#-step-2-install-postgresql)
4. [Install Git](#-step-3-install-git-optional)
5. [Clone the Project](#-step-4-clone-the-project)
6. [Configure the Environment](#-step-5-configure-the-environment)
7. [Set up the Database](#-step-6-set-up-the-database)
8. [Run the Project](#-step-7-run-the-project)
9. [Access the App](#-step-8-access-the-app)
10. [Default Login Credentials](#-default-login-credentials)
11. [Accessing on Local Network / Mobile](#-accessing-on-local-network--mobile)
12. [Stopping the Servers](#-stopping-the-servers)
13. [Troubleshooting](#-troubleshooting)

---

## 📦 Prerequisites Overview

| Software | Version Required | Purpose |
|----------|-----------------|---------|
| **Node.js** | v18 or higher | Runs the backend & frontend tooling |
| **npm** | v9 or higher (bundled with Node) | Package manager |
| **PostgreSQL** | v14 or higher | Database |
| **Git** | Any recent version | Cloning the repository |

---

## ✅ Step 1 — Install Node.js

Node.js includes `npm` (the package manager) automatically.

### 🍎 macOS

**Option A — Using the official installer (Recommended for beginners)**

1. Go to [https://nodejs.org](https://nodejs.org)
2. Download the **LTS** version (e.g., `20.x.x LTS`)
3. Open the downloaded `.pkg` file and follow the installer

**Option B — Using Homebrew**
```bash
# Install Homebrew first if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Then install Node.js
brew install node
```

**Verify installation:**
```bash
node --version   # Should print: v20.x.x (or v18.x.x)
npm --version    # Should print: 9.x.x or higher
```

---

### 🪟 Windows

**Option A — Using the official installer (Recommended)**

1. Go to [https://nodejs.org](https://nodejs.org)
2. Download the **LTS** Windows Installer (`.msi`)
3. Run the installer — keep all defaults, make sure **"Add to PATH"** is checked
4. Restart your terminal / Command Prompt after installation

**Option B — Using winget (Windows Package Manager)**
```cmd
winget install OpenJS.NodeJS.LTS
```

**Verify installation (open a new terminal):**
```cmd
node --version
npm --version
```

---

### 🐧 Linux (Ubuntu / Debian)

```bash
# Using NodeSource (recommended — gives you the latest LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

**For other distros (Fedora, Arch, etc.):**
- Fedora: `sudo dnf install nodejs npm`
- Arch:   `sudo pacman -S nodejs npm`

---

## 🐘 Step 2 — Install PostgreSQL

### 🍎 macOS

**Option A — Postgres.app (Recommended, easiest)**

1. Download from [https://postgresapp.com](https://postgresapp.com)
2. Move it to your `Applications` folder
3. Open the app and click **"Initialize"** to start the PostgreSQL server
4. Click **"Start"** to make sure the server is running

Then add the CLI tools to your PATH (paste into your terminal):
```bash
# For zsh (default shell on macOS)
echo 'export PATH="/Applications/Postgres.app/Contents/Versions/latest/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

**Option B — Using Homebrew**
```bash
brew install postgresql@16
brew services start postgresql@16

# Add to PATH
echo 'export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

**Verify:**
```bash
psql --version       # Should print: psql (PostgreSQL) 16.x
pg_isready           # Should print: /tmp:5432 - accepting connections
```

---

### 🪟 Windows

1. Go to [https://www.postgresql.org/download/windows/](https://www.postgresql.org/download/windows/)
2. Click **"Download the installer"** (by EDB)
3. Run the installer — keep all defaults
   - Port: `5432` (default, keep it)
   - Set a **superuser password** — you will need this later. Note it down.
4. Make sure **"Stack Builder"** is unchecked (optional tools, not needed)
5. Finish installation and let PostgreSQL start automatically

**Add psql to PATH (so you can use it from the terminal):**
- Search for **"Edit the system environment variables"** in Start Menu
- Click **"Environment Variables"**
- Under **System variables**, find `Path` → click **Edit**
- Click **New** and add: `C:\Program Files\PostgreSQL\16\bin`
- Click OK on all dialogs

**Verify (open a new terminal):**
```cmd
psql --version
```

---

### 🐧 Linux (Ubuntu / Debian)

```bash
# Install PostgreSQL
sudo apt update
sudo apt install -y postgresql postgresql-contrib

# Start and enable the service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Verify
psql --version
sudo systemctl status postgresql
```

**Set up a password for the postgres user:**
```bash
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'yourpassword';"
```

---

## 🐙 Step 3 — Install Git (Optional)

Git is only needed if you want to clone the repository. If you already have the project files, skip this step.

### 🍎 macOS
```bash
# Git is often pre-installed on macOS. Check first:
git --version

# If not found, install via Homebrew:
brew install git
```

### 🪟 Windows
1. Download from [https://git-scm.com/download/win](https://git-scm.com/download/win)
2. Run the installer — keep all defaults
3. Open a new **Git Bash** or **Command Prompt** and verify:
```cmd
git --version
```

### 🐧 Linux
```bash
sudo apt install -y git   # Ubuntu/Debian
# or
sudo dnf install -y git   # Fedora
```

---

## 📁 Step 4 — Clone the Project

If you already have the project folder on your machine, skip to **Step 5**.

```bash
git clone https://github.com/your-org/work-management.git

# Navigate into the project folder
cd work-management
```

> Replace `https://github.com/your-org/work-management.git` with the actual repository URL.

---

## ⚙️ Step 5 — Configure the Environment

The backend requires a `.env` file to know which database to connect to.

### Automatic (via run.sh)
The `run.sh` script handles this for you automatically — skip to **Step 7** if using it.

### Manual
```bash
# From the project root:
cp backend/.env.example backend/.env
```

Open `backend/.env` in any text editor and set your values:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jsc_ca_workflow
```

> **Note:** You do **not** put your PostgreSQL username or password here. You will be prompted to enter them securely on the frontend login screen when you open the app.

---

## 🗄️ Step 6 — Set up the Database

You need to create an empty PostgreSQL database. The app will automatically create all tables and seed initial data on first login.

### 🍎 macOS / 🐧 Linux
```bash
createdb jsc_ca_workflow
```

If you get a "role does not exist" error, run with your system username:
```bash
createdb -U postgres jsc_ca_workflow
```

### 🪟 Windows
Open **SQL Shell (psql)** from the Start Menu (installed with PostgreSQL), then run:
```sql
CREATE DATABASE jsc_ca_workflow;
```
Then type `\q` to exit.

### Verify the database exists
```bash
psql -l | grep jsc_ca_workflow
# Should show the database in the list
```

---

## 🚀 Step 7 — Run the Project

You have two options:

### ⚡ Option A — One Command (Recommended)

From the project root folder:

```bash
# Make the script executable (first time only — macOS/Linux)
chmod +x run.sh

# Run everything: installs dependencies + starts both servers
./run.sh
```

The script will:
- ✅ Verify Node.js and npm are installed
- ✅ Create `backend/.env` automatically if missing
- ✅ Attempt to create the PostgreSQL database
- ✅ Install all npm dependencies (root + backend + frontend)
- ✅ Start both servers concurrently

---

### 🔧 Option B — Manual Step by Step

```bash
# 1. From the project root, install all dependencies
npm install              # Installs concurrently (root)
npm install --prefix backend    # Installs backend packages
npm install --prefix frontend   # Installs frontend packages

# 2. Start both servers
npm run dev
```

---

### 🏭 Production Mode

To build a production-ready frontend and start the backend without hot-reload:

```bash
./run.sh --prod
```

Or manually:
```bash
npm run build --prefix frontend
npm run start --prefix backend
```

---

## 🌐 Step 8 — Access the App

Once both servers are running, open your browser and go to:

| Service | URL |
|---------|-----|
| **Frontend (App)** | [http://localhost:5173](http://localhost:5173) |
| **Backend API** | [http://localhost:3001](http://localhost:3001) |

---

## 🔑 Default Login Credentials

On the login screen, you will be asked for:

1. **DB Username** — your PostgreSQL username (e.g., `postgres` or your Mac/Linux username)
2. **DB Password** — your PostgreSQL password (set during PostgreSQL installation)

Once authenticated with the database, use the **app credentials** to log in:

| Field | Value |
|-------|-------|
| **Role** | Admin (Workspace Owner) |
| **Password** | `admin123` |

> You can change the Admin password anytime via **Admin Settings** (bottom of the sidebar).

---

## 📱 Accessing on Local Network / Mobile

You can open the app on your phone, tablet, or any other device on the same Wi-Fi network:

1. When the dev servers start, Vite will print a **Network URL** in the terminal, like:
   ```
   ➜  Network: http://192.168.1.105:5173/
   ```
2. Open that URL on any device connected to the same Wi-Fi
3. Log in with your PostgreSQL credentials as usual

---

## 🛑 Stopping the Servers

Press `Ctrl + C` in the terminal where the servers are running.

If ports remain in use after stopping, see **Troubleshooting** below.

---

## 🔧 Troubleshooting

### Port already in use (`EADDRINUSE`)

If you get an error like `address already in use :::3001` or `:::5173`:

**macOS / Linux — Quick Fix:**
```bash
# Kill whatever is on port 3001 (backend)
kill -9 $(lsof -t -i:3001) 2>/dev/null

# Kill whatever is on port 5173 (frontend)
kill -9 $(lsof -t -i:5173) 2>/dev/null
```

**Windows — Quick Fix:**
```cmd
# Find the PID on port 3001
netstat -ano | findstr :3001

# Kill it (replace <PID> with the number found above)
taskkill /PID <PID> /F
```

---

### PostgreSQL connection refused

Make sure PostgreSQL is actually running:

```bash
# macOS (Homebrew)
brew services start postgresql@16

# macOS (Postgres.app)
# Open the Postgres.app from Applications and click "Start"

# Linux
sudo systemctl start postgresql

# Windows
# Open Services (Win+R → services.msc) and start "postgresql-x64-16"
```

---

### `createdb: command not found`

The PostgreSQL CLI tools are not in your PATH. See the installation steps for your OS above to add them to PATH.

---

### `npm: command not found`

Node.js is not installed or not in PATH. Re-run the Node.js installation steps for your OS.

---

### `node_modules` missing / module not found

Run the full install from the project root:
```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

Or simply re-run `./run.sh` — it handles this automatically.

---

### Database tables not being created

Tables are created automatically on your **first successful login**. Make sure:
- PostgreSQL is running
- The `jsc_ca_workflow` database exists (`createdb jsc_ca_workflow`)
- You entered a valid PostgreSQL username and password on the login screen

---

## 📚 Additional Resources

- [Node.js Documentation](https://nodejs.org/en/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Vite Documentation](https://vitejs.dev)
- [Express.js Documentation](https://expressjs.com)
- [Port Troubleshooting Guide](./PORT_TROUBLESHOOTING.md)
