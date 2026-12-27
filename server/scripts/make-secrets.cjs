// Makes fresh secrets and writes them to server/config/secrets.env (gitignored,
// never commit it). `npm start` reads that file. When hosting, make a separate set
// (hosting-secrets.env, also gitignored) and copy each value into the matching
// environment variable on the host.
//
//   npm run secrets
//   npm run secrets -- --hosting
//
// Running it again makes new secrets; anyone signed in would have to sign in
// again once the host uses them.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const name = process.argv.includes('--hosting') ? 'hosting-secrets.env' : 'secrets.env';
const out = path.join(__dirname, '..', 'config', name);
if (fs.existsSync(out) && !process.argv.includes('--force')) {
    console.log(name + ' already exists. Use --force to replace it.');
    process.exit(0);
}

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});
const oneLine = (pem) => pem.trim().replace(/\r?\n/g, '\\n');

const lines = [
    '# Secrets for the Coducation server. Keep private; do not commit.',
    '# Paste each value (everything after the first "=") into the host\'s environment variables.',
    '',
    `APP_API_SECRET=${crypto.randomBytes(32).toString('hex')}`,
    `JWT_PRIVATE_KEY=${oneLine(privateKey)}`,
    `JWT_PUBLIC_KEY=${oneLine(publicKey)}`,
    '',
];
fs.writeFileSync(out, lines.join('\n'), { mode: 0o600 });
console.log('Wrote', out);
