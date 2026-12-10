const { execFileSync } = require('node:child_process');
const { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } = require('node:fs');
const { extname, join, resolve } = require('node:path');

const root = resolve(__dirname, '..');
const output = join(root, 'dist');

let commit = process.env.VERCEL_GIT_COMMIT_SHA;
if (!commit) {
  try {
    commit = execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    throw new Error('No se pudo identificar el commit de la compilación.');
  }
}
if (!/^[a-f0-9]{40}$/i.test(commit)) {
  throw new Error('Se requiere el SHA completo del commit de la compilación.');
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output);

for (const name of ['index.html', 'styles.css']) {
  copyFileSync(join(root, name), join(output, name));
}
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (entry.isFile() && extname(entry.name) === '.js') {
    copyFileSync(join(root, entry.name), join(output, entry.name));
  }
}

writeFileSync(join(output, 'version.json'), JSON.stringify({ commit }, null, 2) + '\n');
