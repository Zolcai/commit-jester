import './style.css';
const $ = (s) => document.querySelector(s);
const state = { messages: [], active: 0 };
const samples = [
  { label: 'A tiny feature', diff: "diff --git a/src/SearchBar.jsx b/src/SearchBar.jsx\n+++ b/src/SearchBar.jsx\n+const [query, setQuery] = useState('');\n+return <input value={query} />;" },
  { label: 'Bug squashing', diff: 'diff --git a/src/auth/session.js b/src/auth/session.js\n+++ b/src/auth/session.js\n- return token.expires > Date.now();\n+ if (!token?.expires) return false;\n+ return Number(token.expires) > Date.now();' },
  { label: 'Housekeeping', diff: 'diff --git a/README.md b/README.md\n+++ b/README.md\n+## Setup\n+Document environment variables and scripts.' }
];
function escapeHtml(s) { return s.replace(/[&<>\"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c])); }
function render() {
  const active = state.messages[state.active];
  $('#output-list').innerHTML = state.messages.map((m,i) => '<button class="message-option '+(i===state.active?'selected':'')+'" data-index="'+i+'"><span class="option-number">0'+(i+1)+'</span><span>'+escapeHtml(m.split('\n')[0])+'</span><span class="option-arrow">↗</span></button>').join('');
  $('#output-message').textContent = active || '';
  $('#output-message').classList.toggle('has-message', !!active);
  $('#output-placeholder').classList.toggle('hidden', !!active);
  $('#copy-button').disabled = !active;
  $('#stats').textContent = active ? '3 AI-GENERATED OPTIONS · READY TO COMMIT' : 'WAITING FOR YOUR DIFF';
  $('#output-list').querySelectorAll('[data-index]').forEach(b => b.addEventListener('click', () => { state.active = Number(b.dataset.index); render(); }));
}
async function generate() {
  const diff = $('#diff-input').value.trim();
  if (!diff) { $('#input-error').textContent = 'Paste a diff or describe what changed to get started.'; return; }
  const button = $('#generate-button'); button.disabled = true; button.textContent = 'Asking the jester…'; $('#input-error').textContent = '';
  try {
    const r = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ diff, tone: $('#tone-select').value, format: $('#format-select').value }) });
    const data = await r.json(); if (!r.ok) throw new Error(data.error || 'Generation failed.');
    state.messages = data.messages; state.active = 0; render();
    const files = [...new Set(diff.split('\n').filter(x => x.startsWith('+++ b/')).map(x => x.slice(6)))];
    const lines = diff.split('\n'); const add = lines.filter(x => x.startsWith('+') && !x.startsWith('+++')).length; const del = lines.filter(x => x.startsWith('-') && !x.startsWith('---')).length;
    $('#file-count').textContent = files.length ? files.length+' file(s) spotted' : 'Change summary detected'; $('#line-count').textContent = '+'+add+' / -'+del;
  } catch (e) { $('#input-error').textContent = e.message; }
  finally { button.disabled = false; button.textContent = 'Generate with AI ↗'; }
}
$('#generate-button').addEventListener('click', generate);
$('#diff-input').addEventListener('input', () => { $('#input-error').textContent = ''; });
$('#copy-button').addEventListener('click', async () => { const m = state.messages[state.active]; if (!m) return; try { await navigator.clipboard.writeText(m); $('#copy-button').textContent = 'Copied ✓'; setTimeout(() => $('#copy-button').textContent = 'Copy message ↗', 1500); } catch { $('#copy-button').textContent = 'Select text to copy'; } });
$('#clear-button').addEventListener('click', () => { $('#diff-input').value=''; state.messages=[]; state.active=0; $('#input-error').textContent=''; $('#file-count').textContent='No diff loaded'; $('#line-count').textContent='—'; render(); });
$('#sample-button').addEventListener('click', () => { const s=samples[Math.floor(Math.random()*samples.length)]; $('#diff-input').value=s.diff; $('#input-error').textContent=''; });
$('#example-chips').innerHTML = samples.map((s,i) => '<button class="chip" data-example="'+i+'">'+s.label+'</button>').join('');
$('#example-chips').querySelectorAll('[data-example]').forEach(b => b.addEventListener('click', () => { $('#diff-input').value=samples[Number(b.dataset.example)].diff; $('#input-error').textContent=''; }));
render();