const $ = (id) => document.getElementById(id);
const modal = $("toolModal"), content = $("toolContent"), title = $("modalTitle");
let calcExpression = "";

$("year").textContent = new Date().getFullYear();

function notify(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}
function openModal(name, heading, html) {
  title.textContent = heading;
  content.innerHTML = html;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}
function closeModal() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}
$("closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

$("toolGrid").addEventListener("click", e => {
  const button = e.target.closest("[data-tool]");
  if (button) launchTool(button.dataset.tool);
});

function launchTool(tool) {
  if (tool === "word") {
    openModal(tool, "Word Counter", `
      <label class="field-label" for="wordText">Enter or paste your text</label>
      <textarea class="tool-area" id="wordText" placeholder="Start typing here..."></textarea>
      <div class="stats-inline" id="wordStats"><span>Words: 0</span><span>Characters: 0</span><span>Sentences: 0</span><span>Reading time: 0 min</span></div>`);
    $("wordText").addEventListener("input", updateWordStats);
  } else if (tool === "calc") {
    calcExpression = "";
    openModal(tool, "Calculator", `<div class="result-box calc-display" id="calcDisplay">0</div>
      <div class="calc-grid">${["7","8","9","÷","4","5","6","×","1","2","3","−","0",".","C","+","(",")","⌫","="].map(x => `<button class="${["÷","×","−","+","="].includes(x)?"operator ":""}${x==="="?"equal":""}" data-key="${x}">${x}</button>`).join("")}</div>
      <p class="field-label">Use the buttons to calculate. Avoid entering sensitive information.</p>`);
    content.querySelector(".calc-grid").addEventListener("click", e => {
      const key = e.target.dataset.key;
      if (!key) return;
      if (key === "C") calcExpression = "";
      else if (key === "⌫") calcExpression = calcExpression.slice(0,-1);
      else if (key === "=") {
        try {
          const safe = calcExpression.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-");
          if (!/^[0-9+\-*/().\s]+$/.test(safe) || !safe.trim()) throw Error();
          const answer = Function('"use strict"; return (' + safe + ')')();
          if (!Number.isFinite(answer)) throw Error();
          calcExpression = String(Number(answer.toFixed(8)));
        } catch { notify("Please check your calculation"); }
      } else calcExpression += key;
      $("calcDisplay").textContent = calcExpression || "0";
    });
  } else if (tool === "age") {
    openModal(tool, "Age Calculator", `<label class="field-label" for="birthDate">Your date of birth</label><input class="tool-input" id="birthDate" type="date" max="${new Date().toISOString().split("T")[0]}"><button class="tool-button" id="ageBtn">Calculate age</button><div class="result-box" id="ageResult">Your age will appear here.</div>`);
    $("ageBtn").addEventListener("click", () => {
      const value = $("birthDate").value;
      if (!value) return notify("Please select your date of birth");
      const birth = new Date(value + "T00:00:00"), now = new Date();
      if (birth > now) return notify("Date of birth cannot be in the future");
      let years = now.getFullYear()-birth.getFullYear(), months = now.getMonth()-birth.getMonth(), days = now.getDate()-birth.getDate();
      if (days < 0) { months--; days += new Date(now.getFullYear(),now.getMonth(),0).getDate(); }
      if (months < 0) { years--; months += 12; }
      $("ageResult").textContent = `You are ${years} years, ${months} months and ${days} days old.`;
    });
  } else if (tool === "password") {
    openModal(tool, "Password Generator", `<label class="field-label" for="passLength">Password length: <strong id="lengthValue">16</strong></label><input class="tool-input" id="passLength" type="range" min="8" max="40" value="16"><label class="field-label"><input type="checkbox" id="includeNumbers" checked> Include numbers</label><label class="field-label"><input type="checkbox" id="includeSymbols" checked> Include symbols</label><button class="tool-button" id="makePass">Generate password</button><div class="result-box" id="passResult">Your generated password appears here.</div><button class="tool-button alt" id="copyPass">Copy password</button><p class="field-label">Generate and save passwords carefully. This tool does not store them.</p>`);
    $("passLength").addEventListener("input", () => $("lengthValue").textContent = $("passLength").value);
    $("makePass").addEventListener("click", generatePassword);
    $("copyPass").addEventListener("click", () => copyText($("passResult").textContent));
    generatePassword();
  } else if (tool === "case") {
    openModal(tool, "Text Case Converter", `<label class="field-label" for="caseText">Your text</label><textarea class="tool-area" id="caseText" placeholder="Type or paste text..."></textarea><button class="tool-button" data-case="upper">UPPERCASE</button><button class="tool-button" data-case="lower">lowercase</button><button class="tool-button" data-case="title">Title Case</button><button class="tool-button alt" id="copyCase">Copy result</button><div class="result-box" id="caseResult">Converted text appears here.</div>`);
    content.querySelectorAll("[data-case]").forEach(btn => btn.addEventListener("click", () => {
      const text = $("caseText").value;
      let result = text;
      if (btn.dataset.case === "upper") result = text.toUpperCase();
      if (btn.dataset.case === "lower") result = text.toLowerCase();
      if (btn.dataset.case === "title") result = text.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
      $("caseResult").textContent = result || "Please enter some text first.";
    }));
    $("copyCase").addEventListener("click", () => copyText($("caseResult").textContent));
  } else if (tool === "qr") {
    openModal(tool, "QR Code Generator", `<label class="field-label" for="qrText">Enter text or a website URL</label><input class="tool-input" id="qrText" placeholder="https://example.com"><button class="tool-button" id="makeQr">Generate QR code</button><div id="qrOutput" class="qr-output" hidden></div><div style="text-align:center"><button class="tool-button alt" id="downloadQr" hidden>Download QR code</button></div><p class="field-label">QR code generation requires an internet connection to load the QR library.</p>`);
    $("makeQr").addEventListener("click", () => {
      const value = $("qrText").value.trim();
      if (!value) return notify("Enter some text or a URL first");
      if (typeof QRCode === "undefined") return notify("QR library did not load. Check your internet connection.");
      const output = $("qrOutput"); output.innerHTML = ""; output.hidden = false;
      new QRCode(output, {text:value,width:220,height:220,colorDark:"#101522",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.H});
      $("downloadQr").hidden = false;
    });
    $("downloadQr").addEventListener("click", () => {
      const output = $("qrOutput"), canvas = output.querySelector("canvas"), img = output.querySelector("img");
      const url = canvas ? canvas.toDataURL("image/png") : img?.src;
      if (!url) return notify("Generate a QR code first");
      const a = document.createElement("a"); a.href = url; a.download = "toolverse-qr.png"; a.click();
    });
  }
}

function updateWordStats() {
  const text = $("wordText").value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const sentences = (text.match(/[.!?]+(?=\s|$)/g) || []).length;
  const minutes = words ? Math.max(1, Math.ceil(words/200)) : 0;
  $("wordStats").innerHTML = `<span>Words: ${words}</span><span>Characters: ${chars}</span><span>Sentences: ${sentences}</span><span>Reading time: ${minutes} min</span>`;
}
function generatePassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz" + ($("includeNumbers").checked ? "23456789" : "") + ($("includeSymbols").checked ? "!@#$%&*+-_?" : "");
  const length = Number($("passLength").value);
  const bytes = new Uint32Array(length);
  if (window.crypto?.getRandomValues) crypto.getRandomValues(bytes);
  else return notify("Secure random generation is not supported in this browser");
  let result = "";
  for (let i=0;i<length;i++) result += chars[bytes[i] % chars.length];
  $("passResult").textContent = result;
}
async function copyText(text) {
  if (!text || text.includes("appears here")) return notify("Nothing to copy yet");
  try { await navigator.clipboard.writeText(text); notify("Copied to clipboard"); }
  catch { notify("Copy was blocked by your browser. Select and copy the text."); }
}
$("toolSearch").addEventListener("input", e => {
  const query = e.target.value.toLowerCase().trim();
  let shown = 0;
  document.querySelectorAll(".tool-card").forEach(card => {
    const match = (card.dataset.name + " " + card.innerText).toLowerCase().includes(query);
    card.hidden = !match;
    if (match) shown++;
  });
  $("noResults").hidden = shown !== 0;
});
