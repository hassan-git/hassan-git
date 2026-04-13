// ===== ReclaimYou - Addiction Recovery Companion =====
// All data stored in localStorage for privacy

(function () {
  'use strict';

  // ===== Constants =====
  const STORAGE_KEY = 'reclaimyou_data';

  const SUGGESTED_HOBBIES = [
    { name: 'Reading', emoji: '\u{1F4DA}', category: 'mind' },
    { name: 'Running', emoji: '\u{1F3C3}', category: 'fitness' },
    { name: 'Drawing', emoji: '\u{1F3A8}', category: 'creative' },
    { name: 'Cooking', emoji: '\u{1F373}', category: 'life-skill' },
    { name: 'Meditation', emoji: '\u{1F9D8}', category: 'mind' },
    { name: 'Guitar', emoji: '\u{1F3B8}', category: 'creative' },
    { name: 'Gym', emoji: '\u{1F4AA}', category: 'fitness' },
    { name: 'Journaling', emoji: '\u{270D}\u{FE0F}', category: 'mind' },
    { name: 'Gardening', emoji: '\u{1F331}', category: 'life-skill' },
    { name: 'Photography', emoji: '\u{1F4F7}', category: 'creative' },
    { name: 'Cycling', emoji: '\u{1F6B4}', category: 'fitness' },
    { name: 'Chess', emoji: '\u{265E}', category: 'mind' },
    { name: 'Swimming', emoji: '\u{1F3CA}', category: 'fitness' },
    { name: 'Coding', emoji: '\u{1F4BB}', category: 'life-skill' },
    { name: 'Hiking', emoji: '\u{26F0}\u{FE0F}', category: 'fitness' },
    { name: 'Yoga', emoji: '\u{1F9D8}', category: 'fitness' },
    { name: 'Painting', emoji: '\u{1F58C}\u{FE0F}', category: 'creative' },
    { name: 'Boxing', emoji: '\u{1F94A}', category: 'fitness' },
    { name: 'Learning a Language', emoji: '\u{1F30D}', category: 'mind' },
    { name: 'Volunteering', emoji: '\u{1F91D}', category: 'life-skill' },
  ];

  const MOTIVATIONAL_MESSAGES = [
    "Every second counts. You're doing great.",
    "One day at a time. You've got this.",
    "Your strength is inspiring. Keep going.",
    "The person you're becoming is worth the struggle.",
    "Progress, not perfection.",
    "You are stronger than your cravings.",
    "Each day sober is a victory.",
    "Your future self will thank you.",
    "Recovery is not a race. Be patient with yourself.",
    "You are rewriting your story, one day at a time.",
  ];

  const URGE_MESSAGES = [
    "Stay strong. This urge will pass.",
    "Breathe deeply. You are in control.",
    "This feeling is temporary. Your progress is permanent.",
    "Close your eyes. Picture who you want to be.",
    "You've survived every urge before this one.",
    "The craving lasts minutes. Your pride lasts forever.",
    "Focus on your breathing. In... and out...",
    "Think about how far you've come.",
  ];

  // ===== State =====
  let state = loadState();
  let sobrietyInterval = null;
  let timerInterval = null;
  let timerRemaining = 0;
  let timerTotal = 0;

  // ===== State Management =====
  function getDefaultState() {
    return {
      user: null, // { name, addiction, sobrietyDate }
      points: 0,
      urgesResisted: 0,
      selectedHobbies: [], // array of hobby names
      customHobbies: [], // array of { name, emoji }
      friends: [], // array of { name, points, urges, days }
      timerMinutes: 5,
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...getDefaultState(), ...parsed };
      }
    } catch (e) {
      // corrupted data, start fresh
    }
    return getDefaultState();
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // ===== Navigation =====
  function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById('screen-' + screenId);
    if (screen) screen.classList.add('active');

    // Update active nav buttons across all navs
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.screen === screenId);
    });
  }

  function initNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        showScreen(btn.dataset.screen);
        if (btn.dataset.screen === 'dashboard') updateDashboard();
        if (btn.dataset.screen === 'hobbies') renderHobbies();
        if (btn.dataset.screen === 'leaderboard') renderLeaderboard();
        if (btn.dataset.screen === 'urge') resetUrgeScreen();
      });
    });
  }

  // ===== Onboarding =====
  function initOnboarding() {
    const form = document.getElementById('onboarding-form');
    const dateInput = document.getElementById('input-sobriety-date');

    // Default date to today
    dateInput.value = new Date().toISOString().split('T')[0];
    dateInput.max = new Date().toISOString().split('T')[0];

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('input-name').value.trim();
      const addiction = document.getElementById('input-addiction').value.trim();
      const date = dateInput.value;

      if (!name || !addiction || !date) return;

      state.user = { name, addiction, sobrietyDate: date };
      saveState();
      startApp();
    });
  }

  // ===== App Start =====
  function startApp() {
    showScreen('dashboard');
    updateDashboard();
    startSobrietyCounter();
    updateAllPointsBadges();
  }

  // ===== Dashboard =====
  function updateDashboard() {
    if (!state.user) return;

    document.getElementById('dashboard-name').textContent = state.user.name;
    document.getElementById('dashboard-addiction').textContent = state.user.addiction;

    updateSobrietyDisplay();

    document.getElementById('stat-urges').textContent = state.urgesResisted;
    document.getElementById('stat-hobbies').textContent = state.selectedHobbies.length;
    document.getElementById('stat-points').textContent = state.points;

    // Motivational message
    const msgIndex = Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length);
    document.getElementById('sobriety-message').textContent = MOTIVATIONAL_MESSAGES[msgIndex];

    // Hobby preview
    renderHobbyPreview();
    updateAllPointsBadges();
  }

  function updateSobrietyDisplay() {
    const start = new Date(state.user.sobrietyDate);
    const now = new Date();
    const diff = now - start;

    if (diff < 0) {
      document.getElementById('sobriety-days').textContent = '0';
      document.getElementById('sobriety-hours').textContent = '0';
      document.getElementById('sobriety-minutes').textContent = '0';
      document.getElementById('sobriety-seconds').textContent = '0';
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    document.getElementById('sobriety-days').textContent = days;
    document.getElementById('sobriety-hours').textContent = hours;
    document.getElementById('sobriety-minutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('sobriety-seconds').textContent = String(seconds).padStart(2, '0');
  }

  function startSobrietyCounter() {
    if (sobrietyInterval) clearInterval(sobrietyInterval);
    sobrietyInterval = setInterval(updateSobrietyDisplay, 1000);
  }

  function renderHobbyPreview() {
    const container = document.getElementById('hobby-preview-list');
    if (state.selectedHobbies.length === 0) {
      container.innerHTML = '<span class="hobby-chip empty">Pick hobbies from the Hobbies tab</span>';
      return;
    }

    container.innerHTML = state.selectedHobbies.map(name => {
      const hobby = findHobby(name);
      const emoji = hobby ? hobby.emoji : '\u{2B50}';
      return '<span class="hobby-chip">' + emoji + ' ' + escapeHtml(name) + '</span>';
    }).join('');
  }

  // ===== Hobbies =====
  function renderHobbies() {
    renderSuggestedHobbies();
    renderMyHobbies();
  }

  function renderSuggestedHobbies() {
    const container = document.getElementById('suggested-hobbies');
    container.innerHTML = SUGGESTED_HOBBIES.map(hobby => {
      const isSelected = state.selectedHobbies.includes(hobby.name);
      return buildHobbyCard(hobby.name, hobby.emoji, isSelected, false);
    }).join('');

    container.querySelectorAll('.hobby-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('hobby-remove')) return;
        toggleHobby(card.dataset.name);
      });
    });
  }

  function renderMyHobbies() {
    const container = document.getElementById('my-hobbies');
    if (state.customHobbies.length === 0) {
      container.innerHTML = '<p style="color: var(--text-dim); font-size: 0.85rem; grid-column: 1/-1;">Add your own hobbies above!</p>';
      return;
    }

    container.innerHTML = state.customHobbies.map(hobby => {
      const isSelected = state.selectedHobbies.includes(hobby.name);
      return buildHobbyCard(hobby.name, hobby.emoji, isSelected, true);
    }).join('');

    container.querySelectorAll('.hobby-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('hobby-remove')) {
          removeCustomHobby(card.dataset.name);
          return;
        }
        toggleHobby(card.dataset.name);
      });
    });
  }

  function buildHobbyCard(name, emoji, isSelected, isCustom) {
    const xp = isSelected ? 'Active' : 'Tap to add';
    const removeBtn = isCustom
      ? '<button class="hobby-remove" title="Remove">\u00D7</button>'
      : '';
    return '<div class="hobby-card' + (isSelected ? ' selected' : '') + '" data-name="' + escapeHtml(name) + '">'
      + removeBtn
      + '<span class="hobby-emoji">' + emoji + '</span>'
      + '<span class="hobby-name">' + escapeHtml(name) + '</span>'
      + '<span class="hobby-xp">' + xp + '</span>'
      + '<span class="hobby-check">' + (isSelected ? '\u2713' : '') + '</span>'
      + '</div>';
  }

  function toggleHobby(name) {
    const index = state.selectedHobbies.indexOf(name);
    if (index >= 0) {
      state.selectedHobbies.splice(index, 1);
    } else {
      state.selectedHobbies.push(name);
      showPointsPopup('+5');
      state.points += 5;
    }
    saveState();
    renderHobbies();
    updateAllPointsBadges();
  }

  function addCustomHobby(name) {
    name = name.trim();
    if (!name) return;

    // Check duplicates
    const allNames = SUGGESTED_HOBBIES.map(h => h.name.toLowerCase())
      .concat(state.customHobbies.map(h => h.name.toLowerCase()));
    if (allNames.includes(name.toLowerCase())) return;

    state.customHobbies.push({ name: name, emoji: '\u{2B50}' });
    state.selectedHobbies.push(name);
    state.points += 5;
    saveState();
    renderHobbies();
    updateAllPointsBadges();
    showPointsPopup('+5');
  }

  function removeCustomHobby(name) {
    state.customHobbies = state.customHobbies.filter(h => h.name !== name);
    state.selectedHobbies = state.selectedHobbies.filter(n => n !== name);
    saveState();
    renderHobbies();
  }

  function findHobby(name) {
    const suggested = SUGGESTED_HOBBIES.find(h => h.name === name);
    if (suggested) return suggested;
    return state.customHobbies.find(h => h.name === name);
  }

  function initHobbies() {
    document.getElementById('btn-add-hobby').addEventListener('click', () => {
      const input = document.getElementById('input-custom-hobby');
      addCustomHobby(input.value);
      input.value = '';
    });

    document.getElementById('input-custom-hobby').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const input = document.getElementById('input-custom-hobby');
        addCustomHobby(input.value);
        input.value = '';
      }
    });
  }

  // ===== Urge Relief =====
  function initUrge() {
    const timerInput = document.getElementById('timer-duration');
    timerInput.value = state.timerMinutes;

    document.getElementById('timer-minus').addEventListener('click', () => {
      let val = parseInt(timerInput.value) || 5;
      val = Math.max(1, val - 1);
      timerInput.value = val;
      state.timerMinutes = val;
      saveState();
    });

    document.getElementById('timer-plus').addEventListener('click', () => {
      let val = parseInt(timerInput.value) || 5;
      val = Math.min(120, val + 1);
      timerInput.value = val;
      state.timerMinutes = val;
      saveState();
    });

    timerInput.addEventListener('change', () => {
      let val = parseInt(timerInput.value) || 5;
      val = Math.max(1, Math.min(120, val));
      timerInput.value = val;
      state.timerMinutes = val;
      saveState();
    });

    document.getElementById('btn-urge').addEventListener('click', startUrgeTimer);
    document.getElementById('btn-cancel-timer').addEventListener('click', cancelUrgeTimer);
    document.getElementById('btn-urge-reset').addEventListener('click', resetUrgeScreen);
  }

  function startUrgeTimer() {
    const minutes = state.timerMinutes;
    timerTotal = minutes * 60;
    timerRemaining = timerTotal;

    // Hide intro + button, show timer
    document.getElementById('urge-intro').classList.add('hidden');
    document.querySelector('.urge-button-container').classList.add('hidden');
    document.getElementById('timer-display').classList.remove('hidden');
    document.getElementById('urge-complete').classList.add('hidden');

    // Set random urge message
    const msg = URGE_MESSAGES[Math.floor(Math.random() * URGE_MESSAGES.length)];
    document.getElementById('timer-message').textContent = msg;

    // Suggest a hobby during the urge
    suggestHobbyDuringUrge();

    updateTimerDisplay();

    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      timerRemaining--;
      updateTimerDisplay();

      if (timerRemaining <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        completeUrge();
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    const mins = Math.floor(timerRemaining / 60);
    const secs = timerRemaining % 60;
    document.getElementById('timer-text').textContent =
      String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');

    // Update progress ring
    const circumference = 2 * Math.PI * 90; // r=90
    const progress = timerRemaining / timerTotal;
    const offset = circumference * (1 - progress);
    document.getElementById('timer-progress').style.strokeDashoffset = offset;
  }

  function suggestHobbyDuringUrge() {
    const el = document.getElementById('suggested-hobby-during-urge');
    const suggestion = document.getElementById('timer-hobby-suggestion');

    if (state.selectedHobbies.length > 0) {
      const random = state.selectedHobbies[Math.floor(Math.random() * state.selectedHobbies.length)];
      const hobby = findHobby(random);
      el.textContent = (hobby ? hobby.emoji + ' ' : '') + random;
      suggestion.classList.remove('hidden');
    } else {
      suggestion.classList.add('hidden');
    }
  }

  function completeUrge() {
    // Calculate points based on timer length
    const basePoints = 10;
    const bonusPoints = Math.floor(state.timerMinutes / 5) * 5;
    const totalPointsEarned = basePoints + bonusPoints;

    state.urgesResisted++;
    state.points += totalPointsEarned;
    saveState();

    document.getElementById('timer-display').classList.add('hidden');
    document.getElementById('urge-complete').classList.remove('hidden');
    document.getElementById('points-earned').textContent = '+' + totalPointsEarned + ' points';

    updateAllPointsBadges();
    showPointsPopup('+' + totalPointsEarned);
  }

  function cancelUrgeTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    resetUrgeScreen();
  }

  function resetUrgeScreen() {
    document.getElementById('urge-intro').classList.remove('hidden');
    document.querySelector('.urge-button-container').classList.remove('hidden');
    document.getElementById('timer-display').classList.add('hidden');
    document.getElementById('urge-complete').classList.add('hidden');

    // Reset timer input
    document.getElementById('timer-duration').value = state.timerMinutes;
  }

  // ===== Leaderboard =====
  function initLeaderboard() {
    document.getElementById('btn-add-friend').addEventListener('click', () => {
      const input = document.getElementById('input-friend-name');
      addFriend(input.value);
      input.value = '';
    });

    document.getElementById('input-friend-name').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const input = document.getElementById('input-friend-name');
        addFriend(input.value);
        input.value = '';
      }
    });
  }

  function addFriend(name) {
    name = name.trim();
    if (!name) return;
    if (name.toLowerCase() === state.user.name.toLowerCase()) return;
    if (state.friends.some(f => f.name.toLowerCase() === name.toLowerCase())) return;

    state.friends.push({
      name: name,
      points: Math.floor(Math.random() * 100),
      urges: Math.floor(Math.random() * 15),
      days: Math.floor(Math.random() * 60),
    });
    saveState();
    renderLeaderboard();
  }

  function removeFriend(name) {
    state.friends = state.friends.filter(f => f.name !== name);
    saveState();
    renderLeaderboard();
  }

  function renderLeaderboard() {
    const container = document.getElementById('leaderboard-list');
    const emptyMsg = document.getElementById('leaderboard-empty');

    // Build entries: user + friends
    const sobrietyDays = state.user ? getSobrietyDays() : 0;
    const entries = [
      {
        name: state.user ? state.user.name : 'You',
        points: state.points,
        urges: state.urgesResisted,
        days: sobrietyDays,
        isMe: true,
      },
      ...state.friends.map(f => ({ ...f, isMe: false })),
    ];

    // Sort by points descending
    entries.sort((a, b) => b.points - a.points);

    if (entries.length <= 1 && state.friends.length === 0) {
      emptyMsg.classList.remove('hidden');
    } else {
      emptyMsg.classList.add('hidden');
    }

    container.innerHTML = entries.map((entry, i) => {
      const rank = i + 1;
      const initial = entry.name.charAt(0).toUpperCase();
      const rankClass = rank <= 3 ? ' top-' + rank : '';
      const meClass = entry.isMe ? ' is-me' : '';
      const meTag = entry.isMe ? '<span class="leaderboard-me-tag">(You)</span>' : '';
      const removeBtn = !entry.isMe
        ? '<div class="leaderboard-actions"><button class="btn-remove-friend" data-name="' + escapeHtml(entry.name) + '" title="Remove">\u00D7</button></div>'
        : '';

      return '<div class="leaderboard-entry' + rankClass + meClass + '">'
        + '<span class="leaderboard-rank">' + rank + '</span>'
        + '<div class="leaderboard-avatar">' + initial + '</div>'
        + '<div class="leaderboard-info">'
        + '<div class="leaderboard-name">' + escapeHtml(entry.name) + meTag + '</div>'
        + '<div class="leaderboard-stats">' + entry.days + ' days \u00B7 ' + entry.urges + ' urges resisted</div>'
        + '</div>'
        + '<div class="leaderboard-points">' + entry.points + '<span>points</span></div>'
        + removeBtn
        + '</div>';
    }).join('');

    // Remove friend handlers
    container.querySelectorAll('.btn-remove-friend').forEach(btn => {
      btn.addEventListener('click', () => removeFriend(btn.dataset.name));
    });
  }

  function getSobrietyDays() {
    if (!state.user || !state.user.sobrietyDate) return 0;
    const start = new Date(state.user.sobrietyDate);
    const now = new Date();
    const diff = now - start;
    return diff > 0 ? Math.floor(diff / 86400000) : 0;
  }

  // ===== Settings =====
  function initSettings() {
    document.getElementById('btn-settings').addEventListener('click', openSettings);
    document.getElementById('btn-close-settings').addEventListener('click', closeSettings);
    document.querySelector('.modal-overlay').addEventListener('click', closeSettings);
    document.getElementById('btn-save-settings').addEventListener('click', saveSettings);
    document.getElementById('btn-reset-data').addEventListener('click', resetData);
  }

  function openSettings() {
    document.getElementById('settings-name').value = state.user ? state.user.name : '';
    document.getElementById('settings-addiction').value = state.user ? state.user.addiction : '';
    document.getElementById('settings-date').value = state.user ? state.user.sobrietyDate : '';
    document.getElementById('settings-date').max = new Date().toISOString().split('T')[0];
    document.getElementById('settings-modal').classList.remove('hidden');
  }

  function closeSettings() {
    document.getElementById('settings-modal').classList.add('hidden');
  }

  function saveSettings() {
    const name = document.getElementById('settings-name').value.trim();
    const addiction = document.getElementById('settings-addiction').value.trim();
    const date = document.getElementById('settings-date').value;

    if (!name || !addiction || !date) return;

    state.user.name = name;
    state.user.addiction = addiction;
    state.user.sobrietyDate = date;
    saveState();
    closeSettings();
    updateDashboard();
  }

  function resetData() {
    if (confirm('Are you sure you want to reset ALL data? This cannot be undone.')) {
      localStorage.removeItem(STORAGE_KEY);
      state = getDefaultState();
      if (sobrietyInterval) clearInterval(sobrietyInterval);
      if (timerInterval) clearInterval(timerInterval);
      showScreen('onboarding');

      // Reset onboarding form
      document.getElementById('onboarding-form').reset();
      document.getElementById('input-sobriety-date').value = new Date().toISOString().split('T')[0];
      closeSettings();
    }
  }

  // ===== Points Badge =====
  function updateAllPointsBadges() {
    const pts = state.points + ' pts';
    document.getElementById('header-points').textContent = pts;
    document.getElementById('header-points-hobbies').textContent = pts;
    document.getElementById('header-points-urge').textContent = pts;
    document.getElementById('header-points-board').textContent = pts;
  }

  function showPointsPopup(text) {
    const popup = document.createElement('div');
    popup.className = 'points-popup';
    popup.textContent = text;
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 1500);
  }

  // ===== Utilities =====
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ===== Initialize =====
  function init() {
    initNavigation();
    initOnboarding();
    initHobbies();
    initUrge();
    initLeaderboard();
    initSettings();

    // Check if user already onboarded
    if (state.user) {
      startApp();
    } else {
      showScreen('onboarding');
    }
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
