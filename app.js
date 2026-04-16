/* ============================================
   PASSGUARD ELITE — PASSWORD STRENGTH ANALYZER
   All analysis runs client-side. Zero data collection.
   🔒 Your password never leaves your device
   ============================================ */

// ── Common Dictionary (Top 10k condensed — representative set) ──
const COMMON_PASSWORDS = [
  'password','password1','password123','123456','123456789','12345678','1234567890',
  'qwerty','abc123','monkey','master','dragon','login','princess','football',
  'shadow','sunshine','trustno1','iloveyou','batman','access','hello','charlie',
  'donald','1234567','letmein','welcome','admin','admin123','root','toor','pass',
  'test','guest','qwerty123','passw0rd','starwars','solo','654321','baseball',
  'superman','michael','ashley','bailey','mustang','thunder','whatever','freedom',
  'nothing','computer','pepper','ginger','hammer','summer','winter','hockey',
  'killer','george','andrew','joshua','hunter','ranger','thomas','robert',
  'soccer','yankees','dallas','austin','matrix','william','corvette','taylor',
  'friends','chicken','cheese','coffee','cookie','banana','orange','purple',
  'diamond','secret','silver','golfer','cowboys','wizard','junior','internet',
  'phoenix','morning','jordan23','harley','daniel','jessica','jennifer','michelle',
  'maggie','matrix','flower','hotdog','pepper1','sparky','samantha','amanda',
  'nicole','andrea','jordan','biteme','lakers','tigers','falcon','chester',
  'tigger','smokey','peanut','butter','merlin','scooby','junior','jasmine',
  'abc12345','password2','sunshine1','football1','baseball1','iloveyou1','letmein1',
  'trustno1','welcome1','shadow1','master1','dragon1','monkey1','starwars1',
  'qwerty1234','asdfghjkl','zxcvbnm','1q2w3e4r','1q2w3e','q1w2e3r4','1qaz2wsx',
  'zaq1xsw2','password!','p@ssw0rd','p@ss','p@$$w0rd','passw0rd!','admin!',
  '12345','123123','111111','000000','121212','1234','abcdef','abcd1234',
  'qwertyui','asdf','1234qwer','0987654321','pass123','pass1234','test123',
  'test1234','user','user123','demo','temp','changeme','default','sample',
  'example','love','loveyou','princess1','sunshine2','angel','baby','sweet',
  'jessie','buddy','dakota','bonnie','charlie1','buster','killer1','george1'
];

const LEET_MAP = {
  '@': 'a', '4': 'a', '3': 'e', '1': 'i', '!': 'i', '0': 'o',
  '5': 's', '$': 's', '7': 't', '+': 't', '2': 'z', '9': 'g', '6': 'b'
};

const KEYBOARD_SEQUENCES = [
  'qwerty','qwertyuiop','asdfgh','asdfghjkl','zxcvbn','zxcvbnm',
  'qazwsx','1qaz2wsx','1234567890','abcdefgh','abcdefghij',
  'qweasd','qaswed','!@#$%','1q2w3e','asdfjkl','zxcasd',
  'poiuyt','lkjhgf','mnbvcx','0987654321','zyxwvu'
];

const KEYBOARD_ROWS = ['qwertyuiop','asdfghjkl','zxcvbnm','1234567890'];

// ── Session Analytics (NO passwords stored) ──
const sessionAnalytics = {
  totalChecks: 0,
  scores: [],
  lengths: [],
  weakCount: 0,
  mediumCount: 0,
  strongCount: 0
};

// ── DOM References ──
const $ = id => document.getElementById(id);

const passwordInput = $('password-input');
const toggleBtn = $('toggle-visibility');
const eyeOpen = $('eye-open');
const eyeClosed = $('eye-closed');
const analyzeBtn = $('analyze-btn');
const strengthPanel = $('strength-panel');
const strengthLabel = $('strength-label');
const meterFill = $('meter-fill');
const scoreValue = $('score-value');
const crackTimeValue = $('crack-time-value');
const entropyValue = $('entropy-value');
const warningsPanel = $('warnings-panel');
const warningsList = $('warnings-list');
const breachPanel = $('breach-panel');
const breachContent = $('breach-content');
const attackPanel = $('attack-panel');
const terminalOutput = $('terminal-output');
const attackResult = $('attack-result');
const generateBtn = $('generate-btn');
const generatedPassword = $('generated-password');
const copyBtn = $('copy-btn');
const genLength = $('gen-length');
const genLengthVal = $('gen-length-val');
const emptyState = $('empty-state');
const suggestionsPanel = $('suggestions-panel');
const suggestionsList = $('suggestions-list');
const gamificationBar = $('gamification-bar');
const mfaPanel = $('mfa-panel');

// ── Theme Toggle ──
const themeToggle = $('theme-toggle');
const iconSun = $('icon-sun');
const iconMoon = $('icon-moon');

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('passguard-theme', theme);
  if (theme === 'dark') {
    iconSun.style.display = 'none';
    iconMoon.style.display = 'block';
  } else {
    iconSun.style.display = 'block';
    iconMoon.style.display = 'none';
  }
}

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  setTheme(current === 'dark' ? 'light' : 'dark');
});

// Init theme
const savedTheme = localStorage.getItem('passguard-theme') || 'light';
setTheme(savedTheme);

