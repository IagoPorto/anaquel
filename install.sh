#!/usr/bin/env bash
# Sets Anaquel up with Docker: asks a few questions, writes .env and starts it.
# Run it from the folder you cloned: ./install.sh
# Running it again keeps your .env and just updates and restarts Anaquel.
set -euo pipefail
cd "$(dirname "$0")"

bold=$'\e[1m' dim=$'\e[2m' reset=$'\e[0m'
say() { printf '%s\n' "$*"; }
fail() { say "$*" >&2; exit 1; }

command -v docker >/dev/null || fail "Anaquel runs in Docker, and Docker is not installed: https://docs.docker.com/engine/install/"
docker compose version >/dev/null 2>&1 || fail "Docker Compose is missing. Install the docker-compose-plugin package."
docker info >/dev/null 2>&1 || fail "Docker is installed but not running, or this user cannot use it. Try: sudo ./install.sh"

# ask VAR "Question" "default"
ask() {
  local reply
  local hint=""
  [ -n "$3" ] && hint="${dim}[$3]${reset} "
  read -r -p "$2 $hint" reply </dev/tty
  printf -v "$1" '%s' "${reply:-$3}"
}

# ask_secret VAR "Question"
ask_secret() {
  local reply
  read -r -s -p "$2 " reply </dev/tty
  say ""
  printf -v "$1" '%s' "$reply"
}

# Compose reads single-quoted values literally, so only a single quote needs refusing (see below).
quoted() { printf "'%s'" "$1"; }

if [ -f .env ]; then
  say "Keeping your settings in .env. Edit that file to change them."
  books=$(sed -n "s/^LIBRARY_PATH='\{0,1\}\([^']*\)'\{0,1\}$/\1/p" .env)
  port=$(sed -n "s/^ANAQUEL_PORT='\{0,1\}\([^']*\)'\{0,1\}$/\1/p" .env)
  books=${books:-./library}
  port=${port:-4321}
else
  say "${bold}Anaquel${reset}: a few questions, then it starts. Press Enter to keep the value in brackets."
  say ""
  ask books "Folder with your epubs:" "$PWD/library"
  books=${books/#\~/$HOME}
  ask port "Port to open it on:" "4321"
  [[ "$port" =~ ^[0-9]+$ ]] || fail "The port must be a number."

  say ""
  say "A password keeps out anyone else on your network. We recommend one."
  ask_secret password "Password (Enter for none):"
  user=""
  if [ -n "$password" ]; then
    ask user "User name:" "reader"
  else
    say "${dim}No password: anyone who can reach this server can see, download and add books.${reset}"
  fi

  say ""
  say "Anaquel answers to IP addresses and home-network names (solaris, nas.local, a .ts.net name)."
  ask hosts "Any other domain you will open it at, such as books.example.com? Enter for none:" ""

  say ""
  ask kindle "Set up Send to Kindle now? You can do it later in .env (y/n)" "n"
  smtp_host="" smtp_port="587" smtp_user="" smtp_password="" kindles=""
  if [[ "$kindle" =~ ^[yYsS] ]]; then
    say "${dim}With Gmail: server smtp.gmail.com and an app password from https://myaccount.google.com/apppasswords${reset}"
    ask smtp_host "Mail server:" "smtp.gmail.com"
    ask smtp_port "Port:" "587"
    ask smtp_user "Address the books are sent from:" ""
    ask_secret smtp_password "Its password (an app password with Gmail):"
    ask kindles "Kindle addresses, as Name:address, separated by commas:" ""
    say "${dim}Remember to add $smtp_user to the approved senders in Amazon > Content & Devices > Preferences.${reset}"
  fi

  for value in "$books" "$hosts" "$user" "$password" "$smtp_host" "$smtp_port" "$smtp_user" "$smtp_password" "$kindles"; do
    [[ "$value" != *"'"* ]] || fail "Values cannot contain a single quote ('). Run ./install.sh again."
  done

  mkdir -p "$books"
  # Uploads write to the books folder, so the container runs as the folder's owner.
  read -r puid pgid < <(ls -nd "$books" | awk '{print $3, $4}')

  umask 077
  cat >.env <<EOF
# Written by install.sh. See .env.example for what each setting does.
LIBRARY_PATH=$(quoted "$books")
ANAQUEL_PORT=$(quoted "$port")
PUID=$puid
PGID=$pgid
ANAQUEL_HOSTS=$(quoted "$hosts")
ANAQUEL_USER=$(quoted "$user")
ANAQUEL_PASSWORD=$(quoted "$password")
SMTP_HOST=$(quoted "$smtp_host")
SMTP_PORT=$(quoted "$smtp_port")
SMTP_USER=$(quoted "$smtp_user")
SMTP_PASSWORD=$(quoted "$smtp_password")
SMTP_FROM=$(quoted "$smtp_user")
KINDLE_EMAILS=$(quoted "$kindles")
EOF
  say ""
  say "Settings saved in .env (only readable by you)."
fi

say "Building and starting Anaquel. The first time takes a few minutes."
docker compose up -d --build

up=""
for _ in $(seq 60); do
  curl -fs "http://127.0.0.1:$port/healthz" >/dev/null 2>&1 && up=1 && break
  sleep 1
done
[ -n "$up" ] || fail "Anaquel did not answer on port $port. See what happened with: docker compose logs"

host=$( (hostname -I 2>/dev/null || true) | awk '{print $1}')
say ""
say "${bold}Anaquel is running:${reset} http://${host:-localhost}:$port"
say "Your books are in $books. Drop more epubs there, or onto the page."
