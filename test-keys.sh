#!/usr/bin/env bash
# ============================================================
# test-keys.sh — Teste toutes les clés LLM gratuites
# Usage: ./test-keys.sh
# ============================================================
set +e

# Charge le .env
ENV_FILE="$(dirname "$0")/.env"
if [ ! -f "$ENV_FILE" ]; then
  echo "❌ .env introuvable : $ENV_FILE"
  exit 1
fi
set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
DIM='\033[2m'
NC='\033[0m'

PROMPT='Reply with just the word: pong'
RESULTS=()
OK_COUNT=0
FAIL_COUNT=0
SKIP_COUNT=0

check() {
  local name="$1"
  local var="$2"
  local cmd="$3"
  if [ -z "$var" ]; then
    echo -e "${YELLOW}⊘ SKIP${NC}  $name ${DIM}(clé non définie)${NC}"
    SKIP_COUNT=$((SKIP_COUNT+1))
    return
  fi
  echo -ne "${DIM}…${NC}      $name "
  local out
  out=$(eval "$cmd" 2>&1)
  if echo "$out" | grep -qiE "(pong|content|choices|message|response|generations|outputs)"; then
    echo -e "\r${GREEN}✓ OK${NC}    $name              "
    OK_COUNT=$((OK_COUNT+1))
  else
    echo -e "\r${RED}✗ FAIL${NC}  $name              "
    echo -e "${DIM}        ${out:0:200}${NC}"
    FAIL_COUNT=$((FAIL_COUNT+1))
  fi
}

echo "════════════════════════════════════════════"
echo "  Test des clés LLM gratuites"
echo "════════════════════════════════════════════"
echo ""

# ─── Cohere ───
check "Cohere" "$COHERE_API_KEY" '
curl -s https://api.cohere.com/v2/chat \
  -H "Authorization: Bearer $COHERE_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"command-a-03-2025\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── Google Gemini ───
check "Google Gemini" "$GEMINI_API_KEY" '
curl -s "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$GEMINI_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"contents\":[{\"parts\":[{\"text\":\"$PROMPT\"}]}]}"
'

# ─── Mistral AI ───
check "Mistral AI" "$MISTRAL_API_KEY" '
curl -s https://api.mistral.ai/v1/chat/completions \
  -H "Authorization: Bearer $MISTRAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"mistral-small-latest\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── Zhipu AI ───
check "Zhipu AI" "$ZHIPU_API_KEY" '
curl -s https://open.bigmodel.cn/api/paas/v4/chat/completions \
  -H "Authorization: Bearer $ZHIPU_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"glm-4-flash\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── Cerebras ───
check "Cerebras" "$CEREBRAS_API_KEY" '
curl -s https://api.cerebras.ai/v1/chat/completions \
  -H "Authorization: Bearer $CEREBRAS_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"llama3.1-8b\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── Cloudflare Workers AI ───
check "Cloudflare Workers AI" "$CLOUDFLARE_API_TOKEN" '
curl -s "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/ai/run/@cf/meta/llama-3.3-70b-instruct-fp8-fast" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── GitHub Models ───
check "GitHub Models" "$GITHUB_TOKEN" '
curl -s https://models.github.ai/inference/chat/completions \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"openai/gpt-4o-mini\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── Groq ───
check "Groq" "$GROQ_API_KEY" '
curl -s https://api.groq.com/openai/v1/chat/completions \
  -H "Authorization: Bearer $GROQ_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"llama-3.3-70b-versatile\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── Hugging Face ───
check "Hugging Face" "$HF_TOKEN" '
curl -s https://router.huggingface.co/v1/chat/completions \
  -H "Authorization: Bearer $HF_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"meta-llama/Llama-3.3-70B-Instruct:auto\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── Kluster AI ───
check "Kluster AI" "$KLUSTER_API_KEY" '
curl -s https://api.kluster.ai/v1/chat/completions \
  -H "Authorization: Bearer $KLUSTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"deepseek-ai/DeepSeek-R1\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── LLM7.io ───
check "LLM7.io" "$LLM7_API_KEY" '
curl -s https://api.llm7.io/v1/chat/completions \
  -H "Authorization: Bearer $LLM7_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"deepseek-r1\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── NVIDIA NIM ───
check "NVIDIA NIM" "$NVIDIA_API_KEY" '
curl -s https://integrate.api.nvidia.com/v1/chat/completions \
  -H "Authorization: Bearer $NVIDIA_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"meta/llama-3.3-70b-instruct\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── Ollama Cloud ───
check "Ollama Cloud" "$OLLAMA_API_KEY" '
curl -s https://ollama.com/api/chat \
  -H "Authorization: Bearer $OLLAMA_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"qwen3-coder:480b-cloud\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}],\"stream\":false}"
'

# ─── OpenRouter ───
check "OpenRouter" "$OPENROUTER_API_KEY" '
curl -s https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"deepseek/deepseek-r1:free\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

# ─── SiliconFlow ───
check "SiliconFlow" "$SILICONFLOW_API_KEY" '
curl -s https://api.siliconflow.cn/v1/chat/completions \
  -H "Authorization: Bearer $SILICONFLOW_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"Qwen/Qwen3-8B\",\"messages\":[{\"role\":\"user\",\"content\":\"$PROMPT\"}]}"
'

echo ""
echo "════════════════════════════════════════════"
echo -e "  ${GREEN}OK: $OK_COUNT${NC}  |  ${RED}FAIL: $FAIL_COUNT${NC}  |  ${YELLOW}SKIP: $SKIP_COUNT${NC}"
echo "════════════════════════════════════════════"
