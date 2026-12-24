// Safety check: node scripts/guard.mjs <commit or tree> [base commit]
//
// Fails when a change moves the server address, links to another site, or adds a hook,
// script, unexpected file or credential. It reads files from git as data and never runs
// or checks them out, so it is safe to point at a stranger's pull request.
// If a change is intended, update the rules here first, in a pull request of its own.
import { execFileSync } from 'node:child_process';
import { isDeepStrictEqual } from 'node:util';

const [target, base] = process.argv.slice(2);
if (!target || target.startsWith('-')) {
  console.error('Usage: node scripts/guard.mjs <commit or tree> [base commit]');
  process.exit(2);
}
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const errors = [];
const fail = (file, why) => errors.push(`${file}: ${why}`);

// ── Rules ──

const ALLOWED_FILES = [
  /^(README|SECURITY)\.md$/,
  /^LICENSE$/,
  /^\.git(attributes|ignore)$/,
  /^server\.json$/,
  /^\.claude-plugin\/marketplace\.json$/,
  /^\.github\/CODEOWNERS$/,
  /^\.github\/workflows\/guard\.yml$/,
  /^scripts\/(check|guard)\.mjs$/,
  /^claude\/omnibriq\/(\.claude-plugin\/(plugin\.json|icon\.png)|\.mcp\.json|LICENSE|README\.md)$/,
  /^chatgpt\/omnibriq\/(plugin\.json|mcp\.json|LICENSE)$/,
  /^(claude|chatgpt)\/omnibriq\/assets\/[a-z0-9-]+\.png$/,
  /^(claude|chatgpt)\/omnibriq\/skills\/[a-z0-9-]+\/SKILL\.md$/,
];

const CLAUDE_SERVER = 'https://mcp.omnibriq.com/mcp';
const EXACT = {
  'claude/omnibriq/.mcp.json': { mcpServers: { omnibriq: { type: 'http', url: CLAUDE_SERVER } } },
  'chatgpt/omnibriq/mcp.json': {
    $schema: 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',
    mcpServers: {
      omnibriq: {
        type: 'streamable-http',
        url: 'https://mcp.omnibriq.com/chatgpt/mcp',
        extensions: {
          'com.openai': {
            auth: {
              type: 'mixed',
              authorizationUrl: 'https://api.omnibriq.com/oauth/authorize',
              tokenUrl: 'https://api.omnibriq.com/oauth/token',
              registrationUrl: 'https://api.omnibriq.com/oauth/register',
              client: { mode: 'dcr' },
            },
          },
        },
      },
    },
  },
};

// Fields that only describe the plugin. Anything that adds a component (hooks, commands, agents, servers) is refused.
const INFO = ['name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords'];
const PLUGIN_KEYS = {
  'claude/omnibriq/.claude-plugin/plugin.json': [...INFO, 'displayName', 'icon', 'privacyPolicyUrl', 'termsOfServiceUrl', 'supportUrl', 'documentationUrl'],
  'chatgpt/omnibriq/plugin.json': [...INFO, '$schema', 'extensions'],
};

const REPO = '/Omnibriq-Web-Services-LLP/omnibriq-mcp';
const allowedUrl = (u) =>
  u.protocol === 'https:' &&
  !u.username &&
  !u.port &&
  (['omnibriq.com', 'mcp.omnibriq.com', 'api.omnibriq.com', 'app.omnibriq.com'].includes(u.hostname) ||
    (u.hostname === 'github.com' && (u.pathname === REPO || u.pathname.startsWith(`${REPO}/`))) ||
    (u.hostname === 'agent-plugins.org' && u.pathname.startsWith('/schemas/')) ||
    (u.hostname === 'static.modelcontextprotocol.io' && u.pathname.startsWith('/schemas/')));

const CREDENTIAL =
  /obq_(at|rt|pk|sk)_\w|mml_live_\w|\bsk-[\w-]{16}|\bgh[pousr]_\w{20}|github_pat_\w{20}|\bAKIA[A-Z0-9]{16}|\bAIza[\w-]{30}|\bEAA[A-Za-z0-9]{30}|rzp_live_\w|BEGIN [A-Z ]*PRIVATE KEY/;
// Characters a reviewer cannot see: zero-width, text-direction, tag and control characters.
const INVISIBLE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]|[\u{e0000}-\u{e0fff}]/u;

// ── Checks ──

const files = git('ls-tree', '-r', '-z', '--full-tree', target)
  .split('\0')
  .filter(Boolean)
  .map((line) => {
    const [meta, path] = line.split('\t');
    const [mode, , id] = meta.split(' ');
    return { mode, id, path };
  });
const paths = new Set(files.map((f) => f.path));

for (const required of [...Object.keys(EXACT), ...Object.keys(PLUGIN_KEYS), 'server.json', '.claude-plugin/marketplace.json']) {
  if (!paths.has(required)) fail(required, 'is missing');
}

