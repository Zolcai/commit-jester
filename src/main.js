import './style.css';

const $ = (selector) => document.querySelector(selector);

const state = {
  tone: 'witty',
  format: 'conventional',
  generated: [],
  active: 0,
};

const examples = [
  {
    label: 'A tiny feature',
    diff: `diff --git a/src/components/SearchBar.jsx b/src/components/SearchBar.jsx
+++ b/src/components/SearchBar.jsx
@@ -1,4 +1,9 @@
 export function SearchBar() {
+  const [query, setQuery] = useState('');
+  const filtered = items.filter(item => item.name.includes(query));
+  return <input value={query} onChange={e => setQuery(e.target.value)} />;
 }`
  },
  {
    label: 'Bug squashing',
    diff: `diff --git a/src/auth/session.js b/src/auth/session.js
+++ b/src/auth/session.js
@@ -12,6 +12,8 @@
-  return token.expires > Date.now();
+  if (!token?.expires) return false;
+  return Number(token.expires) > Date.now();
 `
  },
  {
    label: 'Housekeeping',
    diff: `diff --git a/README.md b/README.md
+++ b/README.md
@@ -1,2 +1,5 @@
 # Project
+## Setup
+Run npm install before starting the app.
+Document the environment variables and scripts.
 `
  }
];

const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function analyzeDiff(diff) {
  const lines = diff.split('\n');
  const files = [...new Set(lines.filter(line => line.startsWith('+++ b/')).map(line => line.slice(6)))];
  const additions = lines.filter(line => line.startsWith('+') && !line.startsWith('+++')).length;
  const deletions = lines.filter(line => line.startsWith('-') && !line.startsWith('---')).length;
  const text = diff.toLowerCase();
  const scope = files.length ? files[0].split('/').filter(Boolean).slice(-2, -1)[0] || files[0].split('/').pop().split('.')[0] : '';
  const signals = [
    { test: /test|spec|vitest|jest/, type: 'test', verbs: ['add tests', 'cover edge cases', 'prove it works'] },
    { test: /fix|bug|error|null|undefined|crash|token|auth/, type: 'fix', verbs: ['fix a bug', 'stop an unexpected crash', 'patch a sharp edge'] },
    { test: /readme|docs|documentation|comment/, type: 'docs', verbs: ['update documentation', 'write it down', 'make the docs less mysterious'] },
    { test: /css|style|color|font|layout|padding|margin/, type: 'style', verbs: ['polish the interface', 'tidy up the styles', 'give the UI a glow-up'] },
    { test: /delete|remove|cleanup|unused/, type: 'refactor', verbs: ['remove unused code', 'trim the dead weight', 'clean up the codebase'] },
    { test: /add|create|new|feature|implement|button|search/, type: 'feat', verbs: ['add a useful feature', 'teach the app a new trick', 'ship a new capability'] },
    { test: /refactor|rename|move|extract/, type: 'refactor', verbs: ['refactor the code', 'make the internals less tangled', 'reorganize the moving parts'] },
  ];
  const match = signals.find(signal => signal.test.test(text));
  const type = match?.type || 'chore';
  const verb = match?.verbs[0] || 'update project files';
  return { files, additions, deletions, scope, type, verb, text };
}

function makeMessages(diff, tone, format) {
  const info = analyzeDiff(diff);
  const subject = info.verb;
  const scope = info.scope ? `(${info.scope})` : '';
  const conventional = (type, text) => `${type}${scope}: ${text}`;
  const witty = [
    conventional(info.type, subject),
    conventional(info.type, info.type === 'fix' ? 'teach that bug some manners' : info.type === 'feat' ? 'add a little magic' : 'make future-us proud'),
    conventional(info.type, info.type === 'docs' ? 'replace ancient hieroglyphs' : info.type === 'test' ? 'add receipts for the code' : 'make the diff do a little dance'),
  ];
  const professional = [
    conventional(info.type, subject),
    conventional(info.type, `improve ${info.scope || 'project'} implementation`),
    conventional(info.type, `update ${info.files.length ? info.files.length + ' changed file' + (info.files.length > 1 ? 's' : '') : 'project'}`),
  ];
  const chaotic = [
    conventional(info.type, info.type === 'fix' ? 'bonk the bug into orbit' : 'commit crimes against the TODO list'),
    conventional(info.type, 'it works on my machine (now)'),
    conventional(info.type, 'make the computer do the thing'),
  ];
  const plain = [
    subject.charAt(0).toUpperCase() + subject.slice(1),
    `Update ${info.scope || 'project'}`,
    `Improve ${info.files.length ? info.files.join(', ') : 'the code'}`,
  ];
  const options = tone === 'professional' ? professional : tone === 'chaotic' ? chaotic : tone === 'plain' ? plain : witty;
  if (format === 'short') return options.map(message => message.split(': ').pop());
  if (format === 'descriptive') return options.map(message => `${message}\n\nUpdated ${info.files.length || 'project'} file area(s); +${info.additions} / -${info.deletions} lines.`);
  return options;
}

