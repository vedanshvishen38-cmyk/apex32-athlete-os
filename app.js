/**
 * APEX 32 — Complete Multi-Module Engine
 * Core State, Storage, RPG Engine, Train, Stats, Diet, Focus & Settings
 */

(function() {
  const STORAGE_KEY = 'apex32_public_v1_';
  const DATA = window.APEX_DATA;

  let state = {
    player: { ...DATA.DEFAULT_PROFILE },
    stats: { STR: 10, AGI: 10, VIT: 10, INT: 10, PER: 10 },
    xp: { STR: 0, AGI: 0, VIT: 0, INT: 0, PER: 0 },
    level: 1,
    totalXp: 0,
    streak: 0,
    lastDate: new Date().toLocaleDateString(),
    week: 1,
    phase: 2,
    tendonPain: 2,
    habits: {},
    lookmaxx: {},
    chronicle: {},
    shooting: { paint: { m: 0, a: 0 }, mid: { m: 0, a: 0 }, c3: { m: 0, a: 0 }, w3: { m: 0, a: 0 }, t3: { m: 0, a: 0 }, ft: { m: 0, a: 0 } },
    examPlan: null,
    focusMins: { study: 0, shorts: 0, gaming: 0, chat: 0 },
    eyeGuardEnabled: false,
    screenLog: [],
    foodLog: [],
    waterL: 0,
    gymPRs: {},
    customFoods: [],
    offCache: {},
    calendarLog: {},
    history: [],
    achievements: {},
    achStats: { proteinStreak: 0, waterStreak: 0, budgetPacks: 0, recordedClips: 0, bestSprint100: null },
    uiConfig: {
      theme: 'cyan',
      modules: { rpgBar: true, calendar: true, chronicle: true, lookmaxx: false, focusTimer: true, cameraAi: true, hoops: true },
      cardOrder: ['hunter-card', 'phase-card', 'habits-card', 'calendar-card', 'achievements-card', 'chronicle-card', 'schedule-card']
    }
  };

  function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        state = { ...state, ...parsed };
      } catch (e) { console.error(e); }
    }
    if (!state.calendarLog) state.calendarLog = {};
    if (!state.achievements) state.achievements = {};
    if (!state.achStats) state.achStats = { proteinStreak: 0, waterStreak: 0, budgetPacks: 0, recordedClips: 0, bestSprint100: null };
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    const yesterdayDow = yesterday.getDay();

    if (state.lastDate !== todayStr) {
      // Track nutrition/hydration streaks from previous day before reset
      const prevProt = state.foodLog ? state.foodLog.reduce((a, f) => a + (f.p || 0) * (f.servings || 1), 0) : 0;
      if (prevProt >= (state.player?.goalProtein || 160)) state.achStats.proteinStreak = (state.achStats.proteinStreak || 0) + 1;
      else state.achStats.proteinStreak = 0;
      if ((state.waterL || 0) >= (state.player?.goalWaterL || 3.5)) state.achStats.waterStreak = (state.achStats.waterStreak || 0) + 1;
      else state.achStats.waterStreak = 0;

      // Mark yesterday as missed (unless Sunday rest) or rest
      if (!state.calendarLog[yesterdayStr]) {
        state.calendarLog[yesterdayStr] = (yesterdayDow === 0) ? 'rest' : 'missed';
      }
      if (checkQuestComplete()) state.streak++;
      else state.streak = 0;
      state.lastDate = todayStr;
      state.habits = {};
      state.lookmaxx = {};
      state.foodLog = [];
      state.waterL = 0;
      state.focusMins = { study: 0, shorts: 0, gaming: 0, chat: 0 };
      saveState();
    }
    // Auto-mark today as completed if conditions met
    updateCalendarForToday();
  }

  function updateCalendarForToday() {
    const todayStr = new Date().toISOString().split('T')[0];
    if (state.calendarLog[todayStr]) return;
    const today = new Date();
    if (today.getDay() === 0) {
      state.calendarLog[todayStr] = 'rest';
    } else {
      const total = DATA.NON_NEGOTIABLES ? DATA.NON_NEGOTIABLES.length : 0;
      const done = DATA.NON_NEGOTIABLES ? DATA.NON_NEGOTIABLES.filter(h => state.habits[h.id]).length : 0;
      if (total > 0 && (done / total) >= 0.8) {
        state.calendarLog[todayStr] = 'completed';
      }
    }
    saveState();
  }

  function saveState() {
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (!state.dailyLogs) state.dailyLogs = {};
    const workoutPlan = APEX_TRAIN && APEX_TRAIN.getPlanForDay ? APEX_TRAIN.getPlanForDay(APEX_TRAIN.activeDay) : null;
    const habitsDoneCount = DATA.NON_NEGOTIABLES ? DATA.NON_NEGOTIABLES.filter(h => state.habits[h.id]).length : 0;
    const foodCals = state.foodLog ? state.foodLog.reduce((acc, f) => acc + (f.cals || 0), 0) : 0;
    const foodProtein = state.foodLog ? state.foodLog.reduce((acc, f) => acc + (f.p || 0), 0) : 0;
    const studyMinsVal = state.focusMins ? (state.focusMins.study || 0) : 0;
    state.dailyLogs[todayStr] = {
      workoutTitle: workoutPlan ? workoutPlan.title : 'Workout',
      habitsDone: habitsDoneCount,
      cals: Math.round(foodCals),
      protein: Math.round(foodProtein),
      studyMins: Math.round(studyMinsVal),
      status: state.calendarLog[todayStr] || 'active'
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    checkAchievements();
    updateHunterUI();
  }

  let _checkingAch = false;
  function getAchievementProgress(ach) {
    const s = state;
    const st = s.achStats || {};
    const proteinToday = s.foodLog ? s.foodLog.reduce((acc, f) => acc + (f.p || 0) * (f.servings || 1), 0) : 0;
    const totalMakes = s.shooting ? Object.values(s.shooting).reduce((acc, z) => acc + (z.m || 0), 0) : 0;
    const m3 = s.shooting ? ((s.shooting.c3?.m || 0) + (s.shooting.w3?.m || 0) + (s.shooting.t3?.m || 0)) : 0;
    const a3 = s.shooting ? ((s.shooting.c3?.a || 0) + (s.shooting.w3?.a || 0) + (s.shooting.t3?.a || 0)) : 0;
    const peakJump = Math.max(
      s.player?.standingVert || 0,
      s.player?.approachVert || 0,
      ...(s.history || []).map(h => Math.max(h.svj || 0, h.avj || 0))
    );
    const bestDash = Math.min(
      s.player?.dash100 || 99,
      st.bestSprint100 || 99,
      ...(s.history || []).map(h => h.dash100 || 99)
    );
    switch (ach.metric) {
      case 'level': return s.level || 1;
      case 'streak': return s.streak || 0;
      case 'proteinToday': return Math.round(proteinToday);
      case 'proteinStreak': return st.proteinStreak || 0;
      case 'budgetPacks': return st.budgetPacks || 0;
      case 'waterStreak': return st.waterStreak || 0;
      case 'peakJump': return Math.round(peakJump * 10) / 10;
      case 'sub12Dash': return bestDash < 12.0 ? 1 : 0;
      case 'totalMakes': return totalMakes;
      case 'sniper3pt': return (a3 >= 10 && (m3 / a3) >= 0.5) ? 1 : 0;
      case 'studyMinsToday': return Math.round(s.focusMins?.study || 0);
      case 'recordedClips': return st.recordedClips || 0;
      default: return 0;
    }
  }

  function showAchievementBanner(ach) {
    const hud = document.getElementById('systemHud');
    if (!hud) return;
    const banner = document.createElement('div');
    banner.className = 'hud-banner achievement';
    banner.innerHTML = `
      <div class="hud-shimmer"></div>
      <div class="hud-content">
        <span class="hud-kicker">[ ACHIEVEMENT UNLOCKED · ${ach.tier.toUpperCase()} ]</span>
        <div class="hud-text">${ach.icon} ${ach.title} <span style="color:var(--volt);font-size:11px;">+${ach.xp} ${ach.stat} XP</span></div>
      </div>
    `;
    hud.appendChild(banner);
    playHaptic([40, 60, 120]);
    setTimeout(() => {
      banner.classList.add('fade-out');
      setTimeout(() => banner.remove(), 500);
    }, 4500);
  }

  function checkAchievements() {
    if (_checkingAch || !DATA.ACHIEVEMENTS) return;
    if (!state.achievements) state.achievements = {};
    _checkingAch = true;
    try {
      let newlyUnlocked = [];
      DATA.ACHIEVEMENTS.forEach(ach => {
        if (state.achievements[ach.id]) return;
        const val = getAchievementProgress(ach);
        if (val >= ach.target) {
          state.achievements[ach.id] = { unlockedAt: new Date().toISOString() };
          newlyUnlocked.push(ach);
        }
      });
      if (newlyUnlocked.length > 0) {
        newlyUnlocked.forEach(ach => {
          state.xp[ach.stat] = (state.xp[ach.stat] || 0) + ach.xp;
          state.totalXp = Math.max(0, Object.values(state.xp).reduce((a, b) => a + b, 0));
          const newLevel = Math.floor(state.totalXp / 200) + 1;
          if (newLevel > state.level) state.level = newLevel;
          const newStatVal = 10 + Math.floor((state.xp[ach.stat] || 0) / 100);
          if (newStatVal > state.stats[ach.stat]) state.stats[ach.stat] = newStatVal;
          showAchievementBanner(ach);
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } finally {
      _checkingAch = false;
    }
  }

  function renderAchievements() {
    const grid = document.getElementById('achievementsGrid');
    const badge = document.getElementById('achCountBadge');
    if (!grid || !DATA.ACHIEVEMENTS) return;
    let unlockedCount = 0;
    const tierClass = (t) => {
      if (t === 'Bronze') return 'tier-bronze';
      if (t === 'Silver') return 'tier-silver';
      if (t === 'Gold') return 'tier-gold';
      return 'tier-monarch';
    };
    grid.innerHTML = DATA.ACHIEVEMENTS.map(ach => {
      const unlocked = Boolean(state.achievements && state.achievements[ach.id]);
      if (unlocked) unlockedCount++;
      const cur = Math.min(ach.target, getAchievementProgress(ach));
      const pct = Math.max(0, Math.min(100, (cur / ach.target) * 100));
      const tc = tierClass(ach.tier);
      return `
        <div class="ach-card ${unlocked ? 'unlocked ' + tc : ''}">
          <div class="ach-top">
            <span class="ach-icon">${unlocked ? ach.icon : '🔒'}</span>
            <span class="ach-tier ${tc}">${ach.tier}</span>
          </div>
          <div class="ach-title">${ach.title}</div>
          <div class="ach-desc">${ach.desc}</div>
          <div class="ach-prog-row">
            <span class="tabular">${cur}/${ach.target}</span>
            <span class="ach-xp">+${ach.xp} ${ach.stat}</span>
          </div>
          <div class="ach-prog-track"><div class="ach-prog-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join('');
    if (badge) badge.innerText = `${unlockedCount} / ${DATA.ACHIEVEMENTS.length}`;
  }

  function markCalendarCompleted() {
    const todayStr = new Date().toISOString().split('T')[0];
    state.calendarLog[todayStr] = 'completed';
    saveState();
  }

  function addXp(stat, amount) {
    if (amount < 0) {
      state.xp[stat] = Math.max(0, (state.xp[stat] || 0) + amount);
    } else {
      state.xp[stat] += amount;
    }
    state.totalXp = Math.max(0, Object.values(state.xp).reduce((a, b) => a + b, 0));
    const newLevel = Math.floor(state.totalXp / 200) + 1;
    if (newLevel > state.level) {
      state.level = newLevel;
      showToast(`LEVEL UP! REACHED LV.${state.level}`);
      playHaptic(200);
    }
    const currentStatVal = 10 + Math.floor((state.xp[stat] || 0) / 100);
    if (currentStatVal > state.stats[stat]) {
      state.stats[stat] = currentStatVal;
      showToast(`[SYSTEM] ${stat} INCREASED TO ${state.stats[stat]}`);
    }
    saveState();
  }

  function checkQuestComplete() {
    if (!DATA.NON_NEGOTIABLES) return false;
    const total = DATA.NON_NEGOTIABLES.length;
    const done = DATA.NON_NEGOTIABLES.filter(h => state.habits[h.id]).length;
    return done === total;
  }

  function recalculateLevelAndStats() {
    const totalXp = Object.values(state.xp).reduce((a, b) => a + b, 0);
    state.totalXp = Math.max(0, totalXp);
    const newLevel = Math.floor(state.totalXp / 200) + 1;
    state.level = Math.max(1, newLevel);
    ['STR', 'AGI', 'VIT', 'INT', 'PER'].forEach(stat => {
      const val = 10 + Math.floor((state.xp[stat] || 0) / 100);
      state.stats[stat] = Math.max(0, val);
    });
    saveState();
    updateHunterUI();
  }

  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  function playHaptic(ms = 50) {
    if (navigator.vibrate) navigator.vibrate(ms);
    // Audio muted by default for flagship feel. Logic preserved for future Settings toggle.
    /*
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } catch(e) {}
    */
  }

  function showToast(text, type = 'sys') {
    const hud = document.getElementById('systemHud');
    if (!hud) return;
    
    const banner = document.createElement('div');
    banner.className = `hud-banner ${type}`;
    banner.innerHTML = `
      <div class="hud-shimmer"></div>
      <div class="hud-content">
        <span class="hud-kicker">[ SYSTEM NOTIFICATION ]</span>
        <div class="hud-text">${text}</div>
      </div>
    `;
    
    hud.appendChild(banner);
    playHaptic(40);
    
    setTimeout(() => {
      banner.classList.add('fade-out');
      setTimeout(() => banner.remove(), 500);
    }, 4000);
  }

  let wakeLock = null;
  async function toggleWakeLock(enable) {
    const dot = document.getElementById('wakeLockDot');
    if (enable && !wakeLock && navigator.wakeLock) {
      try {
        wakeLock = await navigator.wakeLock.request('screen');
        if (dot) dot.style.background = 'var(--volt)';
      } catch (err) { console.error(err); }
    } else if (!enable && wakeLock) {
      try { await wakeLock.release(); } catch(e){}
      wakeLock = null;
      if (dot) dot.style.background = '#333';
    }
  }

  function updateHunterUI() {
    const s = state;
    const pName = document.getElementById('hunterNameDisplay');
    if (pName) pName.innerText = s.player.name;
    const hMeta = document.getElementById('hunterMetaLine');
    if (hMeta) {
      const htCm = parseFloat(s.player.heightCm) || 190.5;
      const wtKg = parseFloat(s.player.weightKg) || 85;
      const isImp = s.player.units === 'imperial';
      const htStr = isImp ? `${Math.floor((htCm / 2.54) / 12)}'${Math.round((htCm / 2.54) % 12)}"` : `${Math.round(htCm)} cm`;
      const wtStr = isImp ? `${Math.round(wtKg * 2.20462)} lbs` : `${Math.round(wtKg)} kg`;
      hMeta.innerText = `${htStr} · ${wtStr} · ${s.player.goal || 'Athlete'}`;
    }
    const pLv = document.getElementById('hunterLevelDisplay');
    if (pLv) pLv.innerText = s.level;
    const pStr = document.getElementById('streakCount');
    if (pStr) pStr.innerText = s.streak;
    
    let rank = DATA.HUNTER_RANKS ? DATA.HUNTER_RANKS[0] : { title: 'E-Rank', color: '#9aa0ad' };
    if (DATA.HUNTER_RANKS) {
      DATA.HUNTER_RANKS.forEach(r => { if (s.level >= r.minLv) rank = r; });
    }
    const rBadge = document.getElementById('hunterRankBadge');
    if (rBadge) {
      rBadge.innerText = rank.title;
      rBadge.style.color = rank.color;
    }
    const hRankLv = document.getElementById('headerRankLv');
    if (hRankLv) hRankLv.innerText = `LV.${s.level} · ${rank.title.toUpperCase()}`;

    const prevLevelXp = (s.level - 1) * 200;
    const currentXp = s.totalXp - prevLevelXp;
    const pct = Math.min(100, (currentXp / 200) * 100);
    const hXpFill = document.getElementById('headerXpFill');
    if (hXpFill) hXpFill.style.width = pct + '%';
    const hXpNums = document.getElementById('headerXpNums');
    if (hXpNums) hXpNums.innerText = `${currentXp}/200 XP`;
    const hXpBar = document.getElementById('hunterXpBar');
    if (hXpBar) hXpBar.style.width = pct + '%';
    const hXpText = document.getElementById('hunterXpText');
    if (hXpText) hXpText.innerText = `${currentXp} / 200 XP`;

    ['STR','AGI','VIT','INT','PER'].forEach(stat => {
      const sEl = document.getElementById(`stat${stat}`);
      if (sEl) sEl.innerText = s.stats[stat];
      const xEl = document.getElementById(`xp${stat}`);
      if (xEl) xEl.innerText = `${s.xp[stat] % 100}xp`;
    });

    const phaseBadge = document.getElementById('phaseBadge');
    if (phaseBadge) phaseBadge.innerText = `P${s.phase} · W${s.week}`;
    const tBadge = document.getElementById('tendonBadge');
    if (tBadge) {
      tBadge.innerText = s.tendonPain > 3 ? 'REHAB MODE' : 'Knee OK';
      tBadge.className = `status-pill ${s.tendonPain > 3 ? 'danger' : 'ok'}`;
    }

    renderHabits();
    renderSchedule();
    renderChronicle();
    renderAchievements();
  }

  function renderHabits() {
    const list = document.getElementById('habitsList');
    if (!list) return;
    if (!Array.isArray(state.customQuests)) state.customQuests = [];
    const allQuests = [...(DATA.NON_NEGOTIABLES || []), ...state.customQuests];
    list.innerHTML = '';
    let doneCount = 0;
    if (allQuests.length === 0) {
      list.innerHTML = '<div class="micro muted" style="padding:8px 0;">No daily quests yet. Add your own below!</div>';
    }
    allQuests.forEach(h => {
      const checked = state.habits[h.id] || false;
      const isCustom = state.customQuests.some(cq => cq.id === h.id);
      if (checked) doneCount++;
      const item = document.createElement('div');
      item.className = `check-item ${checked ? 'active' : ''}`;
      item.innerHTML = `
        <div class="check-box">${checked ? '✓' : ''}</div>
        <div style="flex:1;">
          <div class="k">${h.label}</div>
          <div class="micro">${h.meta}</div>
        </div>
        ${isCustom ? '<button class="btn sm danger cq-del" type="button" aria-label="Delete quest" style="padding:2px 7px;margin-left:6px;">×</button>' : ''}
      `;
      item.onclick = () => {
        state.habits[h.id] = !state.habits[h.id];
        if (state.habits[h.id]) {
          addXp(h.stat, h.xp);
          playHaptic();
        } else {
          addXp(h.stat, -h.xp);
        }
        saveState();
      };
      const delBtn = item.querySelector('.cq-del');
      if (delBtn) {
        delBtn.onclick = (e) => {
          e.stopPropagation();
          state.customQuests = state.customQuests.filter(cq => cq.id !== h.id);
          delete state.habits[h.id];
          saveState();
          renderHabits();
          renderChronicle();
        };
      }
      list.appendChild(item);
    });

    const btnAddQuest = document.getElementById('btnAddQuest');
    if (btnAddQuest && !btnAddQuest._wired) {
      btnAddQuest._wired = true;
      btnAddQuest.onclick = () => {
        const inp = document.getElementById('customQuestInput');
        const sel = document.getElementById('customQuestStat');
        const label = (inp && inp.value || '').trim();
        if (!label) return;
        const stat = (sel && sel.value) || 'STR';
        state.customQuests.push({ id: 'cq_' + Date.now(), label, meta: `+${stat}`, stat, xp: 20 });
        if (inp) inp.value = '';
        saveState();
        renderHabits();
      };
    }

    const pct = allQuests.length > 0 ? Math.round((doneCount / allQuests.length) * 100) : 0;
    const pText = document.getElementById('habitsProgressText');
    if (pText) pText.innerText = pct + '%';
    const ring = document.getElementById('habitsProgressRing');
    if (ring) {
      const offset = 113.1 - (113.1 * pct) / 100;
      ring.style.strokeDashoffset = offset;
    }

    const banner = document.getElementById('questStatusBanner');
    if (banner) {
      if (allQuests.length > 0 && pct === 100) {
        banner.innerText = 'QUEST COMPLETE: Shadow Monarch Potential Detected (+Streak)';
        banner.className = 'alert-banner ok';
      } else {
        const now = new Date();
        if (allQuests.length > 0 && now.getHours() >= 21) {
          banner.innerText = 'PENALTY ZONE: Unfinished tasks will reset streak at 22:00.';
          banner.className = 'alert-banner danger';
        } else {
          banner.className = 'alert-banner hidden';
        }
      }
    }
  }

  function renderSchedule() {
    const list = document.getElementById('scheduleList');
    if (!list) return;
    if (!Array.isArray(state.customSchedule)) state.customSchedule = [];
    const allBlocks = [...(DATA.DAILY_SCHEDULE || []), ...state.customSchedule];
    list.innerHTML = '';
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();

    if (allBlocks.length === 0) {
      list.innerHTML = '<div class="micro muted" style="padding:8px 0;">No schedule blocks yet. Add your own below!</div>';
    }
    allBlocks.forEach(item => {
      const isActive = item.start != null && item.end != null && currentMins >= item.start && currentMins < item.end;
      const isCustom = state.customSchedule.some(cs => cs.id === item.id);
      const row = document.createElement('div');
      row.className = `schedule-item ${isActive ? 'active' : ''}`;
      row.innerHTML = `
        <div class="time-col">${item.time}</div>
        <div class="content-col" style="flex:1;">
          <div class="k">${item.title} ${isActive ? '<span class="status-pill ok micro" style="margin-left:4px;">NOW</span>' : ''}</div>
          <div class="micro">${item.sub || ''}</div>
        </div>
        ${isCustom ? '<button class="btn sm danger cs-del" type="button" aria-label="Delete block" style="padding:2px 7px;margin-left:6px;align-self:center;">×</button>' : ''}
      `;
      const delBtn = row.querySelector('.cs-del');
      if (delBtn) {
        delBtn.onclick = (e) => {
          e.stopPropagation();
          state.customSchedule = state.customSchedule.filter(cs => cs.id !== item.id);
          saveState();
          renderSchedule();
        };
      }
      list.appendChild(row);
    });

    const btnAddSched = document.getElementById('btnAddSchedBlock');
    if (btnAddSched && !btnAddSched._wired) {
      btnAddSched._wired = true;
      btnAddSched.onclick = () => {
        const tEl = document.getElementById('customSchedTime');
        const tiEl = document.getElementById('customSchedTitle');
        const sEl = document.getElementById('customSchedSub');
        const title = (tiEl && tiEl.value || '').trim();
        if (!title) return;
        const time = (tEl && tEl.value || '').trim() || 'Flex';
        const sub = (sEl && sEl.value || '').trim();
        state.customSchedule.push({ id: 'cs_' + Date.now(), time, title, sub });
        if (tEl) tEl.value = '';
        if (tiEl) tiEl.value = '';
        if (sEl) sEl.value = '';
        saveState();
        renderSchedule();
      };
    }

    const clock = document.getElementById('liveClockText');
    if (clock) clock.innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function renderChronicle() {
    const today = new Date().toLocaleDateString();
    const entry = state.chronicle[today] || { note: '' };
    const dateText = document.getElementById('todayDateText');
    if (dateText) dateText.innerText = today;
    const cNote = document.getElementById('chronicleNote');
    if (cNote && cNote.value !== entry.note && document.activeElement !== cNote) {
      cNote.value = entry.note;
    }
    const summary = document.getElementById('chronicleSummary');
    if (summary) {
      const allQuests = [...(DATA.NON_NEGOTIABLES || []), ...(Array.isArray(state.customQuests) ? state.customQuests : [])];
      const hDone = allQuests.filter(h => state.habits[h.id]).length;
      const foodCals = state.foodLog.reduce((acc, f) => acc + (f.cals * (f.servings || 1)), 0);
      summary.innerHTML = `<div class="micro">Quests: ${hDone}/${allQuests.length} · Food: ${Math.round(foodCals)} kcal · Water: ${state.waterL}L · Focus: ${Math.round(state.focusMins.study)}m Study</div>`;
    }
  }

  // --- 1. NAVIGATION & SETTINGS MODAL ---
  function initNavigation() {
    const btns = document.querySelectorAll('.nav-btn');
    const tabs = document.querySelectorAll('.tab-panel');

    btns.forEach(btn => {
      btn.onclick = () => {
        const target = btn.dataset.tab;
        if (btn.classList.contains('active')) return;
        
        btns.forEach(b => b.classList.remove('active'));
        tabs.forEach(t => t.classList.remove('active'));
        
        btn.classList.add('active');
        const tPanel = document.getElementById(`tab-${target}`);
        if (tPanel) {
          tPanel.classList.add('active');
          // Stagger card entrance
          const cards = tPanel.querySelectorAll('.card');
          cards.forEach((c, i) => {
            c.style.animation = 'none';
            c.offsetHeight; // trigger reflow
            c.style.animation = `cardEntrance 0.5s var(--ease-120) ${i * 0.04}s both`;
          });
        }
        
        // Move sliding pill
        updateNavPill(btn);
        
        playHaptic(10);
        if (target === 'train' && window.APEX_TRAIN) window.APEX_TRAIN.render();
        if (target === 'hoops' && window.APEX_HOOPS) {
          if (window.APEX_TRAIN && window.APEX_TRAIN.updateShootingUI) window.APEX_TRAIN.updateShootingUI();
          window.APEX_HOOPS.drawMiniCourt();
          window.APEX_HOOPS.renderDrills();
        }
      };
    });

    function updateNavPill(activeBtn) {
      const pill = document.getElementById('navPill');
      const nav = document.querySelector('.bottom-nav');
      if (!pill || !nav || !activeBtn) return;
      const rect = activeBtn.getBoundingClientRect();
      const navRect = nav.getBoundingClientRect();
      const pillW = Math.min(36, Math.max(24, rect.width - 14));
      pill.style.width = `${pillW}px`;
      pill.style.left = `${rect.left - navRect.left + (rect.width / 2) - (pillW / 2)}px`;
    }
    
    // Initial pill position
    setTimeout(() => updateNavPill(document.querySelector('.nav-btn.active')), 100);
    window.addEventListener('resize', () => updateNavPill(document.querySelector('.nav-btn.active')));

    // Settings modal binding: btnSettings / btnBackup opens modalBackup / modalSettings
    const btnSet = document.getElementById('btnSettings') || document.getElementById('btnBackup');
    const modalSet = document.getElementById('modalSettings') || document.getElementById('modalBackup');
    if (btnSet && modalSet) {
      btnSet.onclick = () => {
        modalSet.classList.remove('hidden');
        populateSettingsModal();
      };
    }

    document.querySelectorAll('[data-close-modal], [data-close]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.closeModal || btn.dataset.close;
        const m = document.getElementById(id);
        if (m) m.classList.add('hidden');
      };
    });
  }

  function populateSettingsModal() {
    const p = state.player;
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val !== undefined ? val : ''; };
    
    setVal('profName', p.name);
    setVal('profAge', p.age);
    setVal('profHeight', p.heightCm);
    setVal('profWeight', p.weightKg);
    setVal('profExp', p.exp);
    setVal('profGoal', p.goal);
    setVal('profDiet', p.dietPref || p.diet);
    setVal('profCountry', p.country || 'Global');
    setVal('profSex', p.sex || 'Male');
    setVal('profUnits', p.units || 'metric');
    setVal('profCurrency', p.currency || '$');

    setVal('trapBar', p.trapBar); setVal('baseTrapBar', p.trapBar);
    setVal('bench', p.bench); setVal('baseBench', p.bench);
    setVal('pullups', p.pullups); setVal('basePullups', p.pullups);
    setVal('bss', p.bss); setVal('baseBss', p.bss);
    setVal('ohp', p.ohp); setVal('baseOhp', p.ohp);
    setVal('baseDash', p.dash100);
    setVal('baseSVJ', p.standingVert);
    setVal('baseAVJ', p.approachVert);
    setVal('aiProvider', state.aiConfig?.provider);
    setVal('aiApiKey', state.aiConfig?.apiKey);
    setVal('aiModel', state.aiConfig?.model);
  }
  function initTodayControls() {
    const btnP1 = document.getElementById('btnPhase1');
    const btnP2 = document.getElementById('btnPhase2');
    if (btnP1 && btnP2) {
      btnP1.onclick = () => { state.phase = 1; btnP1.classList.add('active'); btnP2.classList.remove('active'); saveState(); };
      btnP2.onclick = () => { state.phase = 2; btnP2.classList.add('active'); btnP1.classList.remove('active'); saveState(); };
      if (state.phase === 1) { btnP1.classList.add('active'); btnP2.classList.remove('active'); }
      else { btnP2.classList.add('active'); btnP1.classList.remove('active'); }
    }

    const slider = document.getElementById('weekSlider');
    const label = document.getElementById('weekLabel');
    if (slider && label) {
      slider.oninput = () => {
        state.week = parseInt(slider.value);
        label.innerText = `Week ${state.week} of 32`;
        updateIsoMethod();
        saveState();
      };
      slider.value = state.week;
      label.innerText = `Week ${state.week} of 32`;
    }

    const saveChron = document.getElementById('btnSaveChronicle');
    if (saveChron) {
      saveChron.onclick = () => {
        const today = new Date().toLocaleDateString();
        if (!state.chronicle[today]) state.chronicle[today] = {};
        const cNote = document.getElementById('chronicleNote');
        if (cNote) state.chronicle[today].note = cNote.value;
        saveState();
        showToast('System Chronicle Updated');
      };
    }

    updateIsoMethod();
  }

  function updateIsoMethod() {
    const mod = state.week % 5;
    if (!DATA.ISOMETRIC_CYCLE) return;
    const method = DATA.ISOMETRIC_CYCLE.find(m => m.weekMod === mod) || DATA.ISOMETRIC_CYCLE[4];
    const meso = Math.ceil(state.week / 4);
    const mBadge = document.getElementById('mesoBadge');
    if (mBadge) mBadge.innerText = `Meso ${meso}`;
    
    const card = document.getElementById('isoMethodCard');
    if (card) card.innerHTML = `<strong>${method.name} (${method.badge})</strong><br><span class="micro">${method.desc}</span>`;
    
    const deload = document.getElementById('deloadAlert');
    if (deload) deload.classList.toggle('hidden', mod !== 0);
  }

  // --- 2. HYBRID FOOD SEARCH, PIECE/SCOOP MODAL & CUSTOM FOOD BUILDER (`APEX_DIET`) ---
  const APEX_DIET = {
    selectedTab: 'indian',
    activeFoodItem: null,
    isGramMode: false,

    init() {
      this.initTabs();
      this.initWater();
      this.initFoodSearch();
      this.initCustomFoodModal();
      this.initGramModal();
      this.initLiveHybridSearch();
      this.renderFoodLog();
      this.renderLookmaxx();

      const btnBudget = document.getElementById('btnLoadBudgetPack');
      if (btnBudget) {
        btnBudget.onclick = () => {
          if (DATA.INDIAN_FOOD_PACK) {
            const pack = DATA.INDIAN_FOOD_PACK.filter(f => f.budgetPack).map(f => ({ ...f, servings: 1 }));
            state.foodLog = state.foodLog.concat(pack);
            if (!state.achStats) state.achStats = {};
            state.achStats.budgetPacks = (state.achStats.budgetPacks || 0) + 1;
            saveState();
            this.renderFoodLog();
            addXp('VIT', 20);
            showToast('Loaded ₹120 Budget Pack (+VIT XP)');
          }
        };
      }

      const btnClear = document.getElementById('btnClearFoodLog');
      if (btnClear) {
        btnClear.onclick = () => {
          const totalCals = state.foodLog.reduce((acc, f) => acc + (f.cals || 0), 0);
          state.foodLog = [];
          saveState();
          this.renderFoodLog();
          addXp('VIT', -Math.round(totalCals / 60));
          recalculateLevelAndStats();
          showToast('Food Log Cleared');
        };
      }
    },

    initTabs() {
      const btns = document.querySelectorAll('[data-ftab]');
      const pIndian = document.getElementById('indianPackPanel');
      const pOff = document.getElementById('offSearchPanel');
      const pCustom = document.getElementById('customFoodPanel');

      btns.forEach(btn => {
        btn.onclick = () => {
          btns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const t = btn.dataset.ftab;
          this.selectedTab = t;
          if (pIndian) pIndian.classList.toggle('hidden', t !== 'indian');
          if (pOff) pOff.classList.toggle('hidden', t !== 'off');
          if (pCustom) pCustom.classList.toggle('hidden', t !== 'custom');
          if (t === 'custom') this.renderCustomFoods();
        };
      });

      const btnOpenCustom = document.getElementById('btnOpenCustomFood');
      const modalCustom = document.getElementById('modalCustomFood');
      if (btnOpenCustom && modalCustom) {
        btnOpenCustom.onclick = () => modalCustom.classList.remove('hidden');
      }
    },

    initWater() {
      const bMinus = document.getElementById('btnWaterMinus');
      const bPlus = document.getElementById('btnWaterPlus');
      if (bMinus) bMinus.onclick = () => { state.waterL = Math.max(0, state.waterL - 0.25); this.updateWaterUI(); };
      if (bPlus) bPlus.onclick = () => { state.waterL += 0.25; addXp('VIT', 2); this.updateWaterUI(); };
      this.updateWaterUI();
    },

    updateWaterUI() {
      const wText = document.getElementById('waterCountText');
      if (wText) wText.innerText = `${state.waterL.toFixed(2)} / ${state.player.goalWaterL || 3.5}L`;
      saveState();
    },

    initFoodSearch() {
      // Local 100+ search
      const input = document.getElementById('indianFilterInput');
      const results = document.getElementById('indianResults');
      const searchLocal = () => {
        if (!input || !results || !DATA.INDIAN_FOOD_PACK) return;
        const q = input.value.toLowerCase();
        results.innerHTML = '';
        DATA.INDIAN_FOOD_PACK.filter(f => f.name.toLowerCase().includes(q)).forEach(food => {
          const div = document.createElement('div');
          div.className = 'food-item';
          div.innerHTML = `<div><strong>${food.name}</strong><br><span class="micro">${food.cals} kcal / ${food.defaultG || 100}g · P:${food.p}g</span></div><button class="btn sm">+</button>`;
          div.onclick = () => this.openAddModal(food);
          results.appendChild(div);
        });
      };
      if (input) { input.oninput = searchLocal; searchLocal(); }
    },

    initCustomFoodModal() {
      const btnSave = document.getElementById('btnSaveCustomFood');
      if (btnSave) {
        btnSave.onclick = () => {
          const name = document.getElementById('cfName').value.trim();
          const defaultG = parseFloat(document.getElementById('cfServing').value) || 100;
          const cals = parseFloat(document.getElementById('cfCals').value) || 0;
          const cost = parseFloat(document.getElementById('cfCost').value) || 0;
          const p = parseFloat(document.getElementById('cfProtein').value) || 0;
          const c = parseFloat(document.getElementById('cfCarbs').value) || 0;
          const f = parseFloat(document.getElementById('cfFat').value) || 0;
          const fib = parseFloat(document.getElementById('cfFiber').value) || 0;

          if (!name) { showToast('Enter food name'); return; }

          const newFood = {
            id: 'custom_' + Date.now(),
            name, defaultG, cals, costPer100: cost, p, c, f, fib, source: 'My Foods'
          };

          if (!state.customFoods) state.customFoods = [];
          state.customFoods.push(newFood);
          saveState();
          this.renderCustomFoods();
          showToast('Custom Food Saved!');
          document.getElementById('modalCustomFood').classList.add('hidden');
        };
      }
    },

    renderCustomFoods() {
      const res = document.getElementById('customResults');
      if (!res) return;
      res.innerHTML = '';
      if (!state.customFoods || state.customFoods.length === 0) {
        res.innerHTML = '<div class="micro" style="padding:8px;">No custom foods yet. Click "+ Custom" to create one.</div>';
        return;
      }
      state.customFoods.forEach((food, idx) => {
        const div = document.createElement('div');
        div.className = 'food-item';
        div.innerHTML = `<div><strong>${food.name}</strong><br><span class="micro">${food.cals} kcal/${food.defaultG}g · P:${food.p}g</span></div><div class="btn-row"><button class="btn sm">+</button><button class="btn sm danger">×</button></div>`;
        div.querySelector('.btn.sm').onclick = () => this.openAddModal(food);
        div.querySelectorAll('.btn.sm')[1].onclick = (e) => {
          e.stopPropagation();
          state.customFoods.splice(idx, 1);
          saveState();
          this.renderCustomFoods();
        };
        res.appendChild(div);
      });
    },

    renderFoodLog() {
      const list = document.getElementById('todayFoodLog');
      if (!list) return;
      list.innerHTML = '';
      let c=0, p=0, cb=0, f=0, fib=0, cost=0;
      state.foodLog.forEach((item, idx) => {
        c += (item.cals || 0);
        p += (item.p || 0);
        cb += (item.c || 0);
        f += (item.f || 0);
        fib += (item.fib || 0);
        cost += (item.costPer100 || 0) * ((item.grams || item.defaultG || 100) / 100);

        const div = document.createElement('div');
        div.className = 'food-item';
        div.innerHTML = `<span>${item.name} (${Math.round((item.cals||0))} kcal)</span><button class="btn sm danger">×</button>`;
        div.querySelector('button').onclick = (e) => {
          e.stopPropagation();
          const removedCals = item.cals || 0;
          state.foodLog.splice(idx, 1);
          saveState();
          this.renderFoodLog();
          addXp('VIT', -Math.round(removedCals / 60));
          recalculateLevelAndStats();
          showToast(`${item.name} removed from log`);
        };
        list.appendChild(div);
      });

      const updateBar = (barId, textId, val, target) => {
        const pct = Math.min(100, (val / target) * 100);
        const b = document.getElementById(barId);
        const t = document.getElementById(textId);
        if (b) b.style.width = pct + '%';
        if (t) t.innerText = `${Math.round(val)} / ${target}${textId.includes('Cals') ? ' kcal' : ' g'}`;
      };

      const goalCals = state.player.goalCals || 2850;
      const goalProtein = state.player.goalProtein || 160;
      const goalCarbs = state.player.goalCarbs || 350;
      const goalFat = state.player.goalFat || 80;

      updateBar('macroCalsBar', 'macroCals', c, goalCals);
      updateBar('macroProteinBar', 'macroProtein', p, goalProtein);

      const cBar = document.getElementById('macroCarbsBar');
      const cText = document.getElementById('macroCarbs');
      if (cBar) cBar.style.width = Math.min(100, (cb / goalCarbs) * 100) + '%';
      if (cText) cText.innerText = Math.round(cb) + ' g';

      const fBar = document.getElementById('macroFatBar');
      const fText = document.getElementById('macroFat');
      if (fBar) fBar.style.width = Math.min(100, (f / goalFat) * 100) + '%';
      if (fText) fText.innerText = Math.round(f) + ' g';

      const fibText = document.getElementById('macroFiber');
      if (fibText) fibText.innerText = Math.round(fib) + 'g';

      const costText = document.getElementById('dietCostText');
      const cur = state.player.currency || '$';
      if (costText) costText.innerText = `${cur}${Math.round(cost)}`;
      const btnPack = document.getElementById('btnLoadBudgetPack');
      if (btnPack) {
        const isIndia = state.player.country === 'India' || cur === '₹';
        btnPack.innerText = isIndia ? '+₹120 Pack' : '+High-Protein Starter Pack';
      }

      const score = Math.min(100, (p / goalProtein * 40) + (c <= goalCals ? 30 : 10) + ((state.waterL / (state.player.goalWaterL || 3.5)) * 30));
      const sVal = document.getElementById('dietScoreValue');
      if (sVal) sVal.innerText = Math.round(score);
      const sRing = document.getElementById('dietScoreRing');
      if (sRing) sRing.style.strokeDashoffset = 194.8 - (194.8 * score / 100);
    },

    renderLookmaxx() {
      const list = document.getElementById('lookmaxxList');
      if (!list || !DATA.LOOKMAXX_ITEMS) return;
      list.innerHTML = '';
      DATA.LOOKMAXX_ITEMS.forEach(item => {
        const checked = state.lookmaxx[item.id] || false;
        const div = document.createElement('div');
        div.className = `check-item ${checked ? 'active' : ''}`;
        div.innerHTML = `<div class="check-box">${checked ? '✓' : ''}</div><div>${item.label}</div>`;
        div.onclick = () => {
          state.lookmaxx[item.id] = !state.lookmaxx[item.id];
          if (state.lookmaxx[item.id]) addXp('PER', item.xp);
          saveState();
          this.renderLookmaxx();
        };
        list.appendChild(div);
      });
    },

    initGramModal() {
      const btnUnit = document.getElementById('fgModeUnit');
      const btnGrams = document.getElementById('fgModeGrams');
      const unitTabs = document.getElementById('fgUnitTabs');
      const qtyInput = document.getElementById('fgGrams');
      const cookInput = document.getElementById('fgCookMethod');
      const qtyLabel = document.getElementById('fgQtyLabel');
      const preview = document.getElementById('fgPreview');

      const updatePreview = () => this.updateGramPreview();

      if (unitTabs) unitTabs.classList.remove('hidden');
      if (btnUnit) {
        btnUnit.onclick = () => { this.isGramMode = false; btnUnit.classList.add('active'); btnGrams.classList.remove('active'); updatePreview(); };
      }
      if (btnGrams) {
        btnGrams.onclick = () => { this.isGramMode = true; btnGrams.classList.add('active'); btnUnit.classList.remove('active'); updatePreview(); };
      }
      if (qtyInput) {
        qtyInput.oninput = updatePreview;
      }
      if (cookInput) {
        cookInput.onchange = updatePreview;
      }
    },

    openAddModal(food) {
      this.activeFoodItem = food;
      const modal = document.getElementById('modalFoodGram');
      const title = document.getElementById('fgTitle');
      const qtyInput = document.getElementById('fgGrams');
      const cookInput = document.getElementById('fgCookMethod');
      const preview = document.getElementById('fgPreview');
      const btnConfirm = document.getElementById('btnConfirmAddFood');
      const btnUnit = document.getElementById('fgModeUnit');
      const btnGrams = document.getElementById('fgModeGrams');

      if (!modal) { showToast('Food modal not found'); return; }
      if (title) title.innerText = `Add ${food.name}`;
      if (qtyInput) qtyInput.value = this.isGramMode ? '100' : (food.defaultUnits || 1).toString();
      if (cookInput) cookInput.value = 'raw';
      if (btnUnit) btnUnit.classList.add('active');
      if (btnGrams) btnGrams.classList.remove('active');

      this.initGramModal();
      this.updateGramPreview();

      modal.classList.remove('hidden');

      if (btnConfirm) {
        btnConfirm.onclick = () => {
          const cook = document.getElementById('fgCookMethod').value;
          const cookMods = {
            raw: { kcal: 0, f: 0, c: 0 },
            roasted: { kcal: 40, f: 4.5, c: 0 },
            pan: { kcal: 115, f: 13, c: 0 },
            curry: { kcal: 160, f: 14, c: 6 },
            deep: { kcal: 240, f: 22, c: 12 }
          };
          const mod = cookMods[cook] || cookMods.raw;
          
          const grams = this.isGramMode ? (parseFloat(qtyInput.value) || 100) : ((parseFloat(qtyInput.value) || (food.defaultUnits || 1)) * (food.unitG || food.defaultG || 100));
          const mult = grams / 100;
          
          const entry = {
            id: food.id,
            name: `${food.name}${cook !== 'raw' ? ' ('+cook+')' : ''}`,
            cals: Math.round((food.cals || 0) * mult + mod.kcal),
            p: Math.round((food.p || 0) * mult * 10) / 10,
            c: Math.round(((food.c || 0) * mult + mod.c) * 10) / 10,
            f: Math.round(((food.f || 0) * mult + mod.f) * 10) / 10,
            fib: Math.round((food.fib || 0) * mult * 10) / 10,
            servings: 1,
            grams: grams,
            costPer100: food.costPer100 || 0,
            defaultG: food.defaultG || 100,
            addedAt: new Date().toLocaleDateString()
          };
          if (!state.foodLog) state.foodLog = [];
          state.foodLog.push(entry);
          saveState();
          this.renderFoodLog();
          addXp('VIT', 5);
          showToast(`${food.name} added to log`);
          modal.classList.add('hidden');
        };
      }
    },

    updateGramPreview() {
      if (!this.activeFoodItem) return;
      const food = this.activeFoodItem;
      const qtyInput = document.getElementById('fgGrams');
      const cookInput = document.getElementById('fgCookMethod');
      const preview = document.getElementById('fgPreview');
      if (!qtyInput || !preview) return;

      const cook = cookInput ? cookInput.value : 'raw';
      const cookMods = {
        raw: { kcal: 0, f: 0, c: 0 },
        roasted: { kcal: 40, f: 4.5, c: 0 },
        pan: { kcal: 115, f: 13, c: 0 },
        curry: { kcal: 160, f: 14, c: 6 },
        deep: { kcal: 240, f: 22, c: 12 }
      };
      const mod = cookMods[cook] || cookMods.raw;

      const rawVal = parseFloat(qtyInput.value) || (this.isGramMode ? (food.defaultG || 100) : (food.defaultUnits || 1));
      const grams = this.isGramMode ? rawVal : rawVal * (food.unitG || food.defaultG || 100);
      const mult = grams / 100;
      
      const cals = Math.round((food.cals || 0) * mult + mod.kcal);
      const p = Math.round((food.p || 0) * mult * 10) / 10;
      const c = Math.round(((food.c || 0) * mult + mod.c) * 10) / 10;
      const f = Math.round(((food.f || 0) * mult + mod.f) * 10) / 10;
      const fib = Math.round((food.fib || 0) * mult * 10) / 10;
      
      preview.innerHTML = `<strong>${grams.toFixed(0)}g</strong> → ${cals} kcal · P:${p}g · C:${c}g · F:${f}g · Fib:${fib}g`;
      const qtyLabel = document.getElementById('fgQtyLabel');
      if (qtyLabel) qtyLabel.innerText = this.isGramMode ? 'Quantity (grams / ml)' : 'Quantity (pieces / scoops)';
    },

    initLiveHybridSearch() {
      const input = document.getElementById('offSearchInput');
      const btn = document.getElementById('btnOffSearch');
      const results = document.getElementById('offResults');
      const status = document.getElementById('offStatus');
      if (!input || !btn || !results) return;

      const renderMerged = (query) => {
        results.innerHTML = '';
        const q = (query || '').trim().toLowerCase();
        const exactLocal = [];
        const partialLocal = [];
        const apiMatches = [];
        const seenLocal = new Set();

        const pushLocal = (food, source) => {
          const name = (food.name || '').toLowerCase();
          const key = name + '|' + source;
          if (seenLocal.has(key)) return;
          if (!q || name.includes(q)) {
            seenLocal.add(key);
            const item = { ...food, source, srcClass: 'local' };
            if (q && (name === q || name.startsWith(q))) exactLocal.push(item);
            else partialLocal.push(item);
          }
        };

        // 1. Local INDIAN_FOOD_PACK & state.customFoods — STRICTLY ranked FIRST
        if (DATA.INDIAN_FOOD_PACK) {
          DATA.INDIAN_FOOD_PACK.forEach(f => pushLocal(f, 'Local Pack'));
        }
        if (state.customFoods) {
          state.customFoods.forEach(f => pushLocal(f, 'My Foods'));
        }

        // 2. Cached/Live Open Food Facts & USDA API results — STRICTLY below local matches
        if (q && state.offCache && state.offCache[q]) {
          state.offCache[q].forEach(f => apiMatches.push({ ...f, source: f.source || 'Cached API', srcClass: 'api' }));
        }

        const merged = [...exactLocal, ...partialLocal, ...apiMatches];
        merged.forEach(food => {
          const div = document.createElement('div');
          div.className = 'food-item';
          div.innerHTML = `<div><strong>${food.name}</strong><br><span class="micro">${Math.round(food.cals || 0)} kcal / ${food.defaultG || 100}g · P:${Number(food.p || 0).toFixed(1)}g · <span class="src-badge ${food.srcClass || ''}">${food.source}</span></span></div><button class="btn sm">+</button>`;
          div.onclick = () => this.openAddModal(food);
          results.appendChild(div);
        });
        return { localCount: exactLocal.length + partialLocal.length, apiCount: apiMatches.length };
      };

      const fetchOpenFoodFacts = async (query) => {
        try {
          const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&json=1&page_size=5`;
          const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
          const data = await res.json();
          return (data.products || [])
            .filter(p => (p.nutriments?.['energy-kcal_100g'] || 0) > 0 || (p.nutriments?.proteins_100g || 0) > 0)
            .map(p => ({
              id: 'off_' + p.code,
              name: p.product_name || 'Unknown',
              cals: (p.nutriments?.['energy-kcal_100g'] || 0),
              p: (p.nutriments?.proteins_100g || 0),
              c: (p.nutriments?.carbohydrates_100g || 0),
              f: (p.nutriments?.fat_100g || 0),
              fib: (p.nutriments?.fiber_100g || 0),
              defaultG: 100,
              source: 'Open Food Facts',
              srcClass: 'api'
            }));
        } catch (e) { return []; }
      };

      const fetchUSDA = async (query) => {
        const apiKey = 'DEMO_KEY';
        try {
          const url = `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=5&api_key=${apiKey}`;
          const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
          const data = await res.json();
          return (data.foods || [])
            .filter(f => (f.foodNutrients?.find(n => n.nutrientName === 'Energy')?.value || 0) > 0 || (f.foodNutrients?.find(n => n.nutrientName === 'Protein')?.value || 0) > 0)
            .map(f => ({
              id: 'usda_' + f.fdcId,
              name: f.description || 'Unknown',
              cals: (f.foodNutrients?.find(n => n.nutrientName === 'Energy')?.value || 0),
              p: (f.foodNutrients?.find(n => n.nutrientName === 'Protein')?.value || 0),
              c: (f.foodNutrients?.find(n => n.nutrientName === 'Carbohydrate, by difference')?.value || 0),
              f: (f.foodNutrients?.find(n => n.nutrientName === 'Total lipid (fat)')?.value || 0),
              fib: (f.foodNutrients?.find(n => n.nutrientName === 'Fiber, total dietary')?.value || 0),
              defaultG: 100,
              source: 'USDA',
              srcClass: 'api'
            }));
        } catch (e) { return []; }
      };

      const doSearch = async () => {
        const q = input.value.trim();
        const immediate = renderMerged(q);
        if (!q) {
          if (status) status.innerText = `Showing ${immediate.localCount} local Indian staples`;
          return;
        }
        if (status) status.innerText = `${immediate.localCount} local match(es) shown · Searching Open Food Facts + USDA...`;
        try {
          const [offResults, usdaResults] = await Promise.all([fetchOpenFoodFacts(q), fetchUSDA(q)]);
          const apiResults = [...offResults, ...usdaResults];
          if (!state.offCache) state.offCache = {};
          const cacheKey = q.toLowerCase();
          if (state.offCache[cacheKey]) delete state.offCache[cacheKey];
          state.offCache[cacheKey] = apiResults;
          const cacheKeys = Object.keys(state.offCache);
          if (cacheKeys.length > 25) {
            cacheKeys.slice(0, cacheKeys.length - 25).forEach(k => delete state.offCache[k]);
          }
          saveState();
          const finalCounts = renderMerged(q);
          if (status) status.innerText = `Local first (${finalCounts.localCount}) · Open Food Facts + USDA (${apiResults.length})`;
        } catch (e) {
          if (status) status.innerText = `API search unavailable — showing ${immediate.localCount} local match(es).`;
          renderMerged(q);
        }
      };

      btn.onclick = doSearch;
      input.oninput = () => {
        renderMerged(input.value.trim());
        clearTimeout(this._offSearchDebounce);
        this._offSearchDebounce = setTimeout(doSearch, 400);
      };
    }
  };

  const APEX_AI_COACH = {
    pendingAction: null,
    init() {
      const btnAsk = document.getElementById("btnAiAsk") || document.getElementById("btnAskAi");
      const btnAudit = document.getElementById("btnAiAudit") || document.getElementById("btnAutoAuditAi") || document.getElementById("btnAuditAi");
      const btnApply = document.getElementById("btnAiApply");
      if (btnAsk) btnAsk.onclick = () => this.handlePrompt();
      if (btnAudit) btnAudit.onclick = () => this.handlePrompt("Auto-Audit my daily habits, diet, tendon pain & study plan and give 3 high-impact fixes.");
      if (btnApply) {
        btnApply.onclick = () => {
          if (this.pendingAction) {
            const msg = this.applyActionPayload(this.pendingAction);
            showToast(msg || "Applied AI changes to app!");
            btnApply.innerText = "✓ Applied to App";
          } else {
            showToast("No pending AI action to apply.");
          }
        };
      }
    },
    normalizeDateStr(raw) {
      if (!raw) return null;
      const clean = String(raw).trim().replace(/(\d+)(st|nd|rd|th)\b/gi, "$1");
      if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
      const parsed = new Date(clean);
      if (!isNaN(parsed.getTime())) {
        const y = parsed.getFullYear();
        const m = String(parsed.getMonth() + 1).padStart(2, "0");
        const d = String(parsed.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
      }
      return clean;
    },
    extractJsonPayload(text) {
      if (!text) return null;
      const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
      const candidates = [];
      if (fenceMatch && fenceMatch[1]) candidates.push(fenceMatch[1].trim());
      const braceStart = text.indexOf("{");
      const braceEnd = text.lastIndexOf("}");
      if (braceStart !== -1 && braceEnd > braceStart) {
        candidates.push(text.slice(braceStart, braceEnd + 1));
      }
      for (const c of candidates) {
        try {
          const obj = JSON.parse(c);
          if (obj && typeof obj === "object") return obj;
        } catch (e) {}
      }
      return null;
    },
    parseOfflineExamCommand(prompt) {
      if (!prompt) return null;
      // e.g. "set physics as exam 18 feb 2027", "add chemistry exam on 2027-02-25"
      const m = prompt.match(/(?:set|add|update|schedule)\s+([a-z][a-z0-9 &+\-/]{1,30}?)\s+(?:as\s+)?(?:an?\s+)?exam(?:\s+(?:on|for|date))?\s+(\d{1,2}(?:st|nd|rd|th)?\s+[a-z]{3,9}\s+\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i);
      if (m) {
        const subject = m[1].trim().replace(/\b\w/g, ch => ch.toUpperCase());
        const date = this.normalizeDateStr(m[2]);
        return { Subject: subject, exam: `${subject} Exam`, date };
      }
      const m2 = prompt.match(/exam\s*[:\-]?\s*([a-z][a-z0-9 &+\-/]{1,30}?)\s+(?:on|date|at)?\s*(\d{1,2}(?:st|nd|rd|th)?\s+[a-z]{3,9}\s+\d{4}|\d{4}-\d{2}-\d{2})/i);
      if (m2) {
        const subject = m2[1].trim().replace(/\b\w/g, ch => ch.toUpperCase());
        const date = this.normalizeDateStr(m2[2]);
        return { Subject: subject, exam: `${subject} Exam`, date };
      }
      return null;
    },
    applyActionPayload(payload) {
      if (!payload || typeof payload !== "object") return null;
      const changes = [];
      const subj = payload.Subject || payload.subject || (Array.isArray(payload.subjects) ? payload.subjects[0] : null);
      const examName = payload.exam || payload.Exam || (subj ? `${subj} Exam` : null);
      const rawDate = payload.date || payload.Date || payload.examDate;
      const normDate = rawDate ? this.normalizeDateStr(rawDate) : null;

      if (subj || examName || normDate) {
        if (!state.examPlan) {
          state.examPlan = {
            exam: examName || "Board Exam",
            date: normDate || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
            hours: Number(payload.hours) || 5.5,
            sleepCutoff: payload.sleepCutoff || "22:00",
            quests: []
          };
        } else {
          if (examName) state.examPlan.exam = examName;
          if (normDate) state.examPlan.date = normDate;
          if (payload.hours) state.examPlan.hours = Number(payload.hours) || state.examPlan.hours;
          if (payload.sleepCutoff) state.examPlan.sleepCutoff = payload.sleepCutoff;
        }
        const questName = subj || examName;
        if (questName) {
          if (!Array.isArray(state.examPlan.quests)) state.examPlan.quests = [];
          const existing = state.examPlan.quests.find(q => (q.name || "").toLowerCase() === String(questName).toLowerCase());
          if (!existing) {
            const alloc = Number(payload.allocatedMins) || 90;
            const deepMins = Math.floor(alloc * (50 / 60));
            state.examPlan.quests.push({
              name: String(questName),
              priority: payload.priority || "Weak",
              allocatedMins: alloc,
              deepMins,
              recallMins: alloc - deepMins,
              completed: false,
              sessions: []
            });
          }
        }
        if (typeof APEX_FOCUS !== "undefined" && APEX_FOCUS.renderStudyPlan) {
          APEX_FOCUS.renderStudyPlan();
        }
        changes.push(`Exam plan updated: ${state.examPlan.exam} (${state.examPlan.date})`);
      }

      if (payload.phase === 1 || payload.phase === 2) {
        state.phase = payload.phase;
        if (typeof APEX_TRAIN !== "undefined" && APEX_TRAIN.renderWorkout) APEX_TRAIN.renderWorkout();
        changes.push(`Phase ${payload.phase} activated`);
      }
      if (typeof payload.tendonPain === "number") {
        state.tendonPain = payload.tendonPain;
        if (typeof APEX_TRAIN !== "undefined" && APEX_TRAIN.renderWorkout) APEX_TRAIN.renderWorkout();
        changes.push(`Tendon pain set to ${payload.tendonPain}/10`);
      }
      if (changes.length > 0) {
        saveState();
        return changes.join(" · ");
      }
      return null;
    },
    showApplyButton(payload) {
      const btnApply = document.getElementById("btnAiApply");
      this.pendingAction = payload;
      if (btnApply) {
        btnApply.innerText = "⚡ Apply to App";
        btnApply.classList.remove("hidden");
      }
    },
    async handlePrompt(overridePrompt = null) {
      const promptEl = document.getElementById("aiCoachPrompt");
      const prompt = (overridePrompt || (promptEl ? promptEl.value : "")).trim();
      const resp = document.getElementById("aiCoachResponse");
      const btnApply = document.getElementById("btnAiApply");
      if (!resp) return;
      resp.classList.remove("hidden");
      if (btnApply) btnApply.classList.add("hidden");
      if (!prompt) { resp.innerText = "Enter a question or tap Auto-Audit & Fix My Day."; return; }
      resp.innerText = "Analyzing...";
      const lower = prompt.toLowerCase();

      // Offline Remove / Clear / Delete Study Plan command
      if (/\b(remove|clear|delete|reset)\b/.test(lower) && /\b(study|exam|plan|quest|schedule)\b/.test(lower)) {
        state.examPlan = null;
        saveState();
        if (typeof APEX_FOCUS !== "undefined" && APEX_FOCUS.renderStudyPlan) {
          APEX_FOCUS.renderStudyPlan();
        }
        resp.innerText = "🧹 Study plan cleared & saved. Use the Study Quest Wizard or say 'set physics as exam 18 feb 2027' to add a new plan.";
        return;
      }

      // Offline Exam / Subject / Date command
      const examCmd = this.parseOfflineExamCommand(prompt);
      if (examCmd) {
        const appliedMsg = this.applyActionPayload(examCmd);
        this.showApplyButton(examCmd);
        resp.innerText = `⚡ ${appliedMsg}\nStudy Plan synced & saved. Tap "Apply to App" anytime to re-sync.`;
        return;
      }

      if (lower.includes("board mode") || lower.includes("phase 1")) {
        state.phase = 1; saveState();
        if (typeof APEX_TRAIN !== "undefined" && APEX_TRAIN.renderWorkout) APEX_TRAIN.renderWorkout();
        resp.innerText = "⚡ Phase 1 (Board Mode) activated. 3×/week home rotation & study priority elevated.";
        return;
      }
      if (lower.includes("lock-in") || lower.includes("phase 2")) {
        state.phase = 2; saveState();
        if (typeof APEX_TRAIN !== "undefined" && APEX_TRAIN.renderWorkout) APEX_TRAIN.renderWorkout();
        resp.innerText = "⚡ Phase 2 (8-Month Lock-In) activated. Focus Timer thresholds tightened.";
        return;
      }
      if (lower.includes("knee pain") || lower.includes("tendon")) {
        state.tendonPain = Math.max(state.tendonPain || 0, 5);
        saveState();
        if (typeof APEX_TRAIN !== "undefined" && APEX_TRAIN.renderWorkout) APEX_TRAIN.renderWorkout();
        resp.innerText = "⚠️ Patellar Tendon Gate raised above 3/10. Max jumps auto-swapped to tendon-safe isometric rehab.";
        return;
      }
      const aiCfg = state.aiConfig || {};
      const provider = aiCfg.provider || "google";
      const isFreeLlmLocal = /freellm/i.test(provider);
      if (isFreeLlmLocal || aiCfg.apiKey) {
        const isGoogle = /google|gemini/i.test(provider);
        const isGroq = /groq/i.test(provider);
        const key = (aiCfg.apiKey || "").trim();
        const model = (aiCfg.model || (isFreeLlmLocal ? "auto" : isGroq ? "llama-3.3-70b-versatile" : isGoogle ? "gemini-3.8-flash" : "openrouter/auto")).trim();
        const compactState = { phase: state.phase, week: state.week, tendonPain: state.tendonPain, waterL: state.waterL || 0, proteinG: Math.round((state.foodLog || []).reduce((s, f) => s + (f.p || 0), 0)), exam: state.examPlan ? `${state.examPlan.subject || state.examPlan.exam} (${state.examPlan.date})` : null };
        const systemCtx = `You are JARVIS, a warm, witty British butler in APEX 32. Live state: ${JSON.stringify(compactState)}. Fact-check all numbers against live state and answer concisely in 1-2 natural British butler sentences (plain text, zero markdown symbols). If updating exam/subject/date, phase, or tendonPain, append a JSON object like {"Subject":"Physics","exam":"Physics Exam","date":"YYYY-MM-DD"}.`;
        try {
          let text = "";
          const timeoutOpt = (typeof AbortSignal !== "undefined" && AbortSignal.timeout) ? { signal: AbortSignal.timeout(4500) } : {};
          if (isGoogle) {
            const fallbackModels = ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-flash-latest'];
            const modelsToTry = [model, ...fallbackModels.filter(m => m !== model)];
            let lastData = null;
            let lastStatus = 0;
            for (const tryModel of modelsToTry) {
              const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(tryModel)}:generateContent?key=${encodeURIComponent(key)}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contents: [{ parts: [{ text: `${systemCtx}\nTask: ${prompt}` }] }] }),
                ...timeoutOpt
              });
              lastStatus = res.status;
              const data = await res.json();
              lastData = data;
              if (res.ok && data?.candidates?.[0]?.content?.parts?.[0]?.text) {
                text = data.candidates[0].content.parts[0].text;
                break;
              }
              if (res.status !== 503 && res.status !== 404) {
                text = data?.error?.message || JSON.stringify(data);
                break;
              }
            }
            if (!text) text = lastData?.error?.message || `Gemini API unavailable (HTTP ${lastStatus})`;
          } else {
            const endpoint = isFreeLlmLocal
              ? "http://127.0.0.1:31415/v1/chat/completions"
              : (isGroq
                ? "https://api.groq.com/openai/v1/chat/completions"
                : "https://openrouter.ai/api/v1/chat/completions");
            const headers = { "Content-Type": "application/json" };
            if (!isFreeLlmLocal && key) headers["Authorization"] = `Bearer ${key}`;
            const res = await fetch(endpoint, {
              method: "POST",
              headers,
              body: JSON.stringify({
                model,
                messages: [
                  { role: "system", content: systemCtx },
                  { role: "user", content: prompt }
                ]
              }),
              ...timeoutOpt
            });
            const data = await res.json();
            text = data?.choices?.[0]?.message?.content || JSON.stringify(data);
          }
          const payload = this.extractJsonPayload(text);
          if (payload && (payload.Subject || payload.subject || payload.exam || payload.Exam || payload.date || payload.Date || payload.phase || typeof payload.tendonPain === "number")) {
            const appliedMsg = this.applyActionPayload(payload);
            this.showApplyButton(payload);
            resp.innerText = appliedMsg ? `${text}\n\n⚡ Auto-Applied: ${appliedMsg}` : text;
          } else {
            resp.innerText = text;
            if (btnApply && text.indexOf("```" + "json") !== -1) {
              btnApply.innerText = "⚡ Apply to App";
              btnApply.classList.remove("hidden");
            }
          }
        } catch (e) { resp.innerText = "AI API Error: " + e.message; }
      } else {
        resp.innerText = "AI Offline: Add a Gemini, Groq, or OpenRouter API Key in Settings (⚙️). Offline commands like 'set physics as exam 18 feb 2027', 'board mode', 'lock-in', and 'knee pain' work instantly.";
      }
    }
  };

  // --- HANDS-FREE JARVIS VOICE ASSISTANT (Continuous Mode + Smart Intent Router + Navigation) ---
  const APEX_JARVIS = {
    recognition: null,
    isListening: false,
    continuousActive: false,
    lastResultIdx: -1,
    pendingClarification: null,

    init() {
      const btnHeader = document.getElementById('btnJarvisHeader');
      const btnCard = document.getElementById('btnJarvisAiCard');
      [btnHeader, btnCard].forEach(b => {
        if (b && !b.dataset.bound) {
          b.dataset.bound = '1';
          b.onclick = () => this.toggleListen();
        }
      });
    },

    speak(text) {
      if (!text) return;
      if (typeof APEX_STATS !== 'undefined' && APEX_STATS.speakCoach) {
        const prevMode = APEX_STATS.voiceMode;
        if (prevMode === 'muted') APEX_STATS.voiceMode = 'jarvis';
        APEX_STATS.speakCoach(text, true);
        APEX_STATS.voiceMode = prevMode;
      } else if ('speechSynthesis' in window) {
        try {
          const clean = String(text).replace(/[#*`_~]/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim();
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(clean);
          u.lang = 'en-GB';
          u.rate = 0.96;
          u.pitch = 0.82;
          u.volume = 1.0;
          window.speechSynthesis.speak(u);
        } catch (e) {}
      }
    },

    setListeningUI(active) {
      this.isListening = active;
      ['btnJarvisHeader', 'btnJarvisAiCard'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('jarvis-listening', active);
      });
      const btnCard = document.getElementById('btnJarvisAiCard');
      if (btnCard) btnCard.innerText = active ? '🛑 Listening...' : '🎙️ JARVIS';
    },

    stopContinuous() {
      this.continuousActive = false;
      if (this.recognition) {
        try { this.recognition.stop(); } catch (e) {}
      }
      this.setListeningUI(false);
    },

    toggleListen() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        showToast('SpeechRecognition not supported on this browser — use the AI prompt box.');
        return;
      }
      if (this.continuousActive) {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        this.continuousActive = false;
        this.stopContinuous();
        showToast('JARVIS standing by.');
        return;
      }
      try {
        const rec = new SR();
        rec.lang = 'en-GB';
        rec.continuous = true;
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        this.recognition = rec;
        this.continuousActive = true;
        this.lastResultIdx = -1;

        rec.onstart = () => {
          this.setListeningUI(true);
          playHaptic(18);
          showToast('🎙️ JARVIS hands-free active...');
        };
        rec.onspeechstart = () => {
          if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        };
        rec.onresult = async (ev) => {
          const idx = ev.resultIndex ?? (ev.results.length - 1);
          const res = ev.results?.[idx];
          if (!res || !res.isFinal || idx === this.lastResultIdx) return;
          this.lastResultIdx = idx;
          const transcript = res[0]?.transcript?.trim() || '';
          if (!transcript) return;
          showToast(`Heard: "${transcript}"`);
          const promptEl = document.getElementById('aiCoachPrompt');
          if (promptEl) promptEl.value = transcript;
          await this.routeCommand(transcript);
        };
        rec.onerror = (ev) => {
          if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
            this.stopContinuous();
            showToast(`JARVIS Mic: ${ev.error}`);
          } else if (ev.error !== 'no-speech' && ev.error !== 'aborted') {
            showToast(`JARVIS Mic: ${ev.error}`);
          }
        };
        rec.onend = () => {
          if (this.continuousActive) {
            this.lastResultIdx = -1;
            setTimeout(() => {
              if (this.continuousActive) {
                try { rec.start(); } catch (e) { this.setListeningUI(false); }
              }
            }, 250);
          } else {
            this.setListeningUI(false);
          }
        };
        rec.start();
      } catch (e) {
        this.stopContinuous();
        showToast('Could not start JARVIS microphone');
      }
    },

    async routeCommand(raw) {
      const text = String(raw || '').trim();
      const lower = text.toLowerCase();
      const resp = document.getElementById('aiCoachResponse');
      const reply = (msg) => {
        if (resp) { resp.classList.remove('hidden'); resp.innerText = `🤖 JARVIS: ${msg}`; }
        showToast(`JARVIS: ${msg}`);
        this.speak(msg);
      };

      // 0a. Instant mute / stop talking / sleep command
      if (/\b(mute|shut up|stop talking|quiet|stop listening|jarvis sleep|go to sleep|stand down|quiet jarvis)\b/.test(lower)) {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        this.continuousActive = false;
        this.pendingClarification = null;
        this.stopContinuous();
        if (resp) { resp.classList.remove('hidden'); resp.innerText = '🤖 JARVIS: Standing by, sir.'; }
        showToast('JARVIS muted.');
        return;
      }

      // 0a-2. Resolve pending butler clarification
      if (this.pendingClarification) {
        const pending = this.pendingClarification;
        this.pendingClarification = null;
        if (pending.type === 'eggs') {
          const countM = lower.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/);
          const wordMap = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
          const qty = countM ? (parseInt(countM[1], 10) || wordMap[countM[1]] || 2) : 2;
          const method = /pan|toss|scrambl|fried|omelet/.test(lower) ? 'Pan-Tossed Egg' : 'Boiled Egg';
          const cals = Math.round((method === 'Pan-Tossed Egg' ? 92 : 78) * qty);
          const p = Math.round(6.3 * qty * 10) / 10;
          const entry = { id: 'jarvis_egg_' + Date.now(), name: `${qty}× ${method}`, cals, p, c: Math.round(0.6 * qty * 10) / 10, f: Math.round((method === 'Pan-Tossed Egg' ? 6.8 : 5.3) * qty * 10) / 10, fib: 0, servings: qty, addedAt: new Date().toLocaleDateString() };
          if (!state.foodLog) state.foodLog = [];
          state.foodLog.push(entry);
          saveState();
          if (typeof APEX_DIET !== 'undefined' && APEX_DIET.renderFoodLog) APEX_DIET.renderFoodLog();
          addXp('VIT', 5);
          reply(`Very good, sir. Logged ${entry.name}: ${cals} calories and ${p} grams of protein.`);
          return;
        }
        if (pending.type === 'exam') {
          await APEX_AI_COACH.handlePrompt(`set exam ${text}`);
          if (resp && resp.innerText) {
            const spoken = resp.innerText.replace(/```[\s\S]*?```/g, '').replace(/\s+/g, ' ').trim().slice(0, 220);
            this.speak(spoken);
          }
          return;
        }
      }

      // 0b. App navigation & camera commands (fuzzy matching for soft speech)
      const navClick = (selector) => {
        const el = document.querySelector(selector);
        if (el) { el.click(); return true; }
        return false;
      };
      if (/\b(open|go to|show|switch to)?\s*(today|home|dashboard|status)\b/.test(lower)) {
        if (navClick('[data-tab="today"]')) { reply('Right away, sir—pulling up your command dashboard.'); return; }
      }
      if (/\b(open|go to|show|switch to)?\s*(hoops|basketball|ball tab)\b/.test(lower) && !/\b(start|camera|ball ai)\b/.test(lower)) {
        if (navClick('[data-tab="hoops"], #tabHoops, [data-view="hoops"]')) { reply('Opening Hoops, sir.'); return; }
      }
      if (/\b(open|go to|show|switch to)?\s*(train|workout|gym|training)\b/.test(lower)) {
        if (navClick('[data-tab="train"], #tabTrain, [data-view="train"]')) { reply('Opening Training, sir.'); return; }
      }
      if (/\b(open|go to|show|switch to)?\s*(jump lab|sprint|vertical|jump)\b/.test(lower)) {
        if (navClick('[data-tab="stats"], [data-tab="lab"], #tabStats, [data-view="stats"]')) { reply('Opening Jump Lab and Sprint telemetry, sir.'); return; }
      }
      if (/\b(open|go to|show|switch to)?\s*(diet|food|nutrition|macros)\b/.test(lower)) {
        if (navClick('[data-tab="diet"], #tabDiet, [data-view="diet"]')) { reply('Opening Diet and Nutrition, sir.'); return; }
      }
      if (/\b(open|go to|show|switch to)?\s*(focus|study|exam|timer)\b/.test(lower)) {
        if (navClick('[data-tab="focus"], #tabFocus, [data-view="focus"]')) { reply('Opening Focus and Study, sir.'); return; }
      }
      if (/\b(open|show)?\s*(settings|config|preferences)\b/.test(lower)) {
        const m = document.getElementById('modalSettings');
        if (m) { m.classList.remove('hidden'); reply('Opening Settings, sir.'); return; }
      }
      if (/\b(turn\s+off|stop|disable|close|kill)\b.*\b(ball ai|hoops camera|camera|cam|tracker)\b/.test(lower)) {
        const hoopsBtn = document.getElementById('btnToggleHoopsCam');
        const jumpBtn = document.getElementById('btnToggleCamera');
        const hoopsActive = typeof APEX_HOOPS !== 'undefined' && Boolean(APEX_HOOPS.stream);
        const jumpActive = typeof APEX_STATS !== 'undefined' && Boolean(APEX_STATS.stream);
        if (hoopsActive && hoopsBtn) hoopsBtn.click();
        else if (jumpActive && jumpBtn) jumpBtn.click();
        else if (hoopsBtn) hoopsBtn.click();
        reply('Camera standing by, sir.');
        return;
      }
      if (/\b(turn\s+on|start|enable|open|launch)\b.*\b(ball ai|hoops camera|camera|cam|tracker|dribble)\b/.test(lower)) {
        const onHoops = document.querySelector('#view-hoops.active, #tab-hoops.active, [data-tab="hoops"].active');
        if (!onHoops) {
          navClick('[data-tab="hoops"], #tabHoops, [data-view="hoops"]');
        }
        setTimeout(() => {
          const btn = document.getElementById('btnToggleHoopsCam') || document.getElementById('btnToggleCamera');
          if (btn) btn.click();
        }, 120);
        reply('Ball AI camera activated, sir.');
        return;
      }

      // 1. Water logging: "log 500ml water", "add 1 liter water", "drank 250 ml"
      const waterM = lower.match(/(?:log|add|drank|drink)?\s*(\d+(?:\.\d+)?)\s*(ml|l|liter|litre|liters|litres)\s*(?:of\s+)?water/);
      if (waterM) {
        let ml = parseFloat(waterM[1]);
        if (/^l/.test(waterM[2])) ml = Math.round(ml * 1000);
        state.waterL = Math.round(((state.waterL || 0) + ml / 1000) * 100) / 100;
        saveState();
        if (typeof APEX_DIET !== 'undefined' && APEX_DIET.updateWaterUI) APEX_DIET.updateWaterUI();
        addXp('VIT', 5);
        reply(`Logged ${Math.round(ml)} millilitres of water. Total today is ${state.waterL} litres, sir.`);
        return;
      }

      // 2. Shooting logging: "add 3 makes in corner 3", "log 5 makes in paint", "2 misses wing 3"
      const shotM = lower.match(/(?:add|log)?\s*(\d+)\s*(make|makes|made|miss|misses|missed)\s*(?:in|from|at)?\s*(corner\s*3|wing\s*3|top\s*(?:of\s*key)?\s*3|paint|mid(?:\s*range)?|free\s*throw|ft)/);
      if (shotM) {
        const count = Math.max(1, parseInt(shotM[1], 10));
        const isMake = /^make|made/.test(shotM[2]);
        const zoneRaw = shotM[3];
        let zone = 'mid', zName = 'Mid-Range';
        if (/corner/.test(zoneRaw)) { zone = 'c3'; zName = 'Corner 3'; }
        else if (/wing/.test(zoneRaw)) { zone = 'w3'; zName = 'Wing 3'; }
        else if (/top/.test(zoneRaw)) { zone = 't3'; zName = 'Top of Key 3'; }
        else if (/paint/.test(zoneRaw)) { zone = 'paint'; zName = 'Paint'; }
        else if (/free|ft/.test(zoneRaw)) { zone = 'ft'; zName = 'Free Throw'; }
        if (!state.shooting) state.shooting = { paint: { m: 0, a: 0 }, mid: { m: 0, a: 0 }, c3: { m: 0, a: 0 }, w3: { m: 0, a: 0 }, t3: { m: 0, a: 0 }, ft: { m: 0, a: 0 } };
        if (!state.shooting[zone]) state.shooting[zone] = { m: 0, a: 0 };
        state.shooting[zone].a += count;
        if (isMake) { state.shooting[zone].m += count; addXp('AGI', count * 4); }
        saveState();
        if (typeof APEX_TRAIN !== 'undefined' && APEX_TRAIN.initShootingTracker) APEX_TRAIN.initShootingTracker();
        if (typeof APEX_HOOPS !== 'undefined' && APEX_HOOPS.updateHoopsFgRatio) APEX_HOOPS.updateHoopsFgRatio();
        reply(`Logged ${count} ${isMake ? 'makes' : 'misses'} in ${zName}, sir.`);
        return;
      }

      // 2b. Workout day switching: "go to saturday", "open monday workout", "show fri"
      const dayM = lower.match(/\b(?:go to|open|show|switch to)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)(?:\s+workout)?\b/);
      if (dayM && typeof APEX_TRAIN !== 'undefined') {
        const dayMap = {
          monday: 'Mon', mon: 'Mon', tuesday: 'Tue', tue: 'Tue',
          wednesday: 'Wed', wed: 'Wed', thursday: 'Thu', thu: 'Thu',
          friday: 'Fri', fri: 'Fri', saturday: 'Sat', sat: 'Sat',
          sunday: 'Sun', sun: 'Sun'
        };
        const fullDayMap = {
          Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday',
          Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday'
        };
        const dayKey = dayMap[dayM[1]] || dayM[1].slice(0, 3);
        const dayFull = fullDayMap[dayKey] || dayM[1];
        navClick('[data-tab="train"], #tabTrain, [data-view="train"]');
        APEX_TRAIN.activeDay = dayKey;
        document.querySelectorAll('#dayPicker [data-day], #dayPicker .day-pill, [data-day], .day-pill').forEach(el => {
          const val = (el.dataset.day || el.innerText || '').trim().toLowerCase();
          el.classList.toggle('active', val === dayKey.toLowerCase() || val === dayFull.toLowerCase());
        });
        if (APEX_TRAIN.renderWorkout) APEX_TRAIN.renderWorkout();
        reply(`Switched to ${dayFull}'s training session, sir.`);
        return;
      }

      // 2c. Set logging: "log 3 sets of bench press 80kg 6 reps" or "mark 2 sets done"
      const logSetM = lower.match(/\b(?:log|complete|mark)\s+(\d+)\s+sets?\s+(?:of\s+)?([a-z][a-z\s\-]{1,28}?)(?:\s+(\d+(?:\.\d+)?)\s*(?:kg|lbs?))?(?:\s+(\d+)\s*reps?)?$/);
      const markDoneM = lower.match(/\b(?:mark|complete|check)\s+(\d+)\s+sets?\s+done\b/);
      if (logSetM || markDoneM) {
        const setCount = Math.max(1, parseInt((logSetM || markDoneM)[1], 10));
        const exQuery = logSetM ? logSetM[2].trim() : '';
        const weightVal = logSetM && logSetM[3] ? logSetM[3] : null;
        const repsVal = logSetM && logSetM[4] ? logSetM[4] : null;
        let updated = 0;
        const rows = Array.from(document.querySelectorAll('#workoutPlanList .exercise-card, #workoutPlanList .ex-card, #workoutPlanList .workout-ex'));
        const targetCard = exQuery ? rows.find(c => (c.innerText || '').toLowerCase().includes(exQuery)) : rows[0];
        if (targetCard) {
          const setRows = Array.from(targetCard.querySelectorAll('.set-row, tr')).slice(0, setCount);
          setRows.forEach(sr => {
            const inputs = sr.querySelectorAll('input[type="number"], input');
            if (weightVal && inputs[0]) { inputs[0].value = weightVal; inputs[0].dispatchEvent(new Event('input', { bubbles: true })); }
            if (repsVal && inputs[1]) { inputs[1].value = repsVal; inputs[1].dispatchEvent(new Event('input', { bubbles: true })); }
            const chk = sr.querySelector('.set-check, .check-btn, input[type="checkbox"]');
            if (chk && !chk.classList.contains('done') && !chk.classList.contains('active') && !chk.checked) {
              chk.click();
              updated++;
            }
          });
        } else {
          const checks = Array.from(document.querySelectorAll('#workoutPlanList .set-check:not(.done):not(.active)')).slice(0, setCount);
          checks.forEach(c => { c.click(); updated++; });
        }
        if (updated > 0 || targetCard) {
          addXp('STR', Math.max(5, updated * 4));
          reply(`Logged ${updated || setCount} set${setCount === 1 ? '' : 's'}${exQuery ? ' of ' + exQuery : ''}${weightVal ? ' at ' + weightVal + 'kg' : ''}${repsVal ? ' for ' + repsVal + ' reps' : ''}, sir.`);
          return;
        }
      }

      // 2d. Food Removal / Undo: "remove egg", "delete milk", "undo last food", "clear food log"
      if (/\b(clear|reset|empty)\s+(?:the\s+)?food(?:\s+log)?\b/.test(lower)) {
        const removed = (state.foodLog || []).length;
        state.foodLog = [];
        saveState();
        if (typeof APEX_DIET !== 'undefined' && APEX_DIET.renderFoodLog) APEX_DIET.renderFoodLog();
        if (removed > 0) addXp('VIT', -Math.min(50, removed * 5));
        reply(`Cleared ${removed} item${removed === 1 ? '' : 's'} from your food log, sir.`);
        return;
      }
      if (/\bundo\s+(?:last\s+)?food\b/.test(lower)) {
        if (state.foodLog && state.foodLog.length > 0) {
          const popped = state.foodLog.pop();
          saveState();
          if (typeof APEX_DIET !== 'undefined' && APEX_DIET.renderFoodLog) APEX_DIET.renderFoodLog();
          addXp('VIT', -5);
          reply(`Removed ${popped.name} from your food log, sir.`);
        } else {
          reply('Your food log is already empty, sir.');
        }
        return;
      }
      const remFoodM = lower.match(/\b(?:remove|delete)\s+([a-z][a-z\s]{1,28})$/);
      if (remFoodM && !/study|exam|plan|quest/.test(lower)) {
        const target = remFoodM[1].trim();
        const log = state.foodLog || [];
        const idx = log.map(f => (f.name || '').toLowerCase()).findLastIndex(n => n.includes(target));
        if (idx >= 0) {
          const [removed] = log.splice(idx, 1);
          saveState();
          if (typeof APEX_DIET !== 'undefined' && APEX_DIET.renderFoodLog) APEX_DIET.renderFoodLog();
          addXp('VIT', -5);
          reply(`Removed ${removed.name} from your food log, sir.`);
          return;
        }
        reply(`I could not find ${target} in your food log, sir.`);
        return;
      }

      // 3. Food logging: "log 4 boiled eggs", "ate 2 scoop whey", "log paneer"
      if (/\b(log|add|ate|eat)\b/.test(lower) && /\beggs?\b/.test(lower) && !/\d+/.test(lower) && !/\b(boiled|raw|fried|pan|tossed|scrambled|omelet)\b/.test(lower)) {
        this.pendingClarification = { type: 'eggs' };
        reply('Certainly, sir—how many eggs shall I log, and were they boiled or pan-tossed?');
        return;
      }
      if (/^\s*(set|add|create)\s+(?:an?\s+)?exam\s*$/.test(lower)) {
        this.pendingClarification = { type: 'exam' };
        reply('Of course, sir—which subject and date shall I set for the exam?');
        return;
      }
      const foodM = lower.match(/^(?:log|add|ate|eat)\s+(\d+(?:\.\d+)?)?\s*(?:boiled\s+|raw\s+)?([a-z][a-z\s]{1,28})$/);
      if (foodM && !/water|make|miss|exam|phase|board|lock/.test(lower)) {
        const qty = parseFloat(foodM[1]) || 1;
        const query = foodM[2].trim();
        const pool = [...(DATA.INDIAN_FOOD_PACK || []), ...(state.customFoods || [])];
        const match = pool.find(f => (f.name || '').toLowerCase().includes(query) || query.includes((f.name || '').toLowerCase().split(' ')[0]));
        const entry = match
          ? (() => {
              const grams = qty * (match.unitG || match.defaultG || 100);
              const mult = grams / 100;
              return {
                id: match.id || ('jarvis_' + Date.now()),
                name: `${qty}× ${match.name}`,
                cals: Math.round((match.cals || 0) * mult),
                p: Math.round((match.p || 0) * mult * 10) / 10,
                c: Math.round((match.c || 0) * mult * 10) / 10,
                f: Math.round((match.f || 0) * mult * 10) / 10,
                fib: Math.round((match.fib || 0) * mult * 10) / 10,
                servings: qty,
                grams,
                addedAt: new Date().toLocaleDateString()
              };
            })()
          : (/egg/.test(query)
              ? { id: 'jarvis_egg_' + Date.now(), name: `${qty}× Boiled Egg`, cals: Math.round(78 * qty), p: Math.round(6.3 * qty * 10) / 10, c: Math.round(0.6 * qty * 10) / 10, f: Math.round(5.3 * qty * 10) / 10, fib: 0, servings: qty, grams: qty * 50, addedAt: new Date().toLocaleDateString() }
              : null);
        if (entry) {
          if (!state.foodLog) state.foodLog = [];
          state.foodLog.push(entry);
          saveState();
          if (typeof APEX_DIET !== 'undefined' && APEX_DIET.renderFoodLog) APEX_DIET.renderFoodLog();
          addXp('VIT', 5);
          reply(`Logged ${entry.name}: ${entry.cals} calories and ${entry.p} grams of protein.`);
          return;
        }
      }

      // 4. Stats query: "what are my stats", "my level", "check stats"
      if (/\b(stats|level|rank|vertical|protein|water|progress)\b/.test(lower) && /\b(what|my|check|tell|how)\b/.test(lower)) {
        const pTotal = Math.round((state.foodLog || []).reduce((s, f) => s + (f.p || 0), 0));
        const svj = state.player.standingVert ? `${(state.player.standingVert / 2.54).toFixed(1)} inches` : 'not recorded yet';
        const msg = `You are Level ${state.level || 1}, ${state.rank || 'E'}-Rank. Strength ${state.stats?.STR || 10}, Agility ${state.stats?.AGI || 10}, Vitality ${state.stats?.VIT || 10}. Protein today: ${pTotal} grams. Water: ${state.waterL || 0} litres. Best vertical: ${svj}.`;
        reply(msg);
        return;
      }

      // 5. Unclear speech check or fallback to APEX_AI_COACH
      if (text.length < 3 || /^[^a-z0-9]+$/i.test(text)) {
        this.pendingClarification = { type: 'general' };
        reply("Pardon me, sir—I didn't quite catch that. Could you elaborate?");
        return;
      }
      await APEX_AI_COACH.handlePrompt(text);
      if (resp && resp.innerText) {
        const spoken = resp.innerText.replace(/```[\s\S]*?```/g, '').replace(/\s+/g, ' ').trim().slice(0, 220);
        this.speak(spoken);
      }
    }
  };
  // --- 3. STUDY QUEST WIZARD & AUTO-ADJUSTER (`APEX_FOCUS`) ---
  const APEX_FOCUS = {
    activeMode: 'study',
    wizSubjects: [],

    init() {
      this.initModeTabs();
      this.initTimerControls();
      this.initStudyWizard();
      this.initEyeGuard();
      this.initScreenLog();
      this.updateUI();
      this.renderStudyPlan();
    },

    initModeTabs() {
      const btns = document.querySelectorAll('[data-fmode]');
      btns.forEach(btn => {
        btn.onclick = () => {
          this.activeMode = btn.dataset.fmode;
          btns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const fLabel = document.getElementById('focusTimerLabel');
          if (fLabel) fLabel.innerText = btn.innerText;
          this.updateUI();
        };
      });
    },

    initTimerControls() {
      let itv = null;
      const bStart = document.getElementById('btnFocusStart');
      const bReset = document.getElementById('btnFocusReset');
      const bLog = document.getElementById('btnFocusLog');

      if (bStart) {
        bStart.onclick = () => {
          if (itv) {
            clearInterval(itv);
            itv = null;
            bStart.innerText = 'Start';
            toggleWakeLock(false);
          } else {
            bStart.innerText = 'Pause';
            toggleWakeLock(true);
            itv = setInterval(() => {
              state.focusMins[this.activeMode] += 1/60;
              this.updateUI();
            }, 1000);
          }
        };
      }

      if (bReset) {
        bReset.onclick = () => {
          state.focusMins[this.activeMode] = 0;
          this.updateUI();
        };
      }

      if (bLog) {
        bLog.onclick = () => {
          addXp(this.activeMode === 'study' ? 'INT' : 'PER', 10);
          showToast('Focus Block Saved (+XP)');
        };
      }
    },

    updateUI() {
      const mins = state.focusMins[this.activeMode || 'study'] || 0;
      const disp = document.getElementById('focusTimerDisplay');
      if (disp) disp.innerText = `${Math.floor(mins)}:${String(Math.floor((mins*60)%60)).padStart(2,'0')}`;

      const updateProg = (mode, barId, textId, target) => {
        const val = state.focusMins[mode] || 0;
        const pct = Math.min(100, (val / target) * 100);
        const b = document.getElementById(barId);
        const t = document.getElementById(textId);
        if (b) b.style.width = pct + '%';
        if (t) t.innerText = `${Math.round(val)} / ${target}m`;
      };

      updateProg('study', 'studyProgressBar', 'studyProgText', state.player.studyTargetMin || 330);
      updateProg('shorts', 'shortsProgressBar', 'shortsProgText', state.player.shortsTargetMin || 120);
      updateProg('gaming', 'gamingProgressBar', 'gamingProgText', state.player.gamingCapMin || 60);
      updateProg('chat', 'chatProgressBar', 'chatProgText', state.player.chatCapMin || 15);

      const banner = document.getElementById('focusOvertimeBanner');
      if (banner) {
        banner.classList.toggle('hidden', !(state.focusMins.gaming > (state.player.gamingCapMin || 60) || state.focusMins.chat > (state.player.chatCapMin || 15)));
      }
    },

    initStudyWizard() {
      const wizExam = document.getElementById('wizExam');
      const wizHours = document.getElementById('wizHours');
      const wizHoursVal = document.getElementById('wizHoursVal');
      const wizSubList = document.getElementById('wizSubjectList');
      const wizNewSub = document.getElementById('wizNewSubject');
      const btnAddSub = document.getElementById('btnAddWizSubject');
      const btnStart = document.getElementById('btnStartStudyWizard');
      const btnFinal = document.getElementById('btnFinalizeStudyPlan');
      const btnAuto = document.getElementById('btnAutoAdjustStudy');
      const btnReconfig = document.getElementById('btnReconfigStudy');

      const updateSubjectsForExam = () => {
        if (!wizExam || !DATA.EXAM_PRESETS) return;
        const examName = wizExam.value;
        const preset = DATA.EXAM_PRESETS[examName] || ['Physics', 'Chemistry', 'Math'];
        this.wizSubjects = preset.map(sub => ({ name: sub, priority: 'Medium' }));
        
        this.renderWizSubjects();
      };

      if (wizExam) {
        wizExam.onchange = updateSubjectsForExam;
        updateSubjectsForExam();
      }

      if (wizHours && wizHoursVal) {
        wizHours.oninput = () => wizHoursVal.innerText = wizHours.value + ' h';
      }

      if (btnAddSub && wizNewSub) {
        btnAddSub.onclick = () => {
          const val = wizNewSub.value.trim();
          if (val) {
            this.wizSubjects.push({ name: val, priority: 'Medium' });
            wizNewSub.value = '';
            this.renderWizSubjects();
          }
        };
      }

      if (btnStart) {
        btnStart.onclick = () => document.getElementById('modalStudyWizard').classList.remove('hidden');
      }

      if (btnReconfig) {
        btnReconfig.onclick = () => document.getElementById('modalStudyWizard').classList.remove('hidden');
      }

      if (btnFinal) {
        btnFinal.onclick = () => {
          const exam = wizExam ? wizExam.value : 'Class 12 Boards';
          const wizDateEl = document.getElementById('wizDate');
          let date = wizDateEl ? wizDateEl.value : '';
          if (!date) {
            const d = new Date();
            d.setDate(d.getDate() + 30);
            date = d.toISOString().split('T')[0];
          }
          const hours = wizHours ? parseFloat(wizHours.value) : 5.5;
          const sleepCutoff = document.getElementById('wizSleep') ? document.getElementById('wizSleep').value : '22:00';

          // Normalized subject weights: Weak=3, Medium=2, Strong=1 (sum to exact totalMins)
          const totalMins = hours * 60;
          const weightMap = { Weak: 3, Medium: 2, Strong: 1 };
          const totalWeight = this.wizSubjects.reduce((sum, sub) => sum + (weightMap[sub.priority] || 2), 0);
          let runningMins = 0;
          const quests = this.wizSubjects.map((sub, i) => {
            const w = weightMap[sub.priority] || 2;
            let allocatedMins = Math.round((totalMins * w) / totalWeight);
            
            // Ensure exact sum for the last item
            if (i === this.wizSubjects.length - 1) {
              allocatedMins = totalMins - runningMins;
            }
            runningMins += allocatedMins;

            const deepMins = Math.floor(allocatedMins * (50 / 60));
            const recallMins = allocatedMins - deepMins;
            return {
              name: sub.name,
              priority: sub.priority,
              allocatedMins,
              deepMins,
              recallMins,
              completed: false,
              sessions: []
            };
          });

          state.examPlan = { exam, date, hours, sleepCutoff, quests };
          saveState();
          this.renderStudyPlan();
          document.getElementById('modalStudyWizard').classList.add('hidden');
          showToast('Study Plan Finalized!');
        };
      }

      if (btnAuto) {
        btnAuto.onclick = () => document.getElementById('modalAutoAdjust').classList.remove('hidden');
      }

      ['btnAdj3Days', 'btnAdjWeekend'].forEach(id => {
        const b = document.getElementById(id);
        if (b) {
          b.onclick = () => {
            if (!state.examPlan || !state.examPlan.quests) {
              document.getElementById('modalAutoAdjust').classList.add('hidden');
              return;
            }
            const totalUnfinished = state.examPlan.quests
              .filter(q => !q.completed)
              .reduce((sum, q) => sum + q.allocatedMins, 0);
            if (totalUnfinished <= 0) {
              document.getElementById('modalAutoAdjust').classList.add('hidden');
              showToast('No unfinished minutes to redistribute.');
              return;
            }
            const days = id === 'btnAdj3Days' ? 3 : 2; // weekend = Sat+Sun
            const perDay = Math.floor(totalUnfinished / days);
            let remaining = totalUnfinished - perDay * days;
            const now = new Date();
            let added = 0;
            for (let i = 1; i <= days; i++) {
              const future = new Date(now);
              future.setDate(future.getDate() + i);
              const futureStr = future.toISOString().split('T')[0];
              // Skip Sundays for redistribution (respect 22:00 cutoff / rest)
              if (future.getDay() === 0) continue;
              const share = perDay + (remaining > 0 ? (remaining--, 1) : 0);
              if (!state.examPlan.futureMins) state.examPlan.futureMins = {};
              state.examPlan.futureMins[futureStr] = (state.examPlan.futureMins[futureStr] || 0) + share;
              added += share;
            }
            saveState();
            this.renderStudyPlan();
            document.getElementById('modalAutoAdjust').classList.add('hidden');
            showToast(`Redistributed ${added} unfinished minutes over ${days} day(s).`);
          };
        }
      });
    },

    renderWizSubjects() {
      const list = document.getElementById('wizSubjectList');
      if (!list) return;
      list.innerHTML = '';
      this.wizSubjects.forEach((sub, idx) => {
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.gap = '6px';
        row.style.alignItems = 'center';
        row.innerHTML = `
          <span style="flex:1; font-size:13px; font-weight:700;">${sub.name}</span>
          <button class="status-pill info" type="button">${sub.priority}</button>
          <button class="icon-btn" style="width:28px;height:28px;" type="button">✕</button>
        `;
        row.querySelector('.status-pill').onclick = () => {
          if (sub.priority === 'Medium') sub.priority = 'Weak';
          else if (sub.priority === 'Weak') sub.priority = 'Strong';
          else sub.priority = 'Medium';
          this.renderWizSubjects();
        };
        row.querySelector('.icon-btn').onclick = () => {
          this.wizSubjects.splice(idx, 1);
          this.renderWizSubjects();
        };
        list.appendChild(row);
      });
    },

    renderStudyPlan() {
      const overview = document.getElementById('studyOverview');
      const btnStartWiz = document.getElementById('btnStartStudyWizard');
      const btnReconfig = document.getElementById('btnReconfigStudy');
      const list = document.getElementById('studyPlanList');
      if (!list) return;

      if (!state.examPlan) {
        if (overview) overview.classList.add('hidden');
        if (btnStartWiz) btnStartWiz.classList.remove('hidden');
        if (btnReconfig) btnReconfig.classList.add('hidden');
        list.innerHTML = '<div class="micro" style="text-align:center;padding:12px;">No active exam study plan. Click above to generate quests.</div>';
        return;
      }

      if (overview) overview.classList.remove('hidden');
      if (btnStartWiz) btnStartWiz.classList.add('hidden');
      if (btnReconfig) btnReconfig.classList.remove('hidden');

      const plan = state.examPlan;
      document.getElementById('viewExam').innerText = plan.exam;
      document.getElementById('viewDate').innerText = plan.date;
      const daysLeft = Math.max(0, Math.ceil((new Date(plan.date) - new Date()) / (1000 * 60 * 60 * 24)));
      document.getElementById('viewDaysLeft').innerText = daysLeft;
      document.getElementById('viewHours').innerText = plan.hours;
      document.getElementById('viewSleep').innerText = plan.sleepCutoff;

      list.innerHTML = '';
      plan.quests.forEach((q, idx) => {
        const deep = q.deepMins || Math.round(q.allocatedMins * (50 / 60));
        const recall = q.recallMins || (q.allocatedMins - deep);
        const row = document.createElement('div');
        row.className = `study-row ${q.completed ? 'done' : ''}`;
        row.innerHTML = `
          <div style="flex:1;">
            <div class="k">${q.name} (${q.priority} Priority)</div>
            <div class="micro">${q.allocatedMins} mins · 🍅 ${deep}m deep / ${recall}m recall · <span class="study-row-meta">${q.completed ? 'Done' : 'Pending'}</span></div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button class="btn sm volt btn-quest-timer" id="btn-quest-timer-${idx}" type="button">▶ Start Quest Timer</button>
            <div class="check-box">${q.completed ? '✓' : ''}</div>
          </div>
        `;
        const btnTimer = document.getElementById(`btn-quest-timer-${idx}`);
        if (btnTimer) {
          btnTimer.onclick = (e) => {
            e.stopPropagation();
            // Switch focus mode to study and start timer
            const focusTabs = document.querySelectorAll('[data-fmode]');
            focusTabs.forEach(t => t.classList.remove('active'));
            const studyTab = document.querySelector('[data-fmode="study"]');
            if (studyTab) {
              studyTab.classList.add('active');
            }
            // Set the focus timer target to deep+mins and toast
            showToast(`Quest Timer: ${q.name} — ${deep}m Deep + ${recall}m Recall`);
          };
        }
        const checkBox = row.querySelector('.check-box');
        if (checkBox) {
          checkBox.onclick = (e) => {
            e.stopPropagation();
            q.completed = !q.completed;
            if (q.completed) addXp('INT', 25);
            else addXp('INT', -25);
            recalculateLevelAndStats();
            saveState();
            this.renderStudyPlan();
          };
        }
        list.appendChild(row);
      });
    },

    initEyeGuard() {
      let t = 1200, running = false, itv = null;
      const btn = document.getElementById('toggleEyeGuard');
      if (btn) {
        btn.onclick = () => {
          running = !running;
          btn.innerText = running ? 'Disable' : 'Enable';
          if (running) {
            itv = setInterval(() => {
              t--;
              const cElem = document.getElementById('eyeGuardCountdown');
              if (cElem) cElem.innerText = `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
              if (t <= 0) {
                playHaptic(500);
                const alertElem = document.getElementById('eyeGuardAlert');
                if (alertElem) alertElem.classList.remove('hidden');
                t = 1200;
              }
            }, 1000);
          } else {
            clearInterval(itv);
          }
        };
      }
    },

    initScreenLog() {
      const btn = document.getElementById('btnSaveScreenLog');
      if (btn) {
        btn.onclick = () => {
          const phone = parseFloat(document.getElementById('phoneHoursInput').value) || 0;
          const pc = parseFloat(document.getElementById('pcHoursInput').value) || 0;
          if (!state.screenLog) state.screenLog = [];
          state.screenLog.push({ date: new Date().toLocaleDateString(), phone, pc });
          saveState();
          addXp('PER', 15);
          showToast('Screen Time Logged (+PER XP)');
        };
      }
    }
  };

  // --- 0. TRAIN & TIMER ENGINE (`APEX_TRAIN`) ---
  const APEX_TRAIN = {
    activeDay: 'Mon',
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(),
    sessionRunning: false,
    sessionSeconds: 5400,
    restRunning: false,
    restSeconds: 180,
    restInterval: null,
    sessionInterval: null,

    render() {
      // Auto-select today's day whenever Train tab opens (manual pill tap still overrides)
      const todayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
      this.activeDay = todayName;
      this.renderDayPicker();
      this.renderWorkout();
      this.renderCalendar();
    },

    init() {
      // Auto-select today's day on launch
      const todayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
      if (todayName) this.activeDay = todayName;
      this.renderDayPicker();
      this.renderWorkout();
      this.initTendonSlider();
      this.initSessionCap();
      this.initRestTimer();
      this.initShootingTracker();
      this.renderCalendar();
    },

    renderDayPicker() {
      const picker = document.getElementById('dayPicker');
      if (!picker) return;
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      picker.innerHTML = '';
      days.forEach(d => {
        const btn = document.createElement('button');
        btn.className = `seg-btn ${d === this.activeDay ? 'active' : ''}`;
        btn.type = 'button';
        btn.dataset.day = d;
        btn.innerText = d;
        btn.onclick = () => {
          this.activeDay = d;
          picker.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.renderWorkout();
        };
        picker.appendChild(btn);
      });
    },

    getPlanForDay(day) {
      if (state.phase === 1) {
        const bp = DATA.PHASE1_BOARD_PLAN;
        if (bp && bp[day]) return { ...bp[day], exercises: bp[day].exercises.map(ex => ({ ...ex })) };
        if (bp && bp.Mon) return { ...bp.Mon, exercises: bp.Mon.exercises.map(ex => ({ ...ex })) };
        return bp;
      }
      const plan = DATA.WEEKLY_WORKOUT_PLAN[day];
      if (!plan) return null;
      const week = state.week;
      const isDeload = week % 5 === 0;
      const mutated = { ...plan, goalBadge: null, goalBadgeClass: '', exercises: plan.exercises.map(ex => ({ ...ex })) };
      const goalStr = (state.player?.goal || '').toLowerCase();

      // Goal-Reactive Workout Engine
      if (goalStr.includes('lean bulk')) {
        mutated.goalBadge = 'LEAN BULK VOLUME (+1 SET)';
        mutated.goalBadgeClass = 'bulk';
        mutated.exercises.forEach(ex => {
          const isCompound = ex.type === 'weighted' || ex.type === 'heavy';
          if (isCompound) {
            ex.sets = (ex.sets || 3) + 1;
            ex.rest = (ex.rest || 120) + 15;
          }
        });
      } else if (goalStr.includes('weight loss') || goalStr.includes('recomp')) {
        mutated.goalBadge = 'RECOMP METABOLIC FINISHER';
        mutated.goalBadgeClass = 'recomp';
        mutated.exercises.forEach(ex => {
          if (ex.rest) ex.rest = Math.max(45, ex.rest - 15);
        });
        mutated.exercises.push({
          name: '10-Min Guard Conditioning Finisher',
          cue: 'Alternate 30s Shuttle Sprints / Jump Rope · 30s active bounce. High output, crisp footwork.',
          type: 'timed',
          sets: 5,
          rest: 45,
          category: 'conditioning'
        });
      } else {
        mutated.goalBadge = 'EXPLOSIVE GUARD · 180s ATP';
        mutated.goalBadgeClass = '';
      }

      if (isDeload) {
        mutated.subtitle += ' · DELOAD WEEK (~40% sets)';
        mutated.exercises.forEach(ex => {
          if (ex.type === 'weighted' || ex.type === 'heavy') {
            ex.sets = Math.max(1, Math.floor(ex.sets * 0.6));
          }
        });
      }
      if (state.tendonPain > 3) {
        mutated.exercises = mutated.exercises.map(ex => {
          if (ex.isJump || (ex.type === 'bodyweight' && /jump/.test(ex.name.toLowerCase()))) {
            const swap = DATA.TENDON_SWAPS[Math.floor(Math.random() * DATA.TENDON_SWAPS.length)];
            return { ...ex, name: swap.name, rx: swap.rx, type: swap.type, cue: swap.cue, sets: swap.sets, isTendonSwap: true };
          }
          return ex;
        });
      }
      return mutated;
    },

    
    renderWorkout() {
      const header = document.getElementById('workoutHeader');
      const list = document.getElementById('workoutPlanList');
      if (!header || !list) return;
      const plan = this.getPlanForDay(this.activeDay);
      if (!plan) { header.innerHTML = '<div class="micro">No plan for this day.</div>'; list.innerHTML = ''; return; }
      const week = state.week;
      const isDeload = week % 5 === 0;
      header.innerHTML = `<div style="font-weight:800;">${plan.title}</div><div class="micro">${plan.subtitle}${isDeload ? ' · DELOAD (−40% sets)' : ''}</div>${plan.goalBadge ? `<div class="goal-badge ${plan.goalBadgeClass || ''}">${plan.goalBadge}</div>` : ''}`;
      list.innerHTML = '';

      let currentBlock = '';
      plan.exercises.forEach((ex, idx) => {
        // Block Header Grouping
        let blockType = 'hypertrophy';
        let blockLabel = 'HYPERTROPHY & TENDON ARMOR';
        if (ex.isJump || ex.category === 'cns' || ex.isIso) {
          blockType = 'cns';
          blockLabel = 'CNS & ISOMETRIC CONTRAST';
        } else if (ex.category === 'heavy' || ex.type === 'heavy' || ex.type === 'weighted') {
          blockType = 'heavy';
          blockLabel = 'HEAVY STRENGTH';
        }

        if (currentBlock !== blockType) {
          currentBlock = blockType;
          const bHead = document.createElement('div');
          bHead.className = `ex-block-header ${blockType}`;
          bHead.innerText = blockLabel;
          list.appendChild(bHead);
        }

        const effectiveSets = (isDeload && (ex.type === 'weighted' || ex.type === 'heavy')) ? Math.max(1, Math.floor(ex.sets * 0.6)) : ex.sets;
        const item = document.createElement('div');
        item.className = 'ex-card' + (ex.isTendonSwap ? ' swapped' : '');

        // Clickable Rest Pill
        const restSec = ex.rest || 120;
        const prevBest = state.gymPRs && state.gymPRs[ex.rankKey] ? `Prev: ${state.gymPRs[ex.rankKey]}kg × 4` : '';

        item.innerHTML = `
          <div class="ex-top">
            <div>
              <h3 class="ex-name">${ex.name}</h3>
              <div class="ex-cue">${ex.cue || ''}</div>
              ${prevBest ? `<div class="prev-best-text">${prevBest}</div>` : ''}
            </div>
            <span class="status-pill ok rest-pill" data-rest="${restSec}" data-cue="${encodeURIComponent(ex.cue || '')}">${restSec}s rest ⏱️</span>
          </div>
          <div class="set-inputs-wrap" id="set-inputs-${idx}"></div>
        `;
        list.appendChild(item);

        // Clickable Rest Pill Event Listener
        const rPill = item.querySelector('.rest-pill');
        if (rPill) {
          rPill.onclick = () => {
            if (window.APEX_TRAIN) {
              window.APEX_TRAIN.restSeconds = restSec;
              const cueElem = document.getElementById('restCueText');
              if (cueElem) cueElem.innerText = decodeURIComponent(rPill.dataset.cue);
              const btnToggle = document.getElementById('btnRestToggle');
              if (btnToggle && btnToggle.innerText !== 'Pause') btnToggle.click();
              showToast(`Rest Timer Loaded: ${restSec}s`);
            }
          };
        }

        this.renderSetInputs(idx, ex, effectiveSets);
      });
    },

    renderSetInputs(idx, ex, setCount) {
      const container = document.getElementById(`set-inputs-${idx}`);
      if (!container) return;
      container.innerHTML = '';
      for (let s = 0; s < setCount; s++) {
        const row = document.createElement('div');
        row.className = 'set-row';
        let inputHtml = '';
        if (ex.type === 'warmup' || ex.type === 'court') {
          inputHtml = `<span class="micro tag court" style="grid-column: span 3;">Ready</span>`;
        } else if (ex.type === 'weighted' || ex.type === 'heavy') {
          inputHtml = `<input type="number" step="2.5" placeholder="kg" id="set-${idx}-${s}-kg" /><input type="number" placeholder="reps" id="set-${idx}-${s}-reps" />`;
        } else if (ex.type === 'timed') {
          inputHtml = `<input type="number" placeholder="sec" id="set-${idx}-${s}-sec" style="grid-column: span 2;" />`;
        } else {
          inputHtml = `<input type="number" placeholder="reps" id="set-${idx}-${s}-reps" style="grid-column: span 2;" />`;
        }

        row.innerHTML = `
          <span class="set-idx">${s + 1}</span>
          ${inputHtml}
          <button class="set-check-btn" id="btn-check-${idx}-${s}" type="button">✓</button>
        `;
        container.appendChild(row);

        const checkBtn = row.querySelector(`.set-check-btn`);
        if (checkBtn) {
          checkBtn.onclick = () => {
            checkBtn.classList.toggle('done');
            if (checkBtn.classList.contains('done')) {
              playHaptic(50);
              this.markSetDone(idx, ex);
            }
          };
        }
      }
    },


    markSetDone(idx, ex) {
      const setCount = ex.sets;
      let maxWeight = 0;
      for (let s = 0; s < setCount; s++) {
        const kgEl = document.getElementById(`set-${idx}-${s}-kg`);
        if (kgEl) { const v = parseFloat(kgEl.value) || 0; if (v > maxWeight) maxWeight = v; }
      }
      if (ex.rankKey && maxWeight > 0) {
        const prev = state.gymPRs[ex.rankKey] || 0;
        if (maxWeight > prev) {
          state.gymPRs[ex.rankKey] = maxWeight;
          addXp('STR', 15);
          showToast(`PR: ${ex.rankKey} ${maxWeight}kg (+STR XP)`);
        }
      }
      if (ex.isJump) { addXp('AGI', 10); showToast('Jump set logged (+AGI XP)'); }
      markCalendarCompleted();
      saveState();
      this.renderWorkout();
    },

    initTendonSlider() {
      const slider = document.getElementById('tendonSlider');
      const value = document.getElementById('tendonValue');
      const banner = document.getElementById('tendonAlertBanner');
      if (slider) {
        slider.oninput = () => {
          const v = parseInt(slider.value);
          if (value) value.innerText = `${v} / 10`;
          if (banner) banner.classList.toggle('hidden', v <= 3);
          if (v > 3) this.renderWorkout();
          saveState();
        };
      }
    },

    initSessionCap() {
      const btnStart = document.getElementById('btnSessionStart');
      const btnReset = document.getElementById('btnSessionReset');
      const btnCool = document.getElementById('btnCooldownStart');
      const display = document.getElementById('sessionTimerDisplay');
      const ring = document.getElementById('sessionTimerRing');
      const updateDisplay = () => {
        const m = Math.floor(this.sessionSeconds / 60);
        const s = this.sessionSeconds % 60;
        if (display) display.innerText = `${m}:${String(s).padStart(2, '0')}`;
        if (ring) ring.style.strokeDashoffset = 194.8 - (194.8 * this.sessionSeconds / 5400);
      };
      if (btnStart) {
        btnStart.onclick = () => {
          if (this.sessionInterval) {
            clearInterval(this.sessionInterval);
            this.sessionInterval = null;
            btnStart.innerText = 'Start Cap';
          } else {
            btnStart.innerText = 'Pause Cap';
            this.sessionInterval = setInterval(() => {
              this.sessionSeconds = Math.max(0, this.sessionSeconds - 1);
              updateDisplay();
              if (this.sessionSeconds <= 0) {
                clearInterval(this.sessionInterval);
                this.sessionInterval = null;
                btnStart.innerText = 'Start Cap';
                showToast('90-Min Cap Reached — End Session');
              }
            }, 1000);
          }
        };
      }
      if (btnReset) {
        btnReset.onclick = () => {
          this.sessionSeconds = 5400;
          updateDisplay();
          if (this.sessionInterval) clearInterval(this.sessionInterval);
          this.sessionInterval = null;
          if (btnStart) btnStart.innerText = 'Start Cap';
        };
      }
      if (btnCool) {
        btnCool.onclick = () => {
          this.sessionSeconds = 300;
          updateDisplay();
          showToast('5m Cooldown Started');
          if (this.sessionInterval) clearInterval(this.sessionInterval);
          this.sessionInterval = null;
          if (btnStart) btnStart.innerText = 'Start Cap';
          this.sessionInterval = setInterval(() => {
            this.sessionSeconds = Math.max(0, this.sessionSeconds - 1);
            updateDisplay();
            if (this.sessionSeconds <= 0) {
              clearInterval(this.sessionInterval);
              this.sessionInterval = null;
              if (btnStart) btnStart.innerText = 'Start Cap';
              showToast('Cooldown Complete');
            }
          }, 1000);
        };
      }
      updateDisplay();
    },

    initRestTimer() {
      const btnMinus = document.getElementById('btnRestMinus');
      const btnToggle = document.getElementById('btnRestToggle');
      const btnPlus = document.getElementById('btnRestPlus');
      const btnReset = document.getElementById('btnRestReset');
      const display = document.getElementById('restTimerDisplay');
      const ring = document.getElementById('restTimerRing');
      const mini = document.getElementById('miniTimer');
      const miniVal = document.getElementById('miniTimerValue');
      const miniToggle = document.getElementById('miniTimerToggle');
      const miniClose = document.getElementById('miniTimerClose');
      const updateRestUI = () => {
        const m = Math.floor(this.restSeconds / 60);
        const s = this.restSeconds % 60;
        if (display) display.innerText = `${m}:${String(s).padStart(2, '0')}`;
        if (miniVal) miniVal.innerText = `${m}:${String(s).padStart(2, '0')}`;
        if (ring) ring.style.strokeDashoffset = 213.6 - (213.6 * this.restSeconds / 180);
      };
      const showMini = (show) => { if (mini) mini.classList.toggle('hidden', !show); };
      if (btnMinus) btnMinus.onclick = () => { this.restSeconds = Math.max(0, this.restSeconds - 15); updateRestUI(); };
      if (btnPlus) btnPlus.onclick = () => { this.restSeconds = Math.min(600, this.restSeconds + 15); updateRestUI(); };
      if (btnReset) btnReset.onclick = () => { this.restSeconds = 180; updateRestUI(); if (this.restInterval) clearInterval(this.restInterval); this.restInterval = null; if (btnToggle) btnToggle.innerText = 'Start'; };
      if (btnToggle) {
        btnToggle.onclick = () => {
          if (this.restInterval) {
            clearInterval(this.restInterval);
            this.restInterval = null;
            btnToggle.innerText = 'Start';
            showMini(false);
          } else {
            this.restInterval = setInterval(() => {
              this.restSeconds = Math.max(0, this.restSeconds - 1);
              updateRestUI();
              showMini(true);
              if (miniToggle) miniToggle.innerText = 'Pause';
              if (this.restSeconds <= 0) {
                clearInterval(this.restInterval);
                this.restInterval = null;
                btnToggle.innerText = 'Start';
                showMini(false);
                showToast('Rest Complete — Next Set');
                playHaptic(200);
              }
            }, 1000);
            btnToggle.innerText = 'Pause';
            showMini(true);
          }
        };
      }
      if (miniToggle) miniToggle.onclick = () => btnToggle.click();
      if (miniClose) miniClose.onclick = () => { showMini(false); };
      updateRestUI();
      showMini(false);
    },

    initShootingTracker() {
      const zones = document.getElementById('shootingZones');
      if (!zones) return;
      if (!state.shooting || typeof state.shooting !== 'object') {
        state.shooting = { paint: { m: 0, a: 0 }, mid: { m: 0, a: 0 }, c3: { m: 0, a: 0 }, w3: { m: 0, a: 0 }, t3: { m: 0, a: 0 }, ft: { m: 0, a: 0 } };
      }
      const btnReset = document.getElementById('btnResetShooting');
      if (btnReset && !btnReset.dataset.bound) {
        btnReset.dataset.bound = '1';
        btnReset.onclick = () => {
          DATA.SHOOTING_ZONES.forEach(z => { state.shooting[z.id] = { m: 0, a: 0 }; });
          if (typeof APEX_STATS !== 'undefined') { APEX_STATS.lastAutoShot = null; APEX_STATS.shotAttempts = 0; }
          saveState();
          this.initShootingTracker();
          showToast('Shooting session reset');
        };
      }
      zones.innerHTML = '';
      DATA.SHOOTING_ZONES.forEach(zone => {
        if (!state.shooting[zone.id]) state.shooting[zone.id] = { m: 0, a: 0 };
        const s = state.shooting[zone.id];
        const pct = s.a > 0 ? Math.round((s.m / s.a) * 100) : 0;
        const card = document.createElement('div');
        card.className = 'shooting-zone';
        card.innerHTML =
          `<div class="zone-info"><span class="zone-name">${zone.label}</span><span class="zone-score tabular" id="zone-score-${zone.id}">${s.m}/${s.a} · ${pct}%</span></div>` +
          `<div class="zone-btns">` +
          `<button class="btn sm volt shot-btn" id="shot-make-${zone.id}" type="button" aria-label="Add make in ${zone.label}">+Make</button>` +
          `<button class="btn sm shot-btn sub" id="shot-submake-${zone.id}" type="button" aria-label="Subtract make in ${zone.label}">−Make</button>` +
          `<button class="btn sm danger shot-btn" id="shot-miss-${zone.id}" type="button" aria-label="Add miss in ${zone.label}">+Miss</button>` +
          `<button class="btn sm shot-btn sub" id="shot-submiss-${zone.id}" type="button" aria-label="Subtract miss in ${zone.label}">−Miss</button>` +
          `</div>`;
        zones.appendChild(card);
        document.getElementById(`shot-make-${zone.id}`).onclick = () => {
          state.shooting[zone.id].m++;
          state.shooting[zone.id].a++;
          saveState(); this.updateShootingUI(); addXp('AGI', 2);
        };
        document.getElementById(`shot-submake-${zone.id}`).onclick = () => {
          const z = state.shooting[zone.id];
          if (z.m > 0) { z.m--; z.a = Math.max(z.m, z.a - 1); saveState(); this.updateShootingUI(); }
        };
        document.getElementById(`shot-miss-${zone.id}`).onclick = () => {
          state.shooting[zone.id].a++;
          saveState(); this.updateShootingUI();
        };
        document.getElementById(`shot-submiss-${zone.id}`).onclick = () => {
          const z = state.shooting[zone.id];
          if (z.a > z.m) { z.a--; saveState(); this.updateShootingUI(); }
        };
      });
      this.updateShootingUI();
    },

    updateShootingUI() {
      const sh = state.shooting || {};
      const g = (id) => sh[id] || { m: 0, a: 0 };
      const paint = g('paint'), mid = g('mid'), c3 = g('c3'), w3 = g('w3'), t3 = g('t3'), ft = g('ft');
      DATA.SHOOTING_ZONES.forEach(zone => {
        const z = g(zone.id);
        const pct = z.a > 0 ? Math.round((z.m / z.a) * 100) : 0;
        const el = document.getElementById(`zone-score-${zone.id}`);
        if (el) el.innerText = `${z.m}/${z.a} · ${pct}%`;
      });
      const fgm = paint.m + mid.m + c3.m + w3.m + t3.m;
      const fga = paint.a + mid.a + c3.a + w3.a + t3.a;
      const tpm = c3.m + w3.m + t3.m;
      const tpa = c3.a + w3.a + t3.a;
      const ftm = ft.m, fta = ft.a;
      const pts = (2 * (fgm - tpm)) + (3 * tpm) + ftm;
      const fgPct = fga > 0 ? ((fgm / fga) * 100).toFixed(1) : '0.0';
      const tpPct = tpa > 0 ? ((tpm / tpa) * 100).toFixed(1) : '0.0';
      const ftPct = fta > 0 ? ((ftm / fta) * 100).toFixed(1) : '0.0';
      const efg = fga > 0 ? (((fgm + 0.5 * tpm) / fga) * 100).toFixed(1) : '0.0';
      const tsDenom = 2 * (fga + 0.44 * fta);
      const ts = tsDenom > 0 ? ((pts / tsDenom) * 100).toFixed(1) : '0.0';
      const totalText = document.getElementById('shootingTotalText');
      if (totalText) totalText.innerText = `${fgm}/${fga} · ${fga > 0 ? Math.round((fgm / fga) * 100) : 0}%`;
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.innerText = val; };
      set('bsFG', `${fgm}/${fga}`); set('bsFGPct', `${fgPct}%`);
      set('bs3P', `${tpm}/${tpa}`); set('bs3PPct', `${tpPct}%`);
      set('bsFT', `${ftm}/${fta}`); set('bsFTPct', `${ftPct}%`);
      set('bsEFG', `${efg}%`);
      set('bsTS', `${ts}%`); set('bsPTS', `${pts} PTS`);
      const htFg = document.getElementById('htFgRatio');
      if (htFg) htFg.innerText = `${fgm}/${fga}`;
      const hoopsHudRight = document.getElementById('hoopsHudRight');
      if (hoopsHudRight) hoopsHudRight.innerText = `${fgm}/${fga}`;
      if (window.APEX_HOOPS) {
        window.APEX_HOOPS.drawMiniCourt();
        window.APEX_HOOPS.renderActiveDrill();
      }
    },

    renderCalendar() {
      const grid = document.getElementById('calGrid');
      if (!grid) return;
      const year = this.calYear;
      const month = this.calMonth;
      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

      const calMonthYear = document.getElementById('calMonthYear');
      if (calMonthYear) calMonthYear.innerText = `${monthNames[month]} ${year}`;

      const prevBtn = document.getElementById('calPrev');
      if (prevBtn && !prevBtn._wired) {
        prevBtn._wired = true;
        prevBtn.onclick = () => {
          this.calMonth--;
          if (this.calMonth < 0) { this.calMonth = 11; this.calYear--; }
          this.renderCalendar();
        };
      }
      const nextBtn = document.getElementById('calNext');
      if (nextBtn && !nextBtn._wired) {
        nextBtn._wired = true;
        nextBtn.onclick = () => {
          this.calMonth++;
          if (this.calMonth > 11) { this.calMonth = 0; this.calYear++; }
          this.renderCalendar();
        };
      }

      let html = '';
      dow.forEach(d => { html += `<div class="cal-day dow">${d}</div>`; });
      for (let i = 0; i < firstDay; i++) html += `<div class="cal-day empty"></div>`;
      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const status = state.calendarLog && state.calendarLog[dateStr];
        const isToday = dateStr === todayStr ? 'today' : '';
        const cls = `cal-day ${isToday} ${status || ''}`;
        const mark = status === 'completed' ? '✓' : status === 'missed' ? '✕' : status === 'rest' ? '–' : '';
        html += `<div class="${cls}" data-date="${dateStr}" title="${dateStr}">${day}${mark ? '<br><span class="cal-mark">' + mark + '</span>' : ''}</div>`;
      }
      grid.innerHTML = html;
      grid.querySelectorAll('.cal-day:not(.dow):not(.empty)').forEach(cell => {
        cell.onclick = () => {
          const dStr = cell.dataset.date;
          if (!dStr) return;
          if (!state.calendarLog) state.calendarLog = {};
          const cur = state.calendarLog[dStr];
          if (cur === 'completed') state.calendarLog[dStr] = 'rest';
          else if (cur === 'rest') delete state.calendarLog[dStr];
          else state.calendarLog[dStr] = 'completed';
          saveState();
          this.renderCalendar();
          showToast(`📅 ${dStr}: ${state.calendarLog[dStr] || 'Cleared'}`);
        };
      });
    },
  };

  // --- 4. LIVE MEDIAPIPE CAMERA VISION (`APEX_STATS`) ---
  const APEX_STATS = {
    poseLandmarker: null,
    objectDetector: null,
    stream: null,
    animationId: null,
    mode: 'jump',
    baselineY: null,
    isDipping: false,
    lowestDipY: null,
    isFlying: false,
    takeoffTime: 0,
    peakJumpHeight: 0,
    rep1Velocity: null,
    lastY: null,
    lastTime: 0,
    isConcentric: false,
    repStartTime: 0,
    repStartPixels: 0,
    dribbleCount: 0,
    crossoverCount: 0,
    shotAttempts: 0,
    ballLastSide: null,
    ballState: 'low',
    isShotRelease: false,
    autoSyncShots: true,
    hoopSide: 'right',
    lastAutoShot: null,
    ballTrack: [],
    shotCooldownUntil: 0,
    shotBannerText: '',
    shotBannerUntil: 0,
    lastPoseLandmarks: null,
    // Sprint Gate (athlete-lens port + Solo 100m Walk-Back Timer)
    sprintDistM: 10,
    sprintTriggerMode: 'beep',
    sprintWalkbackDelayS: 25,
    sprintWalkbackEndMs: 0,
    sprintWalkbackInterval: null,
    sprintArmed: false,
    sprintRunning: false,
    sprintStartMs: 0,
    sprintFinishMs: null,
    sprintLastHipX: null,
    sprintLastSplit: null,
    sprintBeepTimers: [],
    baselineAnkleY: null,
    lastInferMs: 0,
    cachedPoseRes: null,
    cachedObjRes: null,
    // HUD Video Recorder
    mediaRecorder: null,
    recordedChunks: [],
    isRecording: false,
    recordedUrl: null,
    activeFacingMode: 'user',
    // Velocity-Adaptive Landmark Smoother & Biomechanics State
    smoothedLandmarks: null,
    prevHipY: null,
    prevHipTime: null,
    prevTorsoX: null,
    prevTorsoTime: null,
    landingValgusStatus: '',
    peakVelRep: 0,
    velSamples: [],
    // Dual-Fusion Ball AI & Voice Coach
    wristBallState: 'high',
    wristLastSide: null,
    lastBallDetTime: 0,
    lastDribbleTime: 0,
    lastHeadDownWarnTime: 0,
    voiceMode: 'jarvis',
    lastVoiceTime: 0,
    lastVoiceLines: {},
    testerHeightCm: null,
    baselineFootY: null,
    prevFootY: null,
    prevFootTime: null,
    personCalib: [],
    sprintPrevTorsoXByPerson: [],
    islandCaption: 'APEX AI READY',
    islandCaptionColor: '#00f5d4',
    islandCaptionUntil: 0,

    smoothLandmarks(raw) {
      if (!raw || !raw.length) return raw;
      if (!this.smoothedLandmarks || this.smoothedLandmarks.length !== raw.length) {
        this.smoothedLandmarks = raw.map(lm => ({ x: lm.x, y: lm.y, z: lm.z || 0, visibility: lm.visibility ?? 1 }));
        return this.smoothedLandmarks;
      }
      const keyIdx = new Set([0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30]);
      for (let i = 0; i < raw.length; i++) {
        const cur = raw[i];
        const prev = this.smoothedLandmarks[i];
        if (!cur) continue;
        // Exponential velocity-adaptive alpha: rock-solid when still, zero lag on explosive motion
        const disp = Math.hypot(cur.x - prev.x, cur.y - prev.y);
        const alpha = keyIdx.has(i)
          ? Math.min(0.92, Math.max(0.22, disp * 18))
          : Math.min(0.85, Math.max(0.28, disp * 14));
        prev.x += (cur.x - prev.x) * alpha;
        prev.y += (cur.y - prev.y) * alpha;
        prev.z += ((cur.z || 0) - prev.z) * alpha;
        prev.visibility = cur.visibility ?? 1;
      }
      return this.smoothedLandmarks;
    },

    getPreferredVoice(mode) {
      if (!('speechSynthesis' in window)) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return null;
      if (mode === 'jarvis') {
        const gbMale = voices.find(v => /en[-_]GB/i.test(v.lang) && /daniel|george|arthur|oliver|ryan|google uk english male|male/i.test(v.name));
        if (gbMale) return gbMale;
        const gbAny = voices.find(v => /en[-_]GB/i.test(v.lang));
        if (gbAny) return gbAny;
      }
      return voices.find(v => /en[-_](US|GB)/i.test(v.lang)) || voices[0] || null;
    },

    speakCoach(text, force = false, onStart = null) {
      if (!text) return;
      const cleanText = String(text)
        .replace(/[#*`_~]/g, '')
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!cleanText) return;
      this.islandCaption = cleanText;
      this.islandCaptionUntil = performance.now() + 2600;
      if (this.voiceMode === 'muted') {
        if (typeof onStart === 'function') onStart();
        return;
      }
      if (!('speechSynthesis' in window)) {
        if (typeof onStart === 'function') onStart();
        return;
      }
      const now = performance.now();
      if (!force && now - this.lastVoiceTime < 1800) return;
      this.lastVoiceTime = now;
      try {
        // Gentle cancel only if already speaking (plays cleanly alongside YT Music)
        if (window.speechSynthesis.speaking) window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(cleanText);
        const voice = this.getPreferredVoice(this.voiceMode);
        if (voice) u.voice = voice;
        u.lang = this.voiceMode === 'jarvis' ? 'en-GB' : 'en-US';
        u.rate = this.voiceMode === 'savage' ? 1.12 : (this.voiceMode === 'jarvis' ? 0.96 : 1.02);
        u.pitch = this.voiceMode === 'savage' ? 0.92 : (this.voiceMode === 'jarvis' ? 0.95 : 1.0);
        u.volume = force ? 1.0 : 0.92;
        if (typeof onStart === 'function') {
          let fired = false;
          const fire = () => { if (!fired) { fired = true; onStart(); } };
          u.onstart = fire;
          setTimeout(fire, 180);
        }
        window.speechSynthesis.resume();
        window.speechSynthesis.speak(u);
      } catch (e) {
        if (typeof onStart === 'function') onStart();
      }
    },

    getVoiceLine(kind) {
      const mode = this.voiceMode === 'muted' ? 'pro' : (this.voiceMode || 'jarvis');
      const bank = {
        jarvis: {
          headDown: [
            'Eyes up, sir. The rim is above the horizon.',
            'Scanning the floor won\'t reveal the open corner.',
            'Chin up. Full-court awareness wins possessions.',
            'Might I suggest glancing at your target rather than your laces?',
            'Elevate your sightline, sir. Telemetry prefers vision up.',
            'Keep your head on a swivel — defenders feed on tunnel vision.',
            'Posture check: eyes toward the rim, handles stay tight.',
            'Visual sensors locked on the hardwood. Bring them up, sir.'
          ],
          crossover: [
            'Crisp lateral shift. Nicely executed, sir.',
            'Ankles briefly compromised. Clean change of direction.',
            'Textbook hip drop on that crossover.',
            'Decisive separation generated. Carry on.',
            'Smooth transfer across the midline. Very sharp.',
            'Explosive first step off the cross, sir.',
            'That defender would need a recalibration after that one.',
            'Velocity spike detected on the crossover. Brilliant.'
          ],
          dribble10: [
            'Ten repetitions logged. Rhythm holds steady.',
            'Ten clean bounces. Shall we accelerate the cadence?',
            'Decade of handles complete. Maintain fingertip control.',
            'Ten crisp pounds. Low center of gravity looks optimal.',
            'Ten reps registered in telemetry. Pressing onward, sir.',
            'Consistency confirmed at ten dribbles. Well done.',
            'Ten down. The ball appears magnetically tethered.',
            'Handle sequence at ten. Keep the off-arm ready.'
          ],
          make: [
            'Splendid arc, sir. Right through the cylinder.',
            'Pure nylon. Ballistics calculations were spotless.',
            'Direct hit. The net scarcely moved.',
            'Bucket confirmed. Elegance in motion, sir.',
            'Textbook release and follow-through. Points on the board.',
            'Trajectory optimal. That one never touched iron.',
            'Flawless execution, sir. Another make logged.',
            'Clean drop. Shall we make it two in a row?'
          ],
          miss: [
            'Slight deviation on that arc, sir. Recalibrate the wrist.',
            'Off the mark. Let\'s hold the gooseneck a fraction longer.',
            'Rim contact recorded. Keep your elbow tucked under the sphere.',
            'A touch flat. Add three degrees of launch angle, sir.',
            'Just short of perfection. Drive upward through your toes.',
            'Logged as a miss. Next repetition will be sharper.',
            'Balance drifted slightly on release. Reset and fire again.',
            'Data noted. Adjust arc height and stay confident, sir.'
          ],
          valgus: [
            'Caution, sir. Slight medial knee drift detected on landing.',
            'Advisory: drive your knees outward to protect the patellar tendon.',
            'Biomechanics alert — absorb the landing evenly over the forefoot.',
            'Knee alignment dipped inward. Strengthen that landing stance.',
            'Tendon protection protocol: widen your knee tracking, sir.',
            'Soft landing requested — knees over toes on impact.',
            'Detected slight knee cave. Let\'s keep those joints pristine.',
            'Quick diagnostic: stabilize the hips before your next jump.'
          ],
          cleanLand: [
            'Immaculate landing mechanics, sir.',
            'Joint alignment nominal. Textbook shock absorption.',
            'Silky landing. Patellar load remains well balanced.',
            'Crisp extension and clean touchdown.',
            'That jump looked rather effortless, sir.',
            'Solid vertical displacement and stable knees.',
            'Peak mechanics confirmed. Ready for the next attempt.',
            'Pure power, spotless landing. Carry on.'
          ]
        },
        savage: {
          headDown: [
            'Eyes up! You looking at your shoes or the rim?',
            'Pick your head up before you get ripped!',
            'Floor ain\'t moving, bro. Scan the court!',
            'Head down equals turnover. Fix it!',
            'Stop staring at the ball. Read the floor!',
            'Nobody guards the hardwood. Eyes up!',
            'Quit looking down or you\'re riding the bench.',
            'Up! Eyes on the defense, not your kicks.'
          ],
          crossover: [
            'Okay, nasty crossover! Now finish it.',
            'Shifted him! Keep attacking!',
            'Sharp cross! Don\'t slow down now.',
            'Dirty move. Go get a bucket off it!',
            'Snapped! Now explode downhill.',
            'Clean cross — now punish the gap!',
            'Oh that was tough. Do it faster!',
            'Low and lethal. Keep cooking!'
          ],
          dribble10: [
            'Ten reps. Don\'t slow down now.',
            'Ten down — pound it harder!',
            'Ten dribbles. Speed it up!',
            'Keep ripping! Ten logged.',
            'You\'re just warming up at ten.',
            'Ten clean. Stay low and push!',
            'Good tempo — hit ten more!',
            'Ten reps in the bank. Zero excuses.'
          ],
          make: [
            'Wet! All net, baby.',
            'Splash! Pure cash.',
            'Automatic! Keep letting it fly.',
            'Nothing but net. Feed him!',
            'Cold-blooded! Lock in another one.',
            'Count it! Textbook stroke.',
            'Swish city. Stay hot!',
            'Too easy. Shoot that all day.'
          ],
          miss: [
            'Brick! Lock in your arc and feet.',
            'Short! Use your legs, man.',
            'Clank! Hold that follow-through.',
            'Come on, shoot it with confidence!',
            'Missed it. Reset your base and bounce back.',
            'Flat shot. Get some lift under it!',
            'Shake it off. Next one drops.',
            'Off the iron. Focus up on the release.'
          ],
          valgus: [
            'Knees caving! Fix that landing before you tweak something.',
            'Protect your knees! Drive them out!',
            'Sloppy landing! Land like a cat, knees over toes.',
            'Knee cave alert — absorb it with your glutes!',
            'Don\'t let those knees buckle! Lock in.',
            'Fix that alignment right now!',
            'Wide knees on landing! Stay healthy.',
            'Rough landing mechanics. Clean it up!'
          ],
          cleanLand: [
            'Stuck the landing. Clean.',
            'Bounce! And knees stayed solid.',
            'That\'s pro-level landing control.',
            'Explosive and safe. Love it.',
            'Clean touchdown. Go higher next rep!',
            'Textbook stick! Keep soaring.',
            'Iron knees. Solid rep!',
            'Strong takeoff, cleaner landing.'
          ]
        },
        pro: {
          headDown: [
            'Keep your head up and scan the court.',
            'Eyes up — trust your fingertips on the ball.',
            'Read the floor, keep your chin level.',
            'Lift your vision to the rim.',
            'Good dribble, now elevate your eyes.',
            'Stay tall through the eyes, low through the hips.',
            'Scan ahead so you see the pass early.',
            'Keep your gaze up for full awareness.'
          ],
          crossover: [
            'Sharp crossover! Stay low through the hips.',
            'Clean change of direction. Push out low.',
            'Good cross. Protect the ball with your off hand.',
            'Explosive crossover — stay balanced.',
            'Crisp shift. Accelerate into the next step.',
            'Nice cross! Keep the ball tight to the hip.',
            'Smooth transition across your frame.',
            'Great lateral pop on that crossover.'
          ],
          dribble10: [
            'Ten dribbles logged. Keep the pound crisp.',
            'Ten clean reps. Maintain waist-height control.',
            'Great rhythm — ten repetitions complete.',
            'Ten down. Stay athletic in your stance.',
            'Solid cadence. Keep pushing through the fingertips.',
            'Ten logged. Focus on power into the floor.',
            'Nice handle work. Reset your breathing and go.',
            'Ten reps registered. Stay sharp.'
          ],
          make: [
            'Clean make. Hold that follow-through.',
            'Great arc and soft touch on that make.',
            'Nice bucket! Repeat the same footwork.',
            'Solid rhythm into the release. Good make.',
            'Pure stroke. Keep your eyes locked on the rim.',
            'Quality rep. Consistent pocket to finish.',
            'Right on target. Stay in your flow.',
            'Great balance on that make.'
          ],
          miss: [
            'Missed short — check balance and release arc.',
            'Good look. Focus on lifting through the hips.',
            'Just off. Hold the wrist snap until it lands.',
            'Stay compact through your set point.',
            'Reset your feet square to the target.',
            'Add a little more height on the arc.',
            'Keep your shooting elbow aligned under the ball.',
            'Solid attempt. Adjust and shoot the next one.'
          ],
          valgus: [
            'Landing check: drive knees out over toes.',
            'Cue: absorb softly with hips back and knees wide.',
            'Protect the patellar tendon — keep knees tracked straight.',
            'Focus on stable knee alignment on touchdown.',
            'Keep ankles and knees stacked on the landing.',
            'Take a breath and prioritize soft, balanced landings.',
            'Nice jump — now stabilize the knees inward less.',
            'Cue: push the floor apart with your feet as you land.'
          ],
          cleanLand: [
            'Clean landing mechanics.',
            'Well-controlled landing. Good knee tracking.',
            'Smooth eccentric absorption. Nice rep.',
            'Balanced touchdown — great tendon control.',
            'Solid jump and stable finish.',
            'Good vertical output with safe alignment.',
            'Textbook landing posture.',
            'Strong impulse, clean absorption.'
          ]
        }
      };
      const pool = (bank[mode] && bank[mode][kind]) || bank.pro[kind] || [''];
      const key = `${mode}_${kind}`;
      const lastIdx = this.lastVoiceLines[key] ?? -1;
      let idx = Math.floor(Math.random() * pool.length);
      if (pool.length > 1 && idx === lastIdx) idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
      this.lastVoiceLines[key] = idx;
      return pool[idx];
    },

    drawDynamicIslandHUD(ctx, w, h, mainText, subText, accent = '#00f5d4') {
      const now = performance.now();
      const pillW = Math.min(w * 0.72, 420);
      const pillH = Math.max(28, Math.min(36, h * 0.08));
      const px = (w - pillW) / 2;
      const py = 10;
      const r = pillH / 2;

      ctx.save();
      // Top Landscape Dynamic Island pill
      ctx.fillStyle = 'rgba(5, 7, 12, 0.86)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(px, py, pillW, pillH, r) : ctx.rect(px, py, pillW, pillH);
      ctx.fill();
      ctx.stroke();

      // Status dot
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(px + 15, py + pillH / 2, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(11, Math.round(pillH * 0.36))}px Inter, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(mainText, px + 26, py + pillH / 2);

      if (subText) {
        ctx.fillStyle = accent;
        ctx.textAlign = 'right';
        ctx.fillText(subText, px + pillW - 14, py + pillH / 2);
      }

      // Bottom Caption Pill (burned into captureStream WebM clips)
      if (this.islandCaption && now < this.islandCaptionUntil) {
        const capW = Math.min(w * 0.84, 480);
        const capH = 26;
        const cx = (w - capW) / 2;
        const cy = h - capH - 12;
        ctx.fillStyle = 'rgba(5, 7, 12, 0.84)';
        ctx.strokeStyle = this.islandCaptionColor || accent;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(cx, cy, capW, capH, 13) : ctx.rect(cx, cy, capW, capH);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.islandCaption, w / 2, cy + capH / 2);
      }
      ctx.restore();
    },

    init() {
      this.renderStrengthRanks();
      this.initManualJump();
      this.initVideoAnalyzer();
      this.initCharts();
      this.initCoachCopy();
      this.initCameraToggle();
    },

    renderStrengthRanks() {
      const list = document.getElementById('strengthRanksList');
      if (!list || !DATA.STRENGTH_TIERS) return;
      const bw = parseFloat(state.player.weightKg) || 85;
      const htCm = parseFloat(state.player.heightCm) || 190.5;
      const isImp = state.player.units === 'imperial';
      const calibEl = document.getElementById('strengthCalibLabel');
      if (calibEl) {
        const wtStr = isImp ? `${Math.round(bw * 2.20462)} lbs` : `${Math.round(bw)} kg`;
        const htStr = isImp ? `${Math.floor((htCm / 2.54) / 12)}'${Math.round((htCm / 2.54) % 12)}"` : `${Math.round(htCm)} cm`;
        calibEl.innerText = `Calibrated · ${wtStr} / ${htStr}`;
      }
      const multMap = {
        trapBar: [1.0, 1.5, 2.0, 2.5],
        bench: [0.75, 1.0, 1.25, 1.5],
        pullups: [1.0, 1.15, 1.3, 1.5],
        bss: [0.25, 0.5, 0.75, 1.0],
        ohp: [0.35, 0.5, 0.65, 0.85]
      };
      const tierLabels = ['Beginner', 'Novice', 'Intermediate', 'Advanced', 'Elite'];
      list.innerHTML = '';
      DATA.STRENGTH_TIERS.forEach(group => {
        const current = state.player[group.key] || 0;
        const mults = multMap[group.key];
        const tiers = mults
          ? [{ kg: 0, label: tierLabels[0] }, ...mults.map((m, i) => ({ kg: Math.round(bw * m), label: tierLabels[i + 1] }))]
          : group.tiers;
        let currentTier = tiers[0];
        tiers.forEach(t => { if (current >= t.kg) currentTier = t; });
        const maxKg = Math.max(1, tiers[tiers.length - 1].kg);
        const row = document.createElement('div');
        row.className = 'prog-row';
        const pct = Math.min(100, (current / maxKg) * 100);
        row.innerHTML = `<div class="prog-label"><span>${group.name}</span><span class="micro">${currentTier.label} (${current}${group.unit} / ${maxKg}${group.unit})</span></div><div class="prog-track"><div class="prog-fill" style="width:${pct}%;"></div></div>`;
        list.appendChild(row);
      });
    },

    initManualJump() {
      const btn = document.getElementById('btnSaveManualJump');
      if (btn) {
        btn.onclick = () => {
          const val = parseFloat(document.getElementById('jumpManualValue').value);
          const unit = document.getElementById('jumpManualUnit').value;
          if (!val) { showToast('Enter vertical height'); return; }
          const cm = unit === 'in' ? val * 2.54 : val;
          addXp('AGI', 25);
          showToast(`Logged ${Math.round(cm)}cm Vertical (+AGI XP)`);
          
          if (!state.history) state.history = [];
          state.history.push({ date: new Date().toLocaleDateString(), svj: cm, avj: cm + 10, dash100: state.player.dash100 || 12.9, bw: state.player.weightKg || 85, tb: state.player.trapBar1RM || 105 });
          saveState();
          this.initCharts();
        };
      }
    },

    initVideoAnalyzer() {
      const video = document.getElementById('jumpVideo');
      const input = document.getElementById('jumpVideoInput');
      const wrap = document.getElementById('jumpVideoPlayerWrap');
      const timeDisplay = document.getElementById('jumpTimeDisplay');

      if (input) {
        input.onchange = (e) => {
          const file = e.target.files[0];
          if (file) { video.src = URL.createObjectURL(file); wrap.classList.remove('hidden'); }
        };
      }

      const btnHang = document.getElementById('btnModeHang');
      const btnSprint = document.getElementById('btnModeSprint');
      const sprCtrls = document.getElementById('sprintTimerControls');

      // Wire Sprint Tripwire Sliders
      const startSlider = document.getElementById('sprintStartX');
      const endSlider = document.getElementById('sprintEndX');
      const startLine = document.getElementById('sprintStartLine');
      const endLine = document.getElementById('sprintEndLine');

      if (startSlider && startLine) {
        startSlider.oninput = () => { startLine.style.left = startSlider.value + '%'; };
        startLine.style.left = startSlider.value + '%';
      }
      if (endSlider && endLine) {
        endSlider.oninput = () => { endLine.style.left = endSlider.value + '%'; };
        endLine.style.left = endSlider.value + '%';
      }

      if (btnHang) btnHang.onclick = () => { 
        btnHang.classList.add('active'); btnSprint.classList.remove('active'); sprCtrls.classList.add('hidden'); 
        if (startLine) startLine.style.display = 'none';
        if (endLine) endLine.style.display = 'none';
      };
      if (btnSprint) btnSprint.onclick = () => { 
        btnSprint.classList.add('active'); btnHang.classList.remove('active'); sprCtrls.classList.remove('hidden'); 
        if (startLine) startLine.style.display = 'block';
        if (endLine) endLine.style.display = 'block';
      };

      video.ontimeupdate = () => { if (timeDisplay) timeDisplay.innerText = video.currentTime.toFixed(3) + ' s'; };
      
      const stepFrame = (dir) => { video.pause(); video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + dir * (1/30))); };
      document.getElementById('btnFrameBack').onclick = () => stepFrame(-1);
      document.getElementById('btnFrameFwd').onclick = () => stepFrame(1);
      document.getElementById('btnPlayPause').onclick = () => { if (video.paused) video.play(); else video.pause(); };

      let takeoff = 0, landing = 0, sprintS = 0, sprintF = 0;
      document.getElementById('btnMarkTakeoff').onclick = () => { takeoff = video.currentTime; document.getElementById('takeoffTimeText').innerText = takeoff.toFixed(3); calcJ(); };
      document.getElementById('btnMarkLanding').onclick = () => { landing = video.currentTime; document.getElementById('landingTimeText').innerText = landing.toFixed(3); calcJ(); };
      
      const calcJ = () => {
        if (takeoff && landing && landing > takeoff) {
          this.calcJump(takeoff, landing);
        }
      };

      document.getElementById('btnMarkStart').onclick = () => { sprintS = video.currentTime; document.getElementById('sprintStartText').innerText = sprintS.toFixed(3); };
      document.getElementById('btnMarkFinish').onclick = () => {
        sprintF = video.currentTime; document.getElementById('sprintFinishText').innerText = sprintF.toFixed(3);
        const split = sprintF - sprintS;
        if (split > 0) {
          showToast(`Sprint Split: ${split.toFixed(2)}s`);
          if (!state.history) state.history = [];
          state.history.push({ date: new Date().toLocaleDateString(), type: 'sprint', split: split.toFixed(2) });
          saveState();
        }
      };

      const btnSaveVid = document.getElementById('btnSaveVideoJump');
      if (btnSaveVid) {
        btnSaveVid.onclick = () => {
          addXp('AGI', 30);
          showToast('Video Analysis Saved (+30 AGI XP)');
          saveState();
        };
      }
    },

    calcJump(t, l) {
      if (t <= 0 || l <= 0 || l <= t) return;
      const tAir = l - t;
      // 1. Flight Time: h₁ = 122.6 × t_air² (cm)
      const h1 = 122.6 * tAir * tAir;
      // 3. Takeoff Velocity: v₀ = g × t_air / 2, h₃ = (v₀² / (2g)) × 100 (cm)
      const v0 = (9.81 * tAir) / 2;
      const h3 = ((v0 * v0) / (2 * 9.81)) * 100;
      // Consensus (manual video markers have no pose CoM landmark)
      const consensusCm = (h1 + h3) / 2;
      const consensusIn = consensusCm / 2.54;
      const elFt = document.getElementById('calcFlightTime');
      const elCm = document.getElementById('calcJumpCm');
      const elIn = document.getElementById('calcJumpIn');
      const elH1 = document.getElementById('calcJumpH1');
      const elH2 = document.getElementById('calcJumpH2');
      const elH3 = document.getElementById('calcJumpH3');
      const elV0 = document.getElementById('calcJumpV0');
      if (elFt) elFt.innerText = tAir.toFixed(3) + 's';
      if (elCm) elCm.innerText = consensusCm.toFixed(1);
      if (elIn) elIn.innerText = consensusIn.toFixed(1);
      if (elH1) elH1.innerText = `${h1.toFixed(1)} cm`;
      if (elH2) elH2.innerText = 'Use Cam AI';
      if (elH3) elH3.innerText = `${h3.toFixed(1)} cm`;
      if (elV0) elV0.innerText = `h₃ · v₀ ${v0.toFixed(2)} m/s`;
    },

    
    async initMediaPipe() {
      if (this.poseLandmarker) return;
      const status = document.getElementById('camStatusText');
      const cdns = [
        { name: 'jsDelivr', base: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14' },
        { name: 'unpkg', base: 'https://unpkg.com/@mediapipe/tasks-vision@0.10.14' }
      ];
      let lastErr = null;
      for (const cdn of cdns) {
        try {
          if (status) status.innerText = `Loading MediaPipe via ${cdn.name}...`;
          const vision = await import(`${cdn.base}/vision_bundle.mjs`);
          const { FilesetResolver, PoseLandmarker, ObjectDetector } = vision;
          const filesetResolver = await FilesetResolver.forVisionTasks(`${cdn.base}/wasm`);
          const createPose = (delegate) => PoseLandmarker.createFromOptions(filesetResolver, {
            baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task", delegate },
            runningMode: "VIDEO", numPoses: 3
          });
          try {
            this.poseLandmarker = await createPose("GPU");
          } catch (gpuErr) {
            this.poseLandmarker = await createPose("CPU");
          }
          try {
            this.objectDetector = await ObjectDetector.createFromOptions(filesetResolver, {
              baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.task", delegate: "GPU" },
              runningMode: "VIDEO", scoreThreshold: 0.20, categoryAllowlist: ['sports ball']
            });
          } catch (objErr) {
            this.objectDetector = null;
          }
          if (status) status.innerText = `MediaPipe Ready (${cdn.name} · Cached Offline).`;
          return;
        } catch (err) {
          lastErr = err;
          console.warn(`MediaPipe ${cdn.name} load failed:`, err);
        }
      }
      console.error('MediaPipe load failed on all CDNs:', lastErr);
      if (status) status.innerText = 'MediaPipe Load Failed — check internet for first-time model cache.';
    },

    initCameraToggle() {
      const btn = document.getElementById('btnToggleCamera');
      const stage = document.getElementById('cameraStage');
      const readouts = document.getElementById('camReadouts');
      const actions = document.getElementById('camActionsRow');
      const video = document.getElementById('aiCamVideo');
      const statusText = document.getElementById('camStatusText');
      const camLabel1 = document.getElementById('camLabel1'), camLabel2 = document.getElementById('camLabel2'), camLabel3 = document.getElementById('camLabel3'), camLabel4 = document.getElementById('camLabel4');

      if (!btn || !stage) return;

      const modeLabels = {
        jump: { metric1: 'h₁ Flight', metric2: 'h₂ CoM Hip', metric3: 'h₃ Takeoff v₀', metric4: 'Consensus' },
        sprint: { metric1: 'Split Time', metric2: 'Distance', metric3: 'Avg Speed', metric4: 'Status' },
        rpe: { metric1: 'Live', metric2: 'Peak', metric3: 'RPE', metric4: 'XP' },
        court: { metric1: 'Dribbles', metric2: 'Crosses', metric3: 'Status', metric4: 'XP' }
      };

      const startCameraForMode = async (m) => {
        const desiredFacing = m === 'jump' ? 'user' : 'environment';
        if (this.stream && this.activeFacingMode === desiredFacing) return;
        if (this.stream) {
          this.stopRecordingIfActive();
          this.stream.getTracks().forEach(t => t.stop());
          this.stream = null;
          if (this.animationId) cancelAnimationFrame(this.animationId);
        }
        await this.initMediaPipe();
        try {
          this.stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: desiredFacing }, width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false
          });
          this.activeFacingMode = desiredFacing;
          video.srcObject = this.stream;
          await video.play();
          stage.classList.remove('hidden');
          readouts.classList.remove('hidden');
          actions.classList.remove('hidden');
          btn.innerText = 'Camera ON';
          btn.className = 'btn volt sm';
          this.startPoseLoop();
        } catch (err) {
          showToast('Camera access failed');
        }
      };

      const modePills = document.querySelectorAll('#camModeTabs .seg-btn');
      if (modePills) {
        modePills.forEach(p => {
          const m = p.dataset.cammode || 'jump';
          p.onclick = async () => {
            modePills.forEach(b => b.classList.remove('active'));
            p.classList.add('active');
            this.mode = m;
            this.resetCounters();
            const labels = modeLabels[m] || modeLabels.jump;
            if (camLabel1) camLabel1.innerText = labels.metric1;
            if (camLabel2) camLabel2.innerText = labels.metric2;
            if (camLabel3) camLabel3.innerText = labels.metric3;
            if (camLabel4) camLabel4.innerText = labels.metric4;
            const courtActions = document.getElementById('courtAiActions');
            if (courtActions) courtActions.classList.toggle('hidden', m !== 'court');
            const courtCtrls = document.getElementById('courtAiControls');
            if (courtCtrls) courtCtrls.classList.toggle('hidden', m !== 'court');
            const courtOverride = document.getElementById('courtOverrideRow');
            if (courtOverride) courtOverride.classList.toggle('hidden', m !== 'court');
            const sprintCtrls = document.getElementById('sprintGateControls');
            if (sprintCtrls) sprintCtrls.classList.toggle('hidden', m !== 'sprint');
            playHaptic(18);
            const camName = m === 'jump' ? 'Front Cam' : 'Back Cam';
            showToast(`Mode: ${m.toUpperCase()} (${camName})`);
            if (this.stream) await startCameraForMode(m);
          };
        });
      }

      // Sprint Gate Distance Selector, Trigger Mode (3-Beep vs Solo 100m Walk-Back) & Start Gun
      const sprintDistBtns = document.querySelectorAll('#sprintDistTabs .seg-btn');
      sprintDistBtns.forEach(sb => {
        sb.onclick = () => {
          sprintDistBtns.forEach(x => x.classList.remove('active'));
          sb.classList.add('active');
          this.sprintDistM = parseInt(sb.dataset.dist, 10) || 10;
          const m2 = document.getElementById('camMetric2');
          if (m2 && this.mode === 'sprint') m2.innerText = `${this.sprintDistM}m`;
          playHaptic(12);
          showToast(`Sprint Gate set to ${this.sprintDistM}m`);
        };
      });
      const triggerBtns = document.querySelectorAll('#sprintTriggerTabs .seg-btn');
      const delayTabs = document.getElementById('sprintDelayTabs');
      const btnBeepStart = document.getElementById('btnSprintBeepStart');
      const updateSprintStartLabel = () => {
        if (!btnBeepStart) return;
        if (this.sprintArmed || this.sprintRunning) {
          btnBeepStart.innerText = 'Cancel Sprint';
          btnBeepStart.className = 'btn sm danger block';
        } else {
          btnBeepStart.innerText = this.sprintTriggerMode === 'walkback'
            ? `Start ${this.sprintWalkbackDelayS}s Walk-Back (${this.sprintDistM}m)`
            : 'Start 3-Beep Gun';
          btnBeepStart.className = 'btn sm volt block';
        }
      };
      triggerBtns.forEach(tb => {
        tb.onclick = () => {
          triggerBtns.forEach(x => x.classList.remove('active'));
          tb.classList.add('active');
          this.sprintTriggerMode = tb.dataset.trigger || 'beep';
          if (delayTabs) delayTabs.classList.toggle('hidden', this.sprintTriggerMode !== 'walkback');
          updateSprintStartLabel();
          playHaptic(12);
        };
      });
      const delayBtns = document.querySelectorAll('#sprintDelayTabs .seg-btn');
      delayBtns.forEach(db => {
        db.onclick = () => {
          delayBtns.forEach(x => x.classList.remove('active'));
          db.classList.add('active');
          this.sprintWalkbackDelayS = parseInt(db.dataset.delay, 10) || 25;
          updateSprintStartLabel();
          playHaptic(10);
        };
      });
      if (btnBeepStart) {
        btnBeepStart.onclick = () => {
          if (this.sprintArmed || this.sprintRunning) {
            this.cancelSprintGate();
          } else if (this.sprintTriggerMode === 'walkback') {
            this.startSprintWalkbackTimer();
          } else {
            this.startSprintBeepGun();
          }
          updateSprintStartLabel();
        };
      }

      // Built-in Canvas + HUD Overlay Video Recorder
      const btnRec = document.getElementById('btnCamRecord');
      if (btnRec) {
        btnRec.onclick = () => this.toggleRecording();
      }

      const btnAutoSync = document.getElementById('btnCourtAutoSync');
      if (btnAutoSync) {
        btnAutoSync.onclick = () => {
          this.autoSyncShots = !this.autoSyncShots;
          btnAutoSync.innerText = `Auto-Sync Shots: ${this.autoSyncShots ? 'ON' : 'OFF'}`;
          btnAutoSync.className = this.autoSyncShots ? 'btn sm volt' : 'btn sm';
          showToast(`Auto-Sync Shots: ${this.autoSyncShots ? 'ON' : 'OFF'}`);
        };
      }
      const btnHoopLeft = document.getElementById('btnHoopLeft');
      const btnHoopRight = document.getElementById('btnHoopRight');
      if (btnHoopLeft && btnHoopRight) {
        const setHoop = (side) => {
          this.hoopSide = side;
          btnHoopLeft.classList.toggle('active', side === 'left');
          btnHoopRight.classList.toggle('active', side === 'right');
          this.ballTrack = [];
          showToast(`Target Hoop: ${side === 'left' ? 'Left' : 'Right'}`);
        };
        btnHoopLeft.onclick = () => setHoop('left');
        btnHoopRight.onclick = () => setHoop('right');
      }
      const btnUndoShot = document.getElementById('btnCourtUndoShot');
      if (btnUndoShot) btnUndoShot.onclick = () => this.undoLastCourtShot();
      const btnFlipShot = document.getElementById('btnCourtFlipShot');
      if (btnFlipShot) btnFlipShot.onclick = () => this.flipLastCourtShot();

      // Voice Coach Personality selector (JARVIS, Savage, Pro Trainer, Muted)
      const voiceBtns = document.querySelectorAll('#voiceCoachTabs .seg-btn');
      voiceBtns.forEach(vb => {
        vb.onclick = () => {
          voiceBtns.forEach(x => x.classList.remove('active'));
          vb.classList.add('active');
          this.voiceMode = vb.dataset.voice || 'jarvis';
          playHaptic(12);
          if (this.voiceMode !== 'muted') {
            const greeting = this.voiceMode === 'jarvis'
              ? 'At your service, sir. Telemetry and shot analysis online.'
              : this.voiceMode === 'savage'
                ? 'Savage mode locked in. Don\'t get cooked.'
                : 'Pro trainer online. Eyes up.';
            this.speakCoach(greeting, true);
          }
          showToast(`Voice Coach: ${vb.innerText}`);
        };
      });

      // Tester Height selector (for Jump Lab / Sprint friend testing)
      const heightSel = document.getElementById('camTesterHeight');
      if (heightSel) {
        heightSel.onchange = () => {
          const val = parseFloat(heightSel.value);
          this.testerHeightCm = (!isNaN(val) && val > 100) ? val : null;
          this.baselineY = null;
          this.baselineFootY = null;
          this.baselineAnkleY = null;
          this.personCalib = [];
          const label = heightSel.options[heightSel.selectedIndex]?.text || 'My Height';
          showToast(`Tester Height set: ${label}`);
        };
      }

      btn.onclick = async () => {
        if (this.stream) {
          this.stopRecordingIfActive();
          this.cancelSprintGate();
          this.stream.getTracks().forEach(t => t.stop()); this.stream = null;
          if (this.animationId) cancelAnimationFrame(this.animationId);
          stage.classList.add('hidden'); readouts.classList.add('hidden'); actions.classList.add('hidden');
          btn.innerText = 'Camera OFF'; btn.className = 'btn sys sm';
        } else {
          await startCameraForMode(this.mode || 'jump');
        }
      };

      const btnSave = document.getElementById('btnCamSaveResult');
      if (btnSave) {
        btnSave.onclick = () => {
          addXp('AGI', 30);
          if (this.mode === 'jump' && this.peakJumpHeight > 0) {
            state.player.standingVert = Math.max(state.player.standingVert || 0, Math.round(this.peakJumpHeight * 10) / 10);
            state.history.push({ date: new Date().toLocaleDateString(), mode: 'jump', svj: Math.round(this.peakJumpHeight * 10) / 10 });
          } else if (this.mode === 'sprint' && this.sprintLastSplit) {
            if (!state.achStats) state.achStats = {};
            if (this.sprintDistM === 100) {
              state.achStats.bestSprint100 = Math.min(state.achStats.bestSprint100 || 99, this.sprintLastSplit);
              state.player.dash100 = Math.min(state.player.dash100 || 99, this.sprintLastSplit);
              state.history.push({ date: new Date().toLocaleDateString(), mode: 'sprint', dash100: this.sprintLastSplit });
            }
          }
          saveState(); showToast('Peak Saved (+30 AGI XP)');
        };
      }

      const btnReset = document.getElementById('btnCamReset');
      if (btnReset) btnReset.onclick = () => this.resetCounters();
      
      const btnMake = document.getElementById('btnCourtMake');
      if (btnMake) btnMake.onclick = () => {
        const cls = this.classifyShotZoneAndType(this.lastPoseLandmarks);
        this.logCourtShot(cls.zone, true, cls.shotType, false);
      };
      const btnMiss = document.getElementById('btnCourtMiss');
      if (btnMiss) btnMiss.onclick = () => {
        const cls = this.classifyShotZoneAndType(this.lastPoseLandmarks);
        this.logCourtShot(cls.zone, false, cls.shotType, false);
      };
    },

    classifyShotZoneAndType(landmarks) {
      const zoneNames = { paint: 'Paint', mid: 'Mid-Range', c3: 'Corner 3', w3: 'Wing 3', t3: 'Top of Key 3', ft: 'Free Throw' };
      const lockEl = document.getElementById('hoopsSpotLock');
      const locked = lockEl ? lockEl.value : 'auto';
      if (locked && locked !== 'auto' && zoneNames[locked]) {
        const typeMap = { paint: 'Layup / Floater', ft: 'Free Throw', mid: 'Pull-Up Jumper', c3: 'Catch & Shoot', w3: 'Catch & Shoot', t3: 'Catch & Shoot' };
        return { zone: locked, label: zoneNames[locked], shotType: typeMap[locked] || 'Pull-Up Jumper' };
      }
      if (!landmarks || !landmarks[23] || !landmarks[24] || !landmarks[27] || !landmarks[28]) {
        return { zone: 'mid', label: zoneNames.mid, shotType: 'Pull-Up Jumper' };
      }
      const hipX = (landmarks[23].x + landmarks[24].x) / 2;
      const hipY = (landmarks[23].y + landmarks[24].y) / 2;
      const ankleY = (landmarks[27].y + landmarks[28].y) / 2;
      const bodyScale = Math.max(0.08, Math.abs(ankleY - hipY)); // larger = closer to camera
      const hoopSide = (typeof APEX_HOOPS !== 'undefined' && APEX_HOOPS.hoopSide === 'left') ? 'left' : 'right';
      const hoopX = hoopSide === 'left' ? 0.14 : 0.86;
      const distX = Math.abs(hipX - hoopX);

      let zone = 'mid';
      let shotType = 'Pull-Up Jumper';
      if (bodyScale >= 0.28 || distX < 0.20) {
        zone = 'paint';
        shotType = 'Layup / Floater';
      } else if (bodyScale >= 0.20) {
        if (Math.abs(distX - 0.36) < 0.14 && hipY > 0.38 && hipY < 0.68) {
          zone = 'ft';
          shotType = 'Free Throw';
        } else {
          zone = 'mid';
          shotType = 'Pull-Up Jumper';
        }
      } else {
        // 3PT arc fused with hoopSide horizontal offset + hipY depth
        if (hipY > 0.62 || distX < 0.28) {
          zone = 'c3';
        } else if (distX > 0.54) {
          zone = 't3';
        } else {
          zone = 'w3';
        }
        shotType = 'Catch & Shoot';
      }
      return { zone, label: zoneNames[zone] || 'Mid-Range', shotType };
    },

    logCourtShot(zoneId, made, shotType, isAuto = true) {
      if (!state.shooting || typeof state.shooting !== 'object') {
        state.shooting = { paint: { m: 0, a: 0 }, mid: { m: 0, a: 0 }, c3: { m: 0, a: 0 }, w3: { m: 0, a: 0 }, t3: { m: 0, a: 0 }, ft: { m: 0, a: 0 } };
      }
      if (!state.shooting[zoneId]) state.shooting[zoneId] = { m: 0, a: 0 };
      const zoneNames = { paint: 'Paint', mid: 'Mid-Range', c3: 'Corner 3', w3: 'Wing 3', t3: 'Top of Key 3', ft: 'Free Throw' };
      const label = zoneNames[zoneId] || zoneId;
      state.shooting[zoneId].a++;
      if (made) {
        state.shooting[zoneId].m++;
        addXp('AGI', isAuto ? 6 : 2);
      }
      this.shotAttempts++;
      this.lastAutoShot = { zone: zoneId, made, shotType, isAuto, ts: Date.now() };
      this.shotBannerText = `${isAuto ? 'AUTO-LOGGED' : 'LOGGED'}: ${made ? 'MAKE' : 'MISS'} (${label})`;
      this.shotBannerUntil = performance.now() + 2600;
      const hudRight = document.getElementById('camHudRight');
      if (hudRight) hudRight.innerText = `${made ? 'MAKE' : 'MISS'} · ${label}`;
      saveState();
      if (typeof APEX_TRAIN !== 'undefined' && APEX_TRAIN.initShootingTracker) APEX_TRAIN.initShootingTracker();
      playHaptic(made ? 25 : 10);
      showToast(`${this.shotBannerText} · ${shotType}`);
    },

    undoLastCourtShot() {
      const last = this.lastAutoShot;
      if (!last || !state.shooting || !state.shooting[last.zone]) {
        showToast('No recent shot to undo');
        return;
      }
      const z = state.shooting[last.zone];
      if (last.made && z.m > 0) z.m--;
      if (z.a > z.m) z.a--;
      this.shotAttempts = Math.max(0, this.shotAttempts - 1);
      this.lastAutoShot = null;
      this.shotBannerText = 'UNDID LAST SHOT';
      this.shotBannerUntil = performance.now() + 1800;
      saveState();
      if (typeof APEX_TRAIN !== 'undefined' && APEX_TRAIN.initShootingTracker) APEX_TRAIN.initShootingTracker();
      showToast('Last shot undone');
    },

    flipLastCourtShot() {
      const last = this.lastAutoShot;
      if (!last || !state.shooting || !state.shooting[last.zone]) {
        showToast('No recent shot to flip');
        return;
      }
      const z = state.shooting[last.zone];
      const zoneNames = { paint: 'Paint', mid: 'Mid-Range', c3: 'Corner 3', w3: 'Wing 3', t3: 'Top of Key 3', ft: 'Free Throw' };
      if (last.made) {
        if (z.m > 0) z.m--;
        last.made = false;
      } else {
        z.m = Math.min(z.a, z.m + 1);
        last.made = true;
        addXp('AGI', 2);
      }
      const label = zoneNames[last.zone] || last.zone;
      this.shotBannerText = `FLIPPED: ${last.made ? 'MAKE' : 'MISS'} (${label})`;
      this.shotBannerUntil = performance.now() + 2000;
      const hudRight = document.getElementById('camHudRight');
      if (hudRight) hudRight.innerText = `${last.made ? 'MAKE' : 'MISS'} · ${label}`;
      saveState();
      if (typeof APEX_TRAIN !== 'undefined' && APEX_TRAIN.initShootingTracker) APEX_TRAIN.initShootingTracker();
      showToast(this.shotBannerText);
    },

    playBeep(freq = 880, durMs = 180) {
      try {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durMs / 1000);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + durMs / 1000);
      } catch (e) {}
    },

    playHorn() {
      try {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        // Sharp starter-pistol crack (filtered noise burst) + punchy snap
        const bufLen = Math.floor(audioCtx.sampleRate * 0.28);
        const buf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.045));
        }
        const noise = audioCtx.createBufferSource();
        noise.buffer = buf;
        const hp = audioCtx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(650, now);
        const nGain = audioCtx.createGain();
        nGain.gain.setValueAtTime(0.55, now);
        nGain.gain.exponentialRampToValueAtTime(0.005, now + 0.26);
        noise.connect(hp);
        hp.connect(nGain);
        nGain.connect(audioCtx.destination);
        noise.start(now);
        // Punchy low-mid transient thump
        const thump = audioCtx.createOscillator();
        const tGain = audioCtx.createGain();
        thump.type = 'triangle';
        thump.frequency.setValueAtTime(220, now);
        thump.frequency.exponentialRampToValueAtTime(48, now + 0.14);
        tGain.gain.setValueAtTime(0.9, now);
        tGain.gain.exponentialRampToValueAtTime(0.005, now + 0.16);
        thump.connect(tGain);
        tGain.connect(audioCtx.destination);
        thump.start(now);
        thump.stop(now + 0.18);
      } catch (e) {}
    },

    cancelSprintGate() {
      this.sprintBeepTimers.forEach(t => clearTimeout(t));
      this.sprintBeepTimers = [];
      if (this.sprintWalkbackInterval) {
        clearInterval(this.sprintWalkbackInterval);
        this.sprintWalkbackInterval = null;
      }
      this.sprintWalkbackEndMs = 0;
      this.sprintArmed = false;
      this.sprintRunning = false;
      this.sprintLastHipX = null;
      const btnBeep = document.getElementById('btnSprintBeepStart');
      if (btnBeep) {
        btnBeep.innerText = this.sprintTriggerMode === 'walkback'
          ? `Start ${this.sprintWalkbackDelayS}s Walk-Back (${this.sprintDistM}m)`
          : 'Start 3-Beep Gun';
        btnBeep.className = 'btn sm volt block';
      }
    },

    startSprintWalkbackTimer() {
      this.cancelSprintGate();
      this.sprintArmed = true;
      this.sprintFinishMs = null;
      this.sprintLastHipX = null;
      const delayS = this.sprintWalkbackDelayS || 25;
      this.sprintWalkbackEndMs = performance.now() + delayS * 1000;
      const hudLeft = document.getElementById('camHudLeft');
      const m4 = document.getElementById('camMetric4');
      const m2 = document.getElementById('camMetric2');
      if (m2) m2.innerText = `${this.sprintDistM}m`;
      if (m4) m4.innerText = `${delayS}s`;
      if (hudLeft) hudLeft.innerText = `WALK BACK — ${delayS}s`;
      this.playBeep(700, 140);
      this.speakCoach(`${delayS} seconds. Walk back to the start line.`, true);
      let lastBeepSec = delayS;
      this.sprintWalkbackInterval = setInterval(() => {
        if (!this.sprintArmed) {
          clearInterval(this.sprintWalkbackInterval);
          this.sprintWalkbackInterval = null;
          return;
        }
        const remMs = this.sprintWalkbackEndMs - performance.now();
        const remS = Math.ceil(remMs / 1000);
        if (remS > 0) {
          if (hudLeft) hudLeft.innerText = `WALK BACK — ${remS}s`;
          if (m4) m4.innerText = `${remS}s`;
          if ((remS === 10 || remS <= 3) && remS !== lastBeepSec) {
            lastBeepSec = remS;
            if (remS === 10) this.speakCoach('Ready... Ten seconds.', true);
            else if (remS === 3) this.speakCoach('Ready...', true);
            else if (remS === 2) this.speakCoach('Set...', true);
            else this.playBeep(660, 120);
          }
        } else {
          clearInterval(this.sprintWalkbackInterval);
          this.sprintWalkbackInterval = null;
          this.sprintWalkbackEndMs = 0;
          this.speakCoach('Go!', true, () => {
            this.playHorn();
            playHaptic([120, 40, 180]);
            this.sprintArmed = false;
            this.sprintRunning = true;
            this.sprintPrevTorsoXByPerson = [];
            this.sprintStartMs = performance.now();
            if (hudLeft) hudLeft.innerText = `Go! — CROSS LASER (${this.sprintDistM}m)`;
            if (m4) m4.innerText = 'RUNNING';
            showToast(`🔫 Go! Solo ${this.sprintDistM}m started — -0.06s audio latency applied`);
          });
        }
      }, 100);
    },

    startSprintBeepGun() {
      this.cancelSprintGate();
      this.sprintArmed = true;
      this.sprintFinishMs = null;
      this.sprintLastHipX = null;
      this.sprintPrevTorsoXByPerson = [];
      const hudLeft = document.getElementById('camHudLeft');
      const m4 = document.getElementById('camMetric4');
      const m2 = document.getElementById('camMetric2');
      if (m2) m2.innerText = `${this.sprintDistM}m`;

      // Crisp Spoken "Ready..." -> "Set..." -> "GO!" + Starter Pistol Crack
      this.speakCoach('Ready...', true);
      playHaptic(40);
      if (hudLeft) hudLeft.innerText = 'READY...';
      if (m4) m4.innerText = 'READY';

      this.sprintBeepTimers.push(setTimeout(() => {
        if (!this.sprintArmed) return;
        this.speakCoach('Set...', true);
        playHaptic(40);
        if (hudLeft) hudLeft.innerText = 'SET...';
        if (m4) m4.innerText = 'SET';
      }, 1100));

      this.sprintBeepTimers.push(setTimeout(() => {
        if (!this.sprintArmed) return;
        this.speakCoach('Go!', true, () => {
          this.playHorn();
          playHaptic(120);
          this.sprintArmed = false;
          this.sprintRunning = true;
          this.sprintStartMs = performance.now();
          if (hudLeft) hudLeft.innerText = `Go! — CROSS LASER (${this.sprintDistM}m)`;
          if (m4) m4.innerText = 'RUNNING';
          showToast(`🔫 Go! Sprint ${this.sprintDistM}m — -0.06s audio latency applied`);
        });
      }, 2200));
    },

    toggleRecording() {
      if (this.isRecording) {
        this.stopRecordingIfActive();
        return;
      }
      const canvas = document.getElementById('aiCamCanvas');
      const btnRec = document.getElementById('btnCamRecord');
      if (!canvas || !this.stream || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
        showToast('Canvas recording unavailable in this browser');
        return;
      }
      try {
        const stream = canvas.captureStream(30);
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
        this.recordedChunks = [];
        this.mediaRecorder = new MediaRecorder(stream, { mimeType: mime });
        this.mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) this.recordedChunks.push(e.data); };
        this.mediaRecorder.onstop = () => {
          const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
          if (this.recordedUrl) URL.revokeObjectURL(this.recordedUrl);
          this.recordedUrl = URL.createObjectURL(blob);
          const dateStr = new Date().toISOString().split('T')[0];
          const fname = `apex32-session-${dateStr}.webm`;
          const previewWrap = document.getElementById('camRecordedPreview');
          const previewVid = document.getElementById('camRecordedVideo');
          const dlLink = document.getElementById('camRecordedDownload');
          if (previewVid) previewVid.src = this.recordedUrl;
          if (dlLink) { dlLink.href = this.recordedUrl; dlLink.download = fname; }
          if (previewWrap) previewWrap.classList.remove('hidden');
          // Auto-trigger clean download
          const a = document.createElement('a');
          a.href = this.recordedUrl;
          a.download = fname;
          document.body.appendChild(a);
          a.click();
          a.remove();
          if (!state.achStats) state.achStats = {};
          state.achStats.recordedClips = (state.achStats.recordedClips || 0) + 1;
          saveState();
          showToast(`🎥 Clip Saved: ${fname}`);
        };
        this.mediaRecorder.start(200);
        this.isRecording = true;
        if (btnRec) { btnRec.innerText = '⏹ Stop & Save Clip'; btnRec.classList.add('recording'); }
        playHaptic(40);
        showToast('⏺ Recording HUD + Skeleton overlay...');
      } catch (err) {
        showToast('Recording failed to start');
      }
    },

    stopRecordingIfActive() {
      if (this.mediaRecorder && this.isRecording) {
        try { this.mediaRecorder.stop(); } catch (e) {}
      }
      this.isRecording = false;
      const btnRec = document.getElementById('btnCamRecord');
      if (btnRec) { btnRec.innerText = '⏺ Record'; btnRec.classList.remove('recording'); }
    },

    drawPoseSkeleton(ctx, landmarks, w, h) {
      if (!landmarks) return;
      const edges = [
        [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
        [11, 23], [12, 24], [23, 24],
        [23, 25], [25, 27], [24, 26], [26, 28]
      ];
      ctx.strokeStyle = 'rgba(0, 245, 212, 0.85)';
      ctx.lineWidth = 2.5;
      edges.forEach(([a, b]) => {
        const p1 = landmarks[a], p2 = landmarks[b];
        if (!p1 || !p2) return;
        ctx.beginPath();
        ctx.moveTo(p1.x * w, p1.y * h);
        ctx.lineTo(p2.x * w, p2.y * h);
        ctx.stroke();
      });
      ctx.fillStyle = '#c6ff00';
      [11, 12, 15, 16, 23, 24, 25, 26, 27, 28].forEach(idx => {
        const p = landmarks[idx];
        if (!p) return;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    },

    resetCounters() {
      this.cancelSprintGate();
      this.baselineY = null; this.baselineFootY = null; this.baselineAnkleY = null; this.prevFootY = null; this.prevFootTime = null;
      this.personCalib = []; this.sprintPrevTorsoXByPerson = [];
      this.isDipping = false; this.lowestDipY = null; this.isFlying = false; this.peakJumpHeight = 0;
      this.apexY = null; this.lastHipX = null; this.lastHipTime = null; this.horizSpeed = 0; this.jumpType = 'Standing';
      this.dribbleCount = 0; this.crossoverCount = 0; this.shotAttempts = 0; this.rep1Velocity = null; this.isConcentric = false;
      this.ballTrack = []; this.shotCooldownUntil = 0; this.shotBannerText = ''; this.shotBannerUntil = 0;
      this.sprintLastSplit = null; this.sprintFinishMs = null; this.sprintLastHipX = null;
      this.smoothedLandmarks = null; this.prevHipY = null; this.prevHipTime = null; this.prevTorsoX = null; this.prevTorsoTime = null;
      this.landingValgusStatus = ''; this.peakVelRep = 0; this.velSamples = [];
      this.wristBallState = 'high'; this.wristLastSide = null; this.lastBallDetTime = 0;
      this.cachedPoseRes = null; this.cachedObjRes = null; this.lastInferMs = 0;
      ['camMetric1', 'camMetric2', 'camMetric3', 'camMetric4'].forEach(id => { const el = document.getElementById(id); if (el) el.innerText = '--'; });
      if (this.mode === 'sprint') {
        const m2 = document.getElementById('camMetric2');
        if (m2) m2.innerText = `${this.sprintDistM}m`;
      }
    },

    
    startPoseLoop() {
      const video = document.getElementById('aiCamVideo'), canvas = document.getElementById('aiCamCanvas'), ctx = canvas.getContext('2d');
      const hudLeft = document.getElementById('camHudLeft'), m1 = document.getElementById('camMetric1'), m2 = document.getElementById('camMetric2'), m3 = document.getElementById('camMetric3'), m4 = document.getElementById('camMetric4');
      
      let calibrationFrames = 0;
      let isCalibrated = false;
      let lastVideoTime = -1;
      let prevAnkleY = null;
      let prevAnkleTime = null;

      // Decoupled MediaPipe Inference Loop (never blocks 60fps canvas render)
      const runInference = (now) => {
        if (!this.stream || !this.poseLandmarker || video.readyState < 2) return;
        if (video.currentTime === lastVideoTime || now - this.lastInferMs < 30) return;
        lastVideoTime = video.currentTime;
        this.lastInferMs = now;
        try {
          this.cachedPoseRes = this.poseLandmarker.detectForVideo(video, now);
        } catch (e) {}
      };
      if (typeof video.requestVideoFrameCallback === 'function') {
        const onFrame = () => {
          if (!this.stream) return;
          runInference(performance.now());
          video.requestVideoFrameCallback(onFrame);
        };
        video.requestVideoFrameCallback(onFrame);
      }

      const loop = () => {
        if (!this.stream) return;
        if (video.readyState >= 2) {
          if (typeof video.requestVideoFrameCallback !== 'function') runInference(performance.now());
          if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
          }
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          const now = performance.now();

          // Draw Mode-Specific Tactical HUD Overlay
          if (this.mode === 'sprint') {
            const laserX = canvas.width * 0.5;
            ctx.strokeStyle = this.sprintRunning ? '#ff3b5c' : (this.sprintFinishMs ? '#c6ff00' : 'rgba(56, 189, 248, 0.9)');
            ctx.lineWidth = this.sprintRunning ? 4 : 3;
            ctx.setLineDash(this.sprintRunning ? [] : [8, 6]);
            ctx.beginPath();
            ctx.moveTo(laserX, 0);
            ctx.lineTo(laserX, canvas.height);
            ctx.stroke();
            ctx.setLineDash([]);
            if (this.sprintArmed && this.sprintWalkbackEndMs > now) {
              const remS = Math.ceil((this.sprintWalkbackEndMs - now) / 1000);
              ctx.fillStyle = 'rgba(0,0,0,0.72)';
              ctx.fillRect(canvas.width * 0.2, canvas.height * 0.32, canvas.width * 0.6, canvas.height * 0.32);
              ctx.fillStyle = '#c6ff00';
              ctx.font = `900 ${Math.round(canvas.height * 0.18)}px Inter, sans-serif`;
              ctx.textAlign = 'center';
              ctx.fillText(`${remS}`, canvas.width * 0.5, canvas.height * 0.53);
              ctx.font = 'bold 13px Inter, sans-serif';
              ctx.fillStyle = '#ffffff';
              ctx.fillText('WALK TO START LINE', canvas.width * 0.5, canvas.height * 0.60);
              ctx.textAlign = 'start';
            }
          } else {
            ctx.strokeStyle = isCalibrated ? 'rgba(198, 255, 0, 0.85)' : 'rgba(56, 189, 248, 0.7)';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 6]);
            ctx.strokeRect(canvas.width * 0.2, canvas.height * 0.08, canvas.width * 0.6, canvas.height * 0.86);
            ctx.setLineDash([]);
            const refLineY = this.mode === 'jump' ? (this.baselineFootY ?? this.baselineAnkleY) : this.baselineY;
            if (refLineY !== null) {
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
              ctx.lineWidth = 2;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(canvas.width * 0.15, refLineY * canvas.height);
              ctx.lineTo(canvas.width * 0.85, refLineY * canvas.height);
              ctx.stroke();
              ctx.setLineDash([]);
            }
            ctx.fillStyle = isCalibrated ? 'rgba(198, 255, 0, 0.95)' : 'rgba(56, 189, 248, 0.95)';
            ctx.font = 'bold 12px Inter, sans-serif';
            const guideText = isCalibrated
              ? (this.mode === 'jump' ? 'CALIBRATED ✓ — JUMP NOW (h₁/h₂/h₃ · 3P)' : 'CALIBRATED ✓ — LIFT NOW (VEL-RPE)')
              : (this.mode === 'jump' ? 'Step back 2.5m · Show BOTH FEET (heels/toes)' : 'Keep shoulders, elbows & hips inside box');
            ctx.fillText(guideText, canvas.width * 0.08, canvas.height * 0.055);
          }

          const poseRes = this.cachedPoseRes;
          if (poseRes && poseRes.landmarks && poseRes.landmarks.length > 0) {
            const allPoses = poseRes.landmarks;
            // Draw secondary detected people lightly for multi-person clarity
            for (let pIdx = 0; pIdx < allPoses.length; pIdx++) {
              const pLm = allPoses[pIdx];
              if (!pLm) continue;
              if (this.mode === 'sprint' && this.sprintRunning && pLm[11] && pLm[12] && pLm[23] && pLm[24]) {
                const hipX = (pLm[23].x + pLm[24].x) / 2;
                const shX = (pLm[11].x + pLm[12].x) / 2;
                const torsoX = (hipX + shX) / 2;
                const prev = this.sprintPrevTorsoXByPerson[pIdx];
                const liveSec = (now - this.sprintStartMs) / 1000;
                if (pIdx === 0 && m1) m1.innerText = `${Math.max(0, liveSec - 0.06).toFixed(2)}s`;
                if (prev && liveSec > 0.35) {
                  const crossed = (prev.x < 0.5 && torsoX >= 0.5) || (prev.x > 0.5 && torsoX <= 0.5);
                  if (crossed) {
                    const denom = (torsoX - prev.x) || 1e-6;
                    const frac = Math.max(0, Math.min(1, (0.5 - prev.x) / denom));
                    const exactCrossMs = prev.t + frac * (now - prev.t);
                    const rawSplit = Math.max(0.01, (exactCrossMs - this.sprintStartMs) / 1000);
                    // Subtract 0.06s audio-output latency for razor-accurate splits
                    const splitSec = Math.max(0.01, rawSplit - 0.06);
                    this.sprintRunning = false;
                    this.sprintFinishMs = exactCrossMs;
                    this.sprintLastSplit = splitSec;
                    const speedMs = this.sprintDistM / splitSec;
                    const speedKmh = speedMs * 3.6;
                    if (m1) m1.innerText = `${splitSec.toFixed(2)}s`;
                    if (m2) m2.innerText = `${this.sprintDistM}m`;
                    if (m3) m3.innerText = `${speedMs.toFixed(2)} m/s (${speedKmh.toFixed(1)} km/h)`;
                    if (m4) m4.innerText = `FINISHED (P${pIdx + 1})`;
                    if (hudLeft) hudLeft.innerText = `STOPPED: ${splitSec.toFixed(2)}s`;
                    const btnBeep = document.getElementById('btnSprintBeepStart');
                    if (btnBeep) {
                      btnBeep.innerText = this.sprintTriggerMode === 'walkback'
                        ? `Start ${this.sprintWalkbackDelayS}s Walk-Back (${this.sprintDistM}m)`
                        : 'Start 3-Beep Gun';
                      btnBeep.className = 'btn sm volt block';
                    }
                    this.playBeep(1100, 260);
                    playHaptic([80, 50, 120]);
                    this.speakCoach(`${this.sprintDistM} meters in ${splitSec.toFixed(2)} seconds.`, true);
                    showToast(`🏁 ${this.sprintDistM}m Sprint: ${splitSec.toFixed(2)}s (${speedKmh.toFixed(1)} km/h)`);
                    break;
                  }
                }
                this.sprintPrevTorsoXByPerson[pIdx] = { x: torsoX, t: now };
              }
            }

            // Pick active person dynamically: in Jump Lab, lock onto whoever dips or jumps first
            let activeIdx = 0;
            if (this.mode === 'jump' && allPoses.length > 1) {
              let bestScore = -999;
              for (let pIdx = 0; pIdx < allPoses.length; pIdx++) {
                const p = allPoses[pIdx];
                if (!p || !p[23] || !p[24]) continue;
                const hY = (p[23].y + p[24].y) / 2;
                const fY = Math.max(p[29]?.y || 0, p[30]?.y || 0, p[31]?.y || 0, p[32]?.y || 0, p[27]?.y || 0, p[28]?.y || 0);
                const c = this.personCalib[pIdx];
                const score = c && c.footY ? (c.footY - fY) * 10 + Math.abs(hY - c.hipY) * 4 : (1 - Math.abs(((p[23].x + p[24].x) / 2) - 0.5));
                if (score > bestScore) { bestScore = score; activeIdx = pIdx; }
              }
            }

            // Draw faint skeletons for background people
            for (let pIdx = 0; pIdx < allPoses.length; pIdx++) {
              if (pIdx === activeIdx) continue;
              ctx.save();
              ctx.globalAlpha = 0.45;
              this.drawPoseSkeleton(ctx, allPoses[pIdx], canvas.width, canvas.height);
              ctx.restore();
            }

            const landmarks = this.smoothLandmarks(allPoses[activeIdx]);
            this.lastPoseLandmarks = landmarks;
            this.drawPoseSkeleton(ctx, landmarks, canvas.width, canvas.height);
            const nose = landmarks[0];
            const lShoulder = landmarks[11], rShoulder = landmarks[12];
            const lElbow = landmarks[13], rElbow = landmarks[14];
            const lWrist = landmarks[15], rWrist = landmarks[16];
            const lHip = landmarks[23], rHip = landmarks[24];
            const leftAnkle = landmarks[27], rightAnkle = landmarks[28];
            const leftHeel = landmarks[29], rightHeel = landmarks[30];
            const leftToe = landmarks[31], rightToe = landmarks[32];
            const footPts = [leftHeel, rightHeel, leftToe, rightToe].filter(Boolean);
            const feetVisible = Boolean(
              (footPts.length >= 2 && footPts.some(p => (p.visibility ?? 0) > 0.45)) ||
              (leftAnkle && rightAnkle && (leftAnkle.visibility ?? 0) > 0.5 && (rightAnkle.visibility ?? 0) > 0.5)
            );
            // Lowest foot Y (closest to floor): max Y across heel [29/30] and toe [31/32]
            const lowestFootY = Math.max(
              leftHeel?.y || 0,
              rightHeel?.y || 0,
              leftToe?.y || 0,
              rightToe?.y || 0,
              leftAnkle?.y || 0,
              rightAnkle?.y || 0
            );
            const anklesVisible = feetVisible;

            // Mode-specific Calibration Gate
            if (!isCalibrated && this.mode === 'jump') {
              // Calibrate floor baseline using lowest foot keypoints (heel/toe) over 30 standing frames
              if (nose && lHip && rHip && feetVisible && lowestFootY > 0) {
                calibrationFrames++;
                this.baselineFootSum = (this.baselineFootSum || 0) + lowestFootY;
                this.baselineHipSum = (this.baselineHipSum || 0) + ((lHip.y + rHip.y) / 2);
                if (!this.personCalibSums) this.personCalibSums = [];
                allPoses.forEach((pLm, pIdx) => {
                  const pLH = pLm[23], pRH = pLm[24];
                  const pFootY = Math.max(pLm[29]?.y || 0, pLm[30]?.y || 0, pLm[31]?.y || 0, pLm[32]?.y || 0, pLm[27]?.y || 0, pLm[28]?.y || 0);
                  if (pLH && pRH && pFootY > 0) {
                    const prev = this.personCalibSums[pIdx] || { hipSum: 0, footSum: 0, count: 0 };
                    prev.hipSum += (pLH.y + pRH.y) / 2;
                    prev.footSum += pFootY;
                    prev.count += 1;
                    this.personCalibSums[pIdx] = prev;
                  }
                });
                if (calibrationFrames >= 30) {
                  isCalibrated = true;
                  this.baselineY = this.baselineHipSum / 30;
                  this.baselineFootY = this.baselineFootSum / 30;
                  this.baselineAnkleY = this.baselineFootY;
                  this.personCalib[activeIdx] = { hipY: this.baselineY, footY: this.baselineFootY };
                  if (this.personCalibSums) {
                    this.personCalibSums.forEach((s, pIdx) => {
                      if (s && s.count > 0) this.personCalib[pIdx] = { hipY: s.hipSum / s.count, footY: s.footSum / s.count };
                    });
                    this.personCalibSums = [];
                  }
                  this.baselineFootSum = 0;
                  this.baselineHipSum = 0;
                  if (hudLeft) hudLeft.innerText = 'CALIBRATED ✓ — JUMP NOW';
                }
              } else {
                calibrationFrames = Math.max(0, calibrationFrames - 1);
                if (calibrationFrames === 0) { this.baselineFootSum = 0; this.baselineHipSum = 0; this.personCalibSums = []; }
                if (hudLeft) hudLeft.innerText = 'SHOW BOTH FEET (HEELS/TOES)';
              }
            } else if (!isCalibrated && this.mode === 'rpe') {
              // Anthropometric calibration works even without ankles (bench/rack!)
              if (lShoulder && rShoulder && lHip && rHip && lElbow && rElbow) {
                calibrationFrames++;
                if (calibrationFrames >= 20) {
                  isCalibrated = true;
                  this.baselineY = (lHip.y + rHip.y) / 2;
                  if (hudLeft) hudLeft.innerText = 'CALIBRATED ✓ — LIFT NOW';
                }
              }
            }

            // Anthropometric Scale Calibration (pxPerMeter) using Tester Height selector
            const pHeightCm = this.testerHeightCm || state.player.heightCm || 190.5;
            const pHeightM = pHeightCm / 100;
            let pxPerMeter = 180;
            if (this.mode === 'rpe' && lShoulder && rShoulder && lHip && rHip && lElbow && rElbow) {
              // Shoulder-to-Hip = 0.30 * heightCm, Shoulder-to-Elbow = 0.186 * heightCm
              const sY = (lShoulder.y + rShoulder.y) / 2;
              const hY = (lHip.y + rHip.y) / 2;
              const torsoPx = Math.abs(hY - sY) * canvas.height;
              const armL = Math.hypot((lElbow.x - lShoulder.x) * canvas.width, (lElbow.y - lShoulder.y) * canvas.height);
              const armR = Math.hypot((rElbow.x - rShoulder.x) * canvas.width, (rElbow.y - rShoulder.y) * canvas.height);
              const upperArmPx = (armL + armR) / 2;
              const ppmTorso = torsoPx / (pHeightM * 0.30);
              const ppmArm = upperArmPx / (pHeightM * 0.186);
              pxPerMeter = Math.max(60, Math.min(900, (ppmTorso * 0.65 + ppmArm * 0.35)));
            } else if (feetVisible && nose) {
              const spanPx = Math.max(80, Math.abs(lowestFootY - nose.y) * canvas.height);
              pxPerMeter = Math.max(60, Math.min(900, spanPx / (pHeightM * 0.92)));
            }
            const heightScaleCm = (canvas.height / pxPerMeter) * 100;

            if (this.mode === 'jump' && isCalibrated && feetVisible && lHip && rHip) {
              const hipY = (lHip.y + rHip.y) / 2;
              const hipX = (lHip.x + rHip.x) / 2;
              if (this.lastHipX !== null && this.lastHipTime) {
                const dtH = Math.max(0.016, (now - this.lastHipTime) / 1000);
                this.horizSpeed = Math.abs(hipX - this.lastHipX) * (canvas.width / pxPerMeter) / dtH;
              }
              this.lastHipX = hipX;
              this.lastHipTime = now;

              if (this.baselineY === null) this.baselineY = hipY;
              if (this.baselineFootY === null) this.baselineFootY = lowestFootY;
              this.baselineAnkleY = this.baselineFootY;
              const pCal = this.personCalib[activeIdx] || { hipY: this.baselineY, footY: this.baselineFootY };
              const refHipY = pCal.hipY ?? this.baselineY;
              const refFootY = pCal.footY ?? this.baselineFootY;
              // My Jump 2 standard: takeoff when BOTH toes/heels clear baseline - 0.026,
              // landing when FIRST toe/heel touches baseline - 0.004 (no early cutoff!)
              const footTakeoffThresh = refFootY - 0.026;
              const footLandThresh = refFootY - 0.004;

              if (!this.isFlying) {
                if (hipY > refHipY + 0.025) {
                  this.isDipping = true;
                  this.lowestDipY = Math.max(this.lowestDipY || 0, hipY);
                }
                const clearLeft = Math.max(leftHeel?.y || 0, leftToe?.y || 0, leftAnkle?.y || 0) < footTakeoffThresh;
                const clearRight = Math.max(rightHeel?.y || 0, rightToe?.y || 0, rightAnkle?.y || 0) < footTakeoffThresh;
                const bothFeetClear = (clearLeft && clearRight) || lowestFootY < footTakeoffThresh;
                if (bothFeetClear && (this.isDipping || hipY < refHipY - 0.02)) {
                  this.isFlying = true;
                  let exactTakeoff = now;
                  if (prevAnkleY !== null && prevAnkleTime !== null && prevAnkleY >= footTakeoffThresh && lowestFootY < footTakeoffThresh) {
                    const f = Math.max(0, Math.min(1, (prevAnkleY - footTakeoffThresh) / ((prevAnkleY - lowestFootY) || 1e-6)));
                    exactTakeoff = prevAnkleTime + f * (now - prevAnkleTime);
                  }
                  this.takeoffTime = exactTakeoff;
                  this.apexY = hipY;
                  this.isDipping = false;
                  this.jumpType = this.horizSpeed >= 0.55 ? 'Approach' : 'Standing';
                  if (hudLeft) hudLeft.innerText = `AIRBORNE (${this.jumpType})`;
                }
              } else {
                if (hipY < (this.apexY ?? hipY)) this.apexY = hipY;
                if (lowestFootY >= footLandThresh) {
                  this.isFlying = false;
                  let exactLand = now;
                  if (prevAnkleY !== null && prevAnkleTime !== null && prevAnkleY < footLandThresh && lowestFootY >= footLandThresh) {
                    const f = Math.max(0, Math.min(1, (footLandThresh - prevAnkleY) / ((lowestFootY - prevAnkleY) || 1e-6)));
                    exactLand = prevAnkleTime + f * (now - prevAnkleTime);
                  }
                  const rawTAir = (exactLand - this.takeoffTime) / 1000;
                  // Clamp valid flight times: 0.18s–1.05s to reject noise/seated spikes
                  if (rawTAir >= 0.18 && rawTAir <= 1.05) {
                    const tAir = rawTAir;
                    const h1 = Math.max(4, Math.min(115, 122.6 * tAir * tAir));
                    const h2Raw = Math.max(0, (refHipY - (this.apexY ?? refHipY)) * heightScaleCm);
                    const h2 = Math.max(0, Math.min(115, h2Raw));
                    const v0 = (9.81 * tAir) / 2;
                    const h3 = Math.max(4, Math.min(115, ((v0 * v0) / (2 * 9.81)) * 100));
                    // My Jump 2 consensus weighting: 75% Flight Time + 25% Hip CoM (fallback to h1 if h2 <= 15)
                    const consensusCm = h1 * 0.75 + (h2 > 15 ? h2 : h1) * 0.25;
                    const consensusIn = consensusCm / 2.54;
                    this.peakJumpHeight = Math.max(this.peakJumpHeight, consensusCm);

                    const kneeSpan = Math.abs((landmarks[25]?.x || 0) - (landmarks[26]?.x || 0));
                    const ankleSpan = Math.max(0.04, Math.abs((leftAnkle?.x || 0) - (rightAnkle?.x || 0)));
                    const isValgus = kneeSpan < ankleSpan * 0.72;
                    this.landingValgusStatus = isValgus ? 'Knee Cave Warning' : 'Clean Landing';
                    this.islandCaptionColor = isValgus ? '#ff3b5c' : '#c6ff00';
                    this.speakCoach(isValgus ? this.getVoiceLine('valgus') : `${consensusIn.toFixed(1)} inches. ${this.getVoiceLine('cleanLand')}`);

                    if (m1) m1.innerText = `${h1.toFixed(1)} cm`;
                    if (m2) m2.innerText = `${h2.toFixed(1)} cm`;
                    if (m3) m3.innerText = `${h3.toFixed(1)}cm (${v0.toFixed(2)}m/s)`;
                    if (m4) m4.innerText = `${consensusCm.toFixed(1)}cm / ${consensusIn.toFixed(1)}" · ${isValgus ? '⚠️ Valgus' : '✓ Clean'}`;
                    if (hudLeft) hudLeft.innerText = `${this.jumpType.toUpperCase()} · ${consensusCm.toFixed(1)}cm · ${this.landingValgusStatus}`;
                  } else {
                    if (hudLeft) hudLeft.innerText = 'REP IGNORED (OUT OF RANGE)';
                  }
                }
              }
              this.prevHipY = hipY;
              this.prevHipTime = now;
              prevAnkleY = lowestFootY;
              prevAnkleTime = now;
            } else if (this.mode === 'rpe' && isCalibrated && lWrist && rWrist) {
              const barY = (lWrist.y + rWrist.y) / 2;
              if (this.lastY !== null && this.lastTime) {
                const dt = Math.max(0.016, (now - this.lastTime) / 1000);
                const dy = (this.lastY - barY) * (canvas.height / pxPerMeter);
                const rawVel = dy / dt;
                const vel = Math.max(-3.2, Math.min(3.2, rawVel));
                if (vel >= 0.15 && !this.isConcentric) {
                  this.isConcentric = true;
                  this.repStartTime = now;
                  this.repStartPixels = barY;
                  this.peakVelRep = vel;
                  this.velSamples = [vel];
                } else if (this.isConcentric) {
                  if (vel >= 0.15) {
                    this.peakVelRep = Math.max(this.peakVelRep, vel);
                    this.velSamples.push(vel);
                  }
                  if (vel < -0.08) {
                    this.isConcentric = false;
                    const dist = (this.repStartPixels - barY) * (canvas.height / pxPerMeter);
                    const repDur = Math.max(0.12, (now - this.repStartTime) / 1000);
                    const meanVel = Math.max(0.15, Math.min(3.2, dist / repDur));
                    if (dist >= 0.15 && meanVel >= 0.15 && meanVel <= 3.2) {
                      if (this.rep1Velocity === null) this.rep1Velocity = meanVel;
                      const rawLoss = (1 - (meanVel / Math.max(0.01, this.rep1Velocity))) * 100;
                      const loss = Math.max(0, Math.min(100, rawLoss));
                      const rpeLabel = loss >= 35 ? 'RPE 10' : loss >= 25 ? 'RPE 9' : loss >= 15 ? 'RPE 8' : loss >= 8 ? 'RPE 7' : 'RPE 6';
                      if (m1) m1.innerText = `${meanVel.toFixed(2)} m/s`;
                      if (m2) m2.innerText = `${Math.min(3.2, this.peakVelRep).toFixed(2)} m/s`;
                      if (m3) m3.innerText = `${rpeLabel} (-${Math.round(loss)}%)`;
                      if (m4) m4.innerText = `${pxPerMeter.toFixed(0)} px/m`;
                      if (hudLeft) hudLeft.innerText = `${rpeLabel} · LOSS ${Math.round(loss)}%`;
                    }
                  }
                }
              }
              this.lastY = barY; this.lastTime = now;
            }
          }

          // Burn Landscape Dynamic Island HUD + Bottom Caption Pill into canvas for captureStream(30)
          const islandMain = this.mode === 'jump'
            ? `JUMP LAB · ${this.peakJumpHeight > 0 ? (this.peakJumpHeight / 2.54).toFixed(1) + '" PK' : (isCalibrated ? 'READY' : 'CAL...')}`
            : this.mode === 'sprint'
              ? `SPRINT ${this.sprintDistM}m · ${this.sprintRunning ? ((now - this.sprintStartMs) / 1000).toFixed(2) + 's' : (this.sprintLastSplit ? this.sprintLastSplit.toFixed(2) + 's' : (this.sprintArmed ? 'COUNTDOWN' : 'READY'))}`
              : `VEL-RPE · ${isCalibrated ? 'TRACKING' : 'CAL...'}`;
          const islandSub = this.landingValgusStatus ? this.landingValgusStatus.toUpperCase() : '';
          const islandAccent = this.mode === 'sprint' && this.sprintRunning ? '#ff3b5c' : '#00f5d4';
          this.drawDynamicIslandHUD(ctx, canvas.width, canvas.height, islandMain, islandSub, islandAccent);
        }
        this.animationId = requestAnimationFrame(loop);
      };
      loop();
    },


    // --- 5. INTERACTIVE PROGRESS CHARTS & LOG STATS (`APEX_STATS.initCharts`) ---
    activeMetric: 'svj',
    initCharts() {
      const canvas = document.getElementById('progressCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Active metric tracking
      let activeMetric = this.activeMetric;

      // Metric tab switching with active metric tracking and dynamic Y-axis scaling
      const tabs = document.querySelectorAll('#chartMetricTabs .seg-btn');
      tabs.forEach(btn => {
        btn.onclick = () => {
          tabs.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.activeMetric = btn.dataset.metric || 'svj';
          activeMetric = this.activeMetric;
          this.initCharts(); // Redraw for metric
        };
      });

      // Compute min/max for the active metric from history
      const history = state.history && state.history.length > 0 ? state.history : [
        { date: 'W1', svj: 55, avj: 65, dash100: 13.2, bw: 86, tb: 100 },
        { date: 'W2', svj: 58, avj: 68, dash100: 12.9, bw: 85, tb: 105 }
      ];

      // Get min/max values for the active metric
      const metricValues = history.map(pt => {
        if (activeMetric === 'svj') return pt.svj || 60;
        if (activeMetric === 'avj') return pt.avj || 65;
        if (activeMetric === 'dash100') return pt.dash100 || 13.2;
        if (activeMetric === 'bw') return pt.bw || 85;
        if (activeMetric === 'tb') return pt.tb || 105;
        return 60;
      });
      const minVal = Math.min(...metricValues);
      const maxVal = Math.max(...metricValues);

      // Determine Y-axis scale - invert Y for dash100 (faster times = smaller numbers, so show up)
      const invertY = activeMetric === 'dash100';
      const yRange = maxVal - minVal || 1;
      const padding = yRange * 0.1;
      const yMin = invertY ? maxVal + padding : minVal - padding;
      const yMax = invertY ? minVal - padding : maxVal + padding;

      // Draw historical curve with dynamic Y scaling
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const stepX = w / Math.max(1, history.length - 1);
      history.forEach((pt, idx) => {
        const x = idx * stepX;
        let val;
        if (activeMetric === 'svj') val = pt.svj || 60;
        else if (activeMetric === 'avj') val = pt.avj || 65;
        else if (activeMetric === 'dash100') val = pt.dash100 || 13.2;
        else if (activeMetric === 'bw') val = pt.bw || 85;
        else if (activeMetric === 'tb') val = pt.tb || 105;
        else val = 60;

        // Invert Y for dash100 so faster sprint times go up
        const y = invertY
          ? (h - 40) - ((val - yMin) / yRange) * (h - 40) - 20
          : h - ((val - minVal) / yRange) * (h - 40) - 20;

        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Data points
      ctx.fillStyle = '#ff0055';
      history.forEach((pt, idx) => {
        const x = idx * stepX;
        let val;
        if (activeMetric === 'svj') val = pt.svj || 60;
        else if (activeMetric === 'avj') val = pt.avj || 65;
        else if (activeMetric === 'dash100') val = pt.dash100 || 13.2;
        else if (activeMetric === 'bw') val = pt.bw || 85;
        else if (activeMetric === 'tb') val = pt.tb || 105;
        else val = 60;

        const y = invertY
          ? (h - 40) - ((val - yMin) / yRange) * (h - 40) - 20
          : h - ((val - minVal) / yRange) * (h - 40) - 20;

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Mode label display
      const modeLabels = {
        svj: 'Standing Vert (cm)',
        avj: 'Approach Vert (cm)',
        dash100: '100m Time (s) - Lower is Better',
        bw: 'Body Weight (kg)',
        tb: 'Trap-Bar 1RM (kg)'
      };
      const modeLabel = document.getElementById('chartModeLabel');
      if (modeLabel) modeLabel.innerText = modeLabels[activeMetric] || 'Metric';

      // Log Stats button
      const btnLogStats = document.getElementById('btnSaveMetrics');
      if (btnLogStats) {
        btnLogStats.onclick = () => {
          const dash = parseFloat(document.getElementById('logDashSec').value) || state.player.dash100 || 12.9;
          const bw = parseFloat(document.getElementById('logBodyWeight').value) || state.player.weightKg || 85;
          state.player.dash100 = dash;
          state.player.weightKg = bw;
          
          if (!state.history) state.history = [];
          state.history.push({ date: new Date().toLocaleDateString(), svj: state.player.standingVert || 58, avj: state.player.approachVert || 68, dash100: dash, bw: bw, tb: state.player.trapBar1RM || 105 });
          
          saveState();
          this.initCharts();
          addXp('AGI', 20);
          showToast('Stats Logged Successfully (+AGI XP)');
        };
      }
    },

    initCoachCopy() {
      const btn = document.getElementById('btnCopyPrompt');
      if (btn) {
        btn.onclick = () => {
          const text = `APEX 32 ATHLETE UPDATE: ${state.player.name} | LV.${state.level}\nSTR: ${state.stats.STR}, AGI: ${state.stats.AGI}, VIT: ${state.stats.VIT}\nStreak: ${state.streak} Days\nTendon: ${state.tendonPain}/10`;
          navigator.clipboard.writeText(text).then(() => showToast('Coach Prompt Copied!'));
        };
      }
    }
  };

  // --- 4B. DEDICATED HOOPS AI, MIC SWISH, 4-MOVE DRIBBLE & DRILLS (`APEX_HOOPS`) ---
  const APEX_HOOPS = {
    stream: null,
    animationId: null,
    activeFacingMode: 'environment',
    micEnabled: true,
    audioCtx: null,
    analyser: null,
    freqData: null,
    micSource: null,
    micBaselineEnergy: 12,
    acousticWindowUntil: 0,
    acousticRimPeak: 0,
    acousticSwishPeak: 0,
    acousticLastVerdict: 'STANDBY',
    isFullscreen: false,
    isRecording: false,
    mediaRecorder: null,
    recordedChunks: [],
    recordedUrl: null,
    cachedPoseRes: null,
    cachedObjRes: null,
    ballTrack: [],
    lastBallDetTime: 0,
    shotPendingFinalize: null,
    lastInferMs: 0,
    lastPoseLandmarks: null,
    dribbleCounts: { pound: 0, crossover: 0, between: 0, behind: 0 },
    wristState: { side: null, prevY: null, minY: 0, maxY: 0, phase: 'high', lastCountMs: 0 },
    shotState: {
      inShot: false,
      dipStartMs: 0,
      releaseMs: 0,
      releaseAngle: null,
      legAngle: null,
      shotType: '--',
      zone: 'mid',
      ballApexY: 1,
      cooldownUntil: 0,
      lastZone: 'mid'
    },
    shotDots: [],
    activeDrillId: null,
    drillBaselineShooting: null,
    drillBaselineDribbles: null,
    drillAwarded: {},

    init() {
      this.bindControls();
      this.drawMiniCourt();
      this.renderDrills();
      this.updateDribbleUI();
    },

    bindControls() {
      const btnToggle = document.getElementById('btnToggleHoopsCam');
      const btnFull = document.getElementById('btnHoopsFullscreen');
      const btnExitFull = document.getElementById('btnHoopsExitFull');
      const btnMic = document.getElementById('btnHoopsMicToggle');
      const btnRec = document.getElementById('btnHoopsRecord');
      const btnReset = document.getElementById('btnHoopsReset');
      const stage = document.getElementById('hoopsCameraStage');

      if (btnToggle && !btnToggle.dataset.bound) {
        btnToggle.dataset.bound = '1';
        btnToggle.onclick = () => {
          if (this.stream) this.stopCamera();
          else this.startCamera();
        };
      }

      const toggleFull = (forceState) => {
        if (!stage) return;
        this.isFullscreen = typeof forceState === 'boolean' ? forceState : !this.isFullscreen;
        stage.classList.toggle('fullscreen', this.isFullscreen);
        if (btnExitFull) btnExitFull.classList.toggle('hidden', !this.isFullscreen);
        if (btnFull) btnFull.innerText = this.isFullscreen ? '⛶ Exit' : '⛶ Full';
        if (this.isFullscreen && stage.requestFullscreen) {
          stage.requestFullscreen().catch(() => {});
        } else if (!this.isFullscreen && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        playHaptic(12);
      };

      if (btnFull && !btnFull.dataset.bound) {
        btnFull.dataset.bound = '1';
        btnFull.onclick = () => {
          if (stage && stage.classList.contains('hidden')) {
            this.startCamera().then(() => toggleFull(true));
          } else {
            toggleFull();
          }
        };
      }
      if (btnExitFull && !btnExitFull.dataset.bound) {
        btnExitFull.dataset.bound = '1';
        btnExitFull.onclick = () => toggleFull(false);
      }

      if (btnMic && !btnMic.dataset.bound) {
        btnMic.dataset.bound = '1';
        btnMic.onclick = () => {
          this.micEnabled = !this.micEnabled;
          btnMic.innerText = `🎙️ Mic Swish: ${this.micEnabled ? 'ON' : 'OFF'}`;
          btnMic.className = this.micEnabled ? 'btn sm sys' : 'btn sm';
          const pill = document.getElementById('hoopsMicPill');
          if (pill) pill.innerText = this.micEnabled ? '🎙️ MIC READY' : '🎙️ MIC OFF';
          if (this.stream && this.micEnabled && !this.analyser) {
            this.setupMicAnalyser(this.stream);
          }
          playHaptic(12);
          showToast(`Mic Net-Swish Detection: ${this.micEnabled ? 'ON' : 'OFF'}`);
        };
      }

      if (btnRec && !btnRec.dataset.bound) {
        btnRec.dataset.bound = '1';
        btnRec.onclick = () => this.toggleRecording();
      }
      if (btnReset && !btnReset.dataset.bound) {
        btnReset.dataset.bound = '1';
        btnReset.onclick = () => this.resetSession();
      }

      // If user clicked Make/Miss on Hoops tab before toggling Stats camera, ensure plot dot updates
      const btnMake = document.getElementById('btnCourtMake');
      const btnMiss = document.getElementById('btnCourtMiss');
      if (btnMake && !btnMake.dataset.hoopsDot) {
        btnMake.dataset.hoopsDot = '1';
        btnMake.addEventListener('click', () => {
          const cls = APEX_STATS.classifyShotZoneAndType(this.lastPoseLandmarks || APEX_STATS.lastPoseLandmarks);
          this.addShotDot(cls.zone, true);
        });
      }
      if (btnMiss && !btnMiss.dataset.hoopsDot) {
        btnMiss.dataset.hoopsDot = '1';
        btnMiss.addEventListener('click', () => {
          const cls = APEX_STATS.classifyShotZoneAndType(this.lastPoseLandmarks || APEX_STATS.lastPoseLandmarks);
          this.addShotDot(cls.zone, false);
        });
      }
    },

    async startCamera() {
      const stage = document.getElementById('hoopsCameraStage');
      const video = document.getElementById('hoopsCamVideo');
      const btn = document.getElementById('btnToggleHoopsCam');
      const status = document.getElementById('hoopsStatusText');
      if (!stage || !video) return;

      if (status) status.innerText = 'Loading MediaPipe Pose + Mic Net-Swish...';
      await APEX_STATS.initMediaPipe();

      const constraints = {
        video: { facingMode: { ideal: this.activeFacingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: this.micEnabled
      };
      try {
        this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err) {
        // Fallback cleanly to video-only if mic permission denied
        try {
          this.stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: this.activeFacingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false
          });
          this.micEnabled = false;
          const btnMic = document.getElementById('btnHoopsMicToggle');
          if (btnMic) { btnMic.innerText = '🎙️ Mic Swish: OFF'; btnMic.className = 'btn sm'; }
        } catch (err2) {
          showToast('Hoops Camera access failed');
          if (status) status.innerText = 'Camera permission denied — tap Ball AI ON to retry.';
          return;
        }
      }

      if (this.micEnabled && this.stream.getAudioTracks().length > 0) {
        this.setupMicAnalyser(this.stream);
      }

      video.srcObject = this.stream;
      await video.play();
      stage.classList.remove('hidden');
      if (btn) { btn.innerText = 'Ball AI ON'; btn.className = 'btn volt sm'; }
      if (status) status.innerText = 'Live 60fps Ball AI + 4-Move Dribble Classifier + Mic Net-Swish active.';
      this.drawMiniCourt();
      this.startLoop();
    },

    stopCamera() {
      this.stopRecordingIfActive();
      if (this.animationId) { cancelAnimationFrame(this.animationId); this.animationId = null; }
      if (this.stream) {
        this.stream.getTracks().forEach(t => t.stop());
        this.stream = null;
      }
      if (this.micSource) { try { this.micSource.disconnect(); } catch (e) {} this.micSource = null; }
      this.analyser = null;
      this.freqData = null;
      const stage = document.getElementById('hoopsCameraStage');
      const btn = document.getElementById('btnToggleHoopsCam');
      const status = document.getElementById('hoopsStatusText');
      if (stage) { stage.classList.remove('fullscreen'); stage.classList.add('hidden'); }
      const exitBtn = document.getElementById('btnHoopsExitFull');
      if (exitBtn) exitBtn.classList.add('hidden');
      this.isFullscreen = false;
      if (btn) { btn.innerText = 'Ball AI OFF'; btn.className = 'btn sys sm'; }
      if (status) status.innerText = 'Tap Ball AI ON for full-screen tracking, 4-move dribble classification & mic net-swish confirmation.';
    },

    setupMicAnalyser(stream) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.audioCtx = this.audioCtx || new AudioCtx();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
        this.micSource = this.audioCtx.createMediaStreamSource(stream);
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 1024;
        this.analyser.smoothingTimeConstant = 0.25;
        this.micSource.connect(this.analyser);
        this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
        const pill = document.getElementById('hoopsMicPill');
        if (pill) pill.innerText = '🎙️ MIC ARMED';
      } catch (e) {
        this.analyser = null;
      }
    },

    sampleAcousticSpectrum(now) {
      if (!this.micEnabled || !this.analyser || !this.freqData || !this.audioCtx) return null;
      this.analyser.getByteFrequencyData(this.freqData);
      const binHz = this.audioCtx.sampleRate / this.analyser.fftSize;
      const avgBand = (loHz, hiHz) => {
        const i0 = Math.max(0, Math.floor(loHz / binHz));
        const i1 = Math.min(this.freqData.length - 1, Math.ceil(hiHz / binHz));
        if (i1 <= i0) return 0;
        let sum = 0;
        for (let i = i0; i <= i1; i++) sum += this.freqData[i];
        return sum / (i1 - i0 + 1);
      };
      const rimBand = avgBand(2500, 5000);   // Metallic rim transient
      const swishBand = avgBand(4000, 8000); // High-freq net brush
      const pill = document.getElementById('hoopsMicPill');

      if (now < this.acousticWindowUntil) {
        this.acousticRimPeak = Math.max(this.acousticRimPeak, rimBand);
        this.acousticSwishPeak = Math.max(this.acousticSwishPeak, swishBand);
        if (pill) pill.innerText = '🎙️ LISTENING...';
        return { rimBand, swishBand, inWindow: true };
      }
      // Track rolling ambient baseline when outside shot confirmation window
      this.micBaselineEnergy = this.micBaselineEnergy * 0.96 + swishBand * 0.04;
      if (this.acousticWindowUntil > 0 && now >= this.acousticWindowUntil) {
        // Resolve the post-release confirmation window (mic boosts confidence, NEVER drops shots!)
        const base = Math.max(10, this.micBaselineEnergy);
        const swishHit = this.acousticSwishPeak > base * 2.15 && this.acousticSwishPeak > 38;
        const rimHit = this.acousticRimPeak > base * 2.35 && this.acousticRimPeak > 44;
        const pending = this.shotPendingFinalize;
        const cls = {
          zone: (pending && pending.zone) || this.shotState.lastZone || 'mid',
          shotType: (pending && pending.shotType) || (this.shotState.shotType !== '--' ? this.shotState.shotType : 'Jump Shot')
        };
        this.acousticWindowUntil = 0;
        if (pending && !pending.logged) {
          pending.logged = true;
          this.shotPendingFinalize = null;
          const hoopSide = this.hoopSide === 'left' ? 'left' : 'right';
          const inHoopXBand = pending.dropX !== null && (hoopSide === 'left' ? pending.dropX < 0.30 : pending.dropX > 0.70);
          const cleanDrop = Boolean(pending.ballDropped && inHoopXBand && !pending.rimBounce && !pending.ricochet);
          let made = false;
          let tag = 'Arc Auto';
          if (swishHit) {
            made = true;
            tag = 'Swish';
            this.acousticLastVerdict = 'SWISH ✓';
            if (pill) pill.innerText = '🎙️ NET SWISH!';
          } else if (pending.rimBounce || pending.ricochet || rimHit) {
            made = false;
            tag = rimHit ? 'Rim' : 'Bounce';
            this.acousticLastVerdict = rimHit ? 'RIM HIT' : 'MISS';
            if (pill) pill.innerText = rimHit ? '🎙️ RIM HIT' : '🎙️ MIC ARMED';
          } else if (cleanDrop) {
            made = true;
            tag = 'Hoop Drop';
            this.acousticLastVerdict = 'MAKE ✓';
            if (pill) pill.innerText = '🎙️ MIC ARMED';
          } else {
            made = false;
            tag = 'Arc Auto';
            this.acousticLastVerdict = 'MISS';
            if (pill) pill.innerText = '🎙️ MIC ARMED';
          }
          if (APEX_STATS.autoSyncShots) {
            APEX_STATS.logCourtShot(cls.zone, made, `${cls.shotType} (${tag})`, true);
            this.addShotDot(cls.zone, made);
            this.updateHoopsFgRatio();
            APEX_STATS.speakCoach(APEX_STATS.getVoiceLine(made ? 'make' : 'miss'));
          }
        } else if (swishHit) {
          this.acousticLastVerdict = 'SWISH ✓';
          if (pill) pill.innerText = '🎙️ NET SWISH!';
        } else if (rimHit) {
          this.acousticLastVerdict = 'RIM HIT';
          if (pill) pill.innerText = '🎙️ RIM HIT';
        } else {
          this.acousticLastVerdict = 'STANDBY';
          if (pill) pill.innerText = '🎙️ MIC ARMED';
        }
        this.acousticRimPeak = 0;
        this.acousticSwishPeak = 0;
      }
      return { rimBand, swishBand, inWindow: false };
    },

    classifyDribbles(landmarks, now) {
      if (!landmarks || !landmarks[23] || !landmarks[24] || !landmarks[25] || !landmarks[26]) return;
      const lHip = landmarks[23], rHip = landmarks[24];
      const lKnee = landmarks[25], rKnee = landmarks[26];
      const lWrist = landmarks[15], rWrist = landmarks[16];
      if (!lWrist || !rWrist) return;

      const hipCenterX = (lHip.x + rHip.x) / 2;
      const hipCenterY = (lHip.y + rHip.y) / 2;
      const hipCenterZ = ((lHip.z || 0) + (rHip.z || 0)) / 2;
      const hipWidth = Math.max(0.05, Math.abs(lHip.x - rHip.x));
      const kneeSep = Math.abs(lKnee.x - rKnee.x);
      const midThighY = (hipCenterY + ((lKnee.y + rKnee.y) / 2)) / 2;

      // Pick the lower (active ball-handling) wrist
      const active = lWrist.y > rWrist.y ? lWrist : rWrist;
      const side = active.x < hipCenterX ? 'L' : 'R';
      const st = this.wristState;
      const cooldownOk = now - st.lastCountMs > 190;

      // Ignore wrist/ball motion at or above chest so holding/shooting motions never count as dribbles
      if (active.y <= hipCenterY - 0.03) {
        st.prevY = active.y;
        return;
      }

      // Track vertical bounce wave: require downward travel >= 0.035 below hipCenterY
      // followed by upward rebound >= 0.030 before counting ANY of the 4 dribble moves
      let bounceCompleted = false;
      if (st.prevY !== null) {
        const dy = active.y - st.prevY;
        if (st.phase === 'high' && dy > 0.012 && active.y >= hipCenterY + 0.035) {
          st.phase = 'down';
          st.maxY = active.y;
        } else if (st.phase === 'down') {
          st.maxY = Math.max(st.maxY, active.y);
          if (dy < -0.010 && st.maxY >= hipCenterY + 0.035 && active.y <= st.maxY - 0.030 && cooldownOk) {
            st.phase = 'high';
            bounceCompleted = true;
          }
        }
      }

      if (bounceCompleted) {
        st.lastCountMs = now;
        const isCrossing = st.side && st.side !== side && active.y < Math.max(lKnee.y, rKnee.y) + 0.12;
        if (isCrossing) {
          const wZ = active.z || 0;
          const behindHip = wZ > hipCenterZ + 0.03;
          const wideStanceMidThigh = kneeSep > 1.2 * hipWidth && active.y >= midThighY - 0.08 && active.y <= Math.max(lKnee.y, rKnee.y) + 0.06;
          if (behindHip) {
            this.dribbleCounts.behind++;
          } else if (wideStanceMidThigh) {
            this.dribbleCounts.between++;
          } else {
            this.dribbleCounts.crossover++;
          }
        } else {
          this.dribbleCounts.pound++;
        }
        this.updateDribbleUI();
        this.renderActiveDrill();
      }

      st.side = side;
      st.prevY = active.y;
    },

    updateDribbleUI() {
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
      set('dribPound', this.dribbleCounts.pound);
      set('dribCross', this.dribbleCounts.crossover);
      set('dribBetween', this.dribbleCounts.between);
      set('dribBehind', this.dribbleCounts.behind);
    },

    updateHoopsFgRatio() {
      const sh = state.shooting || {};
      let m = 0, a = 0;
      Object.values(sh).forEach(z => { if (z) { m += z.m || 0; a += z.a || 0; } });
      const fgEl = document.getElementById('htFgRatio');
      if (fgEl) fgEl.innerText = `${m}/${a}`;
      const hudRight = document.getElementById('hoopsHudRight');
      if (hudRight) hudRight.innerText = `${m}/${a}`;
    },

    detectShotRelease(landmarks, now, ballPt = null) {
      if (!landmarks && !ballPt) return;
      const nose = landmarks ? landmarks[0] : null;
      const rSh = landmarks ? landmarks[12] : null;
      const rEl = landmarks ? landmarks[14] : null;
      const rWr = landmarks ? landmarks[16] : null;
      const lSh = landmarks ? landmarks[11] : null;
      const lEl = landmarks ? landmarks[13] : null;
      const lWr = landmarks ? landmarks[15] : null;

      // Track pending shot arc trajectory & finalize at 1.2s post-release
      if (this.shotPendingFinalize && !this.shotPendingFinalize.logged) {
        const p = this.shotPendingFinalize;
        const hoopSide = this.hoopSide === 'left' ? 'left' : 'right';
        if (ballPt) {
          const vx = p.prevBallX !== null ? ballPt.x - p.prevBallX : 0;
          const vy = p.prevBallY !== null ? ballPt.y - p.prevBallY : 0;
          if (ballPt.y < p.ballApexY) {
            p.ballApexY = ballPt.y;
          } else if (ballPt.y > p.ballApexY + 0.08) {
            p.ballDropped = true;
            p.dropX = ballPt.x;
          }
          // Detect upward rim-bounce reversal or horizontal ricochet near hoop height
          if (p.ballDropped && ballPt.y < 0.55 && vy < -0.025) {
            p.rimBounce = true;
          }
          if (p.ballDropped && Math.abs(vx) > 0.06) {
            p.ricochet = true;
          }
          p.prevBallX = ballPt.x;
          p.prevBallY = ballPt.y;
        }
        if (now >= p.deadlineMs && this.acousticWindowUntil === 0) {
          p.logged = true;
          this.shotPendingFinalize = null;
          const inHoopXBand = p.dropX !== null && (hoopSide === 'left' ? p.dropX < 0.30 : p.dropX > 0.70);
          const made = Boolean(p.ballDropped && inHoopXBand && !p.rimBounce && !p.ricochet);
          if (APEX_STATS.autoSyncShots) {
            APEX_STATS.logCourtShot(p.zone, made, `${p.shotType} (Arc Auto)`, true);
            this.addShotDot(p.zone, made);
            this.updateHoopsFgRatio();
            APEX_STATS.speakCoach(APEX_STATS.getVoiceLine(made ? 'make' : 'miss'));
          }
        }
      }

      if (now < this.shotState.cooldownUntil) return;

      // True Pump-Fake Rejection: require detected basketball to physically separate
      // from BOTH wrists (> 0.16) while moving upward above head height (ballPt.y < nose.y - 0.08).
      let wr = null, el = null, sh = null, shootRight = true;
      if (rWr && lWr && nose) {
        shootRight = rWr.y <= lWr.y;
        sh = shootRight ? rSh : lSh;
        el = shootRight ? rEl : lEl;
        wr = shootRight ? rWr : lWr;
      }
      if (wr) this.shotState.prevWrY = wr.y;

      const farFromRight = rWr ? Math.hypot(ballPt ? ballPt.x - rWr.x : 0, ballPt ? ballPt.y - rWr.y : 0) > 0.16 : true;
      const farFromLeft = lWr ? Math.hypot(ballPt ? ballPt.x - lWr.x : 0, ballPt ? ballPt.y - lWr.y : 0) > 0.16 : true;
      const ballSeparatedBoth = Boolean(ballPt && rWr && lWr && farFromRight && farFromLeft);
      const ballHighApex = Boolean(ballPt && nose && ballPt.y < nose.y - 0.08);

      if (ballSeparatedBoth && ballHighApex) {
        const relTime = this.shotState.dipStartMs > 0
          ? Math.max(0.18, Math.min(1.6, (now - this.shotState.dipStartMs) / 1000))
          : 0.42;
        let relAngle = 52;
        if (wr && el) {
          const dx = Math.abs(wr.x - el.x);
          const dy = Math.max(0.01, el.y - wr.y);
          relAngle = Math.round(Math.max(25, Math.min(82, (Math.atan2(dy, dx) * 180) / Math.PI)));
        }
        let legAngle = 152;
        const hip = landmarks ? landmarks[shootRight ? 24 : 23] : null;
        const knee = landmarks ? landmarks[shootRight ? 26 : 25] : null;
        const ankle = landmarks ? landmarks[shootRight ? 28 : 27] : null;
        if (hip && knee && ankle) {
          const v1x = hip.x - knee.x, v1y = hip.y - knee.y;
          const v2x = ankle.x - knee.x, v2y = ankle.y - knee.y;
          const dot = v1x * v2x + v1y * v2y;
          const m = Math.max(1e-5, Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y));
          legAngle = Math.round(Math.acos(Math.max(-1, Math.min(1, dot / m))) * 180 / Math.PI);
        }
        const cls = APEX_STATS.classifyShotZoneAndType(landmarks);
        const bodyScale = (hip && ankle) ? Math.abs(ankle.y - hip.y) : 0.22;
        const recentDribble = this.wristState && (now - (this.wristState.lastCountMs || 0) < 2000);
        let autoShotType = cls.shotType;
        if (cls.zone === 'ft') {
          autoShotType = 'Free Throw';
        } else if (bodyScale >= 0.28) {
          autoShotType = 'Layup / Floater';
        } else if (recentDribble) {
          autoShotType = 'Pull-Up Jumper';
        } else {
          autoShotType = 'Catch & Shoot';
        }
        this.shotState.inShot = false;
        this.shotState.cooldownUntil = now + 1400;
        this.shotState.releaseMs = now;
        this.shotState.releaseAngle = relAngle;
        this.shotState.legAngle = legAngle;
        this.shotState.shotType = autoShotType;
        this.shotState.lastZone = cls.zone;

        // Track 1.2s post-release trajectory + acoustic fusion window
        this.shotPendingFinalize = {
          releaseMs: now,
          deadlineMs: now + 1200,
          zone: cls.zone,
          shotType: autoShotType,
          ballApexY: ballPt ? ballPt.y : (wr ? wr.y : 0.4),
          ballDropped: false,
          dropX: null,
          prevBallX: ballPt ? ballPt.x : null,
          prevBallY: ballPt ? ballPt.y : null,
          rimBounce: false,
          ricochet: false,
          logged: false
        };

        // Open 1.2s Web Audio mic confirmation window
        if (this.micEnabled && this.analyser) {
          this.acousticRimPeak = 0;
          this.acousticSwishPeak = 0;
          this.acousticWindowUntil = now + 1200;
        }

        const set = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
        set('htShotType', autoShotType);
        set('htRelTime', `${relTime.toFixed(2)}s`);
        set('htRelAngle', `${relAngle}°`);
        set('htLegAngle', `${legAngle}°`);
        const hudLeft = document.getElementById('hoopsHudLeft');
        if (hudLeft) hudLeft.innerText = `SHOT · ${cls.label.toUpperCase()}`;
      } else if (sh && wr && wr.y < sh.y + 0.14) {
        this.shotState.dipStartMs = this.shotState.dipStartMs || now;
      } else if (now - (this.shotState.dipStartMs || 0) > 1600) {
        this.shotState.dipStartMs = 0;
      }
    },

    addShotDot(zoneId, made) {
      const lockEl = document.getElementById('hoopsSpotLock');
      const activeZone = (lockEl && lockEl.value !== 'auto') ? lockEl.value : zoneId;
      const coords = {
        paint: { x: 64, y: 26, jx: 12, jy: 10 },
        mid: { x: 64, y: 54, jx: 34, jy: 10 },
        c3: { x: Math.random() < 0.5 ? 14 : 114, y: 22, jx: 6, jy: 10 },
        w3: { x: Math.random() < 0.5 ? 24 : 104, y: 66, jx: 8, jy: 8 },
        t3: { x: 64, y: 84, jx: 14, jy: 6 },
        ft: { x: 64, y: 49, jx: 6, jy: 3 }
      };
      const base = coords[activeZone] || coords.mid;
      const dot = {
        x: Math.max(8, Math.min(120, base.x + (Math.random() - 0.5) * base.jx)),
        y: Math.max(8, Math.min(96, base.y + (Math.random() - 0.5) * base.jy)),
        made
      };
      this.shotDots.push(dot);
      if (this.shotDots.length > 40) this.shotDots.shift();
      this.drawMiniCourt();
    },

    drawMiniCourt() {
      const canvas = document.getElementById('hoopsMiniCourt');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Hardwood-dark court base
      ctx.fillStyle = 'rgba(8, 12, 18, 0.88)';
      ctx.fillRect(0, 0, w, h);

      // Court boundary & key lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      // Paint lane
      ctx.strokeRect(w * 0.34, 4, w * 0.32, h * 0.44);
      // FT circle
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.48, w * 0.12, 0, Math.PI, false);
      ctx.stroke();
      // 3PT arc
      ctx.beginPath();
      ctx.arc(w * 0.5, 16, w * 0.41, 0.15 * Math.PI, 0.85 * Math.PI, false);
      ctx.stroke();
      // Hoop
      ctx.strokeStyle = '#ff6b00';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(w * 0.5, 14, 4.5, 0, Math.PI * 2);
      ctx.stroke();

      // Zone FG% badges subtly rendered
      const sh = state.shooting || {};
      const drawBadge = (id, x, y) => {
        const z = sh[id];
        if (!z || z.a === 0) return;
        const pct = Math.round((z.m / z.a) * 100);
        ctx.fillStyle = pct >= 50 ? 'rgba(198, 255, 0, 0.85)' : 'rgba(255, 255, 255, 0.72)';
        ctx.font = 'bold 8px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${pct}%`, x, y);
      };
      drawBadge('paint', w * 0.5, 32);
      drawBadge('mid', w * 0.5, 58);
      drawBadge('c3', 16, 20);
      drawBadge('w3', 26, 72);
      drawBadge('t3', w * 0.5, 92);
      ctx.textAlign = 'start';

      // Shot Dots
      this.shotDots.forEach(d => {
        ctx.fillStyle = d.made ? '#c6ff00' : '#ff3b5c';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
    },

    renderDrills() {
      const sel = document.getElementById('hoopsDrillSelector');
      if (!sel || !DATA.HOOPS_DRILLS) return;
      sel.innerHTML = DATA.HOOPS_DRILLS.map(d => {
        const active = this.activeDrillId === d.id ? 'active' : '';
        return `<button class="drill-card ${active}" type="button" data-drill="${d.id}">` +
          `<span class="drill-card-cat">${d.category}</span>` +
          `<span class="drill-card-title">${d.title}</span>` +
          `<span class="drill-card-meta">${d.target} ${d.unit} · ${d.duration} · +${d.xp} XP</span>` +
          `</button>`;
      }).join('');
      sel.querySelectorAll('.drill-card').forEach(btn => {
        btn.onclick = () => this.startDrill(btn.dataset.drill);
      });
      this.renderActiveDrill();
    },

    startDrill(drillId) {
      const drill = (DATA.HOOPS_DRILLS || []).find(d => d.id === drillId);
      if (!drill) return;
      this.activeDrillId = drill.id;
      this.drillBaselineShooting = JSON.parse(JSON.stringify(state.shooting || {}));
      this.drillBaselineDribbles = { ...this.dribbleCounts };
      this.drillAwarded[drill.id] = false;
      const badge = document.getElementById('drillActiveBadge');
      if (badge) badge.innerText = drill.category;
      playHaptic(16);
      showToast(`🏀 Drill Started: ${drill.title}`);
      this.renderDrills();
    },

    renderActiveDrill() {
      const box = document.getElementById('hoopsActiveDrill');
      if (!box) return;
      const drill = (DATA.HOOPS_DRILLS || []).find(d => d.id === this.activeDrillId);
      if (!drill) { box.classList.add('hidden'); return; }
      box.classList.remove('hidden');

      let totalDone = 0;
      let totalTarget = 0;
      const rows = drill.steps.map(step => {
        let done = 0;
        if (step.zone) {
          const cur = (state.shooting && state.shooting[step.zone] && state.shooting[step.zone].m) || 0;
          const base = (this.drillBaselineShooting && this.drillBaselineShooting[step.zone] && this.drillBaselineShooting[step.zone].m) || 0;
          done = Math.max(0, cur - base);
        } else if (step.dribbleKey) {
          const cur = this.dribbleCounts[step.dribbleKey] || 0;
          const base = (this.drillBaselineDribbles && this.drillBaselineDribbles[step.dribbleKey]) || 0;
          done = Math.max(0, cur - base);
        }
        const pct = Math.min(100, Math.round((done / Math.max(1, step.target)) * 100));
        totalDone += Math.min(step.target, done);
        totalTarget += step.target;
        return `<div class="drill-step-row ${done >= step.target ? 'done' : ''}">` +
          `<div class="drill-step-info">` +
          `<div class="drill-step-name">${step.label}</div>` +
          `<div class="drill-progress-track"><div class="drill-progress-fill" style="width:${pct}%"></div></div>` +
          `</div>` +
          `<strong class="tabular" style="font-size:11px;color:${done >= step.target ? 'var(--volt)' : 'var(--text-dim)'};">${Math.min(done, step.target)}/${step.target}</strong>` +
          `</div>`;
      }).join('');

      const allComplete = totalDone >= totalTarget && totalTarget > 0;
      box.innerHTML =
        `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">` +
        `<div><strong style="font-size:12.5px;">${drill.title}</strong><div class="micro">${drill.description}</div></div>` +
        `<span class="status-pill ${allComplete ? 'ok' : 'sys'} tabular">${totalDone}/${totalTarget}</span>` +
        `</div>` +
        rows +
        `<div class="btn-row">` +
        `<button id="btnDrillComplete" class="btn sm volt" type="button">${allComplete ? `Claim +${drill.xp} AGI XP` : `Finish Drill (+${drill.xp} XP)`}</button>` +
        `<button id="btnDrillReset" class="btn sm" type="button">Reset Drill</button>` +
        `</div>`;

      const btnDone = document.getElementById('btnDrillComplete');
      if (btnDone) btnDone.onclick = () => {
        if (!this.drillAwarded[drill.id]) {
          this.drillAwarded[drill.id] = true;
          addXp('AGI', drill.xp);
          saveState();
          playHaptic([40, 30, 60]);
          showToast(`🏆 Drill Complete: ${drill.title} (+${drill.xp} AGI XP)`);
        }
        this.activeDrillId = null;
        this.renderDrills();
      };
      const btnReset = document.getElementById('btnDrillReset');
      if (btnReset) btnReset.onclick = () => this.startDrill(drill.id);
    },

    toggleRecording() {
      if (this.isRecording) { this.stopRecordingIfActive(); return; }
      const canvas = document.getElementById('hoopsCamCanvas');
      const btnRec = document.getElementById('btnHoopsRecord');
      if (!canvas || !this.stream || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
        showToast('Start Ball AI camera before recording');
        return;
      }
      try {
        const videoStream = canvas.captureStream(30);
        const tracks = [...videoStream.getVideoTracks()];
        if (this.micEnabled && this.stream.getAudioTracks().length > 0) {
          tracks.push(this.stream.getAudioTracks()[0]);
        }
        const combined = new MediaStream(tracks);
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
        this.recordedChunks = [];
        this.mediaRecorder = new MediaRecorder(combined, { mimeType: mime });
        this.mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) this.recordedChunks.push(e.data); };
        this.mediaRecorder.onstop = () => {
          const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
          if (this.recordedUrl) URL.revokeObjectURL(this.recordedUrl);
          this.recordedUrl = URL.createObjectURL(blob);
          const dateStr = new Date().toISOString().split('T')[0];
          const fname = `apex32-hoops-${dateStr}.webm`;
          const previewWrap = document.getElementById('hoopsRecordedPreview');
          const previewVid = document.getElementById('hoopsRecordedVideo');
          const dlLink = document.getElementById('hoopsRecordedDownload');
          if (previewVid) previewVid.src = this.recordedUrl;
          if (dlLink) { dlLink.href = this.recordedUrl; dlLink.download = fname; }
          if (previewWrap) previewWrap.classList.remove('hidden');
          const a = document.createElement('a');
          a.href = this.recordedUrl; a.download = fname;
          document.body.appendChild(a); a.click(); a.remove();
          showToast(`🎥 Hoops Clip Saved: ${fname}`);
        };
        this.mediaRecorder.start(200);
        this.isRecording = true;
        if (btnRec) { btnRec.innerText = '⏹ Stop & Save Clip'; btnRec.classList.add('recording'); }
        playHaptic(40);
        showToast('⏺ Recording Hoops Clip with HUD & Voice...');
      } catch (e) {
        showToast('Hoops recording failed to start');
      }
    },

    stopRecordingIfActive() {
      if (this.mediaRecorder && this.isRecording) {
        try { this.mediaRecorder.stop(); } catch (e) {}
      }
      this.isRecording = false;
      const btnRec = document.getElementById('btnHoopsRecord');
      if (btnRec) { btnRec.innerText = '⏺ Record Clip'; btnRec.classList.remove('recording'); }
    },

    resetSession() {
      this.dribbleCounts = { pound: 0, crossover: 0, between: 0, behind: 0 };
      this.shotDots = [];
      this.acousticWindowUntil = 0;
      this.acousticRimPeak = 0;
      this.acousticSwishPeak = 0;
      this.updateDribbleUI();
      this.drawMiniCourt();
      ['htShotType', 'htRelTime', 'htRelAngle', 'htLegAngle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerText = '--';
      });
      showToast('Hoops AI session counters reset');
    },

    startLoop() {
      const video = document.getElementById('hoopsCamVideo');
      const canvas = document.getElementById('hoopsCamCanvas');
      if (!video || !canvas) return;
      const ctx = canvas.getContext('2d');
      let lastVideoTime = -1;

      const runInference = (now) => {
        if (!this.stream || video.readyState < 2) return;
        if (video.currentTime === lastVideoTime || now - this.lastInferMs < 30) return;
        lastVideoTime = video.currentTime;
        this.lastInferMs = now;
        if (APEX_STATS.poseLandmarker) {
          try {
            this.cachedPoseRes = APEX_STATS.poseLandmarker.detectForVideo(video, now);
          } catch (e) {}
        }
        if (APEX_STATS.objectDetector) {
          try {
            this.cachedObjRes = APEX_STATS.objectDetector.detectForVideo(video, now);
          } catch (e) {}
        }
      };
      if (typeof video.requestVideoFrameCallback === 'function') {
        const onFrame = () => {
          if (!this.stream) return;
          runInference(performance.now());
          video.requestVideoFrameCallback(onFrame);
        };
        video.requestVideoFrameCallback(onFrame);
      }

      const loop = () => {
        if (!this.stream) return;
        if (video.readyState >= 2) {
          const now = performance.now();
          if (typeof video.requestVideoFrameCallback !== 'function') runInference(now);
          if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
          }
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          this.sampleAcousticSpectrum(now);

          // Live ObjectDetector ('sports ball') yellow circle + shot-arc trail
          let ballPt = null;
          const objRes = this.cachedObjRes;
          if (objRes && objRes.detections && objRes.detections.length > 0) {
            const best = objRes.detections
              .filter(d => d.boundingBox)
              .sort((a, b) => ((b.categories?.[0]?.score || 0) - (a.categories?.[0]?.score || 0)))[0];
            if (best && best.boundingBox) {
              const bb = best.boundingBox;
              const bx = (bb.originX + bb.width / 2) / Math.max(1, video.videoWidth);
              const by = (bb.originY + bb.height / 2) / Math.max(1, video.videoHeight);
              const br = Math.max(10, Math.min(48, Math.max(bb.width, bb.height) / 2));
              ballPt = { x: bx, y: by, r: br, t: now };
              this.lastBallDetTime = now;
              this.ballTrack.push(ballPt);
              if (this.ballTrack.length > 28) this.ballTrack.shift();
            }
          }
          // Prune stale arc trail points (>1.4s old)
          this.ballTrack = this.ballTrack.filter(p => now - p.t < 1400);
          if (this.ballTrack.length > 1) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 224, 0, 0.78)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            this.ballTrack.forEach((p, idx) => {
              const px = p.x * canvas.width;
              const py = p.y * canvas.height;
              if (idx === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            });
            ctx.stroke();
            ctx.restore();
          }
          if (ballPt) {
            ctx.save();
            ctx.strokeStyle = '#ffe000';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(ballPt.x * canvas.width, ballPt.y * canvas.height, ballPt.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = 'rgba(255, 224, 0, 0.18)';
            ctx.fill();
            ctx.restore();
          }

          const res = this.cachedPoseRes;
          let lm = null;
          let bodyReady = false;
          if (res && res.landmarks && res.landmarks.length > 0) {
            lm = APEX_STATS.smoothLandmarks ? APEX_STATS.smoothLandmarks(res.landmarks[0]) : res.landmarks[0];
            this.lastPoseLandmarks = lm;
            APEX_STATS.drawPoseSkeleton(ctx, lm, canvas.width, canvas.height);

            // Full-body readiness gate: hips (23/24) and knees (25/26) must be visible in frame
            const isVis = p => Boolean(p && (p.visibility === undefined || p.visibility > 0.5) && p.y < 0.96);
            bodyReady = isVis(lm[23]) && isVis(lm[24]) && isVis(lm[25]) && isVis(lm[26]);
          }

          const hudLeft = document.getElementById('hoopsHudLeft');
          if (!bodyReady) {
            // Draw amber framing guide
            ctx.save();
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.9)';
            ctx.lineWidth = 4;
            ctx.setLineDash([12, 8]);
            ctx.strokeRect(canvas.width * 0.08, canvas.height * 0.06, canvas.width * 0.84, canvas.height * 0.88);
            ctx.setLineDash([]);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.fillRect(canvas.width * 0.1, canvas.height * 0.44, canvas.width * 0.8, 44);
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Step back 2m — Show hips, knees & ball', canvas.width / 2, canvas.height * 0.44 + 28);
            ctx.restore();
            if (hudLeft) hudLeft.innerText = 'ADJUST POSITION';
            if (!this.alignmentPromptSpoken) {
              this.alignmentPromptSpoken = true;
              if (typeof APEX_JARVIS !== 'undefined' && APEX_JARVIS.speak) {
                APEX_JARVIS.speak('Step back two paces, sir—I need your hips and knees in frame before I begin tracking.');
              }
            }
          } else {
            this.alignmentPromptSpoken = false;
            if (hudLeft && hudLeft.innerText === 'ADJUST POSITION') hudLeft.innerText = 'TRACKING ACTIVE';
            this.classifyDribbles(lm, now);
            this.detectShotRelease(lm || this.lastPoseLandmarks, now, ballPt);
          }

          const totalDrib = this.dribbleCounts.pound + this.dribbleCounts.crossover + this.dribbleCounts.between + this.dribbleCounts.behind;
          const mainText = `HOOPS AI · ${totalDrib} DRIB · ${this.acousticLastVerdict}`;
          const subText = this.shotState.shotType !== '--' ? `${this.shotState.shotType.toUpperCase()} ${this.shotState.releaseAngle || ''}°` : '';
          if (APEX_STATS.drawDynamicIslandHUD) {
            APEX_STATS.drawDynamicIslandHUD(ctx, canvas.width, canvas.height, mainText, subText, '#c6ff00');
          }
        }
        this.animationId = requestAnimationFrame(loop);
      };
      loop();
    }
  };

  // --- SETTINGS / PROFILE MODULE (APEX_SETTINGS) ---

  function initDashboardCustomizer() {
    // Theme Accent Picker
    const pickerBtns = document.querySelectorAll('#themeAccentPicker .seg-btn');
    const themes = {
      cyan: { accent: '#38bdf8', sysBlue: '#38bdf8' },
      volt: { accent: '#c6ff00', sysBlue: '#c6ff00' },
      orange: { accent: '#ff6b00', sysBlue: '#ff6b00' },
      purple: { accent: '#b388ff', sysBlue: '#b388ff' }
    };
    
    function applyTheme(themeKey) {
      const t = themes[themeKey] || themes.cyan;
      document.documentElement.style.setProperty('--accent', t.accent);
      document.documentElement.style.setProperty('--sys-blue', t.sysBlue);
      if (!state.uiConfig) state.uiConfig = {};
      state.uiConfig.theme = themeKey;
      saveState();
    }
    window.APEX_APPLY_THEME = applyTheme;

    pickerBtns.forEach(btn => {
      btn.onclick = () => {
        pickerBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyTheme(btn.dataset.theme);
      };
    });

    if (state.uiConfig && state.uiConfig.theme) {
      applyTheme(state.uiConfig.theme);
      const activeBtn = document.querySelector(`#themeAccentPicker [data-theme="${state.uiConfig.theme}"]`);
      if (activeBtn) {
        pickerBtns.forEach(b => b.classList.remove('active'));
        activeBtn.classList.add('active');
      }
    }

    // Module Toggles
    const togglesContainer = document.getElementById('moduleToggles');
    if (togglesContainer) {
      const moduleList = [
        { id: 'rpgBar', name: 'Solo Leveling RPG Bar' },
        { id: 'calendar', name: 'Monthly Calendar' },
        { id: 'chronicle', name: 'System Chronicle Diary' },
        { id: 'lookmaxx', name: 'Lookmaxxing & Hygiene' },
        { id: 'focusTimer', name: 'AI Shorts & Gaming Caps' },
        { id: 'cameraAi', name: 'Camera AI Vision' },
        { id: 'hoops', name: 'Hoops AI Tab' }
      ];
      togglesContainer.innerHTML = '';
      moduleList.forEach(m => {
        const isChecked = state.uiConfig && state.uiConfig.modules && state.uiConfig.modules[m.id] !== false;
        const lbl = document.createElement('label');
        lbl.className = 'micro';
        lbl.style.display = 'flex';
        lbl.style.alignItems = 'center';
        lbl.style.gap = '4px';
        lbl.style.cursor = 'pointer';
        lbl.innerHTML = `<input type="checkbox" ${isChecked ? 'checked' : ''} data-module="${m.id}"> ${m.name}`;
        lbl.querySelector('input').onchange = (e) => {
          if (!state.uiConfig.modules) state.uiConfig.modules = {};
          state.uiConfig.modules[m.id] = e.target.checked;
          saveState();
          applyModuleVisibility();
        };
        togglesContainer.appendChild(lbl);
      });
    }

    // Card Reorder
    function renderReorderList() {
      const reorderContainer = document.getElementById('cardReorder');
      if (!reorderContainer) return;
      
      const defaultOrder = ['hunter-card', 'phase-card', 'habits-card', 'calendar-card', 'achievements-card', 'chronicle-card', 'schedule-card'];
      if (!state.uiConfig) state.uiConfig = {};
      if (!state.uiConfig.cardOrder || state.uiConfig.cardOrder.length !== defaultOrder.length) {
        state.uiConfig.cardOrder = [...defaultOrder];
      }
      
      const titleMap = {
        'hunter-card': 'Player Status Window',
        'phase-card': 'Phase & Iso Cycle',
        'habits-card': 'Daily Quests',
        'calendar-card': 'Monthly Calendar',
        'achievements-card': 'Trophies & Achievements',
        'chronicle-card': 'System Chronicle',
        'schedule-card': 'Live Daily Schedule'
      };
      
      reorderContainer.innerHTML = '';
      state.uiConfig.cardOrder.forEach((cardId, idx) => {
        const div = document.createElement('div');
        div.style.display = 'flex';
        div.style.alignItems = 'center';
        div.style.justifyContent = 'space-between';
        div.style.padding = '4px 8px';
        div.style.background = 'rgba(255,255,255,0.02)';
        div.style.borderRadius = '8px';
        div.style.fontSize = '11px';
        div.innerHTML = `<span>${titleMap[cardId] || cardId}</span><div><button class="btn sm btn-reorder-up" data-idx="${idx}">↑</button> <button class="btn sm btn-reorder-down" data-idx="${idx}">↓</button></div>`;
        
        div.querySelector('.btn-reorder-up').onclick = () => {
          if (idx > 0) {
            const arr = state.uiConfig.cardOrder;
            [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
            saveState();
            renderReorderList();
            applyCardOrder();
          }
        };
        div.querySelector('.btn-reorder-down').onclick = () => {
          if (idx < state.uiConfig.cardOrder.length - 1) {
            const arr = state.uiConfig.cardOrder;
            [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
            saveState();
            renderReorderList();
            applyCardOrder();
          }
        };
        
        reorderContainer.appendChild(div);
      });
    }

    renderReorderList();
    applyCardOrder();
    applyModuleVisibility();
  }

  function applyCardOrder() {
    const tabToday = document.getElementById('tab-today');
    if (!tabToday || !state.uiConfig || !state.uiConfig.cardOrder) return;
    state.uiConfig.cardOrder.forEach(id => {
      const card = tabToday.querySelector(`:scope > .card[data-card-id="${id}"]`) || document.getElementById(id);
      if (card && card.parentElement === tabToday) {
        tabToday.appendChild(card);
      }
    });
  }

  function applyModuleVisibility() {
    if (!state.uiConfig || !state.uiConfig.modules) return;
    const mods = state.uiConfig.modules;
    
    // rpgBar -> .rpg-stat-grid inside hunter-card
    const rpgGrid = document.querySelector('.rpg-stat-grid');
    if (rpgGrid) rpgGrid.classList.toggle('hidden', mods.rpgBar === false);
    
    // calendar -> calendar-card
    const calCard = document.getElementById('calendar-card');
    if (calCard) calCard.classList.toggle('hidden', mods.calendar === false);
    
    // chronicle -> chronicle-card
    const chronCard = document.getElementById('chronicle-card');
    if (chronCard) chronCard.classList.toggle('hidden', mods.chronicle === false);
    
    // lookmaxx -> lookmaxx-card
    const lmCard = document.getElementById('lookmaxx-card');
    if (lmCard) lmCard.classList.toggle('hidden', mods.lookmaxx === false);
    
    // focusTimer -> focustimer-card
    const ftCard = document.getElementById('focustimer-card');
    if (ftCard) ftCard.classList.toggle('hidden', mods.focusTimer === false);
    
    // cameraAi -> cameraai-card
    const camCard = document.getElementById('cameraai-card');
    if (camCard) camCard.classList.toggle('hidden', mods.cameraAi === false);

    // hoops -> [data-tab="hoops"] & #tab-hoops
    const hoopsBtn = document.querySelector('[data-tab="hoops"]');
    const hoopsTab = document.getElementById('tab-hoops');
    if (hoopsBtn) hoopsBtn.classList.toggle('hidden', mods.hoops === false);
    if (hoopsTab && mods.hoops === false) hoopsTab.classList.remove('active');
  }

  const APEX_SETTINGS = {
    activeMetric: 'svj',

    init() {
      // Render RPE guide
      const rpeGuide = document.getElementById('rpeGuideList');
      if (rpeGuide && DATA.RPE_GUIDE) {
        rpeGuide.innerHTML = DATA.RPE_GUIDE.map(r =>
          `<div class='rpe-item'>RPE ${r.rpe}: ${r.desc}</div>`
        ).join('');
      }

      // AI Config
      const aiProviderEl = document.getElementById('aiProvider');
      const aiModelEl = document.getElementById('aiModel');
      if (aiProviderEl && aiModelEl) {
        aiProviderEl.onchange = () => {
          const p = aiProviderEl.value;
          aiModelEl.value = p === 'freellmapi' ? 'auto' : (p === 'groq' ? 'llama-3.3-70b-versatile' : (p === 'openrouter' ? 'openrouter/auto' : 'gemini-3.8-flash'));
        };
      }
      const btnSaveAi = document.getElementById('btnSaveAiConfig');
      if (btnSaveAi) {
        btnSaveAi.onclick = () => {
          state.aiConfig = {
            provider: document.getElementById('aiProvider').value,
            apiKey: document.getElementById('aiApiKey').value,
            model: document.getElementById('aiModel').value
          };
          saveState();
          showToast('AI Config Saved');
          const m = document.getElementById('modalSettings') || document.getElementById('modalBackup');
          if (m) m.classList.add('hidden');
        };
      }
      
      // AI Coach buttons are wired cleanly by APEX_AI_COACH.init()

      // Wire Launch Setup Wizard button
      const btnWizLaunch = document.getElementById('btnLaunchWizard');
      if (btnWizLaunch) {
        btnWizLaunch.onclick = () => {
          const m = document.getElementById('modalSettings') || document.getElementById('modalBackup');
          if (m) m.classList.add('hidden');
          if (typeof APEX_ONBOARDING !== 'undefined') APEX_ONBOARDING.open();
        };
      }

      // Auto-link country to smart defaults for units & currency
      const applyCountryDefaults = (country, unitsId, currencyId) => {
        const defaults = {
          'India': { units: 'metric', currency: '₹' },
          'United States': { units: 'imperial', currency: '$' },
          'United Kingdom': { units: 'imperial', currency: '£' },
          'Europe': { units: 'metric', currency: '€' },
          'Canada': { units: 'metric', currency: '$' },
          'Australia': { units: 'metric', currency: '$' },
          'Global': { units: 'metric', currency: '$' }
        };
        const d = defaults[country] || defaults['Global'];
        const uEl = document.getElementById(unitsId);
        const cEl = document.getElementById(currencyId);
        if (uEl) uEl.value = d.units;
        if (cEl) cEl.value = d.currency;
      };
      const profCountryEl = document.getElementById('profCountry');
      if (profCountryEl) {
        profCountryEl.onchange = () => applyCountryDefaults(profCountryEl.value, 'profUnits', 'profCurrency');
      }

      // Wire profile buttons
      const btnSaveProfile = document.getElementById('btnSaveProfile');
      if (btnSaveProfile) {
        btnSaveProfile.onclick = () => {
          const p = state.player;
          const readNum = (id1, id2, isInt) => {
            const raw = document.getElementById(id1)?.value ?? document.getElementById(id2)?.value;
            const n = isInt ? parseInt(raw, 10) : parseFloat(raw);
            return isNaN(n) ? null : n;
          };
          p.name = document.getElementById('profName')?.value || p.name;
          p.age = parseInt(document.getElementById('profAge')?.value) || p.age;
          p.heightCm = parseFloat(document.getElementById('profHeight')?.value) || p.heightCm;
          p.weightKg = parseFloat(document.getElementById('profWeight')?.value) || p.weightKg;
          p.experience = document.getElementById('profExp')?.value || p.experience;
          p.country = document.getElementById('profCountry')?.value || p.country || 'Global';
          p.sex = document.getElementById('profSex')?.value || p.sex || 'Male';
          p.units = document.getElementById('profUnits')?.value || p.units || 'metric';
          p.currency = document.getElementById('profCurrency')?.value || p.currency || '$';
          p.goal = document.getElementById('profGoal')?.value || p.goal;
          p.diet = document.getElementById('profDiet')?.value || p.diet;
          p.dietPref = p.diet;

          p.trapBar = readNum('trapBar', 'baseTrapBar', false) ?? p.trapBar;
          p.bench = readNum('bench', 'baseBench', false) ?? p.bench;
          p.pullups = readNum('pullups', 'basePullups', true) ?? p.pullups;
          p.bss = readNum('bss', 'baseBss', false) ?? p.bss;
          p.ohp = readNum('ohp', 'baseOhp', false) ?? p.ohp;
          p.dash100 = parseFloat(document.getElementById('baseDash')?.value) || p.dash100;
          p.standingVert = parseFloat(document.getElementById('baseSVJ')?.value) || p.standingVert;
          p.approachVert = parseFloat(document.getElementById('baseAVJ')?.value) || p.approachVert;

          const wt = p.weightKg || 85;
          const ht = p.heightCm || 190.5;
          const sexOffset = p.sex === 'Female' ? -161 : 5;
          const bmr = 10 * wt + 6.25 * ht - 5 * (p.age || 16) + sexOffset;
          const activityMult = p.goal === 'Weight Loss / Recomp' ? 1.375 : p.goal === 'Lean Bulk' ? 1.725 : 1.55;
          p.goalCals = Math.round(bmr * activityMult);
          p.goalProtein = Math.round(wt * 2);
          p.goalCarbs = Math.round((p.goalCals * 0.5) / 4);
          p.goalFat = Math.round((p.goalCals * 0.25) / 9);
          p.goalFiber = 30;
          p.goalWaterL = 3.5;

          saveState();
          updateHunterUI();
          if (typeof APEX_STATS !== 'undefined' && APEX_STATS.renderStrengthRanks) APEX_STATS.renderStrengthRanks();
          if (typeof APEX_TRAIN !== 'undefined' && APEX_TRAIN.renderWorkout) APEX_TRAIN.renderWorkout();

          const modal = document.getElementById('modalSettings') || document.getElementById('modalBackup');
          if (modal) modal.classList.add('hidden');
          showToast('Profile Saved — Targets & Workout Updated');
        };
      }

      const btnExportJson = document.getElementById('btnExportJson');
      if (btnExportJson) {
        btnExportJson.onclick = () => {
          const data = JSON.stringify({ player: state.player, stats: state.stats, history: state.history }, null, 2);
          const blob = new Blob([data], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'apex32_export.json';
          a.click();
          URL.revokeObjectURL(url);
        };
      }

      const inputImportJson = document.getElementById('inputImportJson');
      if (inputImportJson) {
        inputImportJson.onchange = (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (ev) => {
            try {
              const imported = JSON.parse(ev.target.result);
              if (imported.player) Object.assign(state.player, imported.player);
              if (imported.stats) Object.assign(state.stats, imported.stats);
              if (imported.history) state.history = imported.history;
              saveState();
              this.init();
              showToast('Profile imported');
            } catch (err) { showToast('Import failed'); }
          };
          reader.readAsText(file);
        };
      }

      const btnResetAllData = document.getElementById('btnResetAllData');
      if (btnResetAllData) {
        btnResetAllData.onclick = () => {
          if (confirm('Reset all data?')) {
            localStorage.removeItem(STORAGE_KEY || 'apex32_public_v1_');
            location.reload();
          }
        };
      }
    }
  };

  // --- 4-STEP NEW USER SETUP WIZARD (`APEX_ONBOARDING`) ---
  const AUTO_LAUNCH_ONBOARDING = true; // Enabled (true) in public GitHub release build
  const APEX_ONBOARDING = {
    step: 1,
    totalSteps: 4,
    selectedTheme: 'cyan',
    init() {
      const btnBack = document.getElementById('btnWizBack');
      const btnNext = document.getElementById('btnWizNext');
      const btnFinish = document.getElementById('btnWizFinish');
      if (btnBack) btnBack.onclick = () => this.go(this.step - 1);
      if (btnNext) btnNext.onclick = () => this.go(this.step + 1);
      if (btnFinish) btnFinish.onclick = () => this.finish();

      const wizCountryEl = document.getElementById('wizCountry');
      if (wizCountryEl) {
        wizCountryEl.onchange = () => {
          const defaults = {
            'India': { units: 'metric', currency: '₹' },
            'United States': { units: 'imperial', currency: '$' },
            'United Kingdom': { units: 'imperial', currency: '£' },
            'Europe': { units: 'metric', currency: '€' },
            'Canada': { units: 'metric', currency: '$' },
            'Australia': { units: 'metric', currency: '$' },
            'Global': { units: 'metric', currency: '$' }
          };
          const d = defaults[wizCountryEl.value] || defaults['Global'];
          const uEl = document.getElementById('wizUnits');
          const cEl = document.getElementById('wizCurrency');
          if (uEl) uEl.value = d.units;
          if (cEl) cEl.value = d.currency;
        };
      }

      document.querySelectorAll('#wizThemePicker .seg-btn').forEach(btn => {
        btn.onclick = () => {
          document.querySelectorAll('#wizThemePicker .seg-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.selectedTheme = btn.dataset.wizTheme || 'cyan';
          if (window.APEX_APPLY_THEME) window.APEX_APPLY_THEME(this.selectedTheme);
        };
      });
    },
    open() {
      const modal = document.getElementById('modalOnboarding');
      if (!modal) return;
      const p = state.player || {};
      const setVal = (id, v) => { const el = document.getElementById(id); if (el && v !== undefined) el.value = v; };
      setVal('wizName', p.name && p.name !== 'Player' ? p.name : '');
      setVal('wizAge', p.age || 18);
      setVal('wizHeight', p.heightCm || 183);
      setVal('wizWeight', p.weightKg || 76);
      setVal('wizGoal', p.goal || 'Athletic Guard / Explosive');
      setVal('wizDiet', p.diet || 'High-Protein Balanced');
      setVal('wizCountry', p.country || 'Global');
      setVal('wizSex', p.sex || 'Male');
      setVal('wizUnits', p.units || 'metric');
      setVal('wizCurrency', p.currency || '$');
      this.step = 1;
      this.renderStep();
      modal.classList.remove('hidden');
    },
    go(nextStep) {
      this.step = Math.max(1, Math.min(this.totalSteps, nextStep));
      this.renderStep();
    },
    renderStep() {
      document.querySelectorAll('#modalOnboarding .wizard-panel').forEach(panel => {
        panel.classList.toggle('hidden', parseInt(panel.dataset.wizStep, 10) !== this.step);
      });
      document.querySelectorAll('#modalOnboarding .wizard-step-dot').forEach(dot => {
        const s = parseInt(dot.dataset.stepDot, 10);
        dot.classList.toggle('active', s === this.step);
        dot.classList.toggle('done', s < this.step);
      });
      const btnBack = document.getElementById('btnWizBack');
      const btnNext = document.getElementById('btnWizNext');
      const btnFinish = document.getElementById('btnWizFinish');
      if (btnBack) btnBack.disabled = this.step === 1;
      if (btnNext) btnNext.classList.toggle('hidden', this.step === this.totalSteps);
      if (btnFinish) btnFinish.classList.toggle('hidden', this.step !== this.totalSteps);
    },
    finish() {
      const p = state.player;
      p.name = (document.getElementById('wizName')?.value || '').trim() || p.name || 'Athlete';
      p.age = parseInt(document.getElementById('wizAge')?.value, 10) || p.age || 18;
      p.heightCm = parseFloat(document.getElementById('wizHeight')?.value) || p.heightCm || 183;
      p.weightKg = parseFloat(document.getElementById('wizWeight')?.value) || p.weightKg || 76;
      p.goal = document.getElementById('wizGoal')?.value || p.goal;
      p.experience = document.getElementById('wizExp')?.value || p.experience;
      p.country = document.getElementById('wizCountry')?.value || p.country || 'Global';
      p.sex = document.getElementById('wizSex')?.value || p.sex || 'Male';
      p.units = document.getElementById('wizUnits')?.value || p.units || 'metric';
      p.currency = document.getElementById('wizCurrency')?.value || p.currency || '$';
      p.diet = document.getElementById('wizDiet')?.value || p.diet;
      p.dietPref = p.diet;

      // Recalculate BMR & macro targets
      const wt = p.weightKg || 76, ht = p.heightCm || 183;
      const sexOffset = p.sex === 'Female' ? -161 : 5;
      const bmr = 10 * wt + 6.25 * ht - 5 * (p.age || 18) + sexOffset;
      const mult = p.goal === 'Weight Loss / Recomp' ? 1.375 : p.goal === 'Lean Bulk' ? 1.725 : 1.55;
      p.goalCals = Math.round(bmr * mult);
      p.goalProtein = Math.round(wt * 2);
      p.goalCarbs = Math.round((p.goalCals * 0.5) / 4);
      p.goalFat = Math.round((p.goalCals * 0.25) / 9);
      p.goalFiber = 30;
      p.goalWaterL = 3.5;

      // Apply theme & module toggles
      if (!state.uiConfig) state.uiConfig = { theme: 'cyan', modules: {}, cardOrder: [] };
      state.uiConfig.theme = this.selectedTheme;
      if (window.APEX_APPLY_THEME) window.APEX_APPLY_THEME(this.selectedTheme);
      if (!state.uiConfig.modules) state.uiConfig.modules = {};
      document.querySelectorAll('#wizModuleToggles input[data-wiz-mod]').forEach(chk => {
        state.uiConfig.modules[chk.dataset.wizMod] = chk.checked;
      });
      state.onboarded = true;
      saveState();
      if (typeof applyModuleVisibility === 'function') applyModuleVisibility();
      updateHunterUI();
      if (typeof APEX_TRAIN !== 'undefined' && APEX_TRAIN.renderWorkout) APEX_TRAIN.renderWorkout();
      const modal = document.getElementById('modalOnboarding');
      if (modal) modal.classList.add('hidden');
      showToast(`⚡ Welcome, ${p.name}! APEX 32 calibrated.`);
    }
  };

  // --- INITIALIZATION ON DOM CONTENT LOADED ---
  document.addEventListener('DOMContentLoaded', () => {
    // Global Escape to Close Modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.add('hidden'));
      }
    });

    // Global Click-Outside to Close Modals
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-backdrop')) {
        e.target.classList.add('hidden');
      }
    });

    const hadSavedState = !!localStorage.getItem(STORAGE_KEY);
    loadState();
    initNavigation();
    initTodayControls();
    updateHunterUI();
    setInterval(renderSchedule, 60000);

    window.APEX_CORE = { state, saveState, addXp, playHaptic, showToast, toggleWakeLock, updateHunterUI };
    window.APEX_TRAIN = APEX_TRAIN;
    window.APEX_HOOPS = APEX_HOOPS;
    window.APEX_JARVIS = APEX_JARVIS;
    window.APEX_ONBOARDING = APEX_ONBOARDING;

    APEX_TRAIN.init();
    APEX_HOOPS.init();
    APEX_STATS.init();
    APEX_DIET.init();
    APEX_AI_COACH.init();
    APEX_JARVIS.init();
    APEX_FOCUS.init();
    initDashboardCustomizer();
    APEX_SETTINGS.init();
    APEX_ONBOARDING.init();
    if (AUTO_LAUNCH_ONBOARDING && !hadSavedState) {
      setTimeout(() => APEX_ONBOARDING.open(), 220);
    }
  });

})();