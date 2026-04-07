<div align="center">
  <img src="logo.jpg" alt="Focus Banger" width="160" />

  # 🔥 ChatGPT Killer Pack

  **by [Focus Banger](https://github.com/focus-banger)**

  ![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)
  ![Free Forever](https://img.shields.io/badge/free-forever-blue.svg)
  ![Providers](https://img.shields.io/badge/LLM%20providers-12-purple.svg)
  ![Save](https://img.shields.io/badge/save-300%E2%82%AC%2Fyear-red.svg)
</div>

---

> **Le pack qui remplace ton abonnement ChatGPT Plus à 25€/mois par 12 IA gratuites plus puissantes.**

Tu paies ChatGPT Plus chaque mois ? Tu as **5 minutes** ?
Avec ce pack, tu accèdes à **12 modèles d'IA** (Llama 3.3 70B, Gemini 2.5, Mistral Large, DeepSeek R1, GPT-4o via GitHub...) **gratuitement, à vie**, depuis ton terminal ou tes scripts.

**Ce que tu vas gagner** :
- 💸 **Économie : ~300€/an** (le prix de ChatGPT Plus)
- ⚡ **10x plus rapide** que ChatGPT (Groq tourne à 800 tokens/sec)
- 🛡️ **Zero downtime** : si une IA tombe, le routeur passe à la suivante automatiquement
- 🤖 **14 400 requêtes/jour** sur Cerebras (vs ~50 sur ChatGPT Plus)

---

## ⚡ Setup en 5 minutes

### Étape 1 — Clone ce repo
```bash
git clone https://github.com/focus-banger/chatgpt-killer-pack.git
cd chatgpt-killer-pack
```

### Étape 2 — Crée tes 4 comptes prioritaires (gratuits, login Google)

| # | Provider | Pourquoi | Lien |
|---|----------|----------|------|
| 1 | **Groq** ⭐ | Le plus rapide (800 tok/sec) | [console.groq.com/keys](https://console.groq.com/keys) |
| 2 | **Cerebras** ⭐ | Volume max (14 400 req/jour) | [cloud.cerebras.ai](https://cloud.cerebras.ai/) |
| 3 | **Mistral AI** ⭐ | 1 milliard de tokens/mois | [console.mistral.ai/api-keys](https://console.mistral.ai/api-keys) |
| 4 | **OpenRouter** ⭐ | Hub multi-modèles (DeepSeek R1, GPT-OSS) | [openrouter.ai/keys](https://openrouter.ai/keys) |

Connecte-toi avec Google sur chaque, copie ta clé API.

### Étape 3 — Colle tes clés dans le `.env`
```bash
cp .env.example .env
nano .env   # ou TextEdit, VS Code, comme tu veux
```

Colle tes 4 clés à droite des bonnes lignes :
```
GROQ_API_KEY=gsk_ta_clé_ici
CEREBRAS_API_KEY=csk_ta_clé_ici
MISTRAL_API_KEY=ta_clé_ici
OPENROUTER_API_KEY=sk-or-ta_clé_ici
```

### Étape 4 — Teste que tout marche
```bash
chmod +x test-keys.sh
./test-keys.sh
```

Tu verras un truc comme ça :
```
✓ OK    Groq
✓ OK    Cerebras
✓ OK    Mistral AI
✓ OK    OpenRouter
⊘ SKIP  Gemini  (pas de clé)
...
```

### Étape 5 — Pose ta première question
```bash
node ask-llm.js "Écris-moi un email de cold prospection B2B pour vendre du SEO"
```

Réponse en 2 secondes. **Et tu as économisé 25€.**

---

## 🎯 Les 12 IA qu'on utilise

| Provider | Modèles | Quota gratuit |
|----------|---------|---------------|
| **Groq** | Llama 3.3 70B, Llama 4 Scout, Kimi K2 | 30 RPM, 1K-14K req/jour |
| **Cerebras** | Llama 3.1 8B, GPT-OSS 120B | 30 RPM, **14 400 req/jour** |
| **Google Gemini** | Gemini 2.5 Pro, 2.5 Flash, 2.5 Flash-Lite | 5-15 RPM, 100-1K req/jour |
| **Mistral AI** 🇪🇺 | Mistral Large 3, Small 3.1, Ministral 8B | 1 req/sec, **1 milliard tok/mois** |
| **Cohere** | Command A, Command R+, Aya 32B | 20 RPM, 1K req/mois |
| **NVIDIA NIM** | Llama 3.3 70B, Mistral Large, Qwen3 235B | 40 RPM |
| **OpenRouter** | DeepSeek R1, Llama 3.3, GPT-OSS-120B | 20 RPM, 50 req/jour (1K avec $10) |
| **GitHub Models** | GPT-4o, Llama 3.3, DeepSeek-R1 | 10-15 RPM, 50-150 req/jour |
| **Hugging Face** | Llama 3.3 70B, Qwen2.5 72B, Mistral 7B | $0.10/mois en credits free |
| **Cloudflare Workers AI** | Llama 3.3 70B + 47 autres modèles | 10 000 neurons/jour |
| **SiliconFlow** 🇨🇳 | Qwen3-8B, DeepSeek-R1-Distill, GLM-4.1V | 1K RPM, 50K TPM |
| **Zhipu AI** 🇨🇳 | GLM-4.7-Flash, GLM-4.5-Flash | Limites non documentées |

---

## 🛠️ Le routeur intelligent (le truc qui change tout)

Au lieu de devoir choisir QUELLE IA utiliser à chaque fois, le script `ask-llm.js` choisit **AUTO** la meilleure dispo et **bascule sur la suivante** si elle plante.

```bash
# Pose une question, le routeur choisit auto
node ask-llm.js "Ta question"

# Force un provider précis
node ask-llm.js --provider groq "Ta question"

# Liste les providers actifs chez toi
node ask-llm.js --list

# Réponse au format JSON brut
node ask-llm.js --json "Ta question"

# Pipe depuis stdin
echo "Résume ce texte..." | node ask-llm.js
```

**Ordre de priorité par défaut** : Groq → Cerebras → Gemini → Mistral → Cohere → NVIDIA → OpenRouter → GitHub → SiliconFlow → HuggingFace → Cloudflare.

---

## 💼 Cas d'usage concrets pour entrepreneurs IA / SMMA

| Tu veux... | Commande |
|------------|----------|
| Écrire un cold email | `node ask-llm.js "Email de prospection pour vendre SEO à un dentiste à Lyon"` |
| Générer 10 hooks TikTok | `node ask-llm.js "10 hooks TikTok pour un agent immobilier"` |
| Résumer un PDF | `cat document.pdf \| node ask-llm.js "Résume ce document en 5 points"` |
| Traduire un site | `node ask-llm.js --provider gemini "Traduis ce texte en anglais : ..."` |
| Coder un script | `node ask-llm.js --provider cerebras "Script Python qui scrape Google Maps"` |

---

## ❓ FAQ

**C'est légal ?**
Oui à 100%. Toutes ces APIs ont un free tier officiel et permanent, communiqué publiquement par les providers.

**C'est temporaire ? Ça va disparaître ?**
Les free tiers existent depuis des années (Mistral, Cohere, Groq, Gemini). Source : [github.com/mnfst/awesome-free-llm-apis](https://github.com/mnfst/awesome-free-llm-apis) — liste mise à jour en continu.

**Je peux utiliser ça en prod pour mon agence ?**
Oui. Mistral te donne 1 milliard de tokens/mois gratuit, c'est largement suffisant pour démarrer une agence IA.

**Et si j'ai pas de terminal / je sais pas coder ?**
Ouvre `index.html` dans ton navigateur — version visuelle avec boutons pour t'inscrire en 1 clic.

**Pourquoi Groq est en premier dans le routeur ?**
Parce qu'il combine vitesse (800 tok/sec) ET qualité (Llama 3.3 70B). C'est le meilleur ratio. Cerebras est 2ème pour son volume insane.

---

## 🙏 Crédits

Liste des providers maintenue par [mnfst/awesome-free-llm-apis](https://github.com/mnfst/awesome-free-llm-apis) — go leur donner une étoile.

Routeur, script de test, et packaging : Focus Banger.

---

## 📜 Licence

MIT — fais-en ce que tu veux. Mais si ça t'aide, partage le repo. C'est tout.