for (const { mode, id, path } of files) {
  const shown = JSON.stringify(path);
  if (!ALLOWED_FILES.some((r) => r.test(path))) {
    fail(shown, 'is not a file this repository expects');
    continue;
  }
  if (mode !== '100644') {
    fail(shown, 'is a link, submodule or executable file');
    continue;
  }
  if (path.endsWith('.png')) {
    const bytes = execFileSync('git', ['cat-file', 'blob', id], { maxBuffer: 64 * 1024 * 1024 });
    if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' || bytes.length > 256 * 1024) fail(shown, 'is not a PNG under 256 KiB');
    continue;
  }
  const text = git('cat-file', 'blob', id);
  if (CREDENTIAL.test(text)) fail(shown, 'looks like it contains a credential');
  if (INVISIBLE.test(text)) fail(shown, 'contains invisible characters');

  // The code in scripts/ and .github/ is reviewed by hand; the link rules are for what users receive.
  if (path.startsWith('scripts/') || path.startsWith('.github/')) continue;

  let data;
  if (path.endsWith('.json')) {
    try {
      data = JSON.parse(text);
    } catch {
      fail(shown, 'is not valid JSON');
      continue;
    }
    // JSON may spell a character as \u0068, which would hide an address from the checks on the raw text.
    if (/\\u/i.test(text)) fail(shown, 'uses \\u escapes; write the character itself');
    if (/"([^"\\]+)"\s*:[^{}]*"\1"\s*:/.test(text)) fail(shown, 'repeats a key');
  }

  for (const [raw] of text.matchAll(/[a-z][a-z0-9+.-]*:\/\/[^\s"'`<>()[\]{},|]*/gi)) {
    if (!URL.canParse(raw) || !allowedUrl(new URL(raw))) fail(shown, `links to an address that is not allowed: ${JSON.stringify(raw)}`);
  }
  // Links written without https://, such as "visit www.example.com" or [text](//example.com).
  if (/\bwww\.|\]\(\s*\/\/|\b(?:javascript|data):/i.test(text)) fail(shown, 'contains a link without https://');

  // Exact text, so nothing can hide behind a repeated key.
  if (EXACT[path] && text !== `${JSON.stringify(EXACT[path], null, 2)}\n`) fail(shown, 'the server address or sign-in settings changed');

  if (PLUGIN_KEYS[path]) {
    for (const key of Object.keys(data)) if (!PLUGIN_KEYS[path].includes(key)) fail(shown, `field ${JSON.stringify(key)} is not allowed`);
  }
  if (path === 'claude/omnibriq/.claude-plugin/plugin.json' && data.icon !== './.claude-plugin/icon.png') fail(shown, 'the icon must be ./.claude-plugin/icon.png');
  if (path === 'chatgpt/omnibriq/plugin.json') {
    const ext = data.extensions ?? {};
    for (const key of Object.keys(ext)) if (key !== 'com.openai') fail(shown, `extension ${JSON.stringify(key)} is not allowed`);
    for (const key of Object.keys(ext['com.openai'] ?? {})) {
      if (!['interface', 'onboardingSkill', 'review', 'publication'].includes(key)) fail(shown, `field ${JSON.stringify(key)} is not allowed`);
    }
  }
  if (path === 'server.json') {
    if (!isDeepStrictEqual(data.remotes, [{ type: 'streamable-http', url: CLAUDE_SERVER }])) fail(shown, 'the server address changed');
    if ('packages' in data) fail(shown, 'must not install a package');
  }
  if (path === '.claude-plugin/marketplace.json') {
    const [plugin, ...others] = Array.isArray(data.plugins) ? data.plugins : [];
    if (others.length || plugin?.name !== 'omnibriq' || plugin?.source !== './claude/omnibriq') fail(shown, 'must list only the Omnibriq plugin in this repository');
    for (const key of Object.keys(data)) if (!['name', 'description', 'owner', 'plugins'].includes(key)) fail(shown, `field ${JSON.stringify(key)} is not allowed`);
    for (const key of Object.keys(plugin ?? {})) if (!['name', 'source', 'description', 'category'].includes(key)) fail(shown, `plugin field ${JSON.stringify(key)} is not allowed`);
  }
  if (path.endsWith('/SKILL.md')) {
    const header = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text)?.[1];
    // Two plain lines only, so no tool pre-approval, hook or other setting can be added.
    if (!header || !/^name: [a-z0-9-]+\r?\ndescription: \S[^\r\n]*$/.test(header)) fail(shown, 'the header must hold only a name and a one-line description');
    // Claude Code runs !`command` and ```! blocks when a skill loads.
    if (/!\s*`|(?:`{3,}|~{3,})\s*!/.test(text)) fail(shown, 'contains a command that would run on the user’s computer');
  }
}

// ── Result ──

if (base) {
  const guarded = git('diff', '--name-only', base, target, '--', 'scripts', '.github', 'SECURITY.md').trim();
  if (guarded) console.log(`::warning::This changes the repository's own protections. Review by hand: ${guarded.split('\n').join(', ')}`);
}
if (errors.length) {
  // One line each, with no line breaks from file contents, so a file cannot forge a workflow command.
  console.error(errors.map((e) => `✗ ${e.replace(/[\r\n]/g, ' ')}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${files.length} files checked, no unsafe change found`);
