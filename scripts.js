// ============================================================
// APIs utilizadas:
// - Tradução PT→EN: MyMemory (gratuita, sem token necessário)
// - Sentimento: Hugging Face DistilBERT (requer token hf_...)
// ============================================================

var API_MYMEMORY  = "https://api.mymemory.translated.net/get?q={TEXT}&langpair=pt|en";
var API_SENTIMENT = "https://router.huggingface.co/hf-inference/models/distilbert/distilbert-base-uncased-finetuned-sst-2-english";

// ============================================================
// Referências ao DOM
// ============================================================
var inputText   = document.getElementById("inputText");
var hfToken     = document.getElementById("hfToken");
var btnAnalyze  = document.getElementById("btnAnalyze");
var btnText     = document.getElementById("btnText");
var btnClear    = document.getElementById("btnClear");
var statusMsg   = document.getElementById("statusMsg");
var resultCard  = document.getElementById("resultCard");
var errorCard   = document.getElementById("errorCard");
var errorMsg    = document.getElementById("errorMsg");
var resultEmoji = document.getElementById("resultEmoji");
var resultLabel = document.getElementById("resultLabel");
var resultScore = document.getElementById("resultScore");
var progressBar = document.getElementById("progressBar");

// ============================================================
// Botões de exemplo em português
// ============================================================
var exampleBtns = document.querySelectorAll(".btn-example");
for (var i = 0; i < exampleBtns.length; i++) {
  exampleBtns[i].addEventListener("click", function () {
    inputText.value = this.getAttribute("data-text");
    hideAll();
    inputText.focus();
  });
}

// ============================================================
// Botão Limpar
// ============================================================
btnClear.addEventListener("click", function () {
  inputText.value = "";
  hfToken.value   = "";
  hideAll();
  inputText.focus();
});

// ============================================================
// Botão Analisar
// ============================================================
btnAnalyze.addEventListener("click", analisar);
hfToken.addEventListener("keydown", function (e) {
  if (e.key === "Enter") analisar();
});

// ============================================================
// Função principal: traduz PT→EN via MyMemory, depois analisa
// ============================================================
function analisar() {
  var texto = inputText.value.trim();
  var token = hfToken.value.trim();

  if (!texto) {
    mostrarErro("Por favor, digite um texto para analisar.");
    return;
  }
  if (!token) {
    mostrarErro("Por favor, insira o seu token do Hugging Face.");
    return;
  }
  if (!token.startsWith("hf_")) {
    mostrarErro("Token inválido. Deve começar com hf_");
    return;
  }

  ativarLoading(true, "⏳ Traduzindo texto para inglês...");
  hideAll();

  // PASSO 1: Traduzir com MyMemory (GET, sem autenticação)
  var urlTraduzir = API_MYMEMORY.replace("{TEXT}", encodeURIComponent(texto));

  fetch(urlTraduzir)
  .then(function (res) {
    return res.json();
  })
  .then(function (data) {
    console.log("Resposta tradução:", data);

    if (!data || !data.responseData || !data.responseData.translatedText) {
      throw new Error("Não foi possível traduzir o texto. Tente novamente.");
    }

    var textoEN = data.responseData.translatedText;
    console.log("Texto traduzido:", textoEN);

    atualizarStatus("🔍 Analisando sentimento...");

    // PASSO 2: Analisar sentimento no Hugging Face
    return fetch(API_SENTIMENT, {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ inputs: textoEN })
    });
  })
  .then(function (res) {
    return res.text().then(function (corpo) {
      return { status: res.status, body: corpo };
    });
  })
  .then(function (result) {
    console.log("Sentimento — Status:", result.status, "| Resposta:", result.body);

    var data;
    try {
      data = JSON.parse(result.body);
    } catch (e) {
      throw new Error("Resposta inesperada da API: " + result.body.substring(0, 200));
    }

    if (result.status !== 200) {
      var msg = (data && data.error) ? data.error : "Status " + result.status;
      if (result.status === 503 && data && data.estimated_time) {
        throw new Error("Modelo carregando. Aguarde " + Math.ceil(data.estimated_time) + "s e tente novamente.");
      }
      throw new Error(traduzirErro(msg, result.status));
    }

    var lista  = Array.isArray(data[0]) ? data[0] : data;
    var melhor = lista[0];
    for (var j = 1; j < lista.length; j++) {
      if (lista[j].score > melhor.score) melhor = lista[j];
    }

    mostrarResultado(melhor.label, melhor.score);
  })
  .catch(function (err) {
    console.error("Erro:", err);
    if (err.name === "TypeError" && err.message.toLowerCase().includes("fetch")) {
      mostrarErro("Não foi possível conectar.\nVerifique sua internet e se a extensão CORS Unblock está ativada.");
    } else {
      mostrarErro(err.message);
    }
  })
  .finally(function () {
    ativarLoading(false);
  });
}

// ============================================================
// Exibe resultado
// ============================================================
function mostrarResultado(label, score) {
  var positivo   = label.toUpperCase() === "POSITIVE";
  var percentual = (score * 100).toFixed(1);

  resultEmoji.textContent = positivo ? "😊" : "😡";
  resultLabel.textContent = positivo ? "POSITIVO" : "NEGATIVO";
  resultScore.textContent = percentual + "%";

  resultCard.classList.remove("positive", "negative");
  resultCard.classList.add(positivo ? "positive" : "negative");

  progressBar.style.width  = "0%";
  resultCard.style.display = "block";
  errorCard.style.display  = "none";
  statusMsg.style.display  = "none";

  setTimeout(function () {
    progressBar.style.width = percentual + "%";
  }, 50);
}

// ============================================================
// Exibe erro
// ============================================================
function mostrarErro(mensagem) {
  errorMsg.innerHTML       = mensagem.replace(/\n/g, "<br>");
  errorCard.style.display  = "flex";
  resultCard.style.display = "none";
  statusMsg.style.display  = "none";
}

// ============================================================
// Esconde tudo
// ============================================================
function hideAll() {
  resultCard.style.display = "none";
  errorCard.style.display  = "none";
  statusMsg.style.display  = "none";
}

// ============================================================
// Loading
// ============================================================
function ativarLoading(estado, mensagem) {
  btnAnalyze.disabled = estado;
  if (estado) {
    btnText.textContent     = "Analisando...";
    statusMsg.textContent   = mensagem || "⏳ Aguardando...";
    statusMsg.style.display = "block";
  } else {
    btnText.textContent     = "Analisar sentimento";
    statusMsg.style.display = "none";
  }
}

function atualizarStatus(mensagem) {
  statusMsg.textContent = mensagem;
}

// ============================================================
// Traduz erros HTTP para português
// ============================================================
function traduzirErro(mensagem, status) {
  var msg = mensagem.toLowerCase();
  if (status === 401 || msg.includes("authorization") || msg.includes("unauthorized")) {
    return "Token inválido ou sem permissão.\nGere um novo em: huggingface.co/settings/tokens (tipo Read)";
  }
  if (status === 503 || msg.includes("loading")) {
    return "Modelo carregando. Aguarde 20-30 segundos e tente novamente.";
  }
  if (status === 429 || msg.includes("rate limit")) {
    return "Limite de requisições atingido. Aguarde alguns segundos.";
  }
  return "Erro da API (status " + status + "): " + mensagem;
}