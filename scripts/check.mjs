// Release check for both plugin packages: node scripts/check.mjs [tools.json]
// tools.json (optional) = { "claude": [tool names], "chatgpt": [tool names] } from the live server.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const errors = [];
const ok = (cond, msg) => cond || errors.push(msg);
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const rel = (root) => walk(root).map((f) => relative(root, f).replaceAll('\\', '/')).sort();

const C = 'claude/omnibriq';
const G = 'chatgpt/omnibriq';
const claude = json(`${C}/.claude-plugin/plugin.json`);
const chatgpt = json(`${G}/plugin.json`);
const registry = json('server.json');
json(`${C}/.mcp.json`);
json(`${G}/mcp.json`);
json('.claude-plugin/marketplace.json');

ok(claude.version === chatgpt.version && claude.version === registry.version, 'Versions differ between the packages and server.json');
ok(registry.description.length <= 100, 'server.json description is over 100 characters');

// The skills are the same in both packages.
const skills = rel(`${C}/skills`);
ok(skills.join() === rel(`${G}/skills`).join(), 'The two skills folders hold different files');
for (const f of skills) ok(readFileSync(`${C}/skills/${f}`, 'utf8') === readFileSync(`${G}/skills/${f}`, 'utf8'), `skills/${f} differs between packages`);

// OpenAI listing limits.
const ui = chatgpt.extensions['com.openai'].interface;
const { positive, negative } = chatgpt.extensions['com.openai'].review.test_cases;
ok(ui.displayName.length <= 30, 'displayName is over 30 characters');
ok(ui.shortDescription.length <= 30, 'shortDescription is over 30 characters');
ok(ui.longDescription.length <= 4000, 'longDescription is over 4000 characters');
ok(ui.defaultPrompt.length <= 3 && ui.defaultPrompt.every((p) => p.length <= 128), 'Use up to 3 starter prompts of 128 characters');
ok(positive.length === 5 && negative.length === 3, 'OpenAI review needs 5 positive and 3 negative cases');
for (const k of ['logo', 'composerIcon']) ok(statSync(join(G, ui[k])).size < 5 * 1024 * 1024, `${k} is over 5 MiB`);

// Every tool a skill or test case names must exist on that listing.
const listed = process.argv[2] ? json(process.argv[2]) : null;
if (listed) {
  const known = new Set([...listed.claude, ...listed.chatgpt]);
  const verbs = [...new Set([...known].map((t) => t.split('_')[0]))].join('|');
  const pattern = new RegExp(`\`((?:${verbs})_[a-z_]+)\``, 'g');
  for (const [app, dir] of [['claude', C], ['chatgpt', G]]) {
    for (const f of rel(`${dir}/skills`)) {
      for (const [, name] of readFileSync(`${dir}/skills/${f}`, 'utf8').matchAll(pattern)) {
        ok(listed[app].includes(name), `${app}: skills/${f} names ${name}, which that listing does not offer`);
      }
    }
  }
  for (const c of positive) for (const n of c.tools_triggered.split(', ')) ok(listed.chatgpt.includes(n), `Test case "${c.description}" names ${n}`);
}

for (const f of [...walk('claude'), ...walk('chatgpt'), 'README.md']) {
  if (f.endsWith('.png')) continue;
  const text = readFileSync(f, 'utf8');
  ok(!/obq_(at|rt|pk)_\w|mml_live_\w|sk-[A-Za-z0-9]{16}|BEGIN [A-Z ]*PRIVATE KEY|localhost|172\.31\./.test(text), `${f} contains a credential or an internal address`);
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ Packages ${claude.version} are ready${listed ? ' (tool names checked)' : ''}`);