// ── Password Policy Settings ──
const policyToggleBtn = $('policy-toggle');
const policySettings = $('policy-settings');
const policyMinLength = $('policy-min-length');
const policyMinLengthVal = $('policy-min-length-val');

policyToggleBtn.addEventListener('click', () => {
  const isCollapsed = policySettings.classList.contains('collapsed');
  policySettings.classList.toggle('collapsed', !isCollapsed);
  policySettings.classList.toggle('expanded', isCollapsed);
  policyToggleBtn.classList.toggle('open', isCollapsed);
});

policyMinLength.addEventListener('input', () => {
  policyMinLengthVal.textContent = policyMinLength.value;
  const ruleLength = $('rule-length');
  ruleLength.querySelector('.rule-text').textContent = `Minimum ${policyMinLength.value} characters`;
  if (passwordInput.value.length > 0) analyzePassword(passwordInput.value);
});

['policy-require-upper','policy-require-numbers','policy-require-special'].forEach(id => {
  $(id).addEventListener('change', () => {
    if (passwordInput.value.length > 0) analyzePassword(passwordInput.value);
  });
});

// ── Toggle Password Visibility ──
let passwordVisible = false;
toggleBtn.addEventListener('click', () => {
  passwordVisible = !passwordVisible;
  passwordInput.type = passwordVisible ? 'text' : 'password';
  eyeOpen.style.display = passwordVisible ? 'none' : 'block';
  eyeClosed.style.display = passwordVisible ? 'block' : 'none';
});

// ── Real-Time Analysis ──
let debounceTimer;
let breachCheckTimer;

passwordInput.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  clearTimeout(breachCheckTimer);
  debounceTimer = setTimeout(() => {
    const pw = passwordInput.value;
    if (pw.length === 0) {
      hideAllPanels();
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');
    analyzePassword(pw);
  }, 100);
});

