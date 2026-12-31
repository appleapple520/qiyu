/* =========================================================================
 * 模組化魂選清單 (SOUL_CHOICES)：14 個基礎魂選 + 11 個新增魂選（共 25 個）
 * 標註 unique: true 代表整局對單一單位僅會出現一次
 * ========================================================================= */
const SOUL_CHOICES = [
  // ---- 原有 14 個基礎魂選 ----
  {
    id: 'cd1',
    name: '1技能冷卻 -1s',
    icon: '⏱️',
    desc: '1 技能每次基礎冷卻減少 1 秒（最低 0.3s）。',
    canOffer: () => true,
    apply: u => { u.flatCdReduce[0] += 1; }
  },
  {
    id: 'cd2',
    name: '2技能冷卻 -1s',
    icon: '⏱️',
    desc: '2 技能每次基礎冷卻減少 1 秒（最低 0.3s）。',
    canOffer: () => true,
    apply: u => { u.flatCdReduce[1] += 1; }
  },
  {
    id: 'cd3',
    name: '3技能冷卻 -1s',
    icon: '⏱️',
    desc: '3 技能每次基礎冷卻減少 1 秒（最低 0.3s）。',
    canOffer: () => true,
    apply: u => { u.flatCdReduce[2] += 1; }
  },
  {
    id: 'cd4',
    name: '4技能冷卻 -1s',
    icon: '🔄',
    desc: '4 技能（換形態）每次基礎冷卻減少 1 秒（最低 0.3s）。',
    canOffer: () => true,
    apply: u => { u.flatCdReduce[3] += 1; }
  },
  {
    id: 'spd',
    name: '移速 ×1.01',
    icon: '👟',
    desc: '移動速度永久 ×1.01（可疊加）。',
    canOffer: () => true,
    apply: u => { u.speedMult *= 1.01; }
  },
  {
    id: 'dmg',
    name: '傷害 ×1.01',
    icon: '⚔️',
    desc: '所有技能傷害永久 ×1.01（可疊加）。',
    canOffer: () => true,
    apply: u => { u.damageMult *= 1.01; }
  },
  {
    id: 'double1',
    name: '1技能釋放兩次',
    icon: '⚡',
    desc: '1 技能最大充能數 +1，可連續釋放兩次。',
    canOffer: u => u.maxCharges[0] < 2,
    apply: u => {
      u.maxCharges[0] += 1;
      for (let f = 0; f < 3; f++) {
        u.charges[f][0] = Math.min(u.maxCharges[0], u.charges[f][0] + 1);
      }
    }
  },
  {
    id: 'double2',
    name: '2技能釋放兩次',
    icon: '⚡',
    desc: '2 技能最大充能數 +1，可連續釋放兩次。',
    canOffer: u => u.maxCharges[1] < 2,
    apply: u => {
      u.maxCharges[1] += 1;
      for (let f = 0; f < 3; f++) {
        u.charges[f][1] = Math.min(u.maxCharges[1], u.charges[f][1] + 1);
      }
    }
  },
  {
    id: 'double3',
    name: '3技能釋放兩次',
    icon: '⚡',
    desc: '3 技能最大充能數 +1，可連續釋放兩次。',
    canOffer: u => u.maxCharges[2] < 2,
    apply: u => {
      u.maxCharges[2] += 1;
      for (let f = 0; f < 3; f++) {
        u.charges[f][2] = Math.min(u.maxCharges[2], u.charges[f][2] + 1);
      }
    }
  },
  {
    id: 'double4',
    name: '4技能釋放兩次',
    icon: '⚡',
    desc: '4 技能（換形態）最大充能數 +1，可連續釋放兩次。',
    canOffer: u => u.maxCharges[3] < 2,
    apply: u => {
      u.maxCharges[3] += 1;
      u.switchCharges = Math.min(u.maxCharges[3], u.switchCharges + 1);
    }
  },
  {
    id: 'aura_push',
    name: '每秒彈開周圍敵人',
    icon: '🌀',
    desc: '每秒向外彈開半徑 7 內的敵人，並產生衝擊環特效。',
    canOffer: u => !u.hasPushAura,
    apply: u => { u.hasPushAura = true; }
  },
  {
    id: 'aura_pull',
    name: '每秒吸引周圍敵人',
    icon: '🌌',
    desc: '每秒向內吸引半徑 10 內的敵人，並產生引力環特效。',
    canOffer: u => !u.hasPullAura,
    apply: u => { u.hasPullAura = true; }
  },
  {
    id: 'replace3_dash',
    name: '替換3技能為橫豎移動',
    icon: '💨',
    desc: '所有形態的 3 技能永久替換為「橫豎移動」（2s 基礎冷卻），切換形態不失效。',
    canOffer: u => !u.replaceS3Dash,
    apply: u => { u.replaceS3Dash = true; }
  },
  {
    id: 'replace1_swap',
    name: '替換1技能為王車移位',
    icon: '🔀',
    desc: '所有形態的 1 技能永久替換為「王車移位」（3s 基礎冷卻，僅限視野內可換位），切換形態不失效。',
    canOffer: u => !u.hasPickedSoul('replace1_swap') && u.replaceS1 !== 'swap',
    apply: u => { u.replaceS1 = 'swap'; }
  },

  // ---- 新增 11 個魂選 ----
  {
    id: 'replace1_rook',
    name: '1技能變為飛車',
    icon: '飛',
    unique: true,
    desc: '【唯一】所有形態的 1 技能永久替換為日本將棋「飛車」（1s 基礎冷卻，可累計升變龍王），切換形態不失效。',
    canOffer: u => !u.hasPickedSoul('replace1_rook'),
    apply: u => { u.replaceS1 = 'rook'; }
  },
  {
    id: 'run_fast',
    name: '跑快快',
    icon: '🏃',
    unique: true,
    desc: '【唯一】移動速度永久 ×1.5。',
    canOffer: u => !u.hasPickedSoul('run_fast'),
    apply: u => { u.speedMult *= 1.5; }
  },
  {
    id: 'ninja_turtle',
    name: '忍者神龜',
    icon: '🐢',
    unique: true,
    desc: '【唯一】移速 ×0.8，血量上限與當前血量 ×1.2，受到傷害 ×0.99。',
    canOffer: u => !u.hasPickedSoul('ninja_turtle'),
    apply: u => {
      u.speedMult *= 0.8;
      u.maxHp = Math.round(u.maxHp * 1.2);
      u.hp = Math.min(u.maxHp, Math.round(u.hp * 1.2));
      u.damageTakenMult *= 0.99;
    }
  },
  {
    id: 'sleep',
    name: '睡覺',
    icon: '💤',
    unique: true,
    desc: '【唯一】新增額外技能「睡覺」（按 F 或點擊按鈕）：進入睡眠每秒回復 15 血，移動、放技能或被攻擊立刻解除。',
    canOffer: u => !u.hasPickedSoul('sleep'),
    apply: u => { u.hasSleepSkill = true; }
  },
  {
    id: 'yordle',
    name: '約德爾人',
    icon: '🍄',
    unique: true,
    desc: '【唯一】體型縮小一半，血量 ×0.5，移速 ×2。',
    canOffer: u => !u.hasPickedSoul('yordle'),
    apply: u => {
      u.setScaleMult(u.scaleMult * 0.5);
      u.maxHp = Math.max(1, Math.round(u.maxHp * 0.5));
      u.hp = Math.min(u.maxHp, Math.max(1, Math.round(u.hp * 0.5)));
      u.speedMult *= 2.0;
    }
  },
  {
    id: 'goliath',
    name: '歌利亞巨人',
    icon: '🗿',
    unique: true,
    desc: '【唯一】體型 ×2，血量 ×2，移速 ×0.5。',
    canOffer: u => !u.hasPickedSoul('goliath'),
    apply: u => {
      u.setScaleMult(u.scaleMult * 2.0);
      u.maxHp = Math.round(u.maxHp * 2.0);
      u.hp = Math.min(u.maxHp, Math.round(u.hp * 2.0));
      u.speedMult *= 0.5;
    }
  },
  {
    id: 'i_am_qu',
    name: '我是區',
    icon: '💨',
    desc: '閃避率 +10%（可疊加，疊至 100% 必定閃避所有敵方傷害）。',
    canOffer: u => u.dodgeChance < 1.0,
    apply: u => {
      u.dodgeChance = Math.min(1.0, Number((u.dodgeChance + 0.1).toFixed(2)));
    }
  },
  {
    id: 'satellite',
    name: '衛星',
    icon: '🛰️',
    desc: '周圍環繞一顆傷害球（每 1s 轉半圈，命中造成 20 傷害），重複選取疊加數量。',
    canOffer: () => true,
    apply: u => { u.addSatellite(); }
  },
  {
    id: 'frog_companion',
    name: '卿卿我我',
    icon: '🐸',
    unique: true,
    desc: '【唯一】召喚一隻青蛙在場上遊蕩，自動攻擊除召喚者外的敵人（每次 25 傷害，索敵超過 3s 切換目標）。',
    canOffer: u => !u.hasPickedSoul('frog_companion'),
    apply: u => { SoulRuntime.spawnFrog(u); }
  },
  {
    id: 'tadpole_mom',
    name: '小蝌蚪找媽媽',
    icon: '🫧',
    desc: '自動綁定最近的人為「媽媽」（對方頭頂有標識），雙方無法互相攻擊，持續 3 分鐘（人頭模式若場上僅剩 1 名敵人則不生效，避免僵局）。',
    canOffer: u => {
      if (u.tadpoleMomId && u.tadpoleTimer > 0) return false;
      if (Game.isEliminationMode()) {
        const aliveEnemies = Game.units.filter(other => other.alive && !other.isDummy && other.team !== u.team);
        if (aliveEnemies.length < 2) return false;
      } else if (Game.modeConfig && Game.modeConfig.hasCapture) {
        const cutoff = Game.isTeamScoreMode() ? 150 : 300;
        if (Game.isOvertime || Game.matchTimeLeft <= cutoff) return false;
      }
      return Game.units.some(other => other.alive && other.id !== u.id && !other.isDummy);
    },
    apply: u => { SoulRuntime.bindTadpoleMom(u); }
  },
  {
    id: 'magic_cat',
    name: '魔法貓貓',
    icon: '🐱',
    unique: true,
    desc: '【唯一】附身在最近的人身上（2v2/自訂積分與人頭模式改為附身隊友）：每秒治療對方 10 血且對方傷害 ×1.1；期間自身無敵不可行動；宿主陣亡後奪取雙 Buff 並隨機複製宿主一個魂選（人頭模式為臨時一回合，積分模式為永久）！',
    canOffer: u => {
      if (u.hasPickedSoul('magic_cat')) return false;
      if (Game.isTeamMode()) {
        return Game.units.some(other => other.alive && other.id !== u.id && !other.isDummy && !other.isCatAttached && other.team === u.team);
      }
      return Game.units.some(other => other.alive && other.id !== u.id && !other.isDummy && !other.isCatAttached);
    },
    apply: u => { SoulRuntime.attachMagicCat(u); }
  }
];

