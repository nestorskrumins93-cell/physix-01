#!/bin/bash
# Sagatavo tukšu Ubuntu serveri: sudo bash serveris/uzstadit.sh (drīkst palaist atkārtoti)
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -s /etc/physix.env ]; then
  echo 'Ielīmē vērtības; ekrānā tās neparādīsies.'
  read -rsp 'DATABASE_URL: ' db; echo
  read -rsp 'RESEND_API_KEY: ' resend; echo
  read -rsp 'BETTER_AUTH_SECRET (tukšs = jauns, visiem būs jāpiesakās vēlreiz): ' auth; echo
  [ -n "$db" ] && [ -n "$resend" ]
  (umask 077; printf 'DATABASE_URL=%s\nRESEND_API_KEY=%s\nBETTER_AUTH_SECRET=%s\n' "$db" "$resend" "${auth:-$(openssl rand -base64 32)}" > /etc/physix.env)
fi

export DEBIAN_FRONTEND=noninteractive
curl -fsSL https://deb.nodesource.com/setup_26.x | bash - # tāda pati versija kā pārbaudēs
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list
chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
apt-get update
apt-get install -y nodejs caddy git unattended-upgrades
# drošības atjauninājumi arī Node un Caddy
echo 'Unattended-Upgrade::Origins-Pattern { "site=deb.nodesource.com"; "site=dl.cloudsmith.io"; };' > /etc/apt/apt.conf.d/60physix

# Oracle Ubuntu pēc noklusējuma ielaiž tikai SSH
iptables -C INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT 2>/dev/null || iptables -I INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT
netfilter-persistent save

id physix &>/dev/null || useradd --system --create-home --home-dir /srv/physix --shell /usr/sbin/nologin physix
install -m 755 atjaunot.sh /usr/local/bin/physix-atjaunot
cat > /etc/systemd/system/physix.service <<'U'
[Unit]
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=0
[Service]
User=physix
WorkingDirectory=/srv/physix/tagad
EnvironmentFile=/etc/physix.env
Environment=NODE_ENV=production
ExecStart=/usr/bin/node server.ts
Restart=always
RestartSec=1
[Install]
WantedBy=multi-user.target
U
cat > /etc/systemd/system/physix-atjaunot.service <<'U'
[Unit]
After=network-online.target
Wants=network-online.target
[Service]
Type=oneshot
User=physix
ExecStart=/usr/local/bin/physix-atjaunot
U
cat > /etc/systemd/system/physix-atjaunot.timer <<'U'
[Timer]
OnBootSec=2min
OnUnitInactiveSec=2min
[Install]
WantedBy=timers.target
U
systemctl daemon-reload
systemctl start physix-atjaunot
systemctl enable --now physix physix-atjaunot.timer
install -m 644 Caddyfile /etc/caddy/Caddyfile
systemctl reload-or-restart caddy

curl -fsS --retry 10 --retry-connrefused --retry-delay 1 -o /dev/null http://localhost:3000/
[ "$(curl -fsS http://localhost:3000/api/konts)" = null ]
echo 'Gatavs: lapa un datubāze strādā.'
