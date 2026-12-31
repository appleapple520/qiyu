// ============================================================
// 【聯機設定區】請把你的 Firebase 設定貼到下面每一對引號 "" 裡面
// 注意：不要刪掉引號 "" 和逗號 ,
// ============================================================
const firebaseConfig = {
  apiKey: "AIzaSyBBkvRkrmEhgmXqG247L_-L5kK7PDGAPgI",
  authDomain: "qiyu-4fd18.firebaseapp.com",
  databaseURL: "https://qiyu-4fd18-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "qiyu-4fd18",
  storageBucket: "qiyu-4fd18.firebasestorage.app",
  messagingSenderId: "893614262697",
  appId: "1:893614262697:web:57bc7dc33bea43c4d01cb8"
};

/* =========================================================================
 * Firebase Realtime Database 線上聯機管理器
 * ========================================================================= */
const MultiplayerManager = {
  db: null,
  inited: false,
  roomCode: null,
  playerId: 'p_' + Math.random().toString(36).slice(2, 9),
  isHost: false,
  roomRef: null,
  playersRef: null,
  eventsRef: null,
  lastSyncTime: 0,
  handledEvents: new Set(),
  botTargetTeam: 'auto',
  currentRoomData: null,

  isConfigured() {
    return !!(firebaseConfig.apiKey && firebaseConfig.apiKey.trim() && firebaseConfig.databaseURL && firebaseConfig.databaseURL.trim());
  },

  ensureInit() {
    if (!this.isConfigured()) {
      document.getElementById('config-modal').classList.add('active');
      return false;
    }
    if (!this.inited) {
      try {
        if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
        this.db = firebase.database();
        this.inited = true;
      } catch (err) {
        UI.toast('Firebase 初始化失敗，請檢查設定');
        return false;
      }
    }
    return true;
  },

  getNickname() {
    const raw = document.getElementById('input-nickname').value.trim();
    return raw || ('棋手' + this.playerId.slice(-3).toUpperCase());
  },

  setBotTargetTeam(t) {
    this.botTargetTeam = t;
    ['auto', 'blue', 'red'].forEach(k => {
      document.getElementById(`btn-bot-team-${k}`)?.classList.toggle('active', k === t);
    });
  },

  async toggleMyTeam() {
    if (!this.roomRef || !this.currentRoomData) return;
    const data = this.currentRoomData;
    if (data.gameModeId !== 'mode_2v2' && data.gameModeId !== 'custom') return;
    const all = [...Object.values(data.players || {}), ...Object.values(data.bots || {})];
    const me = (data.players || {})[this.playerId];
    if (!me) return;
    const nextTeam = me.team === 'blue' ? 'red' : 'blue';
    const limit = nextTeam === 'blue' ? (data.blueCount || 2) : (data.redCount || 2);
    const cnt = all.filter(m => m.team === nextTeam).length;
    if (cnt >= limit) {
      UI.toast(`${nextTeam === 'blue' ? '藍方' : '紅方'}人數已滿（上限 ${limit} 人）`);
      return;
    }
    await this.playersRef.child(this.playerId).update({ team: nextTeam });
  },

  async createRoom() {
    if (!this.ensureInit()) return;
    const code = String(Math.floor(1000 + Math.random() * 9000));
    const gid = UI.selectedGameModeId;
    const isTeamMode = (gid === 'mode_2v2' || gid === 'custom');
    const matchMode = isTeamMode ? 'team' : (gid === 'capture' ? '1vmany' : UI.selectedMode);
    const blueCount = gid === 'mode_2v2' ? 2 : (gid === 'custom' ? UI.customBlueCount : 4);
    const redCount = gid === 'mode_2v2' ? 2 : (gid === 'custom' ? UI.customRedCount : 4);
    const maxPlayers = isTeamMode ? Math.min(8, blueCount + redCount) : (matchMode === '1v1' ? 2 : 8);
    const name = this.getNickname();

    try {
      const ref = this.db.ref(`rooms/${code}`);
      await ref.set({
        mode: matchMode,
        gameModeId: gid,
        teamSubMode: UI.teamSubMode || 'score',
        blueCount,
        redCount,
        maxPlayers,
        hostId: this.playerId,
        status: 'waiting',
        round: 0,
        createdAt: Date.now()
      });
      this.isHost = true;
      await this.joinRoomInternal(code, name);
    } catch (err) {
      UI.toast('建立房間失敗，請確認網路與資料庫規則');
    }
  },

  async joinRoom() {
    if (!this.ensureInit()) return;
    const code = document.getElementById('input-room-code').value.trim();
    if (!/^\d{4}$/.test(code)) {
      UI.toast('請輸入 4 位數房號');
      return;
    }
    try {
      const snap = await this.db.ref(`rooms/${code}`).once('value');
      const room = snap.val();
      if (!room) { UI.toast('找不到此房間'); return; }
      const count = (room.players ? Object.keys(room.players).length : 0) + (room.bots ? Object.keys(room.bots).length : 0);
      if (count >= (room.maxPlayers || 8)) { UI.toast('房間已滿（最多 ' + (room.maxPlayers || 8) + ' 人）'); return; }
      this.isHost = (room.hostId === this.playerId);
      await this.joinRoomInternal(code, this.getNickname());
    } catch (err) {
      UI.toast('加入房間失敗');
    }
  },

  async addBot(charId = 'chariot') {
    if (!this.isHost || !this.roomRef) return;
    try {
      const snap = await this.roomRef.once('value');
      const room = snap.val();
      if (!room) return;
      const players = room.players ? Object.values(room.players) : [];
      const bots = room.bots ? Object.values(room.bots) : [];
      const all = [...players, ...bots];
      const maxP = room.maxPlayers || 8;
      if (all.length >= maxP) {
        UI.toast('房間人數已達上限（' + maxP + '人）');
        return;
      }
      let team = 'enemy';
      if (room.gameModeId === 'mode_2v2' || room.gameModeId === 'custom') {
        const bLim = room.blueCount || 2;
        const rLim = room.redCount || 2;
        const bCnt = all.filter(m => m.team === 'blue').length;
        const rCnt = all.filter(m => m.team === 'red').length;
        if (this.botTargetTeam === 'blue') {
          if (bCnt >= bLim) { UI.toast(`藍方已滿（上限 ${bLim} 人）`); return; }
          team = 'blue';
        } else if (this.botTargetTeam === 'red') {
          if (rCnt >= rLim) { UI.toast(`紅方已滿（上限 ${rLim} 人）`); return; }
          team = 'red';
        } else {
          if (bCnt < bLim && (bCnt <= rCnt || rCnt >= rLim)) team = 'blue';
          else if (rCnt < rLim) team = 'red';
          else { UI.toast('雙方人數皆已滿'); return; }
        }
      }
      const idx = bots.length + 1;
      const botId = 'bot_' + Date.now().toString(36).slice(-4) + '_' + idx;
      const labelMap = { chariot: '車', rat: '老鼠', yakiniku: '燒肉', pasta: '意粉', hypnos: '修普諾斯', phoebe: '菲比啾比' };
      const label = labelMap[charId] || '車';
      await this.roomRef.child(`bots/${botId}`).set({
        id: botId,
        name: `人機·${label}${idx}`,
        charId,
        team,
        isBot: true,
        x: 0, z: 0, rotY: 0,
        formIndex: 0, hp: 1000, maxHp: 1000,
        alive: true, score: 0, level: 1,
        kills: 0, deaths: 0, pickedSouls: [],
        scaleMult: 1, isSleeping: false, isStealthed: false,
        mood: 'normal', gundamHp: 0, gundamActive: false, uma2Grades: '',
        blindUntil: 0, joinedAt: Date.now()
      });
      UI.toast(`已加入人機：${label}${team === 'blue' ? ' (藍方)' : (team === 'red' ? ' (紅方)' : '')}`);
    } catch (err) {
      UI.toast('添加人機失敗');
    }
  },

  async removeLastBot() {
    if (!this.isHost || !this.roomRef) return;
    try {
      const snap = await this.roomRef.child('bots').once('value');
      const botsObj = snap.val() || {};
      const bots = Object.values(botsObj).sort((a, b) => (b.joinedAt || 0) - (a.joinedAt || 0));
      if (!bots.length) { UI.toast('目前房間內沒有人機'); return; }
      await this.roomRef.child(`bots/${bots[0].id}`).remove();
      UI.toast('已移除一位人機');
    } catch (err) {
      UI.toast('移除人機失敗');
    }
  },

  async joinRoomInternal(code, name) {
    this.roomCode = code;
    this.roomRef = this.db.ref(`rooms/${code}`);
    this.playersRef = this.roomRef.child('players');
    this.eventsRef = this.roomRef.child('events');
    this.handledEvents.clear();

    const roomSnap = await this.roomRef.once('value');
    const roomInit = roomSnap.val() || {};
    let myTeam = 'ally';
    if (roomInit.gameModeId === 'mode_2v2' || roomInit.gameModeId === 'custom') {
      const existAll = [...Object.values(roomInit.players || {}), ...Object.values(roomInit.bots || {})];
      const bLim = roomInit.blueCount || 2;
      const rLim = roomInit.redCount || 2;
      const bCnt = existAll.filter(m => m.team === 'blue').length;
      const rCnt = existAll.filter(m => m.team === 'red').length;
      const pref = UI.customTeam || 'blue';
      if (pref === 'blue' && bCnt < bLim) myTeam = 'blue';
      else if (pref === 'red' && rCnt < rLim) myTeam = 'red';
      else myTeam = bCnt < bLim ? 'blue' : 'red';
    }

    const myRef = this.playersRef.child(this.playerId);
    await myRef.set({
      id: this.playerId,
      name,
      charId: UI.selectedCharId,
      team: myTeam,
      x: 0, z: 0, rotY: 0,
      formIndex: 0, hp: 1000, maxHp: 1000,
      alive: true, score: 0, level: 1,
      kills: 0, deaths: 0, pickedSouls: [],
      scaleMult: 1, isSleeping: false,
      isCatAttached: false, catHostId: '',
      tadpoleMomId: '', satelliteCount: 0,
      promo1: false, promo2: false, isStealthed: false, blindUntil: 0,
      shieldUntil: 0, stunUntil: 0, slow10Until: 0, slow50Until: 0, speedUntil: 0, castingUntil: 0
    });
    myRef.onDisconnect().remove();

    document.getElementById('lobby-entry').style.display = 'none';
    document.getElementById('lobby-waiting').style.display = 'block';
    document.getElementById('wait-room-code').textContent = code;

    this.roomRef.on('value', snap => {
      const data = snap.val();
      if (!data) {
        UI.toast('房間已關閉');
        this.leaveRoom();
        return;
      }
      this.currentRoomData = data;
      const playersObj = data.players || {};
      const botsObj = data.bots || {};
      const list = Object.values(playersObj);
      const botList = Object.values(botsObj);
      const allMembers = [...list, ...botList];
      this.isHost = (data.hostId === this.playerId);
      const isTeamMode = (data.gameModeId === 'mode_2v2' || data.gameModeId === 'custom');

      const gm = GAME_MODES.find(m => m.id === (data.gameModeId || 'normal')) || GAME_MODES[0];
      const subLabel = isTeamMode
        ? `${data.blueCount || 2}v${data.redCount || 2} · ${data.teamSubMode === 'elimination' ? '人頭模式' : '積分模式'}`
        : (data.mode === '1v1' ? '1v1 單挑' : '1v多 混戰');
      document.getElementById('wait-mode-badge').textContent = `${gm.name} · ${subLabel}`;
      document.getElementById('wait-player-count').textContent = allMembers.length;
      document.getElementById('wait-player-max').textContent = data.maxPlayers || 8;

      const botCtrl = document.getElementById('host-bot-controls');
      if (botCtrl) botCtrl.style.display = this.isHost ? 'flex' : 'none';
      const teamSw = document.getElementById('team-switch-wrap');
      if (teamSw) teamSw.style.display = isTeamMode ? 'flex' : 'none';
      const botTeamW = document.getElementById('host-bot-team-wrap');
      if (botTeamW) botTeamW.style.display = (isTeamMode && this.isHost) ? 'flex' : 'none';

      document.getElementById('wait-player-list').innerHTML = allMembers.map(p => {
        const chTagMap = { chariot: '♟️車', rat: '🐭老鼠', yakiniku: '🥩燒肉', pasta: '🍝意粉', hypnos: '🪽修普諾斯', phoebe: '🎩菲比啾比' };
        const chTag = chTagMap[p.charId] || '♟️車';
        const teamTag = isTeamMode
          ? (p.team === 'red' ? '<span class="team-badge-red">紅方</span>' : '<span class="team-badge-blue">藍方</span>')
          : '';
        const roleBadge = p.isBot
          ? '<span style="color:var(--neon-cyan);">🤖 人機</span>'
          : (p.id === data.hostId ? '👑 房主' : '已就緒');
        return `
          <div class="player-row">
            <span>${teamTag}${p.name} <span style="font-size:11px; color:var(--text-dim);">(${chTag})</span> ${p.id === this.playerId ? '<span style="color:var(--neon-green)">(你)</span>' : ''}</span>
            <span style="font-size:12px; color:var(--neon-gold);">${roleBadge}</span>
          </div>
        `;
      }).join('');

      const startBtn = document.getElementById('btn-host-start');
      const blueNow = allMembers.filter(m => m.team === 'blue').length;
      const redNow = allMembers.filter(m => m.team === 'red').length;
      const canStart = isTeamMode ? (blueNow >= 1 && redNow >= 1) : (allMembers.length >= 2);
      if (this.isHost) {
        startBtn.style.display = 'inline-flex';
        startBtn.disabled = !canStart;
        document.getElementById('wait-status-tip').textContent = !canStart
          ? (isTeamMode ? '藍方與紅方各至少需要 1 位成員才能開始對戰（可切換陣營或添加人機）。' : '至少需要 2 位成員才能開始對戰（可邀請朋友或添加人機）。')
          : `共 ${allMembers.length} 位成員已就緒，房主可以點擊「開始對戰」！`;
      } else {
        startBtn.style.display = 'none';
        document.getElementById('wait-status-tip').textContent = '已加入房間，等待房主按下「開始對戰」...';
      }

      if (data.status === 'playing' && Game.onlineRound !== (data.round || 1)) {
        Game.startOnlineMatch(data.mode, allMembers, data.round || 1, data.gameModeId || 'normal', {
          teamSubMode: data.teamSubMode || 'score',
          blueCount: data.blueCount || 2,
          redCount: data.redCount || 2
        });
      }

      if (data.status === 'ended' && data.matchResult && data.matchResult.round === Game.onlineRound && Game.running) {
        Game.applyRemoteMatchResult(data.matchResult);
      }

      if (data.status === 'ended' || data.rematch) {
        this.renderRematchPanel(data);
      }

      if (Game.running && Game.isOnline) {
        this.syncRemotePlayers({ ...playersObj, ...botsObj });
      }
    });

    this.eventsRef.limitToLast(25).on('child_added', snap => {
      const ev = snap.val();
      if (!ev || this.handledEvents.has(snap.key)) return;
      this.handledEvents.add(snap.key);
      if (ev.from === this.playerId) return;
      if (Date.now() - (ev.ts || 0) > 4000) return;
      this.handleRemoteEvent(ev);
    });
  },

  async hostStartMatch() {
    if (!this.isHost || !this.roomRef) return;
    const snap = await this.roomRef.once('value');
    const data = snap.val();
    if (!data) return;
    await this.eventsRef.remove();
    const resetPatch = {
      status: 'playing',
      round: (data.round || 0) + 1,
      matchResult: null,
      rematch: null
    };
    for (const pid of Object.keys(data.players || {})) {
      resetPatch[`players/${pid}/score`] = 0;
      resetPatch[`players/${pid}/hp`] = 1000;
      resetPatch[`players/${pid}/alive`] = true;
      resetPatch[`players/${pid}/phoebeHats`] = 0;
    }
    for (const bid of Object.keys(data.bots || {})) {
      resetPatch[`bots/${bid}/score`] = 0;
      resetPatch[`bots/${bid}/hp`] = 1000;
      resetPatch[`bots/${bid}/alive`] = true;
      resetPatch[`bots/${bid}/phoebeHats`] = 0;
    }
    await this.roomRef.update(resetPatch);
  },

  broadcastMatchEnd(resultPayload) {
    if (!Game.isOnline || !this.roomRef) return;
    this.roomRef.update({
      status: 'ended',
      matchResult: { ...resultPayload, round: Game.onlineRound, ts: Date.now() }
    }).catch(() => {});
  },

  async requestRematch() {
    if (!Game.isOnline || !this.roomRef) return;
    const myName = (Game.player && Game.player.name) || '玩家';
    const curVotes = {};
    curVotes[this.playerId] = 'yes';
    await this.roomRef.child('rematch').set({
      round: Game.onlineRound,
      fromId: this.playerId,
      fromName: myName,
      ts: Date.now(),
      votes: curVotes
    });
    UI.toast('📨 已向房間內所有玩家發送再來一局請求！');
  },

  async respondRematch(choice) {
    if (!Game.isOnline || !this.roomRef) return;
    await this.roomRef.child(`rematch/votes/${this.playerId}`).set(choice);
    UI.toast(choice === 'yes' ? '✔ 已同意再來一局！等待其他玩家...' : '✖ 已婉拒再來一局請求');
  },

  renderRematchPanel(data) {
    const panel = document.getElementById('rematch-panel');
    if (!panel) return;
    const rm = data && data.rematch;
    if (!rm || rm.round !== Game.onlineRound) {
      panel.style.display = 'none';
      panel.innerHTML = '';
      return;
    }
    const players = Object.values(data.players || {});
    const votes = rm.votes || {};
    const myVote = votes[this.playerId];
    const allYes = players.length > 0 && players.every(p => votes[p.id] === 'yes');
    if (allYes && this.isHost && !Game.running && data.status === 'ended') {
      if (!this._rematchAutoStarting) {
        this._rematchAutoStarting = true;
        setTimeout(() => {
          this._rematchAutoStarting = false;
          if (this.currentRoomData && this.currentRoomData.status === 'ended') this.hostStartMatch();
        }, 450);
      }
    }
    if (rm.fromId !== this.playerId && this._lastRematchToastTs !== rm.ts) {
      this._lastRematchToastTs = rm.ts;
      Sound.play('promote');
      UI.toast(`📨 ${rm.fromName} 邀請大家再來一局！`);
    }
    const pills = players.map(p => {
      const v = votes[p.id];
      const cls = v === 'yes' ? 'yes' : (v === 'no' ? 'no' : '');
      const txt = v === 'yes' ? '✔ 同意' : (v === 'no' ? '✖ 婉拒' : '⏳ 等待中');
      return `<span class="rematch-vote-pill ${cls}">${p.name}：${txt}</span>`;
    }).join('');
    const actionHtml = !myVote
      ? `<div class="rematch-actions"><button class="cyber-btn primary" style="padding:6px 14px; font-size:12px;" onclick="MultiplayerManager.respondRematch('yes')">✔ 接受再來一局</button><button class="cyber-btn secondary" style="padding:6px 14px; font-size:12px;" onclick="MultiplayerManager.respondRematch('no')">✖ 婉拒</button></div>`
      : (this.isHost && !allYes ? `<div class="rematch-actions"><button class="cyber-btn primary" style="padding:6px 14px; font-size:12px;" onclick="MultiplayerManager.hostStartMatch()">🚀 房主立即開始</button></div>` : '');
    panel.style.display = 'block';
    panel.innerHTML = `<div class="rematch-title">📨 ${rm.fromName} 發起了「再來一局」請求${allYes ? '（全員同意，即將開局！）' : ''}</div><div class="rematch-votes">${pills}</div>${actionHtml}`;
  },

  pushLocalState(force = false) {
    if (!Game.isOnline || !Game.player || !this.playersRef) return;
    const now = Date.now();
    if (!force && now - this.lastSyncTime < 50) return;
    this.lastSyncTime = now;
    const p = Game.player;
    this.playersRef.child(this.playerId).update({
      x: Number(p.root.position.x.toFixed(2)),
      z: Number(p.root.position.z.toFixed(2)),
      rotY: Number(p.root.rotation.y.toFixed(2)),
      formIndex: p.form,
      hp: Math.ceil(p.hp),
      maxHp: p.maxHp,
      alive: p.alive,
      score: Number(p.score.toFixed(1)),
      level: p.level,
      kills: p.kills || 0,
      deaths: p.deaths || 0,
      pickedSouls: p.pickedSouls || [],
      scaleMult: Number((p.scaleMult || 1).toFixed(2)),
      isSleeping: !!p.isSleeping,
      isCatAttached: !!p.isCatAttached,
      catHostId: p.catHostId || '',
      tadpoleMomId: p.tadpoleTimer > 0 ? (p.tadpoleMomId || '') : '',
      satelliteCount: p.satelliteCount || 0,
      promo1: p.shogiS1Promoted,
      promo2: p.shogiS2Promoted,
      isStealthed: !!p.isStealthed,
      mood: p.mood || 'normal',
      gundamActive: !!(p.gundamTimer > 0 && p.gundamHp > 0),
      gundamHp: Math.ceil(p.gundamHp || 0),
      uma2Grades: p.uma2Timer > 0 ? (p.uma2Grades || '') : '',
      pastaWrapUntil: p.pastaWrapTimer > 0 ? now + Math.round(p.pastaWrapTimer * 1000) : 0,
      nuodengUntil: p.nuodengTimer > 0 ? now + Math.round(p.nuodengTimer * 1000) : 0,
      hypnosSleepUntil: p.hypnosSleepTimer > 0 ? now + Math.round(p.hypnosSleepTimer * 1000) : 0,
      allNighterUntil: p.allNighterTimer > 0 ? now + Math.round(p.allNighterTimer * 1000) : 0,
      antiAddictionUntil: p.antiAddictionTimer > 0 ? now + Math.round(p.antiAddictionTimer * 1000) : 0,
      phoebeHats: p.phoebeHats || 0,
      phoebeLockUntil: p.phoebeLockTimer > 0 ? now + Math.round(p.phoebeLockTimer * 1000) : 0,
      phoebeLaserUntil: p.phoebeLaserTimer > 0 ? now + Math.round(p.phoebeLaserTimer * 1000) : 0,
      blindUntil: p.blindTimer > 0 ? now + Math.round(p.blindTimer * 1000) : 0,
      shieldUntil: p.shieldTimer > 0 ? now + Math.round(p.shieldTimer * 1000) : 0,
      stunUntil: p.stunTimer > 0 ? now + Math.round(p.stunTimer * 1000) : 0,
      slow10Until: p.slow10Timer > 0 ? now + Math.round(p.slow10Timer * 1000) : 0,
      slow50Until: p.slow50Timer > 0 ? now + Math.round(p.slow50Timer * 1000) : 0,
      speedUntil: p.speedBuffTimer > 0 ? now + Math.round(p.speedBuffTimer * 1000) : 0,
      castingUntil: p.castLockTimer > 0 ? now + Math.round(p.castLockTimer * 1000) : 0
    });
    // 房主同步線上人機狀態
    if (this.isHost && this.roomRef) {
      const botUpdates = {};
      for (const u of Game.units) {
        if (!u.isOnlineBot) continue;
        botUpdates[u.id] = {
          id: u.id, name: u.name, charId: u.charId, team: u.team, isBot: true,
          x: Number(u.root.position.x.toFixed(2)),
          z: Number(u.root.position.z.toFixed(2)),
          rotY: Number(u.root.rotation.y.toFixed(2)),
          formIndex: u.form, hp: Math.ceil(u.hp), maxHp: u.maxHp, alive: u.alive,
          score: Number(u.score.toFixed(1)), level: u.level,
          kills: u.kills || 0, deaths: u.deaths || 0, pickedSouls: u.pickedSouls || [],
          scaleMult: Number((u.scaleMult || 1).toFixed(2)),
          isSleeping: !!u.isSleeping, isStealthed: !!u.isStealthed,
          mood: u.mood || 'normal',
          gundamActive: !!(u.gundamTimer > 0 && u.gundamHp > 0),
          gundamHp: Math.ceil(u.gundamHp || 0),
          uma2Grades: u.uma2Timer > 0 ? (u.uma2Grades || '') : '',
          pastaWrapUntil: u.pastaWrapTimer > 0 ? now + Math.round(u.pastaWrapTimer * 1000) : 0,
          nuodengUntil: u.nuodengTimer > 0 ? now + Math.round(u.nuodengTimer * 1000) : 0,
          hypnosSleepUntil: u.hypnosSleepTimer > 0 ? now + Math.round(u.hypnosSleepTimer * 1000) : 0,
          allNighterUntil: u.allNighterTimer > 0 ? now + Math.round(u.allNighterTimer * 1000) : 0,
          antiAddictionUntil: u.antiAddictionTimer > 0 ? now + Math.round(u.antiAddictionTimer * 1000) : 0,
          phoebeHats: u.phoebeHats || 0,
          phoebeLockUntil: u.phoebeLockTimer > 0 ? now + Math.round(u.phoebeLockTimer * 1000) : 0,
          phoebeLaserUntil: u.phoebeLaserTimer > 0 ? now + Math.round(u.phoebeLaserTimer * 1000) : 0,
          blindUntil: u.blindTimer > 0 ? now + Math.round(u.blindTimer * 1000) : 0,
          shieldUntil: u.shieldTimer > 0 ? now + Math.round(u.shieldTimer * 1000) : 0,
          stunUntil: u.stunTimer > 0 ? now + Math.round(u.stunTimer * 1000) : 0,
          slow10Until: u.slow10Timer > 0 ? now + Math.round(u.slow10Timer * 1000) : 0,
          slow50Until: u.slow50Timer > 0 ? now + Math.round(u.slow50Timer * 1000) : 0,
          speedUntil: u.speedBuffTimer > 0 ? now + Math.round(u.speedBuffTimer * 1000) : 0,
          castingUntil: u.castLockTimer > 0 ? now + Math.round(u.castLockTimer * 1000) : 0
        };
      }
      if (Object.keys(botUpdates).length > 0) {
        this.roomRef.child('bots').update(botUpdates).catch(() => {});
      }
    }
  },

  syncRemotePlayers(playersObj) {
    const now = Date.now();
    for (const u of Game.units) {
      if (!u.isRemote) continue;
      const st = playersObj[u.id];
      if (!st) {
        if (u.alive) {
          u.alive = false;
          u.root.visible = false;
          u.ohEl.style.display = 'none';
          Game.checkMatchEnd();
        }
        continue;
      }
      u.netTargetPos.set(st.x || 0, 0, st.z || 0);
      u.netTargetRotY = st.rotY || 0;
      u.hp = st.hp ?? 1000;
      u.maxHp = st.maxHp ?? 1000;
      u.score = st.score ?? u.score;
      u.level = st.level ?? u.level;
      u.kills = st.kills ?? u.kills;
      u.deaths = st.deaths ?? u.deaths;
      u.pickedSouls = Array.isArray(st.pickedSouls) ? st.pickedSouls : [];
      u.isSleeping = !!st.isSleeping;
      u.tadpoleMomId = st.tadpoleMomId || null;
      u.tadpoleTimer = st.tadpoleMomId ? 10 : 0;

      if (st.scaleMult && Math.abs(st.scaleMult - u.scaleMult) > 0.02) {
        u.setScaleMult(st.scaleMult);
      }
      if ((st.satelliteCount || 0) !== u.satelliteCount) {
        u.syncSatellites(st.satelliteCount || 0);
      }
      if (!!st.isCatAttached !== u.isCatAttached || (st.catHostId || null) !== u.catHostId) {
        u.isCatAttached = !!st.isCatAttached;
        u.catHostId = st.catHostId || null;
        u.updateCatVisualState();
      }

      if (u.form !== (st.formIndex || 0)) u.setForm(st.formIndex || 0, false);
      if (u.shogiS1Promoted !== !!st.promo1 || u.shogiS2Promoted !== !!st.promo2) {
        u.shogiS1Promoted = !!st.promo1;
        u.shogiS2Promoted = !!st.promo2;
        u.refreshShogiModel();
      }
      u.isStealthed = !!st.isStealthed;
      u.mood = st.mood || 'normal';
      u.gundamHp = st.gundamHp || 0;
      u.gundamTimer = st.gundamActive ? 1.0 : 0;
      u.uma2Grades = st.uma2Grades || '';
      u.uma2Timer = st.uma2Grades ? 1.0 : 0;
      u.pastaWrapTimer = Math.max(0, ((st.pastaWrapUntil || 0) - now) / 1000);
      const syncNuodeng = Math.max(0, ((st.nuodengUntil || 0) - now) / 1000);
      if (syncNuodeng > 0) u.nuodengTimer = Math.max(u.nuodengTimer, syncNuodeng);
      else if (!st.nuodengUntil) u.nuodengTimer = 0;
      u.hypnosSleepTimer = Math.max(0, ((st.hypnosSleepUntil || 0) - now) / 1000);
      u.allNighterTimer = Math.max(0, ((st.allNighterUntil || 0) - now) / 1000);
      u.antiAddictionTimer = Math.max(0, ((st.antiAddictionUntil || 0) - now) / 1000);
      if ((st.phoebeHats || 0) !== (u.phoebeHats || 0)) u.setPhoebeHats(st.phoebeHats || 0);
      u.phoebeLockTimer = Math.max(0, ((st.phoebeLockUntil || 0) - now) / 1000);
      const syncLaser = Math.max(0, ((st.phoebeLaserUntil || 0) - now) / 1000);
      if (syncLaser > 0) u.phoebeLaserTimer = Math.max(u.phoebeLaserTimer || 0, syncLaser);
      else if (!st.phoebeLaserUntil) u.phoebeLaserTimer = 0;
      u.blindTimer = Math.max(0, ((st.blindUntil || 0) - now) / 1000);
      if (Game.modeConfig && Game.modeConfig.hasCapture && !Game.isTeamScoreMode() && u.score >= (Game.modeConfig.winScore || 100)) {
        Game.finishCaptureMatch(u);
      }
      u.shieldTimer = Math.max(0, ((st.shieldUntil || 0) - now) / 1000);
      u.stunTimer = Math.max(0, ((st.stunUntil || 0) - now) / 1000);
      u.slow10Timer = Math.max(0, ((st.slow10Until || 0) - now) / 1000);
      u.slow50Timer = Math.max(0, ((st.slow50Until || 0) - now) / 1000);
      u.speedBuffTimer = Math.max(0, ((st.speedUntil || 0) - now) / 1000);
      u.castLockTimer = Math.max(0, ((st.castingUntil || 0) - now) / 1000);

      if (u.alive && !st.alive) {
        u.alive = false;
        u.root.visible = false;
        u.ohEl.style.display = 'none';
        if (Game.lockedTarget === u) Game.lockedTarget = Game.findNearestInViewEnemy(Game.player);
        SoulRuntime.onUnitDied(u);
        Game.checkMatchEnd();
      } else if (!u.alive && st.alive) {
        u.alive = true;
        u.root.visible = true;
        u.ohEl.style.display = 'flex';
      }
    }
  },

  sendEvent(payload) {
    if (!Game.isOnline || !this.eventsRef) return;
    this.eventsRef.push({ ...payload, from: this.playerId, ts: Date.now() });
  },

  handleRemoteEvent(ev) {
    if (!Game.running || !Game.player) return;
    const sender = Game.units.find(u => u.id === ev.from);
    const me = Game.player;

    if (ev.kind === 'damage' && ev.targetId === this.playerId) {
      me.takeDamage(ev.amount, false, ev.label, sender);
      this.pushLocalState(true);
    } else if (ev.kind === 'heal' && ev.targetId === this.playerId) {
      if (me.alive) {
        me.hp = Math.min(me.maxHp, me.hp + (ev.amount || 10));
        HUD.spawnPopup(me.root.position, ev.label || `+${ev.amount || 10}`, '#22ff88');
        this.pushLocalState(true);
      }
    } else if (ev.kind === 'kill_credit' && ev.killerId === this.playerId) {
      Game.onUnitKill(me);
    } else if (ev.kind === 'node_spawn') {
      ArenaEvents.spawnOverloadNodeLocal(ev.nodeId, ev.x, ev.z, ev.pointOwnerId || null);
    } else if (ev.kind === 'node_pickup') {
      ArenaEvents.removeOverloadNodeById(ev.nodeId);
    } else if (ev.kind === 'stun' && ev.targetId === this.playerId) {
      if (me.isCatAttached || me.isImmuneToControlAndSlow()) return;
      Sound.play('stun');
      if (!me.tryBlockWithShield()) {
        me.stunTimer = Math.max(me.stunTimer, ev.dur || 1.0);
        me.castLockTimer = 0;
        me.isSleeping = false;
        HUD.spawnPopup(me.root.position, '將軍! 眩暈1s', '#ffd54f');
      }
      Skills.vfxCheckmate(me.root.position);
      this.pushLocalState(true);
    } else if (ev.kind === 'slow10' && ev.targetId === this.playerId) {
      if (me.isCatAttached || me.isImmuneToControlAndSlow()) return;
      Sound.play('ice');
      if (!me.tryBlockWithShield()) {
        me.slow10Timer = Math.max(me.slow10Timer, ev.dur || 5.0);
        HUD.spawnPopup(me.root.position, '減速10%', '#40c4ff');
      }
      Skills.vfxFrost(me.root.position);
      this.pushLocalState(true);
    } else if (ev.kind === 'slow50' && ev.targetId === this.playerId) {
      if (me.isCatAttached || me.isImmuneToControlAndSlow()) return;
      Sound.play('dragon');
      if (!me.tryBlockWithShield()) {
        me.slow50Timer = Math.max(me.slow50Timer, ev.dur || 5.0);
        HUD.spawnPopup(me.root.position, '龍舞! 減速50%', '#00e676');
      }
      this.pushLocalState(true);
    } else if (ev.kind === 'pasta_wrap' && ev.targetId === this.playerId) {
      if (me.isCatAttached) return;
      if (!me.tryBlockWithShield()) {
        me.applyPastaWrap(sender);
      }
      this.pushLocalState(true);
    } else if (ev.kind === 'hypnos_sleep' && ev.targetId === this.playerId) {
      if (me.isCatAttached || me.isImmuneToControlAndSlow()) return;
      if (!me.tryBlockWithShield()) {
        me.applyHypnosSleep(ev.dur || 3.0, sender);
      }
      this.pushLocalState(true);
    } else if (ev.kind === 'vfx_hypnos_fog' && sender) {
      Sound.play('ice');
      if (typeof HypnosFogs !== 'undefined') HypnosFogs.spawn(sender, new THREE.Vector3(ev.x, 0, ev.z), true);
    } else if (ev.kind === 'vfx_nuodeng') {
      const targetUnit = ev.casterId ? Game.units.find(u => u.id === ev.casterId) : sender;
      if (targetUnit) {
        targetUnit.nuodengTimer = Math.max(targetUnit.nuodengTimer || 0, ev.dur || 2.5);
        Sound.play('shield');
        HUD.spawnPopup(targetUnit.root.position, `💖 呼叫諾登! 無敵回血`, '#ff80ab');
      }
    } else if (ev.kind === 'vfx_soul_arrow' && sender) {
      Sound.play('shot');
      Skills.spawnSoulArrowProj(sender, ev.x, ev.z, new THREE.Vector3(ev.dx, 0, ev.dz), true);
    } else if (ev.kind === 'vfx_phoebe_hat' && sender) {
      Sound.play('shot');
      Skills.spawnPhoebeHatProj(sender, ev.x, ev.z, new THREE.Vector3(ev.dx, 0, ev.dz), true);
    } else if (ev.kind === 'vfx_phoebe_coil' && sender) {
      Sound.play('dash');
      Skills.spawnPhoebeCoilProj(sender, ev.x, ev.z, new THREE.Vector3(ev.dx, 0, ev.dz), true);
    } else if (ev.kind === 'phoebe_lock' && ev.targetId === this.playerId) {
      me.applyPhoebeLock(ev.dur || 1.0, sender);
      this.pushLocalState(true);
    } else if (ev.kind === 'phoebe_hat_add' && ev.targetId === this.playerId) {
      me.addPhoebeHat(ev.count || 1);
      this.pushLocalState(true);
    } else if (ev.kind === 'phoebe_hat_clear' && ev.targetId === this.playerId) {
      me.clearPhoebeHats();
      this.pushLocalState(true);
    } else if (ev.kind === 'phoebe_knockback' && ev.targetId === this.playerId) {
      if (!me.isCatAttached && !me.isImmuneToControlAndSlow()) {
        me.root.position.x += (ev.kx || 0);
        me.root.position.z += (ev.kz || 0);
        const dist = Math.hypot(me.root.position.x, me.root.position.z);
        const maxR = Game.arenaRadius - 1.3;
        if (dist > maxR) { me.root.position.x = (me.root.position.x / dist) * maxR; me.root.position.z = (me.root.position.z / dist) * maxR; }
        this.pushLocalState(true);
      }
    } else if (ev.kind === 'swap') {
      if (ev.targetId === this.playerId && !me.isCatAttached) {
        me.root.position.set(ev.newX, 0, ev.newZ);
        this.pushLocalState(true);
      }
      Sound.play('swap');
      Skills.vfxSwap(new THREE.Vector3(ev.ax, 0, ev.az), new THREE.Vector3(ev.bx, 0, ev.bz));
    } else if (ev.kind === 'blind' && ev.targetId === this.playerId) {
      if (me.isCatAttached) return;
      if (!me.tryBlockWithShield()) {
        me.blindTimer = Math.max(me.blindTimer, ev.dur || 0.5);
        HUD.spawnPopup(me.root.position, '👁️ 致盲 0.5s', '#b4ff00');
      }
      this.pushLocalState(true);
    } else if (ev.kind === 'vfx_rook' && sender) {
      Sound.play('shot');
      Skills.spawnShogiRookProj(sender, ev.x, ev.z, new THREE.Vector3(ev.dx, 0, ev.dz), ev.promoted, true);
    } else if (ev.kind === 'vfx_dart' && sender) {
      Sound.play('shot');
      Skills.spawnBlowdartProj(sender, ev.x, ev.z, new THREE.Vector3(ev.dx, 0, ev.dz), true);
    } else if (ev.kind === 'vfx_vamp' && sender) {
      Sound.play('dash');
      Skills.vfxVampireSlash(new THREE.Vector3(ev.x, 0, ev.z), ev.rotY || 0);
    } else if (ev.kind === 'vfx_meteor' && sender) {
      Sound.play('dragon');
      Skills.spawnMeteor(sender, new THREE.Vector3(ev.x, 0, ev.z), true);
    } else if (ev.kind === 'vfx_allies' && sender) {
      const fixedPos = new THREE.Vector3(ev.tx ?? me.root.position.x, 0, ev.tz ?? me.root.position.z);
      Skills.spawnAlliesBarrage(sender, fixedPos, true);
    }
  },

  leaveRoom() {
    if (this.roomRef) this.roomRef.off();
    if (this.eventsRef) this.eventsRef.off();
    if (this.playersRef) this.playersRef.child(this.playerId).remove().catch(() => {});
    this.roomRef = null;
    this.playersRef = null;
    this.eventsRef = null;
    this.roomCode = null;
    this.isHost = false;
    document.getElementById('lobby-entry').style.display = 'block';
    document.getElementById('lobby-waiting').style.display = 'none';
  }
};