/* =========================================================================
 * 魂選三選一 UI 與抽池系統
 * ========================================================================= */
const SoulSystem = {
  pendingQueue: [], // 每項為 { isTemp: boolean }
  activeChoices: null,
  activeEntry: null,

  get pendingCount() {
    return this.pendingQueue.length;
  },

  reset() {
    this.pendingQueue = [];
    this.activeChoices = null;
    this.activeEntry = null;
    document.getElementById('soul-modal').classList.remove('active');
  },

  clearPendingTemp() {
    this.pendingQueue = this.pendingQueue.filter(item => !item.isTemp);
    if (this.activeEntry && this.activeEntry.isTemp) {
      this.activeChoices = null;
      this.activeEntry = null;
      this.showNext();
    } else if (this.activeChoices) {
      const tip = document.getElementById('soul-queue-tip');
      if (tip) tip.textContent = `剩餘次數：${this.pendingQueue.length}`;
    }
  },

  enqueueForPlayer(isTemp = false) {
    this.pendingQueue.push({ isTemp: !!isTemp });
    if (!this.activeChoices) this.showNext();
    else {
      const tip = document.getElementById('soul-queue-tip');
      if (tip) tip.textContent = `剩餘次數：${this.pendingQueue.length}`;
    }
  },

  rollChoices(unit, count = 3) {
    const pool = SOUL_CHOICES.filter(c => {
      if (c.unique && unit.hasPickedSoul(c.id)) return false;
      return c.canOffer(unit);
    });
    const picked = [];
    const temp = [...pool];
    while (picked.length < count && temp.length > 0) {
      const idx = Math.floor(Math.random() * temp.length);
      picked.push(temp.splice(idx, 1)[0]);
    }
    return picked;
  },

  showNext() {
    if (!Game.player || this.pendingQueue.length <= 0) {
      this.activeChoices = null;
      this.activeEntry = null;
      document.getElementById('soul-modal').classList.remove('active');
      return;
    }
    this.activeEntry = this.pendingQueue[0];
    this.activeChoices = this.rollChoices(Game.player, 3);
    if (this.activeChoices.length === 0) {
      this.pendingQueue.shift();
      this.activeChoices = null;
      this.activeEntry = null;
      this.showNext();
      return;
    }
    const titleEl = document.getElementById('soul-modal-title');
    if (titleEl) {
      titleEl.textContent = this.activeEntry.isTemp
        ? '⚡ 臨時魂選（僅本回合生效 · 按 1 / 2 / 3 快速選擇）'
        : '✨ 永久魂選（三選一 · 按 1 / 2 / 3 快速選擇）';
      titleEl.style.color = this.activeEntry.isTemp ? '#00e5ff' : 'var(--neon-gold)';
    }
    document.getElementById('soul-queue-tip').textContent = `剩餘次數：${this.pendingQueue.length}`;
    document.getElementById('soul-grid').innerHTML = this.activeChoices.map((c, idx) => `
      <div class="soul-card ${this.activeEntry.isTemp ? 'is-temp' : ''}" onclick="SoulSystem.pick(${idx})">
        <span class="soul-key">快捷鍵 ${idx + 1}</span>
        ${c.unique ? '<span class="soul-unique-tag">唯一</span>' : ''}
        <div class="soul-icon">${c.icon}</div>
        <div class="soul-name">${c.name}</div>
        <div class="soul-desc">${c.desc}</div>
      </div>
    `).join('');
    document.getElementById('soul-modal').classList.add('active');
  },

  applySoulToUnit(unit, choice, silent = false, isTemp = false) {
    if (!unit || !choice) return;
    unit.pickedSoulIds.push(choice.id);
    unit.pickedSouls.push(isTemp ? `[臨時]${choice.name}` : choice.name);
    if (isTemp) {
      if (!unit.tempSoulIds) unit.tempSoulIds = [];
      unit.tempSoulIds.push(choice.id);
    } else {
      if (!unit.permanentSoulIds) unit.permanentSoulIds = [];
      unit.permanentSoulIds.push(choice.id);
    }
    choice.apply(unit);
    if (!silent) {
      if (unit.isPlayer) {
        Sound.play('promote');
        HUD.spawnPopup(unit.root.position, `${isTemp ? '⚡臨時魂選' : '魂選'}：${choice.name}`, isTemp ? '#00e5ff' : '#ffd54f');
        HUD.renderSkillBars();
      }
    }
    if (Game.isOnline && unit.isPlayer) MultiplayerManager.pushLocalState(true);
    if (HUD.rosterVisible) HUD.renderRoster();
  },

  pick(idx) {
    if (!this.activeChoices || !this.activeChoices[idx] || !Game.player) return;
    const choice = this.activeChoices[idx];
    const isTemp = !!(this.activeEntry && this.activeEntry.isTemp);
    this.pendingQueue.shift();
    this.applySoulToUnit(Game.player, choice, false, isTemp);
    this.activeChoices = null;
    this.activeEntry = null;
    this.showNext();
  },

  autoPickForAI(unit, isTemp = false) {
    const list = this.rollChoices(unit, 1);
    if (list.length > 0) this.applySoulToUnit(unit, list[0], true, isTemp);
  },

  // 人頭模式新回合：清除所有臨時魂選並從永久魂選重建單位屬性（確保 100% 精準無殘留）
  resetTempSoulsForNewRound(unit) {
    if (!unit) return;
    const permIds = [...(unit.permanentSoulIds || [])];
    // 清理該單位的青蛙召喚物與貓貓附身狀態
    for (let i = World.frogs.length - 1; i >= 0; i--) {
      if (World.frogs[i].owner === unit) {
        World.scene.remove(World.frogs[i].mesh);
        if (World.frogs[i].tagEl && World.frogs[i].tagEl.parentNode) {
          World.frogs[i].tagEl.parentNode.removeChild(World.frogs[i].tagEl);
        }
        World.frogs.splice(i, 1);
      }
    }
    unit.isCatAttached = false;
    unit.catHostId = null;
    unit.catAttachedByIds.clear();
    unit.selfCatRegen = 0;
    unit.tadpoleMomId = null;
    unit.tadpoleTimer = 0;
    unit.updateCatVisualState();

    // 重置基礎屬性與魂選欄位
    const baseChar = CHARACTERS.find(c => c.id === unit.charId) || CHARACTERS[0];
    unit.maxHp = baseChar.hp || 1000;
    unit.hp = unit.maxHp;
    unit.flatCdReduce = [0, 0, 0, 0];
    unit.maxCharges = [1, 1, 1, 1];
    unit.charges = [[1, 1, 1], [1, 1, 1], [1, 1, 1]];
    unit.cooldowns = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    unit.switchCharges = 1;
    unit.switchCd = 0;
    unit.speedMult = 1.0;
    unit.damageMult = 1.0;
    unit.damageTakenMult = 1.0;
    unit.dodgeChance = 0;
    unit.setScaleMult(1.0);
    unit.hasPushAura = false;
    unit.hasPullAura = false;
    unit.replaceS3Dash = false;
    unit.replaceS1 = null;
    unit.hasSleepSkill = false;
    unit.isSleeping = false;
    unit.syncSatellites(0);

    unit.pickedSoulIds = [];
    unit.pickedSouls = [];
    unit.permanentSoulIds = [];
    unit.tempSoulIds = [];

    // 依序重新套用永久魂選（排除跨回合不應自動觸發的瞬時綁定如小蝌蚪/魔法貓貓也可正常保留或跳過）
    for (const sid of permIds) {
      const def = SOUL_CHOICES.find(s => s.id === sid);
      if (def) {
        if (sid === 'magic_cat' || sid === 'tadpole_mom') {
          unit.pickedSoulIds.push(def.id);
          unit.pickedSouls.push(def.name);
          unit.permanentSoulIds.push(def.id);
        } else {
          this.applySoulToUnit(unit, def, true, false);
        }
      }
    }
    unit.hp = unit.maxHp;
    if (unit.isPlayer) HUD.renderSkillBars();
  }
};