analyzeBtn.addEventListener('click', () => {
  const pw = passwordInput.value;
  if (pw.length > 0) {
    emptyState.classList.add('hidden');
    analyzePassword(pw);
    strengthPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

// ── Core Analysis Engine ──
function analyzePassword(password) {
  // 1. Check policy rules
  updateRules(password);

  // 2. Calculate detailed scores
  const result = calculateScore(password);

  // 3. Update strength meter & breakdown
  updateStrengthMeter(result.score, result.entropy);
  updateScoreBreakdown(result);

  // 4. Crack time
  updateCrackTime(result.entropy);

  // 5. Warnings
  updateWarnings(result.warnings);

  // 6. Smart Suggestions
  updateSuggestions(password, result);

  // 7. Show panels
  showPanel(strengthPanel);
  showPanel(gamificationBar);
  showPanel(mfaPanel);

  // 8. Attack simulation (all modes)
  runAttackSimulation(password, result.score);

  // 9. Breach check (debounced)
  clearTimeout(breachCheckTimer);
  breachCheckTimer = setTimeout(() => {
    checkBreach(password);
  }, 800);

  // 10. Gamification
  updateGamification(result.score, password);

  // 11. Analytics
  updateAnalytics(result.score, password.length);

  // 12. Micro-interactions
  applyMicroInteractions(result.score);
}

// ── Rule Checking (Policy-Aware) ──
function updateRules(pw) {
  const minLen = parseInt(policyMinLength.value, 10);
  const reqUpper = $('policy-require-upper').checked;
  const reqNumbers = $('policy-require-numbers').checked;
  const reqSpecial = $('policy-require-special').checked;

  const rules = [
    { id: 'rule-length', test: pw.length >= minLen, required: true },
    { id: 'rule-upper', test: /[A-Z]/.test(pw), required: reqUpper },
    { id: 'rule-number', test: /[0-9]/.test(pw), required: reqNumbers },
    { id: 'rule-special', test: /[^A-Za-z0-9]/.test(pw), required: reqSpecial },
  ];

  rules.forEach(rule => {
    const el = $(rule.id);
    const icon = el.querySelector('.rule-icon');
    el.classList.remove('passed', 'failed');
    if (rule.test) {
      el.classList.add('passed');
      icon.textContent = '✓';
    } else if (rule.required) {
      el.classList.add('failed');
      icon.textContent = '✗';
    } else {
      icon.textContent = '○';
    }
  });
}

// ── Score Calculation (Detailed Breakdown) ──
function calculateScore(pw) {
  const warnings = [];

  // --- Length Score (0-10) ---
  let lengthScore = 0;
  if (pw.length >= 8) lengthScore = 3;
  if (pw.length >= 10) lengthScore = 5;
  if (pw.length >= 12) lengthScore = 7;
  if (pw.length >= 16) lengthScore = 9;
  if (pw.length >= 20) lengthScore = 10;

  // --- Complexity Score (0-10) ---
  let complexityScore = 0;
  const hasLower = /[a-z]/.test(pw);
  const hasUpper = /[A-Z]/.test(pw);
  const hasNumber = /[0-9]/.test(pw);
  const hasSpecial = /[^A-Za-z0-9]/.test(pw);
  const diversity = [hasLower, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
  complexityScore = Math.min(diversity * 2.5, 10);

  // Unique character bonus
  const uniqueChars = new Set(pw.toLowerCase()).size;
  const uniqueRatio = uniqueChars / pw.length;
  if (uniqueRatio > 0.8) complexityScore = Math.min(complexityScore + 1, 10);

  // --- Pattern Score (0-10) — starts at 10, penalties reduce ---
  let patternScore = 10;
  let patternPenalties = [];

  // Common password detection
  const pwLower = pw.toLowerCase();
  const deleetedPw = deleet(pwLower);

  if (COMMON_PASSWORDS.includes(pwLower)) {
    patternScore -= 8;
    patternPenalties.push('common_exact');
    warnings.push('❌ This password is too common and easily guessable');
  } else if (COMMON_PASSWORDS.includes(deleetedPw)) {
    patternScore -= 6;
    patternPenalties.push('common_leet');
    warnings.push('This is a leet-speak variation of a common password (e.g., P@ssw0rd)');
  } else {
    for (const common of COMMON_PASSWORDS) {
      if (pwLower.includes(common) && common.length >= 4) {
        patternScore -= 3;
        warnings.push(`Contains common word "${common}"`);
        break;
      }
    }
  }

  // Repeated characters
  const repeats = pw.match(/(.)(\1{2,})/g);
  if (repeats) {
    patternScore -= Math.min(repeats.length * 2, 4);
    warnings.push('Contains repeated characters (e.g., "aaa")');
  }

  // Sequential characters
  if (hasSequence(pw)) {
    patternScore -= 3;
    warnings.push('Contains sequential characters (e.g., "1234", "abcd")');
  }

  // Keyboard patterns
  for (const seq of KEYBOARD_SEQUENCES) {
    if (pwLower.includes(seq)) {
      patternScore -= 3;
      warnings.push('Contains a keyboard pattern (e.g., "qwerty")');
      break;
    }
  }

  // Keyboard row walking
  if (isKeyboardWalk(pwLower)) {
    patternScore -= 2;
    if (!warnings.some(w => w.includes('keyboard'))) {
      warnings.push('Contains a keyboard walk pattern');
    }
  }

  // L33t pattern detection
  if (isLeetSpeak(pw) && !patternPenalties.includes('common_leet')) {
    const decoded = deleet(pwLower);
    if (decoded !== pwLower) {
      // Check if the decoded version is a word
      for (const common of COMMON_PASSWORDS) {
        if (decoded.includes(common) && common.length >= 4) {
          patternScore -= 2;
          warnings.push('Contains leet-speak substitutions of common words');
          break;
        }
      }
    }
  }

  // All same character type
  if (/^[a-z]+$/.test(pw) || /^[A-Z]+$/.test(pw) || /^[0-9]+$/.test(pw)) {
    patternScore -= 3;
    warnings.push('Uses only one character type');
  }

  patternScore = Math.max(0, patternScore);

  // --- Total Score ---
  // Length: 30%, Complexity: 25%, Pattern: 45% (patterns are most critical)
  let totalScore = Math.round((lengthScore * 3) + (complexityScore * 2.5) + (patternScore * 4.5));
  totalScore = Math.max(0, Math.min(100, totalScore));

  // --- Entropy ---
  let charsetSize = 0;
  if (hasLower) charsetSize += 26;
  if (hasUpper) charsetSize += 26;
  if (hasNumber) charsetSize += 10;
  if (hasSpecial) charsetSize += 33;
  const entropy = Math.round(pw.length * Math.log2(Math.max(charsetSize, 1)));

  return {
    score: totalScore,
    lengthScore: Math.round(lengthScore),
    complexityScore: Math.round(complexityScore),
    patternScore: Math.round(patternScore),
    warnings,
    entropy,
    hasLower, hasUpper, hasNumber, hasSpecial
  };
}

// ── Advanced Pattern Detection ──
function hasSequence(pw) {
  const lower = pw.toLowerCase();
  for (let i = 0; i < lower.length - 2; i++) {
    const c1 = lower.charCodeAt(i);
    const c2 = lower.charCodeAt(i + 1);
    const c3 = lower.charCodeAt(i + 2);
    if (c2 - c1 === 1 && c3 - c2 === 1) return true;
    if (c1 - c2 === 1 && c2 - c3 === 1) return true;
  }
  return false;
}

function isKeyboardWalk(pw) {
  if (pw.length < 4) return false;
  let consecutive = 0;
  for (let i = 0; i < pw.length - 1; i++) {
    let adjacent = false;
    for (const row of KEYBOARD_ROWS) {
      const idx1 = row.indexOf(pw[i]);
      const idx2 = row.indexOf(pw[i + 1]);
      if (idx1 !== -1 && idx2 !== -1 && Math.abs(idx1 - idx2) === 1) {
        adjacent = true;
        break;
      }
    }
    if (adjacent) {
      consecutive++;
      if (consecutive >= 3) return true;
    } else {
      consecutive = 0;
    }
  }
  return false;
}

function isLeetSpeak(pw) {
  const leetChars = Object.keys(LEET_MAP);
  let leetCount = 0;
  for (const ch of pw) {
    if (leetChars.includes(ch)) leetCount++;
  }
  return leetCount >= 2 && leetCount < pw.length;
}

function deleet(str) {
  return str.split('').map(c => LEET_MAP[c] || c).join('');
}

// ── Score Breakdown Update ──
function updateScoreBreakdown(result) {
  const { lengthScore, complexityScore, patternScore, score } = result;

  $('length-score-val').textContent = `${lengthScore}/10`;
  $('length-score-fill').style.width = (lengthScore * 10) + '%';

  $('complexity-score-val').textContent = `${complexityScore}/10`;
  $('complexity-score-fill').style.width = (complexityScore * 10) + '%';

  $('pattern-score-val').textContent = `${patternScore}/10`;
  $('pattern-score-fill').style.width = (patternScore * 10) + '%';

  $('total-score-val').textContent = `${score}/100`;
  $('total-score-fill').style.width = score + '%';

  // Color the fills based on value
  const colorFill = (id, val, max) => {
    const pct = val / max;
    const el = $(id);
    if (pct < 0.4) el.style.background = 'var(--error)';
    else if (pct < 0.7) el.style.background = 'var(--warning)';
    else el.style.background = 'var(--success)';
  };

  colorFill('length-score-fill', lengthScore, 10);
  colorFill('complexity-score-fill', complexityScore, 10);
  colorFill('pattern-score-fill', patternScore, 10);
}

// ── Strength Meter Update ──
function updateStrengthMeter(score, entropy) {
  let level, label;
  if (score <= 40) {
    level = 'weak';
    label = 'Weak';
  } else if (score <= 70) {
    level = 'medium';
    label = 'Medium';
  } else {
    level = 'strong';
    label = 'Strong';
  }

  meterFill.style.width = score + '%';
  meterFill.className = 'meter-fill ' + level;

  strengthLabel.textContent = label;
  strengthLabel.className = 'strength-badge ' + level;

  scoreValue.textContent = score;
  entropyValue.textContent = entropy;

  if (level === 'strong') {
    strengthPanel.classList.add('glow-strong');
  } else {
    strengthPanel.classList.remove('glow-strong');
  }

  const colors = { weak: 'var(--error)', medium: 'var(--warning)', strong: 'var(--success)' };
  scoreValue.style.color = colors[level];
}

// ── Crack Time Estimation ──
function updateCrackTime(entropy) {
  const guessesPerSec = 10_000_000_000;
  const totalGuesses = Math.pow(2, entropy);
  const seconds = totalGuesses / guessesPerSec;

  let display, color;
  if (seconds < 1) { display = 'Instant'; color = 'var(--error)'; }
  else if (seconds < 60) { display = Math.round(seconds) + 's'; color = 'var(--error)'; }
  else if (seconds < 3600) { display = Math.round(seconds / 60) + ' min'; color = 'var(--error)'; }
  else if (seconds < 86400) { display = Math.round(seconds / 3600) + ' hrs'; color = 'var(--warning)'; }
  else if (seconds < 31536000) { display = Math.round(seconds / 86400) + ' days'; color = 'var(--warning)'; }
  else if (seconds < 31536000 * 100) { display = Math.round(seconds / 31536000) + ' yrs'; color = 'var(--success)'; }
  else if (seconds < 31536000 * 1000000) { display = Math.round(seconds / 31536000).toLocaleString() + ' yrs'; color = 'var(--success)'; }
  else { display = '∞'; color = 'var(--success)'; }

  crackTimeValue.textContent = display;
  crackTimeValue.style.color = color;

  return { seconds, display };
}

// ── Smart Suggestions ──
function updateSuggestions(password, result) {
  const suggestions = [];

  if (password.length < 12) {
    suggestions.push('Increase length to 12+ characters for significantly better security');
  }
  if (password.length < 16 && password.length >= 12) {
    suggestions.push('Try extending to 16+ characters for maximum protection');
  }
  if (!result.hasUpper) {
    suggestions.push('Add uppercase letters (A-Z) to increase complexity');
  }
  if (!result.hasNumber) {
    suggestions.push('Include numbers (0-9) to strengthen your password');
  }
  if (!result.hasSpecial) {
    suggestions.push('Add a special character like @, #, $, or ! for extra security');
  }
  if (!result.hasLower) {
    suggestions.push('Include lowercase letters for better character diversity');
  }
  if (result.warnings.some(w => w.includes('common'))) {
    suggestions.push('Avoid common words like "password", "admin", or "login"');
  }
  if (result.warnings.some(w => w.includes('sequential'))) {
    suggestions.push('Avoid sequences like "1234" or "abcd" — they\'re easy to guess');
  }
  if (result.warnings.some(w => w.includes('repeated'))) {
    suggestions.push('Remove repeated characters — use more variety');
  }
  if (result.warnings.some(w => w.includes('keyboard'))) {
    suggestions.push('Avoid keyboard patterns like "qwerty" or "asdf"');
  }
  if (result.warnings.some(w => w.includes('leet'))) {
    suggestions.push('Simple letter substitutions (@ for a, 0 for o) are easily detected');
  }
  if (result.score >= 70 && result.score < 90) {
    suggestions.push('Almost there! Add a few more unique characters to reach maximum strength');
  }
  if (result.score >= 90) {
    suggestions.push('✅ Excellent password! Consider using a password manager to store it safely');
  }

  if (suggestions.length === 0) {
    hidePanel(suggestionsPanel);
    return;
  }

  suggestionsList.innerHTML = suggestions.map(s => `<li>${s}</li>`).join('');
  showPanel(suggestionsPanel);
}

// ── Warnings ──
function updateWarnings(warnings) {
  if (warnings.length === 0) {
    hidePanel(warningsPanel);
    return;
  }
  warningsList.innerHTML = warnings.map(w => `<li>${w}</li>`).join('');
  showPanel(warningsPanel);
}

// ── Attack Simulation (Multi-Mode) ──
let attackTimeout;
let currentAttackMode = 'brute';

// Attack mode buttons
document.querySelectorAll('.attack-mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.attack-mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentAttackMode = btn.dataset.mode;
    if (passwordInput.value.length > 0) {
      const result = calculateScore(passwordInput.value);
      runAttackSimulation(passwordInput.value, result.score);
    }
  });
});

function runAttackSimulation(password, score) {
  clearTimeout(attackTimeout);
  showPanel(attackPanel);

  const entropy = calculateEntropy(password);
  const guessesPerSec = 10_000_000_000;

  // Calculate times for each attack mode
  const bruteSeconds = Math.pow(2, entropy) / guessesPerSec;
  const pwLower = password.toLowerCase();
  const deleetedPw = deleet(pwLower);
  const isDictMatch = COMMON_PASSWORDS.includes(pwLower) || COMMON_PASSWORDS.includes(deleetedPw);
  const dictSeconds = isDictMatch ? 0.001 : bruteSeconds * 0.1;
  const hybridSeconds = isDictMatch ? 0.01 : bruteSeconds * 0.01;

  // Update estimates
  const estimatesEl = $('attack-estimates');
  estimatesEl.innerHTML = `
    <div class="attack-estimate-item">
      <div class="estimate-label">Brute Force</div>
      <div class="estimate-value" style="color:${getTimeColor(bruteSeconds)}">${formatTime(bruteSeconds)}</div>
    </div>
    <div class="attack-estimate-item">
      <div class="estimate-label">Dictionary</div>
      <div class="estimate-value" style="color:${getTimeColor(dictSeconds)}">${isDictMatch ? '< 1 sec' : formatTime(dictSeconds)}</div>
    </div>
    <div class="attack-estimate-item">
      <div class="estimate-label">Hybrid</div>
      <div class="estimate-value" style="color:${getTimeColor(hybridSeconds)}">${formatTime(hybridSeconds)}</div>
    </div>
  `;

  // Run terminal simulation for selected mode
  runTerminalSim(password, score, currentAttackMode, isDictMatch);
}

function calculateEntropy(pw) {
  let charsetSize = 0;
  if (/[a-z]/.test(pw)) charsetSize += 26;
  if (/[A-Z]/.test(pw)) charsetSize += 26;
  if (/[0-9]/.test(pw)) charsetSize += 10;
  if (/[^A-Za-z0-9]/.test(pw)) charsetSize += 33;
  return pw.length * Math.log2(Math.max(charsetSize, 1));
}

function formatTime(seconds) {
  if (seconds < 0.001) return 'Instant';
  if (seconds < 1) return '< 1 sec';
  if (seconds < 60) return Math.round(seconds) + 's';
  if (seconds < 3600) return Math.round(seconds / 60) + ' min';
  if (seconds < 86400) return Math.round(seconds / 3600) + ' hrs';
  if (seconds < 31536000) return Math.round(seconds / 86400) + ' days';
  if (seconds < 31536000 * 1000) return Math.round(seconds / 31536000).toLocaleString() + ' yrs';
  if (seconds < 31536000 * 1e9) return Math.round(seconds / (31536000 * 1e6)).toLocaleString() + 'M yrs';
  return '∞';
}

function getTimeColor(seconds) {
  if (seconds < 3600) return 'var(--error)';
  if (seconds < 31536000) return 'var(--warning)';
  return 'var(--success)';
}

function runTerminalSim(password, score, mode, isDictMatch) {
  clearTimeout(attackTimeout);
  terminalOutput.innerHTML = '';
  attackResult.className = 'attack-result';
  attackResult.style.display = 'none';

  const pwLower = password.toLowerCase();
  const attempts = [];

  if (mode === 'dictionary' || mode === 'hybrid') {
    const attackWords = ['password123', 'qwerty', 'admin', 'letmein', '12345678', 'iloveyou', 'welcome'];
    for (const word of attackWords) {
      if (word === pwLower) {
        attempts.push({ word, found: true });
        break;
      }
      attempts.push({ word, found: false });
    }
  }

  if (mode === 'brute') {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 5; i++) {
      let attempt = '';
      for (let j = 0; j < Math.min(password.length, 6); j++) {
        attempt += chars[Math.floor(Math.random() * chars.length)];
      }
      attempts.push({ word: attempt, found: false });
    }
  }

  if (mode === 'hybrid') {
    const hybridWords = ['password!', 'Admin123', 'letmein!', password.substring(0, 3) + '***'];
    hybridWords.forEach(w => {
      attempts.push({ word: w, found: w.toLowerCase() === pwLower });
    });
  }

  // Mode headers
  const modeNames = { brute: 'brute-force', dictionary: 'dictionary', hybrid: 'hybrid' };
  const header = document.createElement('div');
  header.className = 'line line-info';
  header.textContent = `$ ./attack_sim.sh --mode=${modeNames[mode]} --target=*****`;
  terminalOutput.appendChild(header);

  let lineIndex = 0;
  function addLine() {
    if (lineIndex >= attempts.length) {
      setTimeout(() => {
        if (isDictMatch && mode !== 'brute') {
          attackResult.textContent = '⚠ Password found in attack simulation! It can be cracked instantly.';
          attackResult.className = 'attack-result instant';
        } else if (score <= 40) {
          attackResult.textContent = '⚠ Password is weak and vulnerable to automated attacks.';
          attackResult.className = 'attack-result instant';
        } else {
          attackResult.textContent = '✓ Password survived the attack simulation.';
          attackResult.className = 'attack-result safe';
        }
      }, 200);
      return;
    }

    const attempt = attempts[lineIndex];
    const line = document.createElement('div');
    line.className = 'line';

    if (attempt.found) {
      line.classList.add('line-fail');
      line.textContent = `$ trying "${attempt.word}" ... ✗ MATCH FOUND`;
    } else {
      line.classList.add('line-success');
      line.textContent = `$ trying "${attempt.word}" ... ✗ no match`;
    }

    terminalOutput.appendChild(line);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;

    lineIndex++;
    attackTimeout = setTimeout(addLine, 200);
  }

  attackTimeout = setTimeout(addLine, 400);
}

