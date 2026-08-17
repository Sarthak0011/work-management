#!/usr/bin/env bash
# =============================================================================
#  run.sh — JSC CA Workflow Manager — One-command setup & launch
#  Usage: bash run.sh [--prod]
#  Flags:
#    --prod   Build frontend and run backend in production mode (no hot reload)
# =============================================================================

set -euo pipefail

# ── Colors ──────────────────────────────────────────────────────────────────
BOLD="\033[1m"
DIM="\033[2m"
RED="\033[0;31m"
GREEN="\033[0;32m"
YELLOW="\033[0;33m"
CYAN="\033[0;36m"
BLUE="\033[0;34m"
RESET="\033[0m"

# ── Helpers ──────────────────────────────────────────────────────────────────
info()    { echo -e "${CYAN}${BOLD}[INFO]${RESET}  $*"; }
success() { echo -e "${GREEN}${BOLD}[OK]${RESET}    $*"; }
warn()    { echo -e "${YELLOW}${BOLD}[WARN]${RESET}  $*"; }
error()   { echo -e "${RED}${BOLD}[ERROR]${RESET} $*" >&2; }
step()    { echo -e "\n${BLUE}${BOLD}▶  $*${RESET}"; }
divider() { echo -e "${DIM}────────────────────────────────────────────────────${RESET}"; }

# ── Parse flags ──────────────────────────────────────────────────────────────
PROD_MODE=false
for arg in "$@"; do
  [[ "$arg" == "--prod" ]] && PROD_MODE=true
done

# ── Banner ───────────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}${BLUE}"
echo "  ╔══════════════════════════════════════════════════╗"
echo "  ║        JSC CA Workflow Manager — Launcher        ║"
echo "  ╚══════════════════════════════════════════════════╝"
echo -e "${RESET}"
$PROD_MODE && info "Running in ${BOLD}production${RESET} mode" || info "Running in ${BOLD}development${RESET} mode"
divider

# ── Resolve project root (script location, not caller CWD) ───────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"
info "Project root: ${BOLD}$SCRIPT_DIR${RESET}"

# ── 1. Check Node.js ─────────────────────────────────────────────────────────
step "Checking prerequisites"

if ! command -v node &>/dev/null; then
  error "Node.js is not installed. Please install it from https://nodejs.org (v18+ recommended)."
  exit 1
fi

NODE_VERSION=$(node --version)
success "Node.js found: $NODE_VERSION"

if ! command -v npm &>/dev/null; then
  error "npm is not found. Please re-install Node.js."
  exit 1
fi

NPM_VERSION=$(npm --version)
success "npm found: v$NPM_VERSION"

# ── 2. Check PostgreSQL ───────────────────────────────────────────────────────
if command -v psql &>/dev/null; then
  PG_VERSION=$(psql --version 2>&1 | head -n1)
  success "PostgreSQL client found: $PG_VERSION"
else
  warn "PostgreSQL client (psql) not found in PATH."
  warn "Make sure PostgreSQL is installed and running before the app starts."
fi

# ── 3. Set up backend .env ────────────────────────────────────────────────────
step "Configuring environment"

ENV_FILE="$SCRIPT_DIR/backend/.env"
ENV_EXAMPLE="$SCRIPT_DIR/backend/.env.example"

if [[ ! -f "$ENV_FILE" ]]; then
  if [[ -f "$ENV_EXAMPLE" ]]; then
    cp "$ENV_EXAMPLE" "$ENV_FILE"
    success "Created backend/.env from .env.example"
    warn "Review ${BOLD}backend/.env${RESET} and adjust DB_HOST / DB_PORT / DB_NAME if needed."
  else
    warn "No .env.example found. Creating a minimal backend/.env ..."
    cat > "$ENV_FILE" <<'ENVEOF'
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jsc_ca_workflow
ENVEOF
    success "Created backend/.env with defaults."
  fi
else
  success "backend/.env already exists — skipping."
fi

# ── 4. Ensure PostgreSQL database exists ──────────────────────────────────────
step "Checking database"

# Load DB_NAME from .env
DB_NAME=$(grep -E '^DB_NAME=' "$ENV_FILE" 2>/dev/null | cut -d'=' -f2 | tr -d '[:space:]' || echo "jsc_ca_workflow")
DB_HOST=$(grep -E '^DB_HOST=' "$ENV_FILE" 2>/dev/null | cut -d'=' -f2 | tr -d '[:space:]' || echo "localhost")
DB_PORT=$(grep -E '^DB_PORT=' "$ENV_FILE" 2>/dev/null | cut -d'=' -f2 | tr -d '[:space:]' || echo "5432")

if command -v createdb &>/dev/null; then
  # Try to create the database; ignore error if it already exists
  if createdb -h "$DB_HOST" -p "$DB_PORT" "$DB_NAME" 2>/dev/null; then
    success "Database '${DB_NAME}' created successfully."
  else
    info "Database '${DB_NAME}' already exists (or insufficient privileges — that's OK)."
  fi
else
  warn "createdb not in PATH — cannot auto-create DB '${DB_NAME}'."
  warn "Please create it manually:  createdb ${DB_NAME}"
  warn "   or via psql:  psql -c \"CREATE DATABASE ${DB_NAME};\""
fi

# ── 5. Install dependencies ───────────────────────────────────────────────────
step "Installing dependencies"

install_deps() {
  local label="$1"
  local dir="$2"
  info "Installing ${BOLD}$label${RESET} dependencies..."
  npm install --prefix "$dir" --silent
  success "$label dependencies ready."
}

install_deps "root (concurrently)" "$SCRIPT_DIR"
install_deps "backend" "$SCRIPT_DIR/backend"
install_deps "frontend" "$SCRIPT_DIR/frontend"

# ── 6. Launch ─────────────────────────────────────────────────────────────────
divider

if $PROD_MODE; then
  step "Building frontend for production"
  npm run build --prefix "$SCRIPT_DIR/frontend"
  success "Frontend built to frontend/dist"

  step "Starting backend in production mode"
  info "Backend → http://localhost:${PORT:-3001}"
  warn "Frontend is built as static files in frontend/dist — serve with a static server or nginx."
  npm run start --prefix "$SCRIPT_DIR/backend"
else
  step "Starting development servers"
  echo ""
  echo -e "  ${GREEN}Backend  ${RESET}→  ${BOLD}http://localhost:3001${RESET}"
  echo -e "  ${GREEN}Frontend ${RESET}→  ${BOLD}http://localhost:5173${RESET}"
  echo ""
  echo -e "  ${DIM}Press Ctrl+C to stop both servers.${RESET}"
  divider
  npm run dev
fi