/* =========================================================================
 * 特殊魂選執行期管理器：青蛙召喚物、小蝌蚪找媽媽、魔法貓貓
 * ========================================================================= */
const SoulRuntime = {
  findNearestOtherAlive(unit, excludeCatAttached = false) {
    let best = null, bestD = Infinity;
    for (const u of Game.units) {
      if (!u.alive || u.id === unit.id || u.isDummy) continue;
      if (excludeCatAttached && u.isCatAttached) continue;
      const d = unit.root.position.distanceTo(u.root.position);
      if (d < bestD) { bestD = d; best = u; }
    }
    return best;
  },

  findNearestTeammateAlive(unit, excludeCatAttached = true) {
    let best = null, bestD = Infinity;
    for (const u of Game.units) {
      if (!u.alive || u.id === unit.id || u.isDummy) continue;
      if (u.team !== unit.team) continue;
      if (excludeCatAttached && u.isCatAttached) continue;
      const d = unit.root.position.distanceTo(u.root.position);
      if (d < bestD) { bestD = d; best = u; }
    }
    return best;
  },

  bindTadpoleMom(unit) {
    const mom = this.findNearestOtherAlive(unit, true);
    if (!mom) {
      if (unit.isPlayer) UI.toast('場上沒有可綁定的對象');
      return;
    }
    unit.tadpoleMomId = mom.id;
    unit.tadpoleTimer = 180; // 3 分鐘
    HUD.spawnPopup(mom.root.position, `🐸 成為 ${unit.name} 的媽媽！`, '#80d8ff');
    if (unit.isPlayer) UI.toast(`已綁定 ${mom.name} 為媽媽（3分鐘互不攻擊）`);
  },

  attachMagicCat(unit) {
    // 2v2 / 自訂積分與人頭模式：改為附身在隊友身上
    const host = Game.isTeamMode()
      ? this.findNearestTeammateAlive(unit, true)
      : this.findNearestOtherAlive(unit, true);
    if (!host) {
      if (unit.isPlayer) UI.toast(Game.isTeamMode() ? '場上沒有存活的隊友可附身' : '場上沒有可附身的目標');
      return;
    }
    unit.isCatAttached = true;
    unit.catHostId = host.id;
    unit.catHealTick = 1.0;
    unit.isSleeping = false;
    unit.castLockTimer = 0;
    unit.dashTimer = 0;

    // 給予宿主雙 Buff
    host.catAttachedByIds.add(unit.id);
    host.damageMult *= 1.1;

    unit.updateCatVisualState();
    HUD.spawnPopup(host.root.position, `🐱 ${unit.name} 附身祝福！`, '#ff80ab');
    if (unit.isPlayer) UI.toast(`已附身於 ${host.name}！對方陣亡前你無法移動/攻擊但也完全無敵`);
  },

  detachMagicCat(catUnit, host) {
    if (!catUnit || !catUnit.isCatAttached) return;
    catUnit.isCatAttached = false;
    catUnit.catHostId = null;

    if (host) {
      // 宿主立刻失去雙 Buff
      if (host.catAttachedByIds.has(catUnit.id)) {
        host.catAttachedByIds.delete(catUnit.id);
        host.damageMult /= 1.1;
      }
      catUnit.root.position.copy(host.root.position);
      const dist = Math.hypot(catUnit.root.position.x, catUnit.root.position.z);
      const maxR = Game.arenaRadius - 1.5;
      if (dist > maxR) {
        catUnit.root.position.x = (catUnit.root.position.x / dist) * maxR;
        catUnit.root.position.z = (catUnit.root.position.z / dist) * maxR;
      }
    }

    // 恢復模型與行動
    catUnit.updateCatVisualState();

    // 貓貓本身永久獲得雙 Buff（+10 HP/s、傷害 ×1.1）
    catUnit.selfCatRegen += 10;
    catUnit.damageMult *= 1.1;

    // 隨機複製宿主身上的一個魂選（人頭模式為臨時一回合，積分模式與一般占點為永久）
    const isTempCopy = Game.isEliminationMode();
    let copiedName = null;
    if (host && host.pickedSoulIds && host.pickedSoulIds.length > 0) {
      const candidateIds = host.pickedSoulIds.filter(id => {
        if (id === 'magic_cat') return false;
        const def = SOUL_CHOICES.find(s => s.id === id);
        if (!def) return false;
        if (def.unique && catUnit.hasPickedSoul(id)) return false;
        return true;
      });
      if (candidateIds.length > 0) {
        const pickId = candidateIds[Math.floor(Math.random() * candidateIds.length)];
        const choice = SOUL_CHOICES.find(s => s.id === pickId);
        if (choice) {
          SoulSystem.applySoulToUnit(catUnit, choice, true, isTempCopy);
          copiedName = choice.name;
        }
      }
    }

    Sound.play('promote');
    const tempLabel = isTempCopy ? '(臨時1回合)' : '';
    HUD.spawnPopup(
      catUnit.root.position,
      copiedName ? `🐱 覺醒！複製【${copiedName}】${tempLabel}` : '🐱 貓貓覺醒！獲得雙Buff',
      '#ff80ab'
    );
    if (catUnit.isPlayer) {
      UI.toast(copiedName ? `宿主陣亡！你繼承了雙Buff並複製魂選：${copiedName}${tempLabel}` : '宿主陣亡！你繼承了雙Buff並恢復自由行動！');
      HUD.renderSkillBars();
    }
    if (Game.isOnline && catUnit.isPlayer) MultiplayerManager.pushLocalState(true);
  },

  onUnitDied(deadUnit) {
    if (!deadUnit) return;
    for (const u of Game.units) {
      if (u.isCatAttached && u.catHostId === deadUnit.id && !u.isRemote) {
        this.detachMagicCat(u, deadUnit);
      }
    }
  },

  spawnFrog(owner) {
    const mesh = ModelFactory.createFrogModel();
    const startPos = owner.root.position.clone().add(new THREE.Vector3(2.2, 0, 1.5));
    mesh.position.copy(startPos);
    World.scene.add(mesh);

    const tagEl = document.createElement('div');
    tagEl.className = 'world-tag';
    tagEl.style.color = '#76ff03';
    tagEl.textContent = `🐸 ${owner.name}的青蛙`;
    document.getElementById('world-overlay').appendChild(tagEl);

    World.frogs.push({
      owner,
      mesh,
      tagEl,
      targetId: null,
      lockTime: 0,
      atkCd: 0.4,
      hopPhase: Math.random() * Math.PI * 2,
      wanderPos: null,
      wanderTimer: 0
    });
  },

  update(dt) {
    // 1. 小蝌蚪找媽媽倒計時 & 自動失效檢查（含人頭模式防僵局：若場上已無任何可互攻敵對組則立即解除）
    const cutoff = Game.isTeamScoreMode() ? 150 : 300;
    const capAutoExpire = Game.modeConfig && Game.modeConfig.hasCapture && (Game.isOvertime || Game.matchTimeLeft <= cutoff);
    let elimDeadlock = false;
    if (Game.isEliminationMode()) {
      const blueAlive = Game.units.filter(x => x.alive && x.team === 'blue');
      const redAlive = Game.units.filter(x => x.alive && x.team === 'red');
      if (blueAlive.length > 0 && redAlive.length > 0) {
        let anyHostile = false;
        for (const b of blueAlive) {
          for (const r of redAlive) {
            if (Game.isHostile(b, r)) { anyHostile = true; break; }
          }
          if (anyHostile) break;
        }
        if (!anyHostile) elimDeadlock = true;
      }
    }
    for (const u of Game.units) {
      if (u.tadpoleMomId && u.tadpoleTimer > 0 && !u.isRemote) {
        u.tadpoleTimer -= dt;
        if (u.tadpoleTimer <= 0 || capAutoExpire || elimDeadlock) {
          u.tadpoleMomId = null;
          u.tadpoleTimer = 0;
          HUD.spawnPopup(u.root.position, '🫧 小蝌蚪長大了！', '#80d8ff');
          if (u.isPlayer || elimDeadlock) UI.toast('小蝌蚪找媽媽效果已結束，恢復互相攻擊！');
        }
      }

      // 2. 魔法貓貓附身跟隨與治療
      if (u.isCatAttached && u.alive) {
        const host = Game.units.find(x => x.id === u.catHostId);
        if (!host || !host.alive) {
          if (!u.isRemote) this.detachMagicCat(u, host);
        } else {
          u.root.position.copy(host.root.position);
          u.root.rotation.y = host.root.rotation.y;
          if (u.catMesh) {
            u.catMesh.position.set(0, 2.55 * host.scaleMult + Math.sin(performance.now() * 0.006) * 0.16, 0);
            u.catMesh.rotation.y += dt * 1.5;
          }
          if (!u.isRemote) {
            u.catHealTick -= dt;
            if (u.catHealTick <= 0) {
              u.catHealTick += 1.0;
              if (Game.isOnline && host.isRemote) {
                MultiplayerManager.sendEvent({ kind: 'heal', targetId: host.id, amount: 10, label: '🐱 +10' });
              } else {
                host.hp = Math.min(host.maxHp, host.hp + 10);
                HUD.spawnPopup(host.root.position, '🐱 +10', '#22ff88');
              }
            }
          }
        }
      }

      // 3. 貓貓覺醒後的自身常駐回血 (+10 HP/s)
      if (!u.isRemote && u.alive && u.selfCatRegen > 0) {
        u.selfCatRegenTick -= dt;
        if (u.selfCatRegenTick <= 0) {
          u.selfCatRegenTick += 1.0;
          if (u.hp < u.maxHp) {
            u.hp = Math.min(u.maxHp, u.hp + u.selfCatRegen);
            HUD.spawnPopup(u.root.position, `🐱 +${u.selfCatRegen}`, '#ff80ab');
          }
        }
      }
    }

    // 4. 更新召喚青蛙（卿卿我我）
    for (let i = World.frogs.length - 1; i >= 0; i--) {
      const frog = World.frogs[i];
      if (!frog.owner || !Game.units.includes(frog.owner)) {
        World.scene.remove(frog.mesh);
        if (frog.tagEl && frog.tagEl.parentNode) frog.tagEl.parentNode.removeChild(frog.tagEl);
        World.frogs.splice(i, 1);
        continue;
      }

      // 找出所有除召喚者之外的可攻擊目標
      const validTargets = Game.units.filter(u =>
        u.alive &&
        u.id !== frog.owner.id &&
        !u.isCatAttached &&
        Game.isHostile(frog.owner, u)
      );

      let target = validTargets.find(u => u.id === frog.targetId) || null;
      if (target) {
        frog.lockTime += dt;
        if (frog.lockTime >= 3.0) {
          // 索敵超過 3s 換人；若無其他合適目標則繼續鎖此人
          const others = validTargets.filter(u => u.id !== target.id);
          if (others.length > 0) {
            others.sort((a, b) =>
              frog.mesh.position.distanceTo(a.root.position) - frog.mesh.position.distanceTo(b.root.position)
            );
            target = others[0];
            frog.targetId = target.id;
          }
          frog.lockTime = 0;
        }
      } else {
        frog.lockTime = 0;
        if (validTargets.length > 0) {
          validTargets.sort((a, b) =>
            frog.mesh.position.distanceTo(a.root.position) - frog.mesh.position.distanceTo(b.root.position)
          );
          target = validTargets[0];
          frog.targetId = target.id;
        } else {
          frog.targetId = null;
        }
      }

      frog.atkCd = Math.max(0, frog.atkCd - dt);
      frog.hopPhase += dt * 9;

      if (target) {
        const diff = new THREE.Vector3().subVectors(target.root.position, frog.mesh.position);
        diff.y = 0;
        const dist = diff.length();
        if (dist > 0.05) {
          diff.normalize();
          frog.mesh.rotation.y = Math.atan2(diff.x, diff.z);
        }
        if (dist > 1.85) {
          frog.mesh.position.addScaledVector(diff, 7.6 * dt);
          frog.mesh.position.y = Math.abs(Math.sin(frog.hopPhase)) * 0.55;
        } else {
          frog.mesh.position.y = Math.abs(Math.sin(frog.hopPhase * 0.6)) * 0.25;
          if (frog.atkCd <= 0) {
            frog.atkCd = 1.0;
            const dmg = Math.round(25 * frog.owner.damageMult);
            target.takeDamage(dmg, false, `🐸 -${dmg}`, frog.owner);
            Sound.play('shot');
          }
        }
      } else {
        // 場上無目標時和平遊蕩
        frog.wanderTimer -= dt;
        if (!frog.wanderPos || frog.wanderTimer <= 0 || frog.mesh.position.distanceTo(frog.wanderPos) < 1.2) {
          const a = Math.random() * Math.PI * 2;
          const r = 4 + Math.random() * (Game.arenaRadius - 8);
          frog.wanderPos = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
          frog.wanderTimer = 2.5 + Math.random() * 2.0;
        }
        const toW = new THREE.Vector3().subVectors(frog.wanderPos, frog.mesh.position);
        toW.y = 0;
        if (toW.length() > 0.1) {
          toW.normalize();
          frog.mesh.position.addScaledVector(toW, 5.2 * dt);
          frog.mesh.rotation.y = Math.atan2(toW.x, toW.z);
          frog.mesh.position.y = Math.abs(Math.sin(frog.hopPhase)) * 0.4;
        }
      }

      // 場地邊界限制
      const fd = Math.hypot(frog.mesh.position.x, frog.mesh.position.z);
      const maxR = Game.arenaRadius - 1.5;
      if (fd > maxR) {
        frog.mesh.position.x = (frog.mesh.position.x / fd) * maxR;
        frog.mesh.position.z = (frog.mesh.position.z / fd) * maxR;
      }

      // 更新標籤投影
      const tp = frog.mesh.position.clone();
      tp.y += 1.65;
      tp.project(World.camera);
      if (tp.z <= 1) {
        frog.tagEl.style.opacity = '1';
        frog.tagEl.style.left = `${(tp.x * 0.5 + 0.5) * window.innerWidth}px`;
        frog.tagEl.style.top = `${(-tp.y * 0.5 + 0.5) * window.innerHeight}px`;
      } else {
        frog.tagEl.style.opacity = '0';
      }
    }
  }
};