// ── Breach Check (HIBP k-anonymity) ──
async function checkBreach(password) {
  showPanel(breachPanel);
  breachPanel.className = 'card breach-card visible';
  breachContent.innerHTML = `
    <div class="breach-loading">
      <div class="breach-spinner"></div>
      Checking against known data breaches...
    </div>
  `;

  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-1', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();

    const prefix = hashHex.substring(0, 5);
    const suffix = hashHex.substring(5);

    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
    if (!response.ok) throw new Error('API Error');

    const text = await response.text();
    const lines = text.split('\n');
    let found = false;
    let count = 0;

    for (const line of lines) {
      const [hashSuffix, freq] = line.split(':');
      if (hashSuffix.trim() === suffix) {
        found = true;
        count = parseInt(freq.trim(), 10);
        break;
      }
    }

    if (found) {
      breachPanel.classList.add('breach-found');
      breachPanel.classList.remove('breach-safe');
      breachContent.innerHTML = `
        <div class="breach-content-inner">
          <span class="breach-icon">⚠️</span>
          <div class="breach-text">
            <h4>This password has appeared in data breaches</h4>
            <p>Found ${count.toLocaleString()} times in known data breaches. You should change this password immediately and avoid using it on any account.</p>
          </div>
        </div>
      `;
    } else {
      breachPanel.classList.add('breach-safe');
      breachPanel.classList.remove('breach-found');
      breachContent.innerHTML = `
        <div class="breach-content-inner">
          <span class="breach-icon">✅</span>
          <div class="breach-text">
            <h4>No breaches found</h4>
            <p>This password was not found in any known data breaches. However, this doesn't guarantee absolute safety — always use unique passwords.</p>
          </div>
        </div>
      `;
    }
  } catch (err) {
    breachPanel.classList.remove('breach-found', 'breach-safe');
    breachContent.innerHTML = `
      <div class="breach-content-inner">
        <span class="breach-icon">ℹ️</span>
        <div class="breach-text">
          <h4>Breach check unavailable</h4>
          <p>Could not reach the breach database. This may be due to network restrictions. Your password was NOT sent — only a partial hash prefix was used.</p>
        </div>
      </div>
    `;
  }
}

