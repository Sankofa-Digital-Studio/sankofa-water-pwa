import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const read = path => readFileSync(path, 'utf8');
const manifest = JSON.parse(read('public/manifest.json'));
const assets = new Set([...manifest.icons, ...manifest.screenshots, ...manifest.shortcuts.flatMap(s => s.icons)].map(item => item.src));
for (const file of ['app/layout.tsx','public/sw.js']) {
  for (const match of read(file).matchAll(/["'](\/[^"']+\.(?:png|ico|svg|json|webp))["']/g)) assets.add(match[1]);
}
for (const url of assets) {
  let dir = 'public';
  for (const part of url.slice(1).split('/')) {
    if (!readdirSync(dir).includes(part)) throw Error('Missing or incorrectly named asset ' + url);
    dir += '/' + part;
  }
  if (!readFileSync(dir).length) throw Error('Empty asset ' + url);
}
console.log(assets.size, 'referenced assets checked');
const files = execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8'}).split('\0').filter(f => /\.(?:[cm]?[jt]sx?|json|ya?ml|sql|env)$/.test(f));
for (const file of files) {
  if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:ghp_|github_pat_|sb_secret_)[\w-]{20,}|eyJ[\w-]{15,}\.eyJ[\w-]{15,}\.[\w-]{20,}|AKIA[A-Z0-9]{16}/.test(read(file))) throw Error('Possible credential in ' + file);
}
console.log(files.length, 'source and configuration files checked for common credential patterns');
