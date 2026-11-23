'use strict';
// Paketo entrypoint: Eurobase builds with Paketo buildpacks (no Dockerfile),
// so this pure-Node launcher starts the committed xray binary.
// Env: UUID (required), PORT (default 10000, injected by the platform).
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const port = parseInt(process.env.PORT || '10000', 10);
const uuid = process.env.UUID;
if (!uuid) {
  console.error('UUID env var is required');
  process.exit(1);
}

const config = {
  log: { loglevel: 'warning' },
  inbounds: [{
    port: port,
    listen: '0.0.0.0',
    protocol: 'vless',
    settings: { clients: [{ id: uuid }], decryption: 'none' },
    streamSettings: { network: 'ws', wsSettings: { path: '/ws' } }
  }],
  outbounds: [{ protocol: 'freedom', settings: {} }]
};

const configPath = '/tmp/xray-config.json';
fs.writeFileSync(configPath, JSON.stringify(config));

const bin = path.join(__dirname, 'xray');
const child = spawn(bin, ['run', '-c', configPath], { stdio: 'inherit' });
child.on('error', (err) => {
  console.error('failed to start xray:', err);
  process.exit(1);
});
child.on('exit', (code, signal) => {
  if (signal) {
    console.error('xray killed by ' + signal);
    process.exit(1);
  }
  process.exit(code === null ? 1 : code);
});
process.on('SIGTERM', () => child.kill('SIGTERM'));
process.on('SIGINT', () => child.kill('SIGINT'));
