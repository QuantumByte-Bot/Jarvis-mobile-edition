
// ===== 1. API KEY =====
let API_KEY = localStorage.getItem('jarvis_key');
if (!API_KEY) {
  API_KEY = prompt('Enter your Gemini API Key:');
  if (API_KEY) localStorage.setItem('jarvis_key', API_KEY);
}

// ===== 2. SMART MODELS =====
const MODELS = ["gemini-3.6-flash", "gemini-flash-latest"];

const chat = document.getElementById('chat');
const input = document.getElementById('msg');
const micBtn = document.getElementById('mic-btn');
const sendBtn = document.getElementById('send');

// ===== 3. GEMINI BRAIN =====
async function callGemini(p) {
  let lastErr;
  for (const m of MODELS) {
    try {
      const res = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent?key=" + encodeURIComponent(API_KEY),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: p }] }] })
        }
      );
      const data = await res.json();
      if (data.error) {
        lastErr = new Error(data.error.message);
        if (/high demand|temporar|quota|rate|unavailable|no longer available|deprecated/i.test(data.error.message)) continue;
        throw lastErr;
      }
      return data.candidates[0].content.parts[0].text;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

async function askGemini(p) {
  if (!API_KEY) {
    API_KEY = prompt('Enter your Gemini API Key:');
    if (API_KEY) localStorage.setItem('jarvis_key', API_KEY);
  }
  if (!API_KEY) {
    add('J.A.R.V.I.S: Missing Gemini API key.', 'ai');
    return;
  }

  add('J.A.R.V.I.S: Thinking...', 'ai');
  try {
    const reply = await callGemini(p);
    if (chat && chat.lastChild) {
      chat.lastChild.innerText = 'J.A.R.V.I.S: ' + reply;
    }
    speak(reply);
  } catch (e) {
    if (chat && chat.lastChild) {
      chat.lastChild.innerText = 'J.A.R.V.I.S: ERROR - ' + e.message;
    }
  }
}

// ===== 4. SPEECH RECOGNITION =====
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;

try {
  if (SR) {
    rec = new SR();
    rec.lang = 'en-US';
    rec.onresult = (e) => {
      const t = e.results[0][0].transcript;
      add('YOU: ' + t, 'user');
      askGemini(t);
    };
    rec.onerror = (e) => {
      if (micBtn) micBtn.innerText = '🎤';
      add('J.A.R.V.I.S: Mic error - ' + e.error, 'ai');
    };
    rec.onend = () => {
      if (micBtn) micBtn.innerText = '🎤';
    };
  }
} catch (err) {
  rec = null;
}

if (micBtn) {
  micBtn.onclick = () => {
    if (!rec) {
      add('J.A.R.V.I.S: Voice input is not supported in this browser.', 'ai');
      return;
    }
    try {
      micBtn.innerText = 'LISTENING...';
      rec.start();
    } catch (err) {
      micBtn.innerText = '🎤';
      add('J.A.R.V.I.S: Could not start mic - ' + err.message, 'ai');
    }
  };
}

// ===== 5. TEXT-TO-SPEECH =====
let voices = [];
function loadVoices() {
  if ('speechSynthesis' in window) {
    voices = speechSynthesis.getVoices();
  }
}
loadVoices();
if ('speechSynthesis' in window) {
  speechSynthesis.onvoiceschanged = loadVoices;
}

function speak(t) {
  if (!('speechSynthesis' in window) || !t) return;
  const u = new SpeechSynthesisUtterance(t);
  u.rate = 1.05;
  u.pitch = 0.85;
  const v = voices.find((item) => item.lang && item.lang.startsWith('en'));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

// ===== 6. TEXT SEND BUTTON =====
if (sendBtn && input) {
  sendBtn.onclick = () => {
    const t = input.value.trim();
    if (!t) return;
    add('YOU: ' + t, 'user');
    input.value = "";
    askGemini(t);
  };
}

function add(t, w) {
  if (!chat) return;
  const d = document.createElement('div');
  d.className = 'msg ' + w;
  d.innerText = t;
  chat.appendChild(d);
  chat.scrollTop = chat.scrollHeight;
}