function render() {
  const active = state.generated[state.active];
  $('#output-list').innerHTML = state.generated.map((item, index) => `
    <button class="message-option ${index === state.active ? 'selected' : ''}" data-index="${index}">
      <span class="option-number">0${index + 1}</span><span>${escapeHtml(item.split('\n')[0])}</span><span class="option-arrow">↗</span>
    </button>`).join('');
  $('#output-message').textContent = active || 'Your next legendary commit message will appear here.';
  $('#copy-button').disabled = !active;
  $('#copy-button').textContent = 'Copy message ↗';
  $('#output-placeholder').classList.toggle('hidden', Boolean(active));
  $('#output-message').classList.toggle('has-message', Boolean(active));
  $('#stats').innerHTML = state.generated.length ? `<span>3 OPTIONS</span><span>READY TO COMMIT</span>` : '<span>WAITING FOR YOUR DIFF</span>';
  $('#output-list').querySelectorAll('[data-index]').forEach(button => {
    button.addEventListener('click', () => { state.active = Number(button.dataset.index); render(); });
  });
}

function generate() {
  const diff = $('#diff-input').value.trim();
  if (!diff) {
    $('#diff-input').focus();
    $('#input-error').textContent = 'Paste a diff or describe what changed to get started.';
    return;
  }
  $('#input-error').textContent = '';
  state.tone = $('#tone-select').value;
  state.format = $('#format-select').value;
  state.generated = makeMessages(diff, state.tone, state.format);
  state.active = 0;
  const info = analyzeDiff(diff);
  $('#file-count').textContent = info.files.length ? `${info.files.length} file${info.files.length === 1 ? '' : 's'} spotted` : 'Change summary detected';
  $('#line-count').textContent = `+${info.additions} / -${info.deletions}`;
  render();
}

$('#generate-button').addEventListener('click', generate);
$('#diff-input').addEventListener('input', () => { $('#input-error').textContent = ''; });
$('#copy-button').addEventListener('click', async () => {
  const message = state.generated[state.active];
  if (!message) return;
  try {
    await navigator.clipboard.writeText(message);
    $('#copy-button').textContent = 'Copied ✓';
    setTimeout(() => { $('#copy-button').textContent = 'Copy message ↗'; }, 1500);
  } catch {
    $('#copy-button').textContent = 'Select text to copy';
  }
});
$('#clear-button').addEventListener('click', () => {
  $('#diff-input').value = '';
  state.generated = [];
  state.active = 0;
  $('#file-count').textContent = 'No diff loaded';
  $('#line-count').textContent = '—';
  $('#input-error').textContent = '';
  render();
});
$('#sample-button').addEventListener('click', () => {
  const sample = examples[Math.floor(Math.random() * examples.length)];
  $('#diff-input').value = sample.diff;
  $('#input-error').textContent = '';
  $('#diff-input').focus();
});
$('#example-chips').innerHTML = examples.map((example, index) => `<button class="chip" data-example="${index}">${example.label}</button>`).join('');
$('#example-chips').querySelectorAll('[data-example]').forEach(button => button.addEventListener('click', () => {
  $('#diff-input').value = examples[Number(button.dataset.example)].diff;
  $('#input-error').textContent = '';
}));
render();