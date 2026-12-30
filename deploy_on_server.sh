#!/bin/bash
# Выкладка мини-игр (WebApp) на VPS с HTTPS.
# Запуск на сервере от root, из папки, куда скопированы файлы webapp:
#   cd /root/webapp && bash deploy_on_server.sh your-domain.example
#
# Домен обязателен: Telegram открывает Mini App только по HTTPS (не по голому IP).

set -euo pipefail

DOMAIN="${1:-}"
if [ -z "$DOMAIN" ]; then
  echo "Укажи домен (с SSL), например:"
  echo "  bash deploy_on_server.sh games.biomatrica.example"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="/var/www/biomatrica-webapp"
URL_FILE="/root/reload_minute_webapp.url"
BASE_URL="https://${DOMAIN}"

mkdir -p "$TARGET"
cp -f "$SCRIPT_DIR"/reload_minute.html "$SCRIPT_DIR"/breathe_together.html \
  "$SCRIPT_DIR"/crystal_lines.html "$SCRIPT_DIR"/wave_shapes.js "$TARGET"/
chmod 644 "$TARGET"/*

echo "${BASE_URL}/reload_minute.html" > "$URL_FILE"
chmod 600 "$URL_FILE"

NGINX_SNIP="/etc/nginx/sites-available/biomatrica-webapp"
cat > "$NGINX_SNIP" <<EOF
server {
    listen 80;
    server_name ${DOMAIN};
    root ${TARGET};
    index reload_minute.html;

    location / {
        try_files \$uri \$uri/ =404;
        add_header Access-Control-Allow-Origin *;
    }
}
EOF

ln -sf "$NGINX_SNIP" /etc/nginx/sites-enabled/biomatrica-webapp
nginx -t
systemctl reload nginx || service nginx reload

if command -v certbot >/dev/null 2>&1; then
  certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "admin@${DOMAIN}" || true
fi

if [ -f /etc/systemd/system/biomatrica.service ]; then
  systemctl restart biomatrica || true
fi

echo ""
echo "Готово."
echo "URL для бота записан в ${URL_FILE}:"
cat "$URL_FILE"
echo ""
echo "Проверка в браузере:"
echo "  ${BASE_URL}/reload_minute.html?color=green&pulse=4&tab=drops"
echo "В BotFather в Menu Button / Web App можно указать тот же хост."