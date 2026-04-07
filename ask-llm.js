#!/usr/bin/env node
// ============================================================
// ask-llm.js — Routeur intelligent multi-providers gratuits
// Choisit auto la première clé dispo (dans l'ordre de priorité)
// et fallback sur la suivante en cas d'erreur.
//
// Usage:
//   node ask-llm.js "Ta question"
//   echo "Ta question" | node ask-llm.js
//   node ask-llm.js --provider groq "Ta question"
//   node ask-llm.js --list   (liste les providers dispos)
//
// Économise OpenAI en routant vers les gratuits d'abord.
// ============================================================

const fs = require('fs');
const path = require('path');

// Charge le .env
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf-8').split('\n').forEach(line => {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  });
}

// ─── Config providers (ordre de priorité) ──────────────────
// Priorité = volume gratuit > vitesse > qualité
const PROVIDERS = [
  {
    name: 'cerebras',
    envVar: 'CEREBRAS_API_KEY',
    url: 'https://api.cerebras.ai/v1/chat/completions',
    model: 'llama3.1-8b',
    headers: k => ({ 'Authorization': `Bearer ${k}`, 'Content-Type': 'application/json' }),
    body: (model, msgs) => ({ model, messages: msgs }),
    parse: r => r.choices[0].message.content,
  },
  {
    name: 'groq',
    envVar: 'GROQ_API_KEY',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    model: 'llama-3.3-70b-versatile',
    headers: k => ({ 'Authorization': `Bearer ${k}`, 'Content-Type': 'application/json' }),
    body: (model, msgs) => ({ model, messages: msgs }),
    parse: r => r.choices[0].message.content,
  },
  {
    name: 'gemini',
    envVar: 'GEMINI_API_KEY',
    url: k => `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${k}`,
    model: 'gemini-2.5-flash',
    headers: () => ({ 'Content-Type': 'application/json' }),
    body: (_, msgs) => ({
      contents: msgs.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }))
    }),
    parse: r => r.candidates[0].content.parts[0].text,
  },
  {
    name: 'mistral',
    envVar: 'MISTRAL_API_KEY',
    url: 'https://api.mistral.ai/v1/chat/completions',
    model: 'mistral-small-latest',
    headers: k => ({ 'Authorization': `Bearer ${k}`, 'Content-Type': 'application/json' }),
    body: (model, msgs) => ({ model, messages: msgs }),
    parse: r => r.choices[0].message.content,
  },
  {
    name: 'cohere',
    envVar: 'COHERE_API_KEY',
    url: 'https://api.cohere.com/v2/chat',
    model: 'command-a-03-2025',
    headers: k => ({ 'Authorization': `Bearer ${k}`, 'Content-Type': 'application/json' }),
    body: (model, msgs) => ({ model, messages: msgs }),
    parse: r => r.message.content[0].text,
  },
  {
    name: 'nvidia',
    envVar: 'NVIDIA_API_KEY',
    url: 'https://integrate.api.nvidia.com/v1/chat/completions',
    model: 'meta/llama-3.3-70b-instruct',
    headers: k => ({ 'Authorization': `Bearer ${k}`, 'Content-Type': 'application/json' }),
    body: (model, msgs) => ({ model, messages: msgs }),
    parse: r => r.choices[0].message.content,
  },
  {
    name: 'openrouter',
    envVar: 'OPENROUTER_API_KEY',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    model: 'deepseek/deepseek-r1:free',
    headers: k => ({ 'Authorization': `Bearer ${k}`, 'Content-Type': 'application/json' }),
    body: (model, msgs) => ({ model, messages: msgs }),
    parse: r => r.choices[0].message.content,
  },
  {
    name: 'github',
    envVar: 'GITHUB_TOKEN',
    url: 'https://models.github.ai/inference/chat/completions',
    model: 'openai/gpt-4o-mini',
    headers: k => ({ 'Authorization': `Bearer ${k}`, 'Content-Type': 'application/json' }),
    body: (model, msgs) => ({ model, messages: msgs }),
    parse: r => r.choices[0].message.content,
  },
  {
    name: 'siliconflow',
    envVar: 'SILICONFLOW_API_KEY',
    url: 'https://api.siliconflow.cn/v1/chat/completions',
    model: 'Qwen/Qwen3-8B',
    headers: k => ({ 'Authorization': `Bearer ${k}`, 'Content-Type': 'application/json' }),
    body: (model, msgs) => ({ model, messages: msgs }),
    parse: r => r.choices[0].message.content,
  },
  {
    name: 'huggingface',
    envVar: 'HF_TOKEN',
    url: 'https://router.huggingface.co/v1/chat/completions',
    model: 'meta-llama/Llama-3.3-70B-Instruct:auto',
    headers: k => ({ 'Authorization': `Bearer ${k}`, 'Content-Type': 'application/json' }),
    body: (model, msgs) => ({ model, messages: msgs }),
    parse: r => r.choices[0].message.content,
  },
  {
    name: 'cloudflare',
    envVar: 'CLOUDFLARE_API_TOKEN',
    url: () => `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast`,
    model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    headers: k => ({ 'Authorization': `Bearer ${k}`, 'Content-Type': 'application/json' }),
    body: (_, msgs) => ({ messages: msgs }),
    parse: r => r.result?.response || r.response,
  },
];