// ── Gamification ──
function updateGamification(score, password) {
  const circle = $('gamification-circle');
  const scoreEl = $('gamification-score');
  const levelEl = $('gamification-level');
  const descEl = $('gamification-desc');
  const badgesEl = $('gamification-badges');

  // Animate score ring
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (score / 100) * circumference;
  circle.style.strokeDashoffset = offset;

  // Color
  let ringColor;
  if (score <= 40) ringColor = 'var(--error)';
  else if (score <= 70) ringColor = 'var(--warning)';
  else ringColor = 'var(--success)';
  circle.style.stroke = ringColor;

  // Animate score number
  animateNumber(scoreEl, score);

  // Level
  const levels = [
    { min: 0, icon: '🔰', text: 'Beginner', desc: 'Your password needs significant improvement.' },
    { min: 20, icon: '🛡️', text: 'Novice', desc: 'Basic protection, but still vulnerable to attacks.' },
    { min: 40, icon: '⚔️', text: 'Defender', desc: 'Decent password, but room for improvement.' },
    { min: 60, icon: '🏰', text: 'Guardian', desc: 'Good password! Getting close to excellent.' },
    { min: 80, icon: '🔐', text: 'Security Pro', desc: 'Excellent password! Very resistant to attacks.' },
    { min: 95, icon: '👑', text: 'Cyber Legend', desc: 'Outstanding! This password is a fortress.' },
  ];

  const level = [...levels].reverse().find(l => score >= l.min);
  levelEl.innerHTML = `<span class="level-icon">${level.icon}</span><span class="level-text">${level.text}</span>`;
  descEl.textContent = level.desc;

  // Badges
  const badges = [];
  if (password.length >= 12) badges.push({ label: '12+ chars', earned: true });
  if (password.length >= 20) badges.push({ label: '20+ chars', earned: true });
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) badges.push({ label: 'Mixed Case', earned: true });
  if (/[0-9]/.test(password)) badges.push({ label: 'Has Numbers', earned: true });
  if (/[^A-Za-z0-9]/.test(password)) badges.push({ label: 'Has Symbols', earned: true });
  if (score >= 80) badges.push({ label: 'Strong! 💪', earned: true });
  if (score >= 95) badges.push({ label: 'Legendary! 👑', earned: true });

  badgesEl.innerHTML = badges.map(b =>
    `<span class="gamification-badge-item ${b.earned ? 'earned' : ''}">${b.label}</span>`
  ).join('');
}

