// Copies the shared state model from the plugin into the extension, so both read
// .vision-quest/ the same way. Runs before packaging.
const fs = require('fs');
const path = require('path');

const src = path.resolve(__dirname, '..', '..', 'plugins', 'vision-quest', 'scripts', 'state.js');
const dest = path.resolve(__dirname, '..', 'lib', 'state.js');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.copyFileSync(src, dest);
console.log('synced lib/state.js from', path.relative(process.cwd(), src));