// ─── CLI args ──────────────────────────────────────────────
const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(`Usage:
  node ask-llm.js "Ta question"
  echo "Ta question" | node ask-llm.js
  node ask-llm.js --provider groq "Ta question"
  node ask-llm.js --list
  node ask-llm.js --json "Ta question"   (output JSON brut)`);
  process.exit(0);
}

if (args.includes('--list')) {
  console.log('Providers configurés :');
  PROVIDERS.forEach(p => {
    const has = !!process.env[p.envVar];
    console.log(`  ${has ? '✓' : '✗'} ${p.name.padEnd(15)} (${p.envVar})`);
  });
  process.exit(0);
}

let forcedProvider = null;
const pIdx = args.indexOf('--provider');
if (pIdx !== -1) {
  forcedProvider = args[pIdx + 1];
  args.splice(pIdx, 2);
}

const wantJson = args.includes('--json');
if (wantJson) args.splice(args.indexOf('--json'), 1);

// Récupère le prompt (args ou stdin)
async function getPrompt() {
  if (args.length > 0) return args.join(' ');
  if (!process.stdin.isTTY) {
    return new Promise(res => {
      let data = '';
      process.stdin.on('data', c => data += c);
      process.stdin.on('end', () => res(data.trim()));
    });
  }
  return null;
}

// ─── Main ──────────────────────────────────────────────────
(async () => {
  const prompt = await getPrompt();
  if (!prompt) {
    console.error('❌ Aucun prompt fourni. Usage: node ask-llm.js "ta question"');
    process.exit(1);
  }

  const messages = [{ role: 'user', content: prompt }];

  let candidates = PROVIDERS.filter(p => process.env[p.envVar]);
  if (forcedProvider) {
    candidates = candidates.filter(p => p.name === forcedProvider);
    if (!candidates.length) {
      console.error(`❌ Provider "${forcedProvider}" non configuré. Voir --list`);
      process.exit(1);
    }
  }

  if (!candidates.length) {
    console.error('❌ Aucune clé LLM gratuite configurée dans ~/llm-free-keys/.env');
    console.error('   → Va sur https://github.com/mnfst/awesome-free-llm-apis');
    process.exit(1);
  }

  for (const p of candidates) {
    try {
      const key = process.env[p.envVar];
      const url = typeof p.url === 'function' ? p.url(key) : p.url;
      const res = await fetch(url, {
        method: 'POST',
        headers: p.headers(key),
        body: JSON.stringify(p.body(p.model, messages)),
      });
      if (!res.ok) {
        const txt = await res.text();
        process.stderr.write(`⚠ ${p.name} → ${res.status} ${txt.slice(0, 120)}\n`);
        continue;
      }
      const data = await res.json();
      const content = p.parse(data);
      if (wantJson) {
        console.log(JSON.stringify({ provider: p.name, model: p.model, content }, null, 2));
      } else {
        process.stderr.write(`[${p.name}] `);
        console.log(content);
      }
      process.exit(0);
    } catch (e) {
      process.stderr.write(`⚠ ${p.name} → ${e.message}\n`);
    }
  }

  console.error('❌ Tous les providers ont échoué');
  process.exit(1);
})();