function animateNumber(el, target) {
  const start = parseInt(el.textContent) || 0;
  const duration = 600;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + (target - start) * eased);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ── Micro-Interactions ──
function applyMicroInteractions(score) {
  // Shake on weak
  if (score <= 25) {
    passwordInput.classList.add('input-shake');
    setTimeout(() => passwordInput.classList.remove('input-shake'), 500);
  }
}

// ── Analytics Dashboard ──
function updateAnalytics(score, length) {
  sessionAnalytics.totalChecks++;
  sessionAnalytics.scores.push(score);
  sessionAnalytics.lengths.push(length);

  if (score <= 40) sessionAnalytics.weakCount++;
  else if (score <= 70) sessionAnalytics.mediumCount++;
  else sessionAnalytics.strongCount++;

  // Update stat cards
  $('stat-total-checks').textContent = sessionAnalytics.totalChecks;

  const avgScore = Math.round(sessionAnalytics.scores.reduce((a, b) => a + b, 0) / sessionAnalytics.scores.length);
  $('stat-avg-score').textContent = avgScore + '/100';

  const weakPct = Math.round((sessionAnalytics.weakCount / sessionAnalytics.totalChecks) * 100);
  $('stat-weak-pct').textContent = weakPct + '%';

  const avgLen = Math.round(sessionAnalytics.lengths.reduce((a, b) => a + b, 0) / sessionAnalytics.lengths.length);
  $('stat-avg-length').textContent = avgLen;

  // Update chart bars
  const total = sessionAnalytics.totalChecks;
  const weakH = (sessionAnalytics.weakCount / total) * 100;
  const medH = (sessionAnalytics.mediumCount / total) * 100;
  const strongH = (sessionAnalytics.strongCount / total) * 100;

  $('chart-bar-weak').style.height = Math.max(weakH, 4) + '%';
  $('chart-bar-medium').style.height = Math.max(medH, 4) + '%';
  $('chart-bar-strong').style.height = Math.max(strongH, 4) + '%';
}

