#!/bin/sh
set -e
PORT="${PORT:-10000}"
UUID="${UUID:?UUID env var is required}"
cat > /etc/xray-config.json << JSON
{"log":{"loglevel":"warning"},"inbounds":[{"port":${PORT},"listen":"0.0.0.0","protocol":"vless","settings":{"clients":[{"id":"${UUID}"}],"decryption":"none"},"streamSettings":{"network":"ws","wsSettings":{"path":"/ws"}}}],"outbounds":[{"protocol":"freedom","settings":{}}]}
JSON
exec /usr/local/bin/xray run -c /etc/xray-config.json