// ── Password Generator ──
function generatePassword() {
  const length = parseInt(genLength.value, 10);
  const useUpper = $('gen-upper').checked;
  const useLower = $('gen-lower').checked;
  const useNumbers = $('gen-numbers').checked;
  const useSymbols = $('gen-symbols').checked;

  let charset = '';
  if (useLower) charset += 'abcdefghijklmnopqrstuvwxyz';
  if (useUpper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (useNumbers) charset += '0123456789';
  if (useSymbols) charset += '!@#$%^&*()-_=+[]{}|;:,.<>?';

  if (charset.length === 0) {
    charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  }

  const array = new Uint32Array(length);
  crypto.getRandomValues(array);

  let password = '';
  for (let i = 0; i < length; i++) {
    password += charset[array[i] % charset.length];
  }

  generatedPassword.textContent = password;
  updateGenStrength(password);
}

function updateGenStrength(password) {
  const result = calculateScore(password);
  const dots = document.querySelectorAll('.gen-dot');
  const textEl = $('gen-strength-text');

  dots.forEach(d => d.className = 'gen-dot');

  let activeDots, cls, label;
  if (result.score <= 25) { activeDots = 1; cls = 'active-weak'; label = 'Weak'; }
  else if (result.score <= 40) { activeDots = 2; cls = 'active-weak'; label = 'Fair'; }
  else if (result.score <= 60) { activeDots = 3; cls = 'active-medium'; label = 'Good'; }
  else if (result.score <= 80) { activeDots = 4; cls = 'active-strong'; label = 'Strong'; }
  else { activeDots = 5; cls = 'active-strong'; label = 'Excellent'; }

  for (let i = 0; i < activeDots; i++) {
    dots[i].classList.add(cls);
  }
  textEl.textContent = label + ' (' + result.score + '/100)';
}

generateBtn.addEventListener('click', generatePassword);

genLength.addEventListener('input', () => {
  genLengthVal.textContent = genLength.value;
});

// Copy to clipboard
copyBtn.addEventListener('click', async () => {
  const text = generatedPassword.textContent;
  if (text && text !== 'Click generate to create a password') {
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.classList.add('copied');
      copyBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`;
      setTimeout(() => {
        copyBtn.classList.remove('copied');
        copyBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
      }, 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  }
});

// ── Interactive Learning Mode ──
const learningInput = $('learning-input');
const learningToggleVis = $('learning-toggle-vis');
const learningMeterFill = $('learning-meter-fill');
const learningTips = $('learning-tips');
let learningVisible = false;

learningToggleVis.addEventListener('click', () => {
  learningVisible = !learningVisible;
  learningInput.type = learningVisible ? 'text' : 'password';
});

learningInput.addEventListener('input', () => {
  const pw = learningInput.value;
  if (pw.length === 0) {
    learningMeterFill.style.width = '0%';
    learningMeterFill.style.background = 'var(--accent)';
    learningTips.innerHTML = '<p class="learning-tip-placeholder">Type above to get real-time feedback</p>';
    resetLearningSteps();
    return;
  }

  const result = calculateScore(pw);
  learningMeterFill.style.width = result.score + '%';

  if (result.score <= 40) learningMeterFill.style.background = 'var(--error)';
  else if (result.score <= 70) learningMeterFill.style.background = 'var(--warning)';
  else learningMeterFill.style.background = 'var(--success)';

  // Generate tips
  const tips = [];

  if (pw.length < 8) tips.push({ text: '❌ Too short — need at least 8 characters', cls: 'tip-bad' });
  else tips.push({ text: `✅ Length: ${pw.length} characters`, cls: 'tip-good' });

  if (!/[A-Z]/.test(pw)) tips.push({ text: '💡 Add an uppercase letter', cls: 'tip-info' });
  else tips.push({ text: '✅ Has uppercase', cls: 'tip-good' });

  if (!/[0-9]/.test(pw)) tips.push({ text: '💡 Add a number', cls: 'tip-info' });
  else tips.push({ text: '✅ Has numbers', cls: 'tip-good' });

  if (!/[^A-Za-z0-9]/.test(pw)) tips.push({ text: '💡 Add a special character (!@#$)', cls: 'tip-info' });
  else tips.push({ text: '✅ Has special characters', cls: 'tip-good' });

  if (COMMON_PASSWORDS.includes(pw.toLowerCase())) {
    tips.push({ text: '❌ This is a common password — try something unique', cls: 'tip-bad' });
  }

  if (result.score >= 80) {
    tips.push({ text: '🎉 Great job! This is a strong password!', cls: 'tip-good' });
  }

  learningTips.innerHTML = tips.map(t => `<div class="learning-tip ${t.cls}">${t.text}</div>`).join('');

  // Update learning steps
  updateLearningSteps(result.score, pw);
});

function updateLearningSteps(score, pw) {
  const steps = document.querySelectorAll('.learning-step');

  steps.forEach(s => {
    s.classList.remove('active', 'completed');
  });

  if (score <= 25) {
    steps[0].classList.add('completed');
    steps[1].classList.add('active');
  } else if (score <= 50) {
    steps[0].classList.add('completed');
    steps[1].classList.add('completed');
    steps[2].classList.add('active');
  } else if (score < 80) {
    steps[0].classList.add('completed');
    steps[1].classList.add('completed');
    steps[2].classList.add('active');
  } else {
    steps.forEach(s => s.classList.add('completed'));
    steps[3].classList.remove('completed');
    steps[3].classList.add('completed');
  }
}

function resetLearningSteps() {
  const steps = document.querySelectorAll('.learning-step');
  steps.forEach(s => s.classList.remove('active', 'completed'));
  steps[0].classList.add('active');
}

// ── Panel Show/Hide ──
function showPanel(panel) {
  panel.classList.add('visible');
}

function hidePanel(panel) {
  panel.classList.remove('visible');
}

function hideAllPanels() {
  [strengthPanel, warningsPanel, breachPanel, attackPanel, suggestionsPanel, gamificationBar, mfaPanel].forEach(p => {
    hidePanel(p);
  });

  // Reset rules
  document.querySelectorAll('.rules-list li').forEach(li => {
    li.classList.remove('passed', 'failed');
    li.querySelector('.rule-icon').textContent = '○';
  });

  // Reset meter
  meterFill.style.width = '0%';
  meterFill.className = 'meter-fill';
  strengthLabel.textContent = 'Enter a password';
  strengthLabel.className = 'strength-badge';
  scoreValue.textContent = '0';
  scoreValue.style.color = '';
  crackTimeValue.textContent = '—';
  crackTimeValue.style.color = '';
  entropyValue.textContent = '0';

  strengthPanel.classList.remove('glow-strong');

  // Reset breakdown
  ['length-score-fill','complexity-score-fill','pattern-score-fill','total-score-fill'].forEach(id => {
    $(id).style.width = '0%';
  });
  $('length-score-val').textContent = '0/10';
  $('complexity-score-val').textContent = '0/10';
  $('pattern-score-val').textContent = '0/10';
  $('total-score-val').textContent = '0/100';

  // Clear breach
  breachPanel.classList.remove('breach-found', 'breach-safe');

  // Clear attack
  attackResult.className = 'attack-result';
  attackResult.style.display = 'none';
  terminalOutput.innerHTML = '';
  $('attack-estimates').innerHTML = '';
}

// ── Scroll Reveal ──
function initScrollReveal() {
  const elements = document.querySelectorAll('.edu-card, .feature-item, .about-card, .generator-card, .analytics-stat-card, .analytics-chart-card, .learning-card');
  elements.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  elements.forEach(el => observer.observe(el));
}

// ── Smooth Nav Background ──
function initNavScroll() {
  const nav = document.getElementById('main-nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      nav.style.boxShadow = 'var(--shadow-md)';
    } else {
      nav.style.boxShadow = 'none';
    }
  });
}

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initNavScroll();
  passwordInput.focus();
});
