/* =========================================================================
 * 1. 核心常數、模組化模式清單 (GAME_MODES) 與角色清單 (CHARACTERS)
 * ========================================================================= */
const BASE_ARENA_RADIUS = 36;
const BASE_SPEED = 8.0;     // 正常移速 8.0；50% 減速後為 4.0
const METEOR_RADIUS = 6.0;  // 隕星半徑 6.0
const METEOR_DELAY = 1.15;  // 正常 1.15s 可跑 9.2 > 6.0；50% 減速僅跑 4.6 < 4.9（必中）

const GAME_MODES = [
  {
    id: 'normal',
    name: '普通模式',
    tag: '經典競技場',
    desc: '標準 1 倍場地（半徑 36）正常 PvP / 人機對決，率先清空對手血量獲勝。',
    mapScale: 1,
    hasCapture: false,
    hasLeveling: false,
    hasRespawn: false
  },
  {
    id: 'capture',
    name: '占點模式',
    tag: '2倍地圖 · 自由混戰 · 升級魂選',
    desc: '地圖擴大 2 倍（自由混戰 FFA），固定復活點、高分點搶佔、殺敵升 1 級（每升 2 級觸發三選一魂選，滿級 20）、10 分鐘限時 + 1 分鐘加時，先達 100 分獲勝！',
    mapScale: 2,
    hasCapture: true,
    hasLeveling: true,
    hasRespawn: true,
    winScore: 100,
    durationSec: 600,
    overtimeSec: 60
  },
  {
    id: 'mode_2v2',
    name: '2v2 模式',
    tag: '藍紅雙人組隊 · 積分 / 人頭',
    desc: '經典 2v2 團隊對決（支援添加人機）！可選擇【積分模式】（1.5 倍地圖搶中央大高分點、250 分、5 分鐘 + 30s 無上限加時）或【人頭模式】（回合團滅先奪 10 分、回合永久魂選 + 中央超載臨時魂選）。',
    mapScale: 1.5,
    isTeamMode: true,
    hasCapture: true,
    hasLeveling: true,
    hasRespawn: true,
    winScore: 250,
    durationSec: 300,
    overtimeSec: 30
  },
  {
    id: 'custom',
    name: '自訂房間',
    tag: '自由選紅藍方 · 1v1 ~ 4v4',
    desc: '沿用 2v2 的積分模式與人頭模式，可自由選擇加入紅方或藍方，並自訂紅藍雙方各 1~4 人（最多 8 人，單機與聯機皆可加入人機）！',
    mapScale: 1.5,
    isTeamMode: true,
    isCustom: true,
    hasCapture: true,
    hasLeveling: true,
    hasRespawn: true,
    winScore: 250,
    durationSec: 300,
    overtimeSec: 30
  }
];

const CHARACTERS = [
  {
    id: 'chariot',
    name: '車',
    avatar: '車',
    role: '三形態切換 / 升變龍王',
    hp: 1000,
    unlocked: true,
    passiveShort: '被動【三形態】：按 C 切換中車/國車/日飛車（各自獨立冷卻）；飛車累計 5 中、隕星累計 3 中升變龍王。',
    summary: '初始為中國象棋「車」，按 C 鍵依【中國象棋(車) → 國際象棋(車) → 日本將棋(飛車)】循環切換（5s 冷卻）。三形態 1/2/3 技能各自獨立冷卻。',
    switchSkill: {
      name: '換形態',
      key: 'C',
      icon: '🔄',
      cd: 5,
      desc: '依序在【中國象棋(車) → 國際象棋(車) → 日本將棋(飛車)】之間循環切換，冷卻 5s。'
    },
    forms: [
      {
        id: 0,
        name: '中國象棋·車',
        shortName: '中象·車',
        skills: [
          { name: '將軍', key: 'Q', icon: '將', cd: 20, desc: '需目標在視野內，脫手必中鎖定目標，控制（眩暈）對方 1s，頭頂彈出金色「將軍」光印。冷卻 20s。' },
          { name: '霸王車', key: 'E', icon: '🛡️', cd: 10, desc: '套上金紅護盾持續 3s，免疫對方下一次（一個頻率）的攻擊與控制。冷卻 10s。' },
          { name: '一車子寒', key: 'R', icon: '❄️', cd: 8, desc: '需目標在視野內，直接必中鎖定目標，冰藍寒氣環繞，降低對方 10% 移速，持續 5s。冷卻 8s。' }
        ]
      },
      {
        id: 1,
        name: '國際象棋·車',
        shortName: '國象·車',
        skills: [
          { name: '王車移位', key: 'Q', icon: '⚡', cd: 3, desc: '僅限目標在視野內時可施放，瞬間與鎖定目標互換位置，產生雙色傳送光柱與連線特效。冷卻 3s。' },
          { name: '皇后支援', key: 'E', icon: '♛', cd: 10, desc: '需目標在視野內，鎖定施放瞬間目標所在位置（不帶後續追蹤），召喚皇后與相虛影從八方快速發射 12 發非必中攻擊，每發 50 傷害（最多 12 下）。施法約 1.4s 內無法移動且腳下展開金色施法法陣。冷卻 10s。' },
          { name: '橫豎移動', key: 'R', icon: '💨', cd: 2, desc: '向當前搖杆或 WASD 輸入方向快速衝刺一段距離（無輸入則向面朝方向衝刺），帶白色殘影。冷卻 2s。' }
        ]
      },
      {
        id: 2,
        name: '日本將棋·飛車',
        shortName: '將棋·飛車',
        skills: [
          { name: '飛車', promotedName: '龍王', key: 'Q', icon: '飛', cd: 1, desc: '冷卻 1s。朝視野內鎖定目標（若無則朝面朝方向）丟出一輛將棋車（50 傷害）。累計命中敵人 5 次升變為「龍王」：傷害 +50（變為 100），且飛到盡頭時炸開向八方射出四散飛車（每發 25 傷害）。未命中不歸零。' },
          { name: '隕星龍騎士：車銀優', shortLabel: '車銀優', promotedName: '龍王·隕星', key: 'E', icon: '☄️', cd: 8, desc: '冷卻 8s。需目標在視野內，TP 到目標身後 1.1 單位，天降隕星車砸向 TP 後自己所在位置（半徑 6.0，下落 1.15s，對敵 200 傷，打中自己扣 100 血）。正常移速可輕鬆躲開，50% 減速必中！累計命中敵人 3 次升變為「龍王」：不再 TP，直接從對方頭頂砸下。' },
          { name: '車墓：龍舞', shortLabel: '車墓龍舞', key: 'R', icon: '🐉', cd: 15, desc: '冷卻 15s。需目標在視野內，召喚 3D 發光巨龍環繞鎖定目標盤旋飛舞 5s，期間目標被減速 50%（配合 2 技能必中）。' }
        ]
      }
    ]
  },
  {
    id: 'rat',
    name: '老鼠',
    avatar: '🐭',
    role: '資源工事 / 隱身致盲',
    hp: 1000,
    unlocked: true,
    passiveShort: '被動【資源】：撿取木頭/石頭/鐵礦/超載點存入資源（超載不觸發效果），非老鼠觸碰資源可摧毀。',
    summary: '地圖會隨機刷新木頭、石頭、鐵礦（其他玩家觸碰可摧毀），老鼠拾取資源與超載點（不觸發超載效果）後可透過「mindustry」按優先級建造五種工事，並擅長致盲、隱身與吸血近戰。',
    switchSkill: {
      name: '吸血刀',
      key: 'C',
      icon: '🩸',
      cd: 3,
      desc: '向前方半圓揮擊，擊中的敵人扣 300 血；只要砍中人即回復 125 血，且每砍中 1 人額外回復 100 血，冷卻 3s。'
    },
    forms: [
      {
        id: 0,
        name: '老鼠·工事特化',
        shortName: '老鼠',
        skills: [
          { name: '吹箭', key: 'Q', icon: '🎯', cd: 1.5, desc: '吹出一發高速非必中毒箭，造成 200 傷害並附帶 1s 致盲（使鎖定技能失效），冷卻 1.5s。' },
          { name: 'mindustry', key: 'E', icon: '🏗️', cd: 5, desc: '消耗被動資源按優先級建造：2超載→隱形地雷(500傷/50血，僅老鼠可見，敵踩引爆，可被AoE打中不可鎖定) > 1木1石1鐵→炮塔(2s自動射150傷略慢於飛車/100血) > 1石1鐵→排斥器(反彈飛行物每次-50血，近戰扣同傷害/200血) > 1木1石→城牆(阻擋飛行物/300血) > 1木1鐵→緩衝門(減速周圍所有人含老鼠×0.8/150血)。冷卻 5s。' },
          { name: '陰險', key: 'R', icon: '🫥', cd: 10, desc: '被動：原地不動 3s 隱身（靠近才顯形，可被 AoE 擊中但不可鎖定）。主動：隱身 3s，冷卻 10s。本局最多使用 3 次，次數用完被動也消失。' }
        ]
      }
    ]
  },
  {
    id: 'yakiniku',
    name: '燒肉',
    avatar: '🥩',
    role: '雙條成長 / 聲波衝鋒',
    hp: 1000,
    unlocked: true,
    passiveShort: '被動【焼肉が好き】：擁有飽食度與美味度雙條（初始 0），擊殺 +10飽/+5味、拾取超載點 +5飽/+2味。',
    summary: '擁有飽食度與美味度雙條，透過進食、擊殺與超載點累積，強化長按「聲波」的範圍與傷害；兼具「獵殺者之力」爆發與「賽馬娘」高速衝鋒撞飛與干勁切換。',
    switchSkill: {
      name: '賽馬娘',
      key: 'C',
      icon: '🏇',
      cd: 18,
      desc: '被動1雙排：周圍有「意粉」時移速×1.5。被動2干勁：每 20s 隨機抽取絕好調(速×1.2/傷×1.1)、普通、絕不調(速×0.8/傷×0.9)。主動：蓄力減速 1.5s 後進入 5s 3倍速不可停衝刺（免疫減速、轉向困難），撞飛敵人扣 300 血；撞牆停下自扣 300 血。血量<300 時觸發「最後衝刺」：加速多 2s 且撞牆必留 1 血。冷卻 18s。'
    },
    forms: [
      {
        id: 0,
        name: '燒肉·炭火炙烤',
        shortName: '燒肉',
        skills: [
          { name: 'Yakiniku', key: 'Q', icon: '🥩', cd: 8, desc: '吃一口燒肉回復 10% 血量，並提升 20 飽食度與 10 美味度。冷卻 8s。' },
          { name: '聲波', key: 'E', icon: '🔊', cd: 0, desc: '長按持續以自己為圓心發出聲波，施法時移速×0.5，傷害由近到遠遞減；最近距離每 0.1s 傷害依當前移速決定（原速度為 15）。飽食度增加距離、美味度增加傷害（最高各+100%），每秒消耗 2 飽食度與 2 美味度。' },
          { name: '「獵殺者」之力', shortLabel: '獵殺者', key: 'R', icon: '🔥', cd: 15, desc: '5s 內獲得移速×2、傷害×1.67；結束後進入 3s 虛弱（傷害×0.67）。冷卻 15s。' }
        ]
      }
    ]
  },
  {
    id: 'pasta',
    name: '意粉',
    avatar: '🍝',
    role: '高閃避 / 高達評分',
    hp: 1000,
    unlocked: true,
    passiveShort: '被動【靈動身法】：基礎閃避率 +30%。',
    summary: '天生自帶 +30% 閃避率，能駕駛 800 血免控高達發射雷射、開啟超高閃避、用意粉纏繞引爆敵人，並透過賽馬娘 2 號抽取 S~D 三維評分。',
    switchSkill: {
      name: '賽馬娘2號',
      key: 'C',
      icon: '🎰',
      cd: 10,
      desc: '被動1雙排：周圍有「燒肉」時移速×1.5。主動：抽取攻擊、血量上限、移速三項 S/A/B/C/D 評分（S 機率較低：傷×2、血上限+500、速×1.5），持續 10s 並顯示在血條左側（如 SBA）；若三項評分全 ≥ B，立刻向周圍發射 500 傷害衝擊波。冷卻 10s。'
    },
    forms: [
      {
        id: 0,
        name: '意粉·極致閃避',
        shortName: '意粉',
        skills: [
          { name: '高達', key: 'Q', icon: '🤖', cd: 60, desc: '召喚 800 血高達包覆自身 16s（先扣高達血量），體型×1.8、移速×0.85、免疫控制與減速，每 2s 對周圍敵人發射 175 傷害雷射炮。冷卻 60s。' },
          { name: '超高閃避', key: 'E', icon: '💨', cd: 15, desc: '持續 5s 獲得額外 +50% 閃避率（搭配被動可達 80%）。冷卻 15s。' },
          { name: '意粉', key: 'R', icon: '🍝', cd: 3, desc: '鎖定技能：讓目標被意粉纏繞 3s，期間移速×0.95 且每秒扣 50 血，3s 後爆炸造成 200 傷害；若鎖定到同為「意粉」的對手，則直接造成 300 傷害。冷卻 3s。' }
        ]
      }
    ]
  },
  {
    id: 'hypnos',
    name: '修普諾斯',
    avatar: '🪽',
    role: '催眠控場 / 爆發續航',
    hp: 1000,
    unlocked: true,
    passiveShort: '被動【睡神之翼】：頭頂兩側擁有一對白色羽毛小翅膀；置身於自己的催眠霧中會自動隱身，叫醒昏睡敵人的一擊造成雙倍傷害。',
    summary: '掌管睡眠與夢境的修普諾斯：可在腳下釋放 8s 紫色催眠霧隱身並令敵人昏睡 3s（同一團霧每人僅昏睡一次，驚醒那下雙倍傷害）；開啟「網癮少年」通宵爆發但會自扣血並觸發防沉迷；危急時呼叫諾登守護無敵回血；並以 4 連發魂之巨矢進行遠程收割。',
    switchSkill: {
      name: '魂之巨矢連射',
      shortLabel: '魂之巨矢',
      key: 'C',
      icon: '🔮',
      cd: 3,
      desc: '朝鎖定目標或面朝方向連續發射 4 發非必中魂球，每發造成 100 傷害。冷卻 3s。'
    },
    forms: [
      {
        id: 0,
        name: '修普諾斯·眠神',
        shortName: '修普諾斯',
        skills: [
          { name: '催眠霧', key: 'Q', icon: '🌫️', cd: 15, desc: '在腳下釋放持續 8s 的紫色霧氣，自己在霧內會隱身；敵人在霧內待滿 1s 會昏睡 3s（同一團霧每人僅觸發一次），受擊立刻醒來且該次攻擊傷害×2。冷卻 15s。' },
          { name: '網癮少年', key: 'E', icon: '🎮', cd: 30, desc: '進入 6s「通宵開黑」：傷害×1.8、除 2 技能外其餘技能新進冷卻×0.5、移速×1.3，但每秒自扣 75 血；結束後立刻進入 2s「防沉迷」（無法放技能、移速×0.65）。冷卻 30s。' },
          { name: '呼叫諾登', key: 'R', icon: '💖', cd: 20, desc: '呼叫諾登在身旁守護回血（期間不受傷害），回復量隨使用次數遞減（500 / 400 / 300 / 200 / 100）。冷卻 20s。' }
        ]
      }
    ]
  },
  {
    id: 'phoebe',
    name: '菲比啾比',
    avatar: '🎩',
    role: '帽子疊層 / 激光爆發',
    hp: 1000,
    unlocked: true,
    passiveShort: '被動【帽子疊層】：1 技能丟出的帽子會疊加在敵人頭頂，開啟 4 技能激光時每頂帽子令激光傷害×1.1（結束後僅清除受擊者帽子）。',
    summary: '頭戴寬簷白帽的可愛聖職少女菲比啾比：可用 1s 冷卻的帽子不斷疊層、滾出鋼卷擊退敵人、封鎖敵方走位 1s，並釋放持續 10s 的聖光激光引爆頭頂帽子倍率！',
    switchSkill: {
      name: '激光',
      shortLabel: '激光',
      key: 'C',
      icon: '✨',
      cd: 30,
      desc: '朝目標方向持續發射 10s 激光（期間無法轉向，再按技能可提前取消）：每 0.1s 造成 20 傷害，對方每有 1 頂帽子傷害×1.1；激光結束後清除受擊敵人的帽子（未受擊不清除）。冷卻 30s。'
    },
    forms: [
      {
        id: 0,
        name: '菲比啾比·聖光',
        shortName: '菲比啾比',
        skills: [
          { name: '帽子', key: 'Q', icon: '🎩', cd: 1, desc: '丟出一頂與炮塔同速的帽子，命中造成 50 傷害並疊加在對方頭頂（無限疊層，強化激光傷害）。冷卻 1s。' },
          { name: '鋼卷', key: 'E', icon: '⚙️', cd: 10, desc: '向前滾出一個沉重鋼卷，撞到敵人造成 300 傷害並擊退。冷卻 10s。' },
          { name: '封鎖', key: 'R', icon: '🔒', cd: 30, desc: '鎖定技能：讓目標停止移動 1s。冷卻 30s。' }
        ]
      }
    ]
  }
];

/* =========================================================================
 * 2. Web Audio API 合成音效與 126 BPM 賽博國風戰鬥音樂 (BGM)
 * ========================================================================= */
const Sound = {
  ctx: null,
  getCtx(ignoreSfxFlag = false) {
    if (!ignoreSfxFlag && !Settings.data.sfx) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  play(type) {
    try {
      const ctx = this.getCtx(false);
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const env = (v0, dur) => {
        gain.gain.setValueAtTime(v0, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      };

      if (type === 'stun') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(95, now + 0.25);
        env(0.14, 0.26);
      } else if (type === 'shield') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.2);
        env(0.13, 0.22);
      } else if (type === 'block') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(960, now);
        osc.frequency.exponentialRampToValueAtTime(1540, now + 0.14);
        env(0.15, 0.16);
      } else if (type === 'ice') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1250, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.2);
        env(0.12, 0.22);
      } else if (type === 'swap') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(1020, now + 0.16);
        env(0.14, 0.18);
      } else if (type === 'shot') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(780, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.08);
        env(0.05, 0.09);
      } else if (type === 'dash') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.12);
        env(0.12, 0.14);
      } else if (type === 'boom') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.34);
        env(0.2, 0.36);
      } else if (type === 'dragon') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.18);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.4);
        env(0.13, 0.42);
      } else if (type === 'promote') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(660, now + 0.09);
        osc.frequency.setValueAtTime(880, now + 0.18);
        osc.frequency.setValueAtTime(1320, now + 0.27);
        env(0.17, 0.42);
      } else if (type === 'form') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.setValueAtTime(620, now + 0.08);
        env(0.11, 0.2);
      }
    } catch (e) { /* 忽略音訊解鎖前錯誤 */ }
  }
};

const BGM = {
  timer: null,
  step: 0,
  playing: false,
  melody: [587.33, 0, 659.25, 739.99, 880, 0, 739.99, 659.25, 587.33, 880, 987.77, 880, 739.99, 0, 659.25, 0],
  bass: [146.83, 146.83, 0, 146.83, 110.0, 110.0, 0, 110.0, 123.47, 123.47, 0, 123.47, 164.81, 0, 146.83, 0],

  start() {
    if (this.playing || !Settings.data.bgm) return;
    const ctx = Sound.getCtx(true);
    if (!ctx) return;
    this.playing = true;
    this.step = 0;
    const stepMs = (60 / 126 / 2) * 1000;
    this.timer = setInterval(() => this.tick(), stepMs);
  },

  stop() {
    this.playing = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },

  tick() {
    if (!this.playing || !Settings.data.bgm) { this.stop(); return; }
    const ctx = Sound.getCtx(true);
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const idx = this.step % 16;

    if (idx % 2 === 0) {
      const kOsc = ctx.createOscillator();
      const kGain = ctx.createGain();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(125, now);
      kOsc.frequency.exponentialRampToValueAtTime(38, now + 0.11);
      kGain.gain.setValueAtTime(0.08, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      kOsc.connect(kGain);
      kGain.connect(ctx.destination);
      kOsc.start(now);
      kOsc.stop(now + 0.14);
    }

    const bFreq = this.bass[idx];
    if (bFreq > 0) {
      const bOsc = ctx.createOscillator();
      const bGain = ctx.createGain();
      bOsc.type = 'sawtooth';
      bOsc.frequency.setValueAtTime(bFreq, now);
      bGain.gain.setValueAtTime(0.032, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      bOsc.connect(bGain);
      bGain.connect(ctx.destination);
      bOsc.start(now);
      bOsc.stop(now + 0.19);
    }

    const mFreq = this.melody[idx];
    if (mFreq > 0) {
      const mOsc = ctx.createOscillator();
      const mGain = ctx.createGain();
      mOsc.type = 'triangle';
      mOsc.frequency.setValueAtTime(mFreq, now);
      mGain.gain.setValueAtTime(0.042, now);
      mGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      mOsc.connect(mGain);
      mGain.connect(ctx.destination);
      mOsc.start(now);
      mOsc.stop(now + 0.23);
    }

    this.step++;
  }
};

/* =========================================================================
 * 3. 設置管理
 * ========================================================================= */
const Settings = {
  data: {
    sfx: true,
    bgm: true,
    pcVirtual: false,
    skillScale: 1,
    quality: 'high',
    cameraRotate: false,
    antiMotionSickness: false
  },
  isTouchDevice() {
    return ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  },
  shouldShowMobileControls() {
    return this.isTouchDevice() || this.data.pcVirtual || window.innerWidth <= 800;
  },
  set(k, v) {
    this.data[k] = v;
    if (k === 'bgm') {
      if (v && Game.running) BGM.start();
      else BGM.stop();
    }
    this.apply();
  },
  apply() {
    document.documentElement.style.setProperty('--skill-scale', this.data.skillScale);
    document.getElementById('set-scale-val').textContent = Math.round(this.data.skillScale * 100) + '%';
    document.getElementById('set-scale-slider').value = this.data.skillScale;

    const seg = (id, on) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('active', on);
    };
    seg('set-sfx-on', this.data.sfx);
    seg('set-sfx-off', !this.data.sfx);
    seg('set-bgm-on', this.data.bgm);
    seg('set-bgm-off', !this.data.bgm);
    seg('set-pcjoy-off', !this.data.pcVirtual);
    seg('set-pcjoy-on', this.data.pcVirtual);
    seg('set-gfx-high', this.data.quality === 'high');
    seg('set-gfx-low', this.data.quality === 'low');
    seg('set-camrot-off', !this.data.cameraRotate);
    seg('set-camrot-on', this.data.cameraRotate);
    seg('set-anti3d-off', !this.data.antiMotionSickness);
    seg('set-anti3d-on', this.data.antiMotionSickness);

    if (World.renderer) {
      World.renderer.setPixelRatio(this.data.quality === 'high' ? Math.min(window.devicePixelRatio, 2) : 1);
    }
    if (World.particles) World.particles.visible = (this.data.quality === 'high');
    HUD.updateControlVisibility();
  }
};

/* =========================================================================
 * 4. 3D 場景與綠碼半圓穹頂
 * ========================================================================= */
const World = {
  scene: null,
  camera: null,
  renderer: null,
  raycaster: new THREE.Raycaster(),
  arenaGroup: null,
  domeCanvas: null,
  domeCtx: null,
  domeTexture: null,
  domeDrops: [],
  domeTick: 0,
  particles: null,
  lockRing: null,
  vfxList: [],
  projectiles: [],
  meteors: [],
  overloadNodes: [],
  capturePoints: [],
  spawnMarkers: [],
  frogs: [],
  shakeTimer: 0,
  shakeIntensity: 0,

  init() {
    const wrap = document.getElementById('canvas-wrap');
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x020905);
    this.scene.fog = new THREE.FogExp2(0x020b06, 0.0085);

    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, 500);
    this.camera.position.set(0, 26, 28);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    wrap.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.HemisphereLight(0x70ffbb, 0x091810, 0.92));
    const dir = new THREE.DirectionalLight(0xe4fff0, 1.05);
    dir.position.set(22, 42, 24);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.left = -50;
    dir.shadow.camera.right = 50;
    dir.shadow.camera.top = 50;
    dir.shadow.camera.bottom = -50;
    this.scene.add(dir);

    const glow = new THREE.PointLight(0x00ff77, 1.25, 120);
    glow.position.set(0, 18, 0);
    this.scene.add(glow);

    this.arenaGroup = new THREE.Group();
    this.scene.add(this.arenaGroup);

    this.buildFloor();
    this.buildCodeDome();
    this.buildParticles();

    this.lockRing = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 1.9, 32),
      new THREE.MeshBasicMaterial({ color: 0xff2a44, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    this.lockRing.rotation.x = -Math.PI / 2;
    this.lockRing.position.y = 0.08;
    this.lockRing.visible = false;
    this.scene.add(this.lockRing);

    this.renderer.domElement.addEventListener('pointerdown', e => this.onCanvasClick(e));
    window.addEventListener('resize', () => this.onResize());
  },

  buildFloor() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#06130c';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(34, 255, 136, 0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(34, 255, 136, 0.44)';
    ctx.lineWidth = 3;
    [85, 170, 248].forEach(r => {
      ctx.beginPath(); ctx.arc(256, 256, r, 0, Math.PI * 2); ctx.stroke();
    });

    const floorTex = new THREE.CanvasTexture(c);
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(BASE_ARENA_RADIUS, BASE_ARENA_RADIUS + 1.5, 1.4, 72),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55, metalness: 0.35 })
    );
    floor.position.y = -0.7;
    floor.receiveShadow = true;
    this.arenaGroup.add(floor);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(BASE_ARENA_RADIUS, 0.34, 12, 84),
      new THREE.MeshBasicMaterial({ color: 0x22ff88 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.16;
    this.arenaGroup.add(ring);

    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(BASE_ARENA_RADIUS, BASE_ARENA_RADIUS, 2.6, 72, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x00ff77, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
    );
    wall.position.y = 1.3;
    this.arenaGroup.add(wall);
  },

  buildCodeDome() {
    this.domeCanvas = document.createElement('canvas');
    this.domeCanvas.width = 512;
    this.domeCanvas.height = 256;
    this.domeCtx = this.domeCanvas.getContext('2d');
    this.domeCtx.fillStyle = '#010d06';
    this.domeCtx.fillRect(0, 0, 512, 256);

    this.domeDrops = Array.from({ length: 32 }, () => Math.floor(Math.random() * 18));
    this.domeTexture = new THREE.CanvasTexture(this.domeCanvas);
    this.domeTexture.wrapS = THREE.RepeatWrapping;
    this.domeTexture.wrapT = THREE.RepeatWrapping;
    this.domeTexture.repeat.set(4, 1);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(BASE_ARENA_RADIUS + 3.5, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshBasicMaterial({ map: this.domeTexture, side: THREE.BackSide, transparent: true, opacity: 0.88 })
    );
    dome.position.y = -0.5;
    this.arenaGroup.add(dome);
  },

  updateCodeDome(dt) {
    this.domeTick += dt;
    if (this.domeTick < 0.06) return;
    this.domeTick = 0;

    const ctx = this.domeCtx;
    ctx.fillStyle = 'rgba(1, 13, 6, 0.22)';
    ctx.fillRect(0, 0, 512, 256);
    ctx.font = 'bold 14px monospace';
    const chars = '0123456789ABCDEF車飛龍王將軍';
    const colW = 512 / this.domeDrops.length;

    for (let i = 0; i < this.domeDrops.length; i++) {
      const ch = chars[Math.floor(Math.random() * chars.length)];
      const y = this.domeDrops[i] * 16;
      ctx.fillStyle = Math.random() > 0.8 ? '#c8ffe0' : '#18ff7a';
      ctx.fillText(ch, i * colW + 2, y);
      this.domeDrops[i] = (y > 256 && Math.random() > 0.92) ? 0 : this.domeDrops[i] + 1;
    }
    this.domeTexture.needsUpdate = true;
  },

  buildParticles() {
    const count = 200;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = BASE_ARENA_RADIUS * (0.4 + Math.random() * 0.58);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = 1 + Math.random() * 20;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.particles = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x33ff99, size: 0.4, transparent: true, opacity: 0.72 }));
    this.arenaGroup.add(this.particles);
  },

  setArenaScale(scale) {
    if (!this.arenaGroup) return;
    this.arenaGroup.scale.set(scale, Math.min(scale, 2.5), scale);
    if (this.scene && this.scene.fog) {
      this.scene.fog.density = scale > 1 ? 0.004 : 0.0085;
    }
  },

  addShake(intensity = 0.45, duration = 0.16) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  },

  onCanvasClick(e) {
    if (!Game.running || !Game.player) return;
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const enemies = Game.units.filter(u => Game.isHostile(Game.player, u) && Skills.isTargetInView(Game.player, u));
    for (const en of enemies) {
      const hits = this.raycaster.intersectObject(en.root, true);
      if (hits.length > 0) {
        Game.lockedTarget = en;
        UI.toast(`已鎖定目標：${en.name}`);
        break;
      }
    }
  },

  onResize() {
    if (!this.camera || !this.renderer) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    HUD.updateControlVisibility();
  },

  addVfx(mesh, duration, updateFn) {
    this.scene.add(mesh);
    this.vfxList.push({ mesh, life: duration, maxLife: duration, updateFn });
  },

  updateVfx(dt) {
    for (let i = this.vfxList.length - 1; i >= 0; i--) {
      const v = this.vfxList[i];
      v.life -= dt;
      const p = 1 - Math.max(0, v.life) / v.maxLife;
      if (v.updateFn) v.updateFn(v.mesh, p, dt);
      if (v.life <= 0) {
        this.scene.remove(v.mesh);
        v.mesh.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
            else obj.material.dispose();
          }
        });
        this.vfxList.splice(i, 1);
      }
    }
  },

  clearTransient() {
    this.vfxList.forEach(v => this.scene.remove(v.mesh));
    this.vfxList = [];
    this.projectiles.forEach(p => this.scene.remove(p.mesh));
    this.projectiles = [];
    this.meteors.forEach(m => {
      this.scene.remove(m.ringGroup);
      this.scene.remove(m.meteorMesh);
    });
    this.meteors = [];
    this.overloadNodes.forEach(n => {
      this.scene.remove(n.group);
      if (n.tagEl && n.tagEl.parentNode) n.tagEl.parentNode.removeChild(n.tagEl);
    });
    this.overloadNodes = [];
    this.capturePoints.forEach(cp => {
      this.scene.remove(cp.group);
      if (cp.tagEl && cp.tagEl.parentNode) cp.tagEl.parentNode.removeChild(cp.tagEl);
    });
    this.capturePoints = [];
    this.spawnMarkers.forEach(m => this.scene.remove(m));
    this.spawnMarkers = [];
    this.frogs.forEach(f => {
      this.scene.remove(f.mesh);
      if (f.tagEl && f.tagEl.parentNode) f.tagEl.parentNode.removeChild(f.tagEl);
    });
    this.frogs = [];
    if (typeof ResourceNodes !== 'undefined') ResourceNodes.clear();
    if (typeof Structures !== 'undefined') Structures.clear();
    if (typeof HypnosFogs !== 'undefined') HypnosFogs.clear();
    if (this.lockRing) this.lockRing.visible = false;
  }
};

/* =========================================================================
 * 5. 3D 程式化模型工廠（棋子 + 青蛙 + 魔法貓貓 + 衛星）
 * ========================================================================= */
const ModelFactory = {
  makeDiscTexture(text, bg, ringColor, textColor) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(128, 128, 108, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(128, 128, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 136px "KaiTi", "DFKai-SB", "Microsoft JhengHei", serif';
    ctx.fillText(text, 128, 134);
    return new THREE.CanvasTexture(c);
  },

  makeShogiTexture(topChar, botChar, promoted) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = promoted ? '#3d0c08' : '#e5c185';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = promoted ? '#ffd54f' : '#8c5a2b';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 220, 220);
    ctx.fillStyle = promoted ? '#ff3d3d' : '#181410';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 88px "KaiTi", "DFKai-SB", "Microsoft JhengHei", serif';
    ctx.fillText(topChar, 128, 88);
    ctx.fillText(botChar, 128, 178);
    return new THREE.CanvasTexture(c);
  },

  createChineseChariot(isAlly) {
    const g = new THREE.Group();
    const tex = this.makeDiscTexture('車', isAlly ? '#7a1c14' : '#3a1b1b', '#ffd54f', '#ffd54f');
    const sideMat = new THREE.MeshStandardMaterial({ color: isAlly ? 0x5c140e : 0x2c1212, roughness: 0.45 });
    const topMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.32, 0.72, 32), [sideMat, topMat, sideMat]);
    disc.position.y = 0.42;
    disc.castShadow = true;
    g.add(disc);
    return g;
  },

  createChessRook(isAlly) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: isAlly ? 0xf2f7ff : 0xcfd8dc, roughness: 0.35, metalness: 0.25 });
    const trim = new THREE.MeshStandardMaterial({ color: isAlly ? 0x22ff88 : 0xff5252, emissive: isAlly ? 0x22ff88 : 0xff5252, emissiveIntensity: 0.3 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.4, 24), mat);
    base.position.y = 0.2; base.castShadow = true; g.add(base);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.92, 0.18, 24), trim);
    band.position.y = 0.48; g.add(band);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.8, 1.55, 24), mat);
    tower.position.y = 1.35; tower.castShadow = true; g.add(tower);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.68, 0.36, 24), mat);
    head.position.y = 2.28; head.castShadow = true; g.add(head);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.26), mat);
      m.position.set(Math.cos(a) * 0.65, 2.64, Math.sin(a) * 0.65);
      m.rotation.y = -a;
      m.castShadow = true;
      g.add(m);
    }
    return g;
  },

  createShogiPiece(promoted) {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-0.92, 0);
    shape.lineTo(0.92, 0);
    shape.lineTo(0.76, 1.78);
    shape.lineTo(0, 2.38);
    shape.lineTo(-0.76, 1.78);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 });
    geo.center();

    const sideMat = new THREE.MeshStandardMaterial({
      color: promoted ? 0x6b140c : 0xc99c5e,
      emissive: promoted ? 0x551100 : 0x000000,
      roughness: 0.42
    });
    const body = new THREE.Mesh(geo, sideMat);
    body.position.y = 1.3;
    body.rotation.x = -0.14;
    body.castShadow = true;
    g.add(body);

    const tex = this.makeShogiTexture(promoted ? '龍' : '飛', promoted ? '王' : '車', promoted);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.38, 1.75),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    face.position.set(0, 1.24, 0.27);
    face.rotation.x = -0.14;
    g.add(face);

    if (promoted) {
      const flameRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.09, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xff9100 })
      );
      flameRing.rotation.x = Math.PI / 2;
      flameRing.position.y = 0.25;
      g.add(flameRing);
      g.userData.flameRing = flameRing;
    }
    return g;
  },

  createDummyModel() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffb74d, roughness: 0.45 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x37474f, roughness: 0.6 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.32, 20), dark);
    base.position.y = 0.16; g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.66, 1.5, 20), mat);
    body.position.y = 1.05; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 20), mat);
    head.position.y = 2.15; head.castShadow = true; g.add(head);
    return g;
  },

  createFrogModel() {
    const g = new THREE.Group();
    const green = new THREE.MeshStandardMaterial({ color: 0x4caf50, emissive: 0x1b5e20, emissiveIntensity: 0.35, roughness: 0.4 });
    const belly = new THREE.MeshStandardMaterial({ color: 0xc5e1a5, roughness: 0.5 });
    const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const black = new THREE.MeshBasicMaterial({ color: 0x111111 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), green);
    body.scale.set(1.1, 0.72, 1.25);
    body.position.y = 0.48;
    body.castShadow = true;
    g.add(body);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), belly);
    chest.position.set(0, 0.34, 0.18);
    g.add(chest);

    [-0.28, 0.28].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), white);
      eye.position.set(ex, 0.88, 0.38);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), black);
      pupil.position.set(ex, 0.9, 0.52);
      g.add(eye, pupil);
    });
    return g;
  },

  createCatModel() {
    const g = new THREE.Group();
    const fur = new THREE.MeshStandardMaterial({ color: 0xffb3d9, emissive: 0xff4081, emissiveIntensity: 0.32, roughness: 0.35 });
    const earMat = new THREE.MeshStandardMaterial({ color: 0xff80ab, roughness: 0.4 });
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xffd54f });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), fur);
    head.castShadow = true;
    g.add(head);

    [-0.28, 0.28].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 4), earMat);
      ear.position.set(ex, 0.48, 0);
      ear.rotation.z = ex < 0 ? 0.24 : -0.24;
      g.add(ear);
    });

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.05, 8, 24), haloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.32;
    g.add(halo);
    return g;
  },

  createSatelliteMesh() {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00b0ff, emissiveIntensity: 0.7 })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.54, 0.05, 8, 20),
      new THREE.MeshBasicMaterial({ color: 0xffd54f })
    );
    ring.rotation.x = Math.PI / 3;
    g.add(core, ring);
    return g;
  },

  createRatModel(isAlly) {
    const g = new THREE.Group();
    const accent = isAlly ? 0x22ff88 : 0xff5252;
    const fur = new THREE.MeshStandardMaterial({ color: isAlly ? 0x4b635a : 0x634048, emissive: isAlly ? 0x0a2418 : 0x240a10, roughness: 0.55 });
    const earMat = new THREE.MeshStandardMaterial({ color: 0xff88aa, roughness: 0.5 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: accent });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 14), fur);
    body.scale.set(0.95, 0.85, 1.25);
    body.position.set(0, 0.75, 0);
    g.add(body);

    const head = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.9, 12), fur);
    head.rotation.x = Math.PI / 2;
    head.position.set(0, 0.9, 0.95);
    g.add(head);

    [-0.45, 0.45].forEach(ex => {
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 14), earMat);
      ear.rotation.x = Math.PI / 2;
      ear.position.set(ex, 1.32, 0.42);
      g.add(ear);
    });
    [-0.18, 0.18].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), eyeMat);
      eye.position.set(ex, 1.0, 1.04);
      g.add(eye);
    });
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 1.25, 8), earMat);
    tail.rotation.x = Math.PI / 2.6;
    tail.position.set(0, 0.45, -1.2);
    g.add(tail);
    return g;
  },

  createYakinikuModel(isAlly) {
    const g = new THREE.Group();
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x2a2420, metalness: 0.65, roughness: 0.35 });
    const meatMat = new THREE.MeshStandardMaterial({ color: 0xb8381d, emissive: isAlly ? 0x3b1206 : 0x4a0b0b, roughness: 0.45 });
    const marbleMat = new THREE.MeshBasicMaterial({ color: 0xffd1b3 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xff6d00 });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.9, 0.28, 20), plateMat);
    plate.position.y = 0.22;
    g.add(plate);
    const coal = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.12, 16), glowMat);
    coal.position.y = 0.38;
    g.add(coal);
    const steak = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.52, 0.95), meatMat);
    steak.position.y = 0.82;
    steak.rotation.y = 0.25;
    g.add(steak);
    [-0.36, 0, 0.36].forEach(ox => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.54, 0.98), marbleMat);
      strip.position.set(ox, 0.83, 0);
      strip.rotation.y = 0.25;
      g.add(strip);
    });
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 6), new THREE.MeshBasicMaterial({ color: 0xffab40 }));
    crown.position.set(0, 1.48, 0);
    g.add(crown);
    return g;
  },

  createPastaModel(isAlly) {
    const g = new THREE.Group();
    const bowlMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.25, metalness: 0.1 });
    const noodleMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0x4a3300, roughness: 0.4 });
    const sauceMat = new THREE.MeshStandardMaterial({ color: 0xd83226, emissive: 0x330805, roughness: 0.35 });
    const basilMat = new THREE.MeshStandardMaterial({ color: isAlly ? 0x22ff88 : 0x69f0ae, emissive: 0x0a331a });
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.62, 0.62, 20), bowlMat);
    bowl.position.y = 0.36;
    g.add(bowl);
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56 - i * 0.08, 0.13, 10, 20), noodleMat);
      ring.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.15 : -0.15);
      ring.position.y = 0.72 + i * 0.16;
      g.add(ring);
    }
    const sauce = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), sauceMat);
    sauce.scale.set(1.15, 0.55, 1.15);
    sauce.position.y = 1.24;
    g.add(sauce);
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.45, 6), basilMat);
    leaf.position.set(0.15, 1.56, 0);
    leaf.rotation.z = -0.35;
    g.add(leaf);
    return g;
  },

  createHypnosModel(isAlly) {
    const g = new THREE.Group();
    const robeMat = new THREE.MeshStandardMaterial({ color: isAlly ? 0x3b2868 : 0x521d5e, emissive: isAlly ? 0x160c30 : 0x24082c, roughness: 0.42, metalness: 0.25 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xd1b3ff, emissive: 0x3a2066, metalness: 0.45, roughness: 0.3 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfff0e6, roughness: 0.45 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x221b38, roughness: 0.5 });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x445577, roughness: 0.28, metalness: 0.1 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xce93d8 });

    // 斗篷長袍身軀
    const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.92, 1.35, 18), robeMat);
    cloak.position.y = 0.72;
    g.add(cloak);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.09, 8, 20), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.32;
    g.add(collar);

    // 頭部與深紫短髮
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 14), skinMat);
    head.position.set(0, 1.78, 0);
    g.add(head);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hairCap.position.set(0, 1.82, -0.02);
    g.add(hairCap);
    [-0.15, 0.15].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
      eye.position.set(ex, 1.78, 0.39);
      g.add(eye);
    });

    // 頭部兩側白色羽毛小翅膀（每側三片層疊白羽）
    const leftWing = new THREE.Group();
    const rightWing = new THREE.Group();
    [-1, 1].forEach(side => {
      const wGroup = side < 0 ? leftWing : rightWing;
      wGroup.position.set(side * 0.44, 1.86, -0.02);
      const feathers = [
        { len: 0.62, wid: 0.18, y: 0.14, z: -0.06, rz: side * 0.52, ry: -side * 0.25 },
        { len: 0.50, wid: 0.15, y: 0.02, z: -0.10, rz: side * 0.26, ry: -side * 0.30 },
        { len: 0.38, wid: 0.13, y: -0.10, z: -0.12, rz: side * 0.02, ry: -side * 0.34 }
      ];
      feathers.forEach(f => {
        const blade = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), wingMat);
        blade.scale.set(f.len, f.wid, 0.06);
        blade.position.set(side * (f.len * 0.45), f.y, f.z);
        blade.rotation.z = f.rz;
        blade.rotation.y = f.ry;
        wGroup.add(blade);
      });
      g.add(wGroup);
    });
    g.userData.leftWing = leftWing;
    g.userData.rightWing = rightWing;
    return g;
  },

  createNuodengMesh() {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 1.85, 32),
      new THREE.MeshBasicMaterial({ color: 0xff80ab, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    frame.rotation.x = -Math.PI / 2;
    frame.position.y = 0.12;
    g.add(frame);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(1.9, 20, 14),
      new THREE.MeshBasicMaterial({ color: 0xffb6c1, transparent: true, opacity: 0.18, wireframe: true })
    );
    halo.position.y = 1.4;
    g.add(halo);
    g.userData.halo = halo;
    g.visible = false;
    return g;
  },

  // 菲比啾比 Q 版 3D 模型（金髮、寬簷白帽+深藍緞帶、紫眸、白藍聖職服與金翼法杖）
  createPhoebeModel(isAlly) {
    const g = new THREE.Group();
    const dressMat = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.35 });
    const blueMat = new THREE.MeshStandardMaterial({ color: isAlly ? 0x1e88e5 : 0x283593, emissive: 0x0a1c44, roughness: 0.35 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0xffe49c, roughness: 0.45 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe5d4, roughness: 0.5 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x1a237e, roughness: 0.4 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.65, roughness: 0.25 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x9575cd });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.72, 1.0, 20), dressMat);
    body.position.y = 0.65;
    g.add(body);
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.56), blueMat);
    scarf.position.set(0, 0.88, 0.28);
    g.add(scarf);
    const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.78, 0.75, 16, 1, true, Math.PI * 0.65, Math.PI * 0.7), blueMat);
    cloak.position.y = 0.72;
    g.add(cloak);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 16), skinMat);
    head.position.y = 1.62;
    g.add(head);
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 14), hairMat);
    hairBack.scale.set(1.08, 1.05, 0.92);
    hairBack.position.set(0, 1.62, -0.14);
    g.add(hairBack);
    [-0.52, 0.52].forEach(sx => {
      const sideHair = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.9, 12), hairMat);
      sideHair.position.set(sx, 1.32, 0.04);
      g.add(sideHair);
    });
    [-0.22, 0.22].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), eyeMat);
      eye.position.set(ex, 1.56, 0.54);
      g.add(eye);
    });
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), blueMat);
    clip.position.set(0.32, 1.88, 0.46);
    clip.rotation.z = -0.35;
    g.add(clip);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.08, 24), hatMat);
    brim.position.y = 2.08;
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
    crown.position.y = 2.08;
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.63, 0.64, 0.12, 20), navyMat);
    ribbon.position.y = 2.15;
    g.add(brim, crown, ribbon);

    const staff = new THREE.Group();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.35, 10), navyMat);
    rod.position.y = 1.2;
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldMat);
    tip.position.y = 2.42;
    staff.add(rod, tip);
    staff.position.set(0.78, 0.1, 0.2);
    staff.rotation.z = -0.18;
    g.add(staff);

    return g;
  },

  createPhoebeHatStackMesh() {
    const g = new THREE.Group();
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.62, 0.06, 16),
      new THREE.MeshStandardMaterial({ color: 0xfafcff, roughness: 0.4 })
    );
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.30, 0.36, 0.22, 14),
      new THREE.MeshStandardMaterial({ color: 0xfafcff, roughness: 0.4 })
    );
    crown.position.y = 0.12;
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.37, 0.38, 0.07, 14),
      new THREE.MeshBasicMaterial({ color: 0x1e3a8a })
    );
    ribbon.position.y = 0.06;
    g.add(brim, crown, ribbon);
    return g;
  },

  createPhoebeLaserMesh() {
    const g = new THREE.Group();
    const len = 28;
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, len, 14),
      new THREE.MeshBasicMaterial({ color: 0xfff8e1, transparent: true, opacity: 0.96 })
    );
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 1.35, len / 2 + 0.9);
    const outer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, len, 16),
      new THREE.MeshBasicMaterial({ color: 0x40c4ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    outer.rotation.x = Math.PI / 2;
    outer.position.set(0, 1.35, len / 2 + 0.9);
    const aura = new THREE.Mesh(
      new THREE.RingGeometry(1.3, 1.85, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    aura.rotation.x = -Math.PI / 2;
    aura.position.y = 0.14;
    g.add(core, outer, aura);
    g.userData.outer = outer;
    g.userData.aura = aura;
    g.visible = false;
    return g;
  },

  createPhoebeLockMesh() {
    const g = new THREE.Group();
    const r1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.09, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0x40c4ff })
    );
    r1.rotation.x = Math.PI / 2;
    r1.position.y = 0.85;
    const r2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.07, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd54f })
    );
    r2.rotation.x = Math.PI / 2;
    r2.position.y = 1.65;
    g.add(r1, r2);
    g.visible = false;
    return g;
  },

  createGundamMesh() {
    const g = new THREE.Group();
    const white = new THREE.MeshStandardMaterial({ color: 0xf0f6ff, metalness: 0.5, roughness: 0.25 });
    const blue = new THREE.MeshStandardMaterial({ color: 0x1565c0, emissive: 0x0a2550, metalness: 0.55, roughness: 0.3 });
    const red = new THREE.MeshStandardMaterial({ color: 0xe53935, emissive: 0x3a0808, metalness: 0.45 });
    const gold = new THREE.MeshBasicMaterial({ color: 0xffd54f });
    const visor = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.35, 1.05), blue);
    torso.position.y = 1.35;
    g.add(torso);
    const waist = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 0.9), red);
    waist.position.y = 0.58;
    g.add(waist);
    [-0.95, 0.95].forEach(sx => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.9), white);
      sh.position.set(sx, 1.75, 0);
      g.add(sh);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.42), white);
      arm.position.set(sx * 1.05, 1.05, 0.15);
      g.add(arm);
    });
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.6, 0.66), white);
    head.position.y = 2.38;
    g.add(head);
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.12), visor);
    eyes.position.set(0, 2.36, 0.32);
    g.add(eyes);
    [-0.3, 0.3].forEach((vx, idx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.08), gold);
      fin.position.set(vx, 2.66, 0.3);
      fin.rotation.z = idx === 0 ? -0.45 : 0.45;
      g.add(fin);
    });
    g.visible = false;
    return g;
  },

  createPastaTangleMesh() {
    const g = new THREE.Group();
    const noodleMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0x664400, roughness: 0.35 });
    for (let i = 0; i < 4; i++) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.09, 8, 22), noodleMat);
      t.position.y = 0.55 + i * 0.42;
      t.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.25 : -0.25);
      t.rotation.y = i * 0.8;
      g.add(t);
    }
    g.visible = false;
    return g;
  },

  createResourceMesh(type) {
    if (type === 'wood') {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 1.05, 8), new THREE.MeshStandardMaterial({ color: 0x8b5a2b, emissive: 0x2e1605 }));
      m.rotation.z = Math.PI / 2;
      m.position.y = 0.5;
      return m;
    }
    if (type === 'stone') {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), new THREE.MeshStandardMaterial({ color: 0x9aa6b2, emissive: 0x1a232d }));
      m.position.y = 0.55;
      return m;
    }
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), new THREE.MeshStandardMaterial({ color: 0xd0e6ff, emissive: 0x1d4a6e, metalness: 0.75, roughness: 0.25 }));
    m.position.y = 0.6;
    return m;
  },

  createStructureMesh(type, isFriendly) {
    const g = new THREE.Group();
    const col = isFriendly ? 0x22ff88 : 0xff5252;
    if (type === 'turret') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.95, 10), new THREE.MeshStandardMaterial({ color: 0x2c3e50, emissive: 0x0b1622 }));
      base.position.y = 0.48;
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 1.3), new THREE.MeshBasicMaterial({ color: col }));
      barrel.position.set(0, 1.05, 0.45);
      g.add(base, barrel);
    } else if (type === 'wall') {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 0.8), new THREE.MeshStandardMaterial({ color: 0x6c7a89, emissive: 0x141b22 }));
      wall.position.y = 0.9;
      const top = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.16, 0.84), new THREE.MeshBasicMaterial({ color: col }));
      top.position.y = 1.7;
      g.add(wall, top);
    } else if (type === 'repulsor') {
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x004466 }));
      core.position.y = 1.0;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.08, 8, 24), new THREE.MeshBasicMaterial({ color: col }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.9;
      g.add(core, ring);
    } else if (type === 'buffer_gate') {
      [-1.1, 1.1].forEach(px => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.0, 0.36), new THREE.MeshStandardMaterial({ color: 0xffb300, emissive: 0x332200 }));
        p.position.set(px, 1.0, 0);
        g.add(p);
      });
      const zone = new THREE.Mesh(new THREE.RingGeometry(0.5, 6.5, 32), new THREE.MeshBasicMaterial({ color: 0xffb300, side: THREE.DoubleSide, transparent: true, opacity: 0.22 }));
      zone.rotation.x = -Math.PI / 2;
      zone.position.y = 0.06;
      g.add(zone);
    } else if (type === 'mine') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 0.22, 16), new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.55 }));
      disc.position.y = 0.12;
      const warn = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.85, 20), new THREE.MeshBasicMaterial({ color: 0xff2244, side: THREE.DoubleSide, transparent: true, opacity: 0.28 }));
      warn.rotation.x = -Math.PI / 2;
      warn.position.y = 0.05;
      g.add(disc, warn);
    }
    return g;
  }
};

/* =========================================================================
 * 5.5 地圖資源點（木頭/石頭/鐵礦）與老鼠工事系統（地雷/炮塔/排斥器/城牆/緩衝門）
 * ========================================================================= */
const ResourceNodes = {
  nodes: [],
  spawnTimer: 2.0,
  clear() {
    this.nodes.forEach(n => {
      World.scene.remove(n.mesh);
      if (n.tagEl && n.tagEl.parentNode) n.tagEl.parentNode.removeChild(n.tagEl);
    });
    this.nodes = [];
    this.spawnTimer = 1.5;
  },
  hasAnyRat() {
    return Game.units.some(u => u.charId === 'rat');
  },
  spawnOne() {
    const types = ['wood', 'stone', 'iron'];
    const labels = { wood: '🪵木頭', stone: '🪨石頭', iron: '⛓️鐵礦' };
    const type = types[Math.floor(Math.random() * types.length)];
    const a = Math.random() * Math.PI * 2;
    const r = 4 + Math.random() * (Game.arenaRadius - 8);
    const pos = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
    const mesh = ModelFactory.createResourceMesh(type);
    mesh.position.x = pos.x;
    mesh.position.z = pos.z;
    World.scene.add(mesh);
    const tagEl = document.createElement('div');
    tagEl.className = 'world-tag';
    tagEl.style.color = '#d8ffe8';
    tagEl.textContent = labels[type];
    document.getElementById('world-overlay').appendChild(tagEl);
    this.nodes.push({ type, pos, mesh, tagEl });
  },
  update(dt) {
    if (!this.hasAnyRat()) return;
    const maxN = (Game.modeConfig && Game.modeConfig.hasCapture) ? 22 : 11;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = (Game.modeConfig && Game.modeConfig.hasCapture) ? 2.4 : 3.2;
      if (this.nodes.length < maxN) this.spawnOne();
    }
    const labels = { wood: '🪵木頭', stone: '🪨石頭', iron: '⛓️鐵礦' };
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const n = this.nodes[i];
      n.mesh.rotation.y += dt * 1.8;
      const proj = n.pos.clone();
      proj.y = 1.6;
      proj.project(World.camera);
      if (proj.z <= 1) {
        n.tagEl.style.opacity = '1';
        n.tagEl.style.left = `${(proj.x * 0.5 + 0.5) * window.innerWidth}px`;
        n.tagEl.style.top = `${(-proj.y * 0.5 + 0.5) * window.innerHeight}px`;
      } else {
        n.tagEl.style.opacity = '0';
      }
      for (const u of Game.units) {
        if (!u.alive || u.isDummy || u.isRemote || u.isCatAttached) continue;
        if (Math.hypot(u.root.position.x - n.pos.x, u.root.position.z - n.pos.z) <= 1.85) {
          if (u.charId === 'rat') {
            u.resources[n.type] = (u.resources[n.type] || 0) + 1;
            Sound.play('promote');
            HUD.spawnPopup(n.pos, `+1 ${labels[n.type]}`, '#22ff88');
            if (u.isPlayer) HUD.renderSkillBars();
          } else {
            Sound.play('boom');
            HUD.spawnPopup(n.pos, `💥摧毀${labels[n.type]}`, '#ff9100');
          }
          World.scene.remove(n.mesh);
          if (n.tagEl && n.tagEl.parentNode) n.tagEl.parentNode.removeChild(n.tagEl);
          this.nodes.splice(i, 1);
          break;
        }
      }
    }
  }
};

/* 修普諾斯 1 技能「催眠霧」場地管理器（持續 8s，自身在內隱身，敵人待滿 1s 昏睡 3s） */
const HypnosFogs = {
  list: [],
  clear() {
    this.list.forEach(f => World.scene.remove(f.group));
    this.list = [];
  },
  spawn(owner, pos, visualOnly = false) {
    const radius = 6.5;
    const group = new THREE.Group();
    group.position.set(pos.x, 0.08, pos.z);
    const baseDisc = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 36),
      new THREE.MeshBasicMaterial({ color: 0x7b1fa2, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
    );
    baseDisc.rotation.x = -Math.PI / 2;
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.3, radius, 36),
      new THREE.MeshBasicMaterial({ color: 0xe040fb, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.03;
    const mistDome = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.92, radius, 2.2, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xba68c8, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
    );
    mistDome.position.y = 1.1;
    group.add(baseDisc, outerRing, mistDome);
    World.scene.add(group);
    this.list.push({ owner, pos: pos.clone(), radius, life: 8.0, maxLife: 8.0, visualOnly, group, baseDisc, outerRing, mistDome, stayMap: new Map(), sleptIds: new Set() });
  },
  update(dt) {
    for (const u of Game.units) u.inHypnosFogStealth = false;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const f = this.list[i];
      f.life -= dt;
      if (f.life <= 0) {
        World.scene.remove(f.group);
        this.list.splice(i, 1);
        continue;
      }
      f.mistDome.rotation.y += dt * 0.45;
      const fade = Math.min(1, f.life / 1.0);
      f.baseDisc.material.opacity = 0.34 * fade;
      f.outerRing.material.opacity = 0.78 * fade;
      f.mistDome.material.opacity = 0.16 * fade;

      // 施法者自己站在自己的催眠霧內會隱身
      if (f.owner && f.owner.alive && !f.owner.isCatAttached) {
        const dOwner = Math.hypot(f.owner.root.position.x - f.pos.x, f.owner.root.position.z - f.pos.z);
        if (dOwner <= f.radius) f.owner.inHypnosFogStealth = true;
      }

      if (f.visualOnly || (f.owner && f.owner.isRemote)) continue;
      // 敵人在霧氣裡待夠 1 秒 → 昏睡 3 秒（同一團催眠霧對同一目標只生效一次，醒來後仍在霧內不再昏睡）
      for (const u of Game.units) {
        if (!Game.isHostile(f.owner, u) || !u.alive || u.isCatAttached || f.sleptIds.has(u.id)) {
          f.stayMap.delete(u.id);
          continue;
        }
        const d = Math.hypot(u.root.position.x - f.pos.x, u.root.position.z - f.pos.z);
        if (d <= f.radius) {
          if (u.hypnosSleepTimer > 0) {
            f.stayMap.set(u.id, 0);
          } else {
            const acc = (f.stayMap.get(u.id) || 0) + dt;
            if (acc >= 1.0) {
              f.stayMap.set(u.id, 0);
              f.sleptIds.add(u.id);
              if (Game.isOnline && u.isRemote) {
                MultiplayerManager.sendEvent({ kind: 'hypnos_sleep', targetId: u.id, dur: 3.0 });
              } else {
                u.applyHypnosSleep(3.0, f.owner);
              }
            } else {
              f.stayMap.set(u.id, acc);
            }
          }
        } else {
          f.stayMap.delete(u.id);
        }
      }
    }
  }
};

const STRUCTURE_SPECS = {
  mine: { name: '隱形地雷', hp: 50 },
  turret: { name: '炮塔', hp: 100 },
  repulsor: { name: '排斥器', hp: 200 },
  wall: { name: '城牆', hp: 300 },
  buffer_gate: { name: '緩衝門', hp: 150 }
};

const Structures = {
  list: [],
  clear() {
    this.list.forEach(s => {
      World.scene.remove(s.mesh);
      if (s.barEl && s.barEl.parentNode) s.barEl.parentNode.removeChild(s.barEl);
    });
    this.list = [];
  },
  spawn(type, owner, pos, rotY = 0) {
    const spec = STRUCTURE_SPECS[type];
    if (!spec) return null;
    const isFriendly = Game.player ? !Game.isHostile(Game.player, owner) : owner.isPlayer;
    const mesh = ModelFactory.createStructureMesh(type, isFriendly);
    mesh.position.set(pos.x, 0, pos.z);
    mesh.rotation.y = rotY;
    World.scene.add(mesh);
    const barEl = document.createElement('div');
    barEl.className = 'overhead-bar';
    barEl.style.minWidth = '88px';
    barEl.innerHTML = `<div class="oh-header"><span>${spec.name}</span></div><div class="oh-hp-track"><div class="oh-hp-fill" style="width:100%; background:#ffd54f;"></div></div>`;
    document.getElementById('world-overlay').appendChild(barEl);
    const obj = { type, name: spec.name, owner, pos: pos.clone(), rotY, hp: spec.hp, maxHp: spec.hp, fireCd: 1.0, mesh, barEl };
    this.list.push(obj);
    return obj;
  },
  damageStructure(s, amount, isAoE = false) {
    if (!s || s.hp <= 0) return;
    if (s.type === 'mine' && !isAoE) return;
    s.hp = Math.max(0, s.hp - amount);
    HUD.spawnPopup(s.pos, `-${Math.round(amount)}`, '#ffd54f');
    if (s.hp <= 0) {
      Sound.play('boom');
      World.scene.remove(s.mesh);
      if (s.barEl && s.barEl.parentNode) s.barEl.parentNode.removeChild(s.barEl);
      const idx = this.list.indexOf(s);
      if (idx >= 0) this.list.splice(idx, 1);
    }
  },
  damageInRadius(attacker, center, radius, dmg, isAoE = true) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const s = this.list[i];
      if (!Game.isHostile(attacker, s.owner)) continue;
      if (Math.hypot(s.pos.x - center.x, s.pos.z - center.z) <= radius + 0.85) {
        this.damageStructure(s, dmg, isAoE);
      }
    }
  },
  damageInSemicircle(attacker, origin, forwardDir, radius, dmg) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const s = this.list[i];
      if (!Game.isHostile(attacker, s.owner)) continue;
      const diff = new THREE.Vector3().subVectors(s.pos, origin);
      diff.y = 0;
      const dist = diff.length();
      if (dist <= radius + 0.85) {
        const dot = dist < 0.05 ? 1 : diff.normalize().dot(forwardDir);
        if (dot >= -0.05) this.damageStructure(s, dmg, true);
      }
    }
  },
  handleProjectileCollision(p) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const s = this.list[i];
      if (s.type === 'mine') continue;
      if (!Game.isHostile(p.owner, s.owner)) continue;
      const hitR = s.type === 'wall' ? 2.15 : 1.55;
      if (Math.hypot(s.pos.x - p.mesh.position.x, s.pos.z - p.mesh.position.z) <= hitR) {
        if (s.type === 'repulsor') {
          p.vel.negate();
          p.owner = s.owner;
          p.team = s.owner.team;
          p.hitIds.clear();
          p.traveled = 0;
          p.mesh.position.addScaledVector(p.vel.clone().normalize(), 1.5);
          Sound.play('block');
          this.damageStructure(s, 50, false);
          return 'reflected';
        }
        this.damageStructure(s, p.damage || 50, false);
        return 'blocked';
      }
    }
    return null;
  },
  update(dt) {
    for (const u of Game.units) u.bufferGateSlow = false;
    const viewer = Game.player;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const s = this.list[i];
      const isEnemyToViewer = viewer ? Game.isHostile(viewer, s.owner) : false;
      if (s.type === 'mine') s.mesh.visible = !isEnemyToViewer;

      if (s.type === 'turret' && !s.owner.isRemote) {
        s.fireCd -= dt;
        if (s.fireCd <= 0) {
          const enemies = Game.units.filter(u => Game.isHostile(s.owner, u) && (!u.isStealthed || u.isStealthRevealedFor(s.owner)) && u.root.position.distanceTo(s.pos) <= 24);
          if (enemies.length) {
            enemies.sort((a, b) => a.root.position.distanceTo(s.pos) - b.root.position.distanceTo(s.pos));
            const t = enemies[0];
            const dir = new THREE.Vector3().subVectors(t.root.position, s.pos);
            dir.y = 0;
            if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
            dir.normalize();
            s.mesh.rotation.y = Math.atan2(dir.x, dir.z);
            const shotMesh = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffab40 }));
            shotMesh.position.set(s.pos.x + dir.x, 1.05, s.pos.z + dir.z);
            World.scene.add(shotMesh);
            Sound.play('shot');
            World.projectiles.push({
              type: 'turretShot',
              owner: s.owner,
              team: s.owner.team,
              visualOnly: false,
              mesh: shotMesh,
              vel: dir.multiplyScalar(22),
              damage: Math.round(150 * s.owner.getAttackDamageMult()),
              radius: 1.0,
              maxDist: 26,
              traveled: 0,
              hitIds: new Set()
            });
            s.fireCd = 2.0;
          }
        }
      }
      if (s.type === 'buffer_gate') {
        for (const u of Game.units) {
          if (u.alive && Math.hypot(u.root.position.x - s.pos.x, u.root.position.z - s.pos.z) <= 6.5) {
            u.bufferGateSlow = true;
          }
        }
      }
      if (s.type === 'mine') {
        let exploded = false;
        for (const e of Game.units) {
          if (!Game.isHostile(s.owner, e)) continue;
          if (Math.hypot(e.root.position.x - s.pos.x, e.root.position.z - s.pos.z) <= 1.85) {
            Sound.play('boom');
            const dmg = Math.round(500 * s.owner.getAttackDamageMult());
            e.takeDamage(dmg, false, `💣地雷 -${dmg}`, s.owner);
            exploded = true;
            break;
          }
        }
        if (exploded) {
          World.scene.remove(s.mesh);
          if (s.barEl && s.barEl.parentNode) s.barEl.parentNode.removeChild(s.barEl);
          this.list.splice(i, 1);
          continue;
        }
      }
      if (s.type === 'mine' && isEnemyToViewer) {
        s.barEl.style.opacity = '0';
      } else {
        const p = s.pos.clone();
        p.y = 2.3;
        p.project(World.camera);
        if (p.z > 1) s.barEl.style.opacity = '0';
        else {
          s.barEl.style.opacity = '1';
          s.barEl.style.left = `${(p.x * 0.5 + 0.5) * window.innerWidth}px`;
          s.barEl.style.top = `${(-p.y * 0.5 + 0.5) * window.innerHeight}px`;
          const fill = s.barEl.querySelector('.oh-hp-fill');
          if (fill) fill.style.width = `${Math.max(0, (s.hp / s.maxHp) * 100)}%`;
        }
      }
    }
  }
};

/* =========================================================================
 * 6. 戰鬥單位類別 (本地玩家 / 遠端聯機玩家 / AI / 訓練假人)
 * ========================================================================= */
class Unit {
  constructor({ id, name, team, charId = 'chariot', isPlayer = false, isRemote = false, isDummy = false, isOnlineBot = false, x = 0, z = 0, accentColor = null }) {
    this.id = id;
    this.name = name;
    this.team = team;
    this.charId = charId;
    this.isPlayer = isPlayer;
    this.isRemote = isRemote;
    this.isDummy = isDummy;
    this.isOnlineBot = isOnlineBot;
    this.accentColor = accentColor || (team === 'ally' ? 0x22ff88 : 0xff5252);

    this.maxHp = 1000;
    this.hp = 1000;
    this.alive = true;

    this.form = 0; // 0: 中象車, 1: 國象車, 2: 日將飛車
    this.cooldowns = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    this.charges = [[1, 1, 1], [1, 1, 1], [1, 1, 1]];
    this.switchCd = 0;
    this.switchCharges = 1;

    this.shogiS1Count = 0; // 累計命中次數
    this.shogiS1Promoted = false;
    this.shogiS2Count = 0; // 累計命中次數
    this.shogiS2Promoted = false;

    this.stunTimer = 0;
    this.shieldTimer = 0;
    this.slow10Timer = 0;
    this.slow50Timer = 0;
    this.speedBuffTimer = 0;
    this.castLockTimer = 0;
    this.invulnTimer = 0;
    this.blindTimer = 0;
    this.bufferGateSlow = false;
    // 老鼠資源與隱身狀態
    this.resources = { wood: 0, stone: 0, iron: 0, overload: 0 };
    this.stillTimer = 0;
    this.activeStealthTimer = 0;
    this.isStealthed = false;
    this.sneakyUsesLeft = 3;
    this.lastPosX = x;
    this.lastPosZ = z;

    // 燒肉專屬狀態（雙條、聲波、獵殺者、干勁、賽馬娘衝刺）
    this.satiety = 0;
    this.deliciousness = 0;
    this.sonicActive = false;
    this.sonicTick = 0;
    this.sonicVfxAcc = 0;
    this.hunterBuffTimer = 0;
    this.hunterDebuffTimer = 0;
    this.mood = 'normal';
    this.moodTimer = 20.0;
    this.umaPrepTimer = 0;
    this.umaSprintTimer = 0;
    this.umaLastSpurt = false;
    this.umaHitCds = new Map();
    this.duoBoostActive = false;

    // 意粉專屬狀態（高達、超高閃避、賽馬娘2號評分）
    this.gundamHp = 0;
    this.gundamMaxHp = 800;
    this.gundamTimer = 0;
    this.gundamLaserTick = 2.0;
    this.ultraDodgeTimer = 0;
    this.uma2Grades = '';
    this.uma2Timer = 0;
    this.uma2AtkMult = 1.0;
    this.uma2HpBonus = 0;
    this.uma2SpdMult = 1.0;

    // 修普諾斯專屬狀態（通宵開黑、防沉迷、呼叫諾登、魂之巨矢連射、催眠霧隱身）
    this.allNighterTimer = 0;
    this.allNighterTick = 1.0;
    this.antiAddictionTimer = 0;
    this.nuodengTimer = 0;
    this.nuodengDuration = 2.5;
    this.nuodengUses = 0;
    this.nuodengHealRemaining = 0;
    this.nuodengHealRate = 0;
    this.soulArrowShotsLeft = 0;
    this.soulArrowTick = 0;
    this.soulArrowDir = null;
    this.inHypnosFogStealth = false;

    // 菲比啾比專屬狀態：頭頂帽子疊層、封鎖定身、持續激光
    this.phoebeHats = 0;
    this.phoebeLockTimer = 0;
    this.phoebeLaserTimer = 0;
    this.phoebeLaserTick = 0;
    this.phoebeLaserDir = null;
    this.phoebeLaserHitIds = new Set();

    // 通用狀態：催眠昏睡、意粉纏繞 + 新超載點效果
    this.hypnosSleepTimer = 0;
    this.hypnosZzzTick = 0;
    this.pastaWrapTimer = 0;
    this.pastaWrapTick = 1.0;
    this.pastaWrapAttacker = null;
    this.nextAttackDouble = false;
    this.nextDamageTenth = false;
    this.overloadPushLeft = 0;
    this.overloadPushTick = 0;

    // 戰績與魂選紀錄
    this.kills = 0;
    this.deaths = 0;
    this.pickedSouls = [];
    this.pickedSoulIds = [];
    this.permanentSoulIds = [];
    this.tempSoulIds = [];

    // 占點模式：復活點、積分、等級與魂選屬性
    this.spawnPos = new THREE.Vector3(x, 0, z);
    this.lastRespawnPos = new THREE.Vector3(x, 0, z);
    this.respawnTimer = 0;
    this.score = 0;
    this.level = 1;
    this.lastAttacker = null;
    this.flatCdReduce = [0, 0, 0, 0];
    this.maxCharges = [1, 1, 1, 1];
    this.speedMult = 1.0;
    this.damageMult = 1.0;
    this.damageTakenMult = 1.0;
    this.dodgeChance = 0;
    this.scaleMult = 1.0;
    this.hasPushAura = false;
    this.hasPullAura = false;
    this.auraTimer = 1.0;
    this.replaceS3Dash = false;
    this.replaceS1 = null; // null | 'swap' | 'rook'

    // 睡覺魂選
    this.hasSleepSkill = false;
    this.isSleeping = false;
    this.sleepHealTick = 1.0;

    // 衛星魂選
    this.satelliteCount = 0;
    this.satelliteAngle = 0;
    this.satelliteMeshes = [];
    this.satelliteHitCds = [];

    // 小蝌蚪找媽媽
    this.tadpoleMomId = null;
    this.tadpoleTimer = 0;

    // 魔法貓貓
    this.isCatAttached = false;
    this.catHostId = null;
    this.catHealTick = 1.0;
    this.catAttachedByIds = new Set();
    this.selfCatRegen = 0;
    this.selfCatRegenTick = 1.0;

    this.dashVel = new THREE.Vector3();
    this.dashTimer = 0;
    const initDirZ = (team === 'red') ? 1 : (team === 'blue' ? -1 : (isPlayer ? -1 : 1));
    this.facing = new THREE.Vector3(0, 0, initDirZ);

    this.netTargetPos = new THREE.Vector3(x, 0, z);
    this.netTargetRotY = Math.atan2(0, initDirZ);

    this.aiTimer = 0.7 + Math.random() * 0.7;
    this.aiStrafeDir = Math.random() > 0.5 ? 1 : -1;
    this.aiStrafeTimer = 1.4;

    this.root = new THREE.Group();
    this.root.position.set(x, 0, z);
    this.root.rotation.y = this.netTargetRotY;
    World.scene.add(this.root);

    this.groundRing = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.4, 32),
      new THREE.MeshBasicMaterial({ color: this.accentColor, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
    );
    this.groundRing.rotation.x = -Math.PI / 2;
    this.groundRing.position.y = 0.05;
    this.root.add(this.groundRing);

    const isBlueStyle = (team === 'ally' || team === 'blue');
    if (isDummy) {
      this.models = [ModelFactory.createDummyModel()];
      this.root.add(this.models[0]);
    } else if (this.charId === 'rat') {
      this.models = [ModelFactory.createRatModel(isBlueStyle)];
      this.root.add(this.models[0]);
    } else if (this.charId === 'yakiniku') {
      this.models = [ModelFactory.createYakinikuModel(isBlueStyle)];
      this.root.add(this.models[0]);
    } else if (this.charId === 'pasta') {
      this.models = [ModelFactory.createPastaModel(isBlueStyle)];
      this.root.add(this.models[0]);
    } else if (this.charId === 'hypnos') {
      this.models = [ModelFactory.createHypnosModel(isBlueStyle)];
      this.root.add(this.models[0]);
      this.nuodengMesh = ModelFactory.createNuodengMesh();
      this.root.add(this.nuodengMesh);
      this.nuodengEl = document.createElement('div');
      this.nuodengEl.className = 'nuodeng-card';
      this.nuodengEl.innerHTML = `<img src="./pp/nuodeng.jpg" alt="諾登" /><div class="nuodeng-label">💖 諾登守護中</div>`;
      document.getElementById('world-overlay').appendChild(this.nuodengEl);
    } else if (this.charId === 'phoebe') {
      this.models = [ModelFactory.createPhoebeModel(isBlueStyle)];
      this.root.add(this.models[0]);
      this.phoebeLaserMesh = ModelFactory.createPhoebeLaserMesh();
      this.root.add(this.phoebeLaserMesh);
    } else {
      this.shogiNormalModel = ModelFactory.createShogiPiece(false);
      this.shogiPromotedModel = ModelFactory.createShogiPiece(true);
      this.shogiPromotedModel.visible = false;
      this.shogiWrapper = new THREE.Group();
      this.shogiWrapper.add(this.shogiNormalModel, this.shogiPromotedModel);

      this.models = [
        ModelFactory.createChineseChariot(isBlueStyle),
        ModelFactory.createChessRook(isBlueStyle),
        this.shogiWrapper
      ];
      this.models.forEach((m, idx) => {
        m.visible = (idx === 0);
        this.root.add(m);
      });
    }

    // 菲比啾比帽子頭頂疊層群組 & 封鎖禁錮特效（任意角色皆可被疊帽與封鎖）
    this.phoebeHatGroup = new THREE.Group();
    this.root.add(this.phoebeHatGroup);
    this.phoebeLockMesh = ModelFactory.createPhoebeLockMesh();
    this.root.add(this.phoebeLockMesh);

    // 魔法貓貓專屬模型（附身時僅顯示此模型，隱藏本體棋子模型，杜絕重影）
    this.catMesh = ModelFactory.createCatModel();
    this.catMesh.visible = false;
    this.root.add(this.catMesh);

    // 高達機甲外殼與意粉纏繞視覺
    this.gundamMesh = ModelFactory.createGundamMesh();
    this.root.add(this.gundamMesh);
    this.pastaTangleMesh = ModelFactory.createPastaTangleMesh();
    this.root.add(this.pastaTangleMesh);

    this.buildStatusVisuals();
    this.createOverheadBar();
  }

  hasPickedSoul(id) {
    return this.pickedSoulIds.includes(id);
  }

  updateVisualScale() {
    const gMult = (this.gundamTimer > 0 && this.gundamHp > 0) ? 1.8 : 1.0;
    this.root.scale.setScalar(this.scaleMult * gMult);
  }

  setScaleMult(mult) {
    this.scaleMult = Math.max(0.25, Math.min(4.0, mult));
    this.updateVisualScale();
  }

  wakeUp(label = null) {
    if (!this.isSleeping) return;
    this.isSleeping = false;
    if (label) HUD.spawnPopup(this.root.position, label, '#80d8ff');
    if (this.isPlayer) HUD.renderSkillBars();
  }

  addSatellite() {
    this.syncSatellites(this.satelliteCount + 1);
  }

  syncSatellites(targetCount) {
    while (this.satelliteMeshes.length < targetCount) {
      const m = ModelFactory.createSatelliteMesh();
      World.scene.add(m);
      this.satelliteMeshes.push(m);
      this.satelliteHitCds.push(new Map());
    }
    while (this.satelliteMeshes.length > targetCount) {
      const m = this.satelliteMeshes.pop();
      World.scene.remove(m);
      this.satelliteHitCds.pop();
    }
    this.satelliteCount = targetCount;
  }

  updateCatVisualState() {
    if (this.isCatAttached) {
      this.models.forEach(m => { m.visible = false; });
      if (this.groundRing) this.groundRing.visible = false;
      if (this.shieldMesh) this.shieldMesh.visible = false;
      if (this.castMesh) this.castMesh.visible = false;
      if (this.stunMesh) this.stunMesh.visible = false;
      if (this.iceMesh) this.iceMesh.visible = false;
      if (this.dragonGroup) this.dragonGroup.visible = false;
      if (this.catMesh) this.catMesh.visible = true;
      this.satelliteMeshes.forEach(m => { m.visible = false; });
    } else {
      if (this.catMesh) this.catMesh.visible = false;
      if (this.groundRing) this.groundRing.visible = true;
      if (this.isDummy) {
        this.models[0].visible = true;
      } else {
        this.models.forEach((m, idx) => { m.visible = (idx === this.form); });
      }
      this.satelliteMeshes.forEach(m => { m.visible = this.alive; });
    }
  }

  isAnyPromoted() {
    return this.shogiS1Promoted || this.shogiS2Promoted;
  }

  isImmuneToControlAndSlow() {
    return this.gundamTimer > 0 && this.gundamHp > 0;
  }

  getEffectiveDodgeChance() {
    let ch = this.dodgeChance || 0;
    if (this.charId === 'pasta') ch += 0.30;
    if (this.ultraDodgeTimer > 0) ch += 0.50;
    return Math.min(1.0, ch);
  }

  getAttackDamageMult() {
    let m = this.damageMult || 1.0;
    if (this.charId === 'yakiniku') {
      if (this.hunterBuffTimer > 0) m *= 1.67;
      else if (this.hunterDebuffTimer > 0) m *= 0.67;
      if (this.mood === 'best') m *= 1.1;
      else if (this.mood === 'worst') m *= 0.9;
    } else if (this.charId === 'pasta') {
      if (this.uma2Timer > 0) m *= (this.uma2AtkMult || 1.0);
    }
    if (this.allNighterTimer > 0) m *= 1.8;
    return m;
  }

  applyHypnosSleep(dur = 3.0, attacker = null) {
    if (!this.alive || this.isCatAttached) return;
    if (this.isImmuneToControlAndSlow()) {
      HUD.spawnPopup(this.root.position, '🤖 免疫催眠!', '#40c4ff');
      return;
    }
    if (this.tryBlockWithShield()) return;
    this.hypnosSleepTimer = Math.max(this.hypnosSleepTimer, dur);
    this.hypnosZzzTick = 0.25;
    this.castLockTimer = 0;
    this.dashTimer = 0;
    this.sonicActive = false;
    if (this.phoebeLaserTimer > 0) Skills.stopPhoebeLaser(this, false);
    Sound.play('ice');
    HUD.spawnPopup(this.root.position, `💤 昏睡 ${dur}s!`, '#e1bee7');
  }

  addPhoebeHat(count = 1) {
    if (!this.alive || this.isCatAttached) return;
    this.setPhoebeHats((this.phoebeHats || 0) + count);
    HUD.spawnPopup(this.root.position, `🎩 帽子 ×${this.phoebeHats}`, '#ffd54f');
  }

  setPhoebeHats(count) {
    this.phoebeHats = Math.max(0, count || 0);
    if (!this.phoebeHatGroup) return;
    while (this.phoebeHatGroup.children.length > 0) {
      this.phoebeHatGroup.remove(this.phoebeHatGroup.children[0]);
    }
    const visualCount = Math.min(this.phoebeHats, 12);
    for (let i = 0; i < visualCount; i++) {
      const hat = ModelFactory.createPhoebeHatStackMesh();
      hat.position.y = 2.45 + i * 0.26;
      hat.rotation.y = i * 0.45;
      this.phoebeHatGroup.add(hat);
    }
  }

  clearPhoebeHats() {
    if ((this.phoebeHats || 0) <= 0) return;
    this.setPhoebeHats(0);
    HUD.spawnPopup(this.root.position, '🎩 帽子已清除', '#b0bec5');
  }

  applyPhoebeLock(dur = 1.0, attacker = null) {
    if (!this.alive || this.isCatAttached) return;
    if (this.isImmuneToControlAndSlow()) {
      HUD.spawnPopup(this.root.position, '🤖 免疫封鎖!', '#40c4ff');
      return;
    }
    if (this.tryBlockWithShield()) return;
    this.phoebeLockTimer = Math.max(this.phoebeLockTimer, dur);
    this.dashTimer = 0;
    Sound.play('ice');
    HUD.spawnPopup(this.root.position, `🔒 封鎖禁止移動 ${dur}s!`, '#40c4ff');
  }

  exitGundam(reason = '高達退出') {
    if (this.gundamTimer <= 0 && this.gundamHp <= 0) return;
    this.gundamTimer = 0;
    this.gundamHp = 0;
    if (this.gundamMesh) this.gundamMesh.visible = false;
    this.updateVisualScale();
    if (reason) HUD.spawnPopup(this.root.position, `🤖 ${reason}`, '#40c4ff');
  }

  applyPastaWrap(attacker) {
    if (!this.alive || this.isCatAttached) return;
    this.pastaWrapTimer = 3.0;
    this.pastaWrapTick = 1.0;
    this.pastaWrapAttacker = attacker || null;
    HUD.spawnPopup(this.root.position, '🍝 意粉纏繞 3s!', '#ffd54f');
  }

  getCurrentSpeed(ignoreSonicSlow = false) {
    let mult = this.speedMult;
    const immuneSlow = this.isImmuneToControlAndSlow() || this.umaSprintTimer > 0;
    if (!immuneSlow) {
      if (this.slow50Timer > 0) mult *= 0.5;
      if (this.slow10Timer > 0) mult *= 0.9;
      if (this.bufferGateSlow) mult *= 0.8;
      if (this.pastaWrapTimer > 0) mult *= 0.95;
    }
    if (this.speedBuffTimer > 0) mult *= 1.8;
    if (this.duoBoostActive) mult *= 1.5;
    if (this.charId === 'yakiniku') {
      if (this.sonicActive && !ignoreSonicSlow) mult *= 0.5;
      if (this.hunterBuffTimer > 0) mult *= 2.0;
      if (this.mood === 'best') mult *= 1.2;
      else if (this.mood === 'worst') mult *= 0.8;
      if (this.umaPrepTimer > 0) mult *= 0.65;
      else if (this.umaSprintTimer > 0) mult *= 3.0;
    } else if (this.charId === 'pasta') {
      if (this.gundamTimer > 0 && this.gundamHp > 0) mult *= 0.85;
      if (this.uma2Timer > 0) mult *= (this.uma2SpdMult || 1.0);
    }
    if (this.allNighterTimer > 0) mult *= 1.3;
    if (this.antiAddictionTimer > 0) mult *= 0.65;
    return BASE_SPEED * mult;
  }

  isStealthRevealedFor(viewer) {
    if (!this.isStealthed) return true;
    if (!viewer || viewer === this || !Game.isHostile(viewer, this)) return true;
    return this.root.position.distanceTo(viewer.root.position) <= 6.5;
  }

  applyBlind(dur = 0.5, attacker = null) {
    if (!this.alive || this.isCatAttached) return;
    if (Game.isOnline && this.isRemote) {
      MultiplayerManager.sendEvent({ kind: 'blind', targetId: this.id, dur });
      return;
    }
    if (this.tryBlockWithShield()) return;
    this.blindTimer = Math.max(this.blindTimer, dur);
    HUD.spawnPopup(this.root.position, `👁️ 致盲 ${dur}s`, '#b4ff00');
  }

  buildStatusVisuals() {
    this.shieldMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.8, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0xff7043, transparent: true, opacity: 0.3, wireframe: true })
    );
    this.shieldMesh.position.y = 1.3;
    this.shieldMesh.visible = false;
    this.root.add(this.shieldMesh);

    this.castMesh = new THREE.Group();
    const circle = new THREE.Mesh(
      new THREE.RingGeometry(1.65, 2.35, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    circle.rotation.x = -Math.PI / 2;
    circle.position.y = 0.14;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.8, 4.2, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.y = 2.1;
    this.castMesh.add(circle, beam);
    this.castMesh.visible = false;
    this.root.add(this.castMesh);

    this.stunMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.08, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd54f })
    );
    this.stunMesh.rotation.x = Math.PI / 2;
    this.stunMesh.position.y = 3.05;
    this.stunMesh.visible = false;
    this.root.add(this.stunMesh);

    this.iceMesh = new THREE.Mesh(
      new THREE.RingGeometry(1.3, 1.65, 20),
      new THREE.MeshBasicMaterial({ color: 0x40c4ff, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    this.iceMesh.rotation.x = -Math.PI / 2;
    this.iceMesh.position.y = 0.1;
    this.iceMesh.visible = false;
    this.root.add(this.iceMesh);

    this.dragonGroup = new THREE.Group();
    const segCount = 12;
    for (let i = 0; i < segCount; i++) {
      const t = i / segCount;
      const r = i === 0 ? 0.42 : 0.34 * (1 - t * 0.55);
      const seg = new THREE.Mesh(
        i === 0 ? new THREE.ConeGeometry(0.45, 0.95, 8) : new THREE.SphereGeometry(r, 10, 10),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0xffd54f : (i % 2 === 0 ? 0x00e676 : 0x00e5ff) })
      );
      const angle = -i * 0.32;
      seg.position.set(Math.cos(angle) * 2.5, 1.3 + Math.sin(i * 0.7) * 0.45, Math.sin(angle) * 2.5);
      if (i === 0) seg.rotation.z = -Math.PI / 2;
      this.dragonGroup.add(seg);
    }
    this.dragonGroup.visible = false;
    this.root.add(this.dragonGroup);
  }

  createOverheadBar() {
    const tagMap = { chariot: '中象·車', rat: '老鼠', yakiniku: '燒肉', pasta: '意粉' };
    const el = document.createElement('div');
    el.className = 'overhead-bar';
    el.innerHTML = `
      <div class="oh-statuses"></div>
      <div class="oh-header">
        <span>${this.name}</span>
        <span class="oh-form-tag">${this.isDummy ? '假人' : (tagMap[this.charId] || '中象·車')}</span>
      </div>
      <div class="oh-gundam-track">
        <div class="oh-gundam-fill"></div>
        <div class="oh-gundam-text">🤖 800</div>
      </div>
      <div class="oh-hp-row">
        <div class="oh-rating-badge"></div>
        <div class="oh-hp-track">
          <div class="oh-hp-fill ${this.team}"></div>
          <div class="oh-hp-text">1000 / 1000</div>
        </div>
      </div>
    `;
    document.getElementById('world-overlay').appendChild(el);
    this.ohEl = el;
    this.ohStatuses = el.querySelector('.oh-statuses');
    this.ohFormTag = el.querySelector('.oh-form-tag');
    this.ohGundamTrack = el.querySelector('.oh-gundam-track');
    this.ohGundamFill = el.querySelector('.oh-gundam-fill');
    this.ohGundamText = el.querySelector('.oh-gundam-text');
    this.ohRatingBadge = el.querySelector('.oh-rating-badge');
    this.ohHpFill = el.querySelector('.oh-hp-fill');
    this.ohHpText = el.querySelector('.oh-hp-text');
  }

  refreshShogiModel() {
    if (this.isDummy || this.charId !== 'chariot' || !this.shogiNormalModel) return;
    const promoted = this.isAnyPromoted();
    this.shogiNormalModel.visible = !promoted;
    this.shogiPromotedModel.visible = promoted;
    if (this.form === 2) {
      this.ohFormTag.textContent = promoted ? '將棋·龍王' : '將棋·飛車';
      this.ohFormTag.classList.toggle('promoted', promoted);
    }
  }

  setForm(newForm, silent = false) {
    if (this.isDummy || this.charId !== 'chariot') return;
    this.form = newForm % 3;
    if (this.isCatAttached) {
      this.models.forEach(m => { m.visible = false; });
      return;
    }
    this.models.forEach((m, idx) => { m.visible = (idx === this.form); });
    const fData = CHARACTERS[0].forms[this.form];
    const isPromotedShogi = (this.form === 2 && this.isAnyPromoted());
    this.ohFormTag.textContent = isPromotedShogi ? '將棋·龍王' : fData.shortName;
    this.ohFormTag.classList.toggle('promoted', isPromotedShogi);

    if (!silent) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.5, 0.1, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0x22ff88, transparent: true, opacity: 0.9 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(this.root.position.x, 0.3, this.root.position.z);
      World.addVfx(ring, 0.4, (m, p) => {
        m.position.y = 0.3 + p * 2.5;
        m.scale.setScalar(1 + p * 0.5);
        m.material.opacity = 1 - p;
      });
    }
  }

  tryBlockWithShield() {
    if (this.isCatAttached || this.invulnTimer > 0 || this.nuodengTimer > 0) return true;
    if (this.shieldTimer > 0) {
      this.shieldTimer = 0;
      Sound.play('block');
      HUD.spawnPopup(this.root.position, '免疫!', '#ffd54f');
      return true;
    }
    return false;
  }

  takeDamage(amount, isSelfDamage = false, customLabel = null, attacker = null, preserveOneHp = false) {
    if (!this.alive || this.isCatAttached) return false;
    if (!isSelfDamage && this.nuodengTimer > 0) {
      HUD.spawnPopup(this.root.position, '💖 諾登守護!', '#ff80ab');
      return false;
    }
    if (attacker && attacker !== this) this.lastAttacker = attacker;

    // 超載效果：下一發對敵攻擊傷害×2
    let effAmount = amount;
    if (!isSelfDamage && attacker && attacker !== this && attacker.nextAttackDouble && effAmount > 0) {
      attacker.nextAttackDouble = false;
      effAmount *= 2;
      customLabel = `⚡雙倍 -${Math.round(effAmount)}`;
      HUD.spawnPopup(attacker.root.position, '⚡雙倍傷害觸發!', '#ffd54f');
    }

    if (Game.isOnline && this.isRemote) {
      MultiplayerManager.sendEvent({
        kind: 'damage',
        targetId: this.id,
        amount: effAmount,
        label: customLabel || `-${Math.round(effAmount)}`
      });
      if (attacker && attacker.isPlayer && !isSelfDamage) {
        HUD.registerComboHit();
        World.addShake(0.32, 0.14);
      }
      return true;
    }

    // 被攻擊立刻解除主動睡覺
    if (!isSelfDamage && this.isSleeping) {
      this.wakeUp('驚醒!');
    }

    // 閃避率判定（含意粉被動+20%、超高閃避+50%、我是區疊加）
    const effDodge = this.getEffectiveDodgeChance();
    if (!isSelfDamage && effDodge > 0) {
      if (effDodge >= 1.0 || Math.random() < effDodge) {
        Sound.play('dash');
        HUD.spawnPopup(this.root.position, '閃避!', '#00e5ff');
        return false;
      }
    }

    if (!isSelfDamage && this.tryBlockWithShield()) return false;

    // 催眠霧昏睡中受擊：立刻驚醒且叫醒的那一下傷害×2
    if (!isSelfDamage && this.hypnosSleepTimer > 0 && effAmount > 0) {
      this.hypnosSleepTimer = 0;
      effAmount *= 2;
      customLabel = `💤驚醒雙倍 -${Math.round(effAmount * this.damageTakenMult)}`;
    }

    let scaledAmt = isSelfDamage ? effAmount : effAmount * this.damageTakenMult;
    // 超載效果：下一次受到的傷害×0.1
    if (!isSelfDamage && this.nextDamageTenth) {
      this.nextDamageTenth = false;
      scaledAmt *= 0.1;
      customLabel = `🛡️減傷 -${Math.max(1, Math.round(scaledAmt))}`;
      HUD.spawnPopup(this.root.position, '🛡️減傷90%!', '#80d8ff');
    }
    const finalDmg = Math.max(1, Math.round(scaledAmt));

    // 高達 800 獨立血量：優先抵扣高達血量，本體不掉血
    if (!isSelfDamage && this.gundamTimer > 0 && this.gundamHp > 0) {
      this.gundamHp = Math.max(0, this.gundamHp - finalDmg);
      HUD.spawnPopup(this.root.position, `🤖高達 -${finalDmg}`, '#40c4ff');
      if (attacker && attacker.isPlayer) {
        HUD.registerComboHit();
        World.addShake(0.28, 0.12);
      }
      if (this.gundamHp <= 0) {
        this.exitGundam('高達擊破!');
      }
      return true;
    }

    const minFloor = preserveOneHp ? 1 : 0;
    this.hp = Math.max(minFloor, this.hp - finalDmg);
    HUD.spawnPopup(this.root.position, customLabel || (isSelfDamage ? `自傷 -${finalDmg}` : `-${finalDmg}`), isSelfDamage ? '#ff9100' : '#ff5252');

    if (attacker && attacker.isPlayer && !isSelfDamage) {
      HUD.registerComboHit();
      World.addShake(0.32, 0.14);
    }
    if (this.isPlayer) World.addShake(0.42, 0.18);

    if (this.hp <= 0) {
      if (this.isDummy) {
        this.hp = this.maxHp;
        HUD.spawnPopup(this.root.position, '假人回滿', '#22ff88');
      } else {
        this.deaths++;
        this.alive = false;
        this.isSleeping = false;
        this.root.visible = false;
        this.ohEl.style.display = 'none';
        this.satelliteMeshes.forEach(m => { m.visible = false; });

        if (Game.lockedTarget === this) Game.lockedTarget = Game.findNearestInViewEnemy(Game.player);

        // 通知魔法貓貓等宿主死亡邏輯
        SoulRuntime.onUnitDied(this);

        if (this.lastAttacker && this.lastAttacker !== this) {
          if (Game.isOnline && this.lastAttacker.isRemote) {
            MultiplayerManager.sendEvent({ kind: 'kill_credit', killerId: this.lastAttacker.id });
          } else {
            Game.onUnitKill(this.lastAttacker);
          }
        }

        if (Game.modeConfig && Game.modeConfig.hasRespawn) {
          this.respawnTimer = 3.0;
          if (Game.isOnline && this.isPlayer) MultiplayerManager.pushLocalState(true);
        } else {
          if (Game.isOnline && this.isPlayer) MultiplayerManager.pushLocalState(true);
          Game.checkMatchEnd();
        }
        if (HUD.rosterVisible) HUD.renderRoster();
      }
    }
    return true;
  }

  updateSatellites(dt) {
    if (this.satelliteCount <= 0 || this.satelliteMeshes.length === 0) return;
    const active = this.alive && !this.isCatAttached;
    // 每 1s 轉半圈 (Math.PI rad/s)
    this.satelliteAngle += Math.PI * dt;
    const orbitR = 3.0 * Math.max(0.75, this.scaleMult);

    for (let i = 0; i < this.satelliteMeshes.length; i++) {
      const mesh = this.satelliteMeshes[i];
      mesh.visible = active;
      if (!active) continue;

      const angle = this.satelliteAngle + (i / this.satelliteMeshes.length) * Math.PI * 2;
      const sx = this.root.position.x + Math.cos(angle) * orbitR;
      const sz = this.root.position.z + Math.sin(angle) * orbitR;
      mesh.position.set(sx, 1.25 * Math.max(0.7, this.scaleMult), sz);
      mesh.rotation.y += dt * 4;

      if (this.isRemote) continue;

      const cdMap = this.satelliteHitCds[i];
      for (const [uid, rem] of cdMap.entries()) {
        if (rem - dt <= 0) cdMap.delete(uid);
        else cdMap.set(uid, rem - dt);
      }

      for (const u of Game.units) {
        if (!Game.isHostile(this, u) || cdMap.has(u.id)) continue;
        const hitR = 0.65 + Math.max(0.45, 0.9 * (u.scaleMult || 1));
        const d = Math.hypot(u.root.position.x - sx, u.root.position.z - sz);
        if (d <= hitR) {
          cdMap.set(u.id, 0.45);
          const dmg = Math.round(20 * this.damageMult);
          u.takeDamage(dmg, false, `🛰️ -${dmg}`, this);
          Sound.play('shot');
        }
      }
    }
  }

  update(dt) {
    if (!this.alive) {
      this.satelliteMeshes.forEach(m => { m.visible = false; });
      if (Game.modeConfig && Game.modeConfig.hasRespawn && !this.isRemote && this.respawnTimer > 0) {
        this.respawnTimer -= dt;
        if (this.isPlayer) {
          document.getElementById('respawn-banner').classList.add('show');
          document.getElementById('respawn-sec').textContent = Math.max(0, this.respawnTimer).toFixed(1);
        }
        if (this.respawnTimer <= 0) {
          this.alive = true;
          this.hp = this.maxHp;
          this.stunTimer = 0;
          this.castLockTimer = 0;
          this.isSleeping = false;
          this.sonicActive = false;
          this.umaPrepTimer = 0;
          this.umaSprintTimer = 0;
          this.pastaWrapTimer = 0;
          this.hypnosSleepTimer = 0;
          this.allNighterTimer = 0;
          this.antiAddictionTimer = 0;
          this.nuodengTimer = 0;
          this.soulArrowShotsLeft = 0;
          this.phoebeLockTimer = 0;
          this.phoebeLaserTimer = 0;
          this.setPhoebeHats(0);
          this.exitGundam(null);
          this.invulnTimer = 1.5;
          // 每次復活挑選不同且遠離敵人的安全隨機復活點，防止被堵復活點
          let bestPos = null, bestScore = -Infinity;
          for (let tries = 0; tries < 14; tries++) {
            const ang = Math.random() * Math.PI * 2;
            const rad = (0.35 + Math.random() * 0.45) * Game.arenaRadius;
            const cand = new THREE.Vector3(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
            const fromLast = this.lastRespawnPos ? cand.distanceTo(this.lastRespawnPos) : 999;
            if (fromLast < Math.min(20, Game.arenaRadius * 0.5) && tries < 10) continue;
            let minEnemyD = 999;
            for (const u of Game.units) {
              if (u !== this && u.alive) {
                minEnemyD = Math.min(minEnemyD, cand.distanceTo(u.root.position));
              }
            }
            const sc = minEnemyD + fromLast * 0.25;
            if (sc > bestScore) { bestScore = sc; bestPos = cand; }
          }
          if (bestPos) {
            this.root.position.copy(bestPos);
            this.lastRespawnPos.copy(bestPos);
          } else {
            this.root.position.copy(this.spawnPos);
          }
          this.root.visible = true;
          this.ohEl.style.display = 'flex';
          this.updateCatVisualState();
          if (this.isPlayer) document.getElementById('respawn-banner').classList.remove('show');
          HUD.spawnPopup(this.root.position, '隨機點復活！', '#22ff88');
          if (Game.isOnline && this.isPlayer) MultiplayerManager.pushLocalState(true);
        }
      }
      return;
    }

    if (this.isRemote) {
      if (!this.isCatAttached) {
        this.root.position.lerp(this.netTargetPos, Math.min(1, dt * 14));
        let diff = this.netTargetRotY - this.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.root.rotation.y += diff * Math.min(1, dt * 14);
        this.facing.set(Math.sin(this.root.rotation.y), 0, Math.cos(this.root.rotation.y)).normalize();
      }
      if (this.nuodengTimer > 0) this.nuodengTimer = Math.max(0, this.nuodengTimer - dt);
      if (this.hypnosSleepTimer > 0) this.hypnosSleepTimer = Math.max(0, this.hypnosSleepTimer - dt);
      if (this.allNighterTimer > 0) this.allNighterTimer = Math.max(0, this.allNighterTimer - dt);
      if (this.antiAddictionTimer > 0) this.antiAddictionTimer = Math.max(0, this.antiAddictionTimer - dt);
      if (this.phoebeLockTimer > 0) this.phoebeLockTimer = Math.max(0, this.phoebeLockTimer - dt);
      if (this.phoebeLaserTimer > 0) this.phoebeLaserTimer = Math.max(0, this.phoebeLaserTimer - dt);
    } else {
      // 修復雙充能 Bug：以充能數 < 最大充能數為不變量驅動冷卻，絕不會卡在 x0 且不進冷卻
      for (let f = 0; f < 3; f++) {
        for (let s = 0; s < 3; s++) {
          if (this.charges[f][s] < this.maxCharges[s]) {
            if (this.cooldowns[f][s] > 0) {
              this.cooldowns[f][s] = Math.max(0, this.cooldowns[f][s] - dt);
            }
            if (this.cooldowns[f][s] <= 0) {
              this.charges[f][s]++;
              if (this.charges[f][s] < this.maxCharges[s]) {
                this.cooldowns[f][s] = Skills.getEffectiveCooldown(this, s, Skills.getBaseCooldown(this, f, s));
              } else {
                this.cooldowns[f][s] = 0;
              }
            }
          } else {
            this.cooldowns[f][s] = 0;
          }
        }
      }
      if (this.switchCharges < this.maxCharges[3]) {
        if (this.switchCd > 0) {
          this.switchCd = Math.max(0, this.switchCd - dt);
        }
        if (this.switchCd <= 0) {
          this.switchCharges++;
          if (this.switchCharges < this.maxCharges[3]) {
            this.switchCd = Skills.getEffectiveCooldown(this, 3, Skills.getBaseCooldown(this, this.form, 3));
          } else {
            this.switchCd = 0;
          }
        }
      } else {
        this.switchCd = 0;
      }

      if (this.stunTimer > 0) this.stunTimer = Math.max(0, this.stunTimer - dt);
      if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
      if (this.slow10Timer > 0) this.slow10Timer = Math.max(0, this.slow10Timer - dt);
      if (this.slow50Timer > 0) this.slow50Timer = Math.max(0, this.slow50Timer - dt);
      if (this.speedBuffTimer > 0) this.speedBuffTimer = Math.max(0, this.speedBuffTimer - dt);
      if (this.castLockTimer > 0) this.castLockTimer = Math.max(0, this.castLockTimer - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.blindTimer > 0) this.blindTimer = Math.max(0, this.blindTimer - dt);

      // 新超載效果：連續彈開周圍敵人 3 次
      if (this.overloadPushLeft > 0 && !this.isCatAttached) {
        this.overloadPushTick -= dt;
        if (this.overloadPushTick <= 0) {
          this.overloadPushTick = 0.6;
          this.overloadPushLeft--;
          Skills.triggerAura(this, 'push');
        }
      }

      // 雙排被動：燒肉與意粉彼此在 22 單位內時移速×1.5
      if (this.charId === 'yakiniku' || this.charId === 'pasta') {
        const partnerId = this.charId === 'yakiniku' ? 'pasta' : 'yakiniku';
        this.duoBoostActive = Game.units.some(u =>
          u !== this && u.alive && u.charId === partnerId &&
          this.root.position.distanceTo(u.root.position) <= 22
        );
      } else {
        this.duoBoostActive = false;
      }

      // 燒肉專屬更新：干勁 20s 抽選、獵殺者、長按聲波、賽馬娘蓄力與不可停衝刺
      if (this.charId === 'yakiniku') {
        this.moodTimer -= dt;
        if (this.moodTimer <= 0) {
          this.moodTimer = 20.0;
          const moods = ['best', 'normal', 'worst'];
          this.mood = moods[Math.floor(Math.random() * 3)];
          if (this.mood === 'best') HUD.spawnPopup(this.root.position, '⬆ 絕好調!', '#ff80ab');
          else if (this.mood === 'worst') HUD.spawnPopup(this.root.position, '⬇ 絕不調!', '#c27dff');
          else HUD.spawnPopup(this.root.position, '干勁：普通', '#cfd8dc');
        }
        if (this.hunterBuffTimer > 0) {
          this.hunterBuffTimer = Math.max(0, this.hunterBuffTimer - dt);
          if (this.hunterBuffTimer <= 0) {
            this.hunterDebuffTimer = 3.0;
            HUD.spawnPopup(this.root.position, '獵殺結束·虛弱3s (傷×0.67)', '#b0bec5');
          }
        } else if (this.hunterDebuffTimer > 0) {
          this.hunterDebuffTimer = Math.max(0, this.hunterDebuffTimer - dt);
        }
        if (this.sonicActive) {
          if (this.stunTimer > 0 || this.isSleeping || this.isCatAttached || this.umaSprintTimer > 0) {
            this.sonicActive = false;
          } else {
            this.satiety = Math.max(0, this.satiety - 2 * dt);
            this.deliciousness = Math.max(0, this.deliciousness - 2 * dt);
            this.sonicTick -= dt;
            if (this.sonicTick <= 0) {
              this.sonicTick += 0.1;
              Skills.emitSonicPulse(this);
            }
            if (this.isPlayer) HUD.updatePassiveBar();
          }
        }
        if (this.umaPrepTimer > 0) {
          this.umaPrepTimer -= dt;
          if (this.umaPrepTimer <= 0) {
            this.umaPrepTimer = 0;
            this.umaSprintTimer = this.umaLastSpurt ? 7.0 : 5.0;
            Sound.play('dragon');
            HUD.spawnPopup(this.root.position, this.umaLastSpurt ? '🏇 最後衝刺! (7s)' : '🏇 全速衝刺! (5s)', '#ff4081');
          }
        } else if (this.umaSprintTimer > 0) {
          this.umaSprintTimer = Math.max(0, this.umaSprintTimer - dt);
          const spd = this.getCurrentSpeed();
          // 轉向略微調低難度：保留漂移手感但更容易貼邊控制
          const maxTurnRate = spd / Math.max(8.5, Game.arenaRadius * 0.56);
          let desired = null;
          if (this.isPlayer) {
            const mv = Input.getMoveVector();
            if (mv.lengthSq() > 0.01) desired = mv;
          } else {
            const e = Game.findNearestEnemy(this);
            if (e) {
              desired = new THREE.Vector3().subVectors(e.root.position, this.root.position);
              desired.y = 0;
              if (desired.lengthSq() > 0.01) desired.normalize();
            }
          }
          let curAng = Math.atan2(this.facing.x, this.facing.z);
          if (desired) {
            const tgtAng = Math.atan2(desired.x, desired.z);
            let diff = tgtAng - curAng;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const step = Math.max(-maxTurnRate * dt, Math.min(maxTurnRate * dt, diff));
            curAng += step;
          }
          this.facing.set(Math.sin(curAng), 0, Math.cos(curAng)).normalize();
          this.root.rotation.y = curAng;
          this.root.position.addScaledVector(this.facing, spd * dt);

          // 撞飛擋路敵人（向左右兩側飛去，扣 300 血）
          for (const [uid, rem] of this.umaHitCds.entries()) {
            if (rem - dt <= 0) this.umaHitCds.delete(uid);
            else this.umaHitCds.set(uid, rem - dt);
          }
          for (const u of Game.units) {
            if (!Game.isHostile(this, u) || this.umaHitCds.has(u.id)) continue;
            const hitR = 1.6 + Math.max(0.6, 0.9 * (u.scaleMult || 1));
            if (Math.hypot(u.root.position.x - this.root.position.x, u.root.position.z - this.root.position.z) <= hitR) {
              this.umaHitCds.set(u.id, 0.65);
              const perp = new THREE.Vector3(-this.facing.z, 0, this.facing.x);
              const rel = new THREE.Vector3().subVectors(u.root.position, this.root.position);
              const side = (rel.x * perp.x + rel.z * perp.z) >= 0 ? 1 : -1;
              if (!u.isRemote) {
                u.dashVel.copy(perp).multiplyScalar(side * 26);
                u.dashTimer = 0.32;
              }
              Sound.play('boom');
              World.addShake(0.45, 0.2);
              const dmg = Math.round(300 * this.getAttackDamageMult());
              u.takeDamage(dmg, false, `🏇撞飛 -${dmg}`, this);
            }
          }
          // 撞牆判定：停下衝刺並扣 300 血（最後衝刺必留 1 滴血）
          const wallDist = Math.hypot(this.root.position.x, this.root.position.z);
          if (wallDist >= Game.arenaRadius - 1.55) {
            this.umaSprintTimer = 0;
            Sound.play('boom');
            World.addShake(0.6, 0.25);
            this.takeDamage(300, true, this.umaLastSpurt ? '撞牆保留1血!' : '撞牆 -300', this, this.umaLastSpurt);
          }
        }
      }

      // 意粉專屬更新：高達 16s & 2s 雷射炮、超高閃避、賽馬娘2號 10s 評分
      if (this.charId === 'pasta') {
        if (this.gundamTimer > 0 && this.gundamHp > 0) {
          this.gundamTimer -= dt;
          this.gundamLaserTick -= dt;
          if (this.gundamLaserTick <= 0) {
            this.gundamLaserTick += 2.0;
            Skills.fireGundamLaser(this);
          }
          if (this.gundamTimer <= 0) {
            this.exitGundam('高達時間結束');
          }
        }
        if (this.ultraDodgeTimer > 0) {
          this.ultraDodgeTimer = Math.max(0, this.ultraDodgeTimer - dt);
        }
        if (this.uma2Timer > 0) {
          this.uma2Timer -= dt;
          if (this.uma2Timer <= 0) {
            this.uma2Timer = 0;
            this.uma2Grades = '';
            this.uma2AtkMult = 1.0;
            this.uma2SpdMult = 1.0;
            if (this.uma2HpBonus > 0) {
              this.maxHp = Math.max(100, this.maxHp - this.uma2HpBonus);
              this.hp = Math.min(this.hp, this.maxHp);
              this.uma2HpBonus = 0;
            }
          }
        }
      }

      // 通用狀態：意粉纏繞 3s（每秒扣 50 血，3s 後爆炸打 150 血）
      if (this.pastaWrapTimer > 0) {
        this.pastaWrapTimer -= dt;
        this.pastaWrapTick -= dt;
        if (this.pastaWrapTick <= 0 && this.pastaWrapTimer > 0) {
          this.pastaWrapTick += 1.0;
          const atk = this.pastaWrapAttacker;
          const dotDmg = Math.round(50 * (atk ? atk.getAttackDamageMult() : 1));
          this.takeDamage(dotDmg, false, `🍝纏繞 -${dotDmg}`, atk);
        }
        if (this.pastaWrapTimer <= 0 && this.alive) {
          this.pastaWrapTimer = 0;
          const atk = this.pastaWrapAttacker;
          const boomDmg = Math.round(200 * (atk ? atk.getAttackDamageMult() : 1));
          Sound.play('boom');
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.5, 2.8, 24),
            new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(this.root.position.x, 0.5, this.root.position.z);
          World.addVfx(ring, 0.4, (m, p) => { m.scale.setScalar(1 + p * 1.2); m.material.opacity = 0.9 * (1 - p); });
          this.takeDamage(boomDmg, false, `🍝爆炸 -${boomDmg}`, atk);
          this.pastaWrapAttacker = null;
        }
      }

      // 老鼠隱身判定（主動 3s；或剩餘次數 > 0 時不動 3s 被動隱身）
      if (this.charId === 'rat') {
        const moved = Math.hypot(this.root.position.x - this.lastPosX, this.root.position.z - this.lastPosZ) > 0.025;
        this.lastPosX = this.root.position.x;
        this.lastPosZ = this.root.position.z;
        if (this.activeStealthTimer > 0) {
          this.activeStealthTimer = Math.max(0, this.activeStealthTimer - dt);
          this.isStealthed = true;
        } else if (this.sneakyUsesLeft > 0) {
          if (!moved && this.castLockTimer <= 0) {
            this.stillTimer += dt;
            this.isStealthed = this.stillTimer >= 3.0;
          } else {
            this.stillTimer = 0;
            this.isStealthed = false;
          }
        } else {
          this.stillTimer = 0;
          this.isStealthed = false;
        }
      }

      // 修普諾斯專屬更新：催眠霧隱身、網癮少年（通宵開黑6s自傷75/s → 防沉迷2s）、呼叫諾登回血無敵、魂之巨矢4連射
      if (this.charId === 'hypnos') {
        this.isStealthed = !!this.inHypnosFogStealth && this.nuodengTimer <= 0;
        if (this.allNighterTimer > 0) {
          this.allNighterTimer -= dt;
          this.allNighterTick -= dt;
          if (this.allNighterTick <= 0 && this.alive) {
            this.allNighterTick += 1.0;
            this.takeDamage(75, true, '🎮熬夜 -75', this);
          }
          if (this.allNighterTimer <= 0 && this.alive) {
            this.allNighterTimer = 0;
            this.antiAddictionTimer = 2.0;
            HUD.spawnPopup(this.root.position, '⛔ 防沉迷 2s (禁技能/速×0.65)', '#b0bec5');
          }
        } else if (this.antiAddictionTimer > 0) {
          this.antiAddictionTimer = Math.max(0, this.antiAddictionTimer - dt);
        }
        if (this.nuodengTimer > 0) {
          this.nuodengTimer = Math.max(0, this.nuodengTimer - dt);
          if (this.nuodengHealRemaining > 0 && this.alive) {
            const stepHeal = Math.min(this.nuodengHealRemaining, this.nuodengHealRate * dt);
            this.nuodengHealRemaining -= stepHeal;
            this.hp = Math.min(this.maxHp, this.hp + stepHeal);
          }
        }
        if (this.soulArrowShotsLeft > 0 && this.alive && this.hypnosSleepTimer <= 0 && this.stunTimer <= 0 && this.nuodengTimer <= 0) {
          this.soulArrowTick -= dt;
          if (this.soulArrowTick <= 0) {
            this.soulArrowTick += 0.11;
            this.soulArrowShotsLeft--;
            Skills.fireSingleSoulArrow(this, this.soulArrowDir || this.facing.clone());
          }
        }
      }

      // 菲比啾比專屬：4 技能持續激光（期間鎖定朝向無法轉向，每 0.1s 造成 20×1.1^帽子數 傷害）
      if (this.phoebeLaserTimer > 0) {
        if (!this.alive || this.stunTimer > 0 || this.hypnosSleepTimer > 0) {
          Skills.stopPhoebeLaser(this, false);
        } else {
          if (this.phoebeLaserDir) {
            this.facing.copy(this.phoebeLaserDir);
            this.root.rotation.y = Math.atan2(this.phoebeLaserDir.x, this.phoebeLaserDir.z);
          }
          this.phoebeLaserTimer -= dt;
          this.phoebeLaserTick -= dt;
          if (this.phoebeLaserTick <= 0) {
            this.phoebeLaserTick += 0.1;
            Skills.tickPhoebeLaser(this);
          }
          if (this.phoebeLaserTimer <= 0) {
            Skills.stopPhoebeLaser(this, false);
          }
        }
      }
      if (this.phoebeLockTimer > 0) {
        this.phoebeLockTimer = Math.max(0, this.phoebeLockTimer - dt);
      }

      // 通用狀態：催眠霧昏睡 3s（頭頂週期飄出 Zzz）
      if (this.hypnosSleepTimer > 0) {
        this.hypnosSleepTimer = Math.max(0, this.hypnosSleepTimer - dt);
        this.hypnosZzzTick -= dt;
        if (this.hypnosZzzTick <= 0 && this.hypnosSleepTimer > 0) {
          this.hypnosZzzTick = 0.85;
          HUD.spawnPopup(this.root.position, 'Zzz', '#e1bee7');
        }
      }

      // 睡覺回復：每秒回 15 血
      if (this.isSleeping && !this.isCatAttached) {
        if (this.hp < this.maxHp) {
          this.hp = Math.min(this.maxHp, this.hp + 15 * dt);
        }
        this.sleepHealTick -= dt;
        if (this.sleepHealTick <= 0) {
          this.sleepHealTick += 1.0;
          HUD.spawnPopup(this.root.position, '💤 +15', '#80d8ff');
        }
      }

      if ((this.hasPushAura || this.hasPullAura) && !this.isCatAttached) {
        this.auraTimer -= dt;
        if (this.auraTimer <= 0) {
          this.auraTimer = 1.0;
          if (this.hasPushAura) Skills.triggerAura(this, 'push');
          if (this.hasPullAura) Skills.triggerAura(this, 'pull');
        }
      }

      if (this.dashTimer > 0 && !this.isCatAttached) {
        this.dashTimer -= dt;
        this.root.position.addScaledVector(this.dashVel, dt);
      }

      if (!this.isCatAttached) {
        const dist = Math.hypot(this.root.position.x, this.root.position.z);
        const maxR = Game.arenaRadius - 1.3;
        if (dist > maxR) {
          this.root.position.x = (this.root.position.x / dist) * maxR;
          this.root.position.z = (this.root.position.z / dist) * maxR;
        }
      }
    }

    this.updateSatellites(dt);

    if (!this.isCatAttached) {
      this.shieldMesh.visible = this.shieldTimer > 0 || this.invulnTimer > 0;
      if (this.shieldMesh.visible) this.shieldMesh.rotation.y += dt * 2.5;

      this.castMesh.visible = this.castLockTimer > 0;
      if (this.castMesh.visible) this.castMesh.rotation.y += dt * 4.8;

      this.stunMesh.visible = this.stunTimer > 0;
      if (this.stunMesh.visible) this.stunMesh.rotation.z += dt * 6;

      this.iceMesh.visible = this.slow10Timer > 0;
      this.dragonGroup.visible = this.slow50Timer > 0;
      if (this.dragonGroup.visible) this.dragonGroup.rotation.y += dt * 3.8;
      if (this.gundamMesh) {
        const gOn = this.gundamTimer > 0 && this.gundamHp > 0;
        this.gundamMesh.visible = gOn;
        this.updateVisualScale();
      }
      if (this.pastaTangleMesh) {
        this.pastaTangleMesh.visible = this.pastaWrapTimer > 0;
        if (this.pastaTangleMesh.visible) this.pastaTangleMesh.rotation.y += dt * 3.5;
      }
      if (this.charId === 'hypnos' && this.models[0]) {
        const tWing = performance.now() * 0.005;
        const lw = this.models[0].userData.leftWing;
        const rw = this.models[0].userData.rightWing;
        if (lw && rw) {
          lw.rotation.y = Math.sin(tWing) * 0.22;
          rw.rotation.y = -Math.sin(tWing) * 0.22;
        }
        const inEmbrace = this.nuodengTimer > 0;
        if (this.nuodengMesh) {
          this.nuodengMesh.visible = inEmbrace;
          if (inEmbrace && this.nuodengMesh.userData.halo) {
            this.nuodengMesh.userData.halo.rotation.y += dt * 1.6;
          }
        }
      }
      if (this.phoebeLaserMesh) {
        const lOn = this.phoebeLaserTimer > 0 && this.alive;
        this.phoebeLaserMesh.visible = lOn;
        if (lOn) {
          const pulse = 0.88 + Math.sin(performance.now() * 0.03) * 0.16;
          if (this.phoebeLaserMesh.userData.outer) this.phoebeLaserMesh.userData.outer.scale.set(pulse, 1, pulse);
          if (this.phoebeLaserMesh.userData.aura) this.phoebeLaserMesh.userData.aura.rotation.z += dt * 4.5;
        }
      }
      if (this.phoebeLockMesh) {
        this.phoebeLockMesh.visible = this.phoebeLockTimer > 0 && this.alive;
        if (this.phoebeLockMesh.visible) this.phoebeLockMesh.rotation.y += dt * 3.2;
      }

      if (!this.isDummy && this.shogiPromotedModel && this.shogiPromotedModel.visible) {
        const fr = this.shogiPromotedModel.userData.flameRing;
        if (fr) fr.rotation.z += dt * 2.6;
      }
      // 隱身可見度與半透明渲染
      const viewer = Game.player;
      const hidden = this.isStealthed && viewer && viewer !== this && !this.isStealthRevealedFor(viewer);
      this.root.visible = !hidden;
      this.models.forEach(m => {
        m.traverse(obj => {
          if (obj.isMesh && obj.material) {
            obj.material.transparent = this.isStealthed;
            obj.material.opacity = this.isStealthed ? 0.36 : 1.0;
          }
        });
      });
    }

    this.updateOverheadUI();
  }

  updateOverheadUI() {
    const viewer = Game.player;
    if (this.isStealthed && viewer && viewer !== this && !this.isStealthRevealedFor(viewer)) {
      this.ohEl.style.opacity = '0';
      if (this.nuodengEl) this.nuodengEl.style.display = 'none';
      return;
    }
    const gOn = this.gundamTimer > 0 && this.gundamHp > 0;
    const pos = this.root.position.clone();
    pos.y += this.isCatAttached ? 4.4 : (3.45 * this.scaleMult * (gOn ? 1.55 : 1.0));
    pos.project(World.camera);
    if (pos.z > 1) {
      this.ohEl.style.opacity = '0';
      if (this.nuodengEl) this.nuodengEl.style.display = 'none';
      return;
    }

    this.ohEl.style.opacity = '1';
    this.ohEl.style.left = `${(pos.x * 0.5 + 0.5) * window.innerWidth}px`;
    this.ohEl.style.top = `${(-pos.y * 0.5 + 0.5) * window.innerHeight}px`;

    if (this.ohGundamTrack) {
      this.ohGundamTrack.classList.toggle('show', gOn);
      if (gOn) {
        this.ohGundamFill.style.width = `${Math.max(0, (this.gundamHp / this.gundamMaxHp) * 100)}%`;
        this.ohGundamText.textContent = `🤖 高達 ${Math.ceil(this.gundamHp)}`;
      }
    }
    if (this.ohRatingBadge) {
      const hasRate = this.uma2Timer > 0 && this.uma2Grades;
      this.ohRatingBadge.classList.toggle('show', !!hasRate);
      if (hasRate) {
        this.ohRatingBadge.innerHTML = this.uma2Grades.split('').map(ch => `<span class="rate-${ch}">${ch}</span>`).join('');
      }
    }

    this.ohHpFill.style.width = `${Math.max(0, (this.hp / this.maxHp) * 100)}%`;
    this.ohHpText.textContent = `${Math.ceil(this.hp)} / ${this.maxHp}`;

    let badges = '';
    if (this.charId === 'yakiniku') {
      if (this.mood === 'best') badges += `<span class="mood-pill best"><span class="mood-arrow">⬆</span>絕好調</span>`;
      else if (this.mood === 'worst') badges += `<span class="mood-pill worst"><span class="mood-arrow">⬇</span>絕不調</span>`;
    }
    // 檢查是否被某個小蝌蚪綁定為媽媽
    const tadpoleChildren = Game.units.filter(u => u.tadpoleMomId === this.id && u.tadpoleTimer > 0);
    if (tadpoleChildren.length > 0) {
      badges += `<span class="status-badge" style="color:#80d8ff">🐸 媽媽</span>`;
    }
    if (this.isStealthed) badges += `<span class="status-badge" style="color:#b388ff">🫥 隱身</span>`;
    if (this.blindTimer > 0) badges += `<span class="status-badge" style="color:#b4ff00">👁️ 致盲</span>`;
    if (this.isCatAttached) badges += `<span class="status-badge" style="color:#ff80ab">🐱 附身無敵</span>`;
    if (this.catAttachedByIds.size > 0) badges += `<span class="status-badge" style="color:#ff80ab">🐱 貓貓祝福</span>`;
    if (this.hypnosSleepTimer > 0) badges += `<span class="zzz-float">Zzz</span><span class="status-badge" style="color:#e1bee7">💤昏睡 ${this.hypnosSleepTimer.toFixed(1)}s</span>`;
    if (this.allNighterTimer > 0) badges += `<span class="status-badge" style="color:#00e5ff">🎮通宵 ${this.allNighterTimer.toFixed(1)}s</span>`;
    if (this.antiAddictionTimer > 0) badges += `<span class="status-badge" style="color:#b0bec5">⛔防沉迷 ${this.antiAddictionTimer.toFixed(1)}s</span>`;
    if (this.nuodengTimer > 0) badges += `<span class="status-badge" style="color:#ff80ab">💖諾登無敵 ${this.nuodengTimer.toFixed(1)}s</span>`;
    if ((this.phoebeHats || 0) > 0) badges += `<span class="status-badge" style="color:#ffd54f">🎩帽子×${this.phoebeHats}</span>`;
    if (this.phoebeLockTimer > 0) badges += `<span class="status-badge" style="color:#40c4ff">🔒封鎖 ${this.phoebeLockTimer.toFixed(1)}s</span>`;
    if (this.phoebeLaserTimer > 0) badges += `<span class="status-badge" style="color:#ffd54f">✨激光 ${this.phoebeLaserTimer.toFixed(1)}s</span>`;
    if (this.isSleeping) badges += `<span class="status-badge" style="color:#80d8ff">💤 睡眠中</span>`;
    if (this.stunTimer > 0) badges += `<span class="status-badge" style="color:#ffd54f">眩暈 ${this.stunTimer.toFixed(1)}s</span>`;
    if (this.shieldTimer > 0) badges += `<span class="status-badge" style="color:#ff7043">霸王護盾 ${this.shieldTimer.toFixed(1)}s</span>`;
    if (this.slow10Timer > 0) badges += `<span class="status-badge" style="color:#40c4ff">減速10%</span>`;
    if (this.slow50Timer > 0) badges += `<span class="status-badge" style="color:#00e676">減速50% ${this.slow50Timer.toFixed(1)}s</span>`;
    if (this.speedBuffTimer > 0) badges += `<span class="status-badge" style="color:#00e5ff">⚡加速×1.8</span>`;
    if (this.nextAttackDouble) badges += `<span class="status-badge" style="color:#ffd54f">⚡下擊×2</span>`;
    if (this.nextDamageTenth) badges += `<span class="status-badge" style="color:#80d8ff">🛡️下傷×0.1</span>`;
    if (this.hunterBuffTimer > 0) badges += `<span class="status-badge" style="color:#ff5252">🔥獵殺 ${this.hunterBuffTimer.toFixed(1)}s</span>`;
    if (this.hunterDebuffTimer > 0) badges += `<span class="status-badge" style="color:#b0bec5">虛弱 ${this.hunterDebuffTimer.toFixed(1)}s</span>`;
    if (this.umaPrepTimer > 0) badges += `<span class="status-badge" style="color:#ffd54f">🏇蓄力 ${this.umaPrepTimer.toFixed(1)}s</span>`;
    if (this.umaSprintTimer > 0) badges += `<span class="status-badge" style="color:#ff4081">🏇衝刺 ${this.umaSprintTimer.toFixed(1)}s</span>`;
    if (this.pastaWrapTimer > 0) badges += `<span class="status-badge" style="color:#ffd54f">🍝纏繞 ${this.pastaWrapTimer.toFixed(1)}s</span>`;
    if (this.castLockTimer > 0) badges += `<span class="status-badge" style="color:#ffd54f">施法中</span>`;
    const effDodge = this.getEffectiveDodgeChance();
    if (effDodge > 0) badges += `<span class="status-badge" style="color:#00e5ff">閃避 ${Math.round(effDodge * 100)}%</span>`;
    if (this.isAnyPromoted()) badges += `<span class="status-badge" style="color:#ff5252">龍王升變</span>`;
    this.ohStatuses.innerHTML = badges;

    if (this.nuodengEl) {
      if (this.nuodengTimer > 0 && this.alive) {
        const nPos = this.root.position.clone();
        nPos.y += 1.75 * this.scaleMult;
        nPos.project(World.camera);
        if (nPos.z <= 1) {
          this.nuodengEl.style.display = 'flex';
          this.nuodengEl.style.left = `${(nPos.x * 0.5 + 0.5) * window.innerWidth}px`;
          this.nuodengEl.style.top = `${(-nPos.y * 0.5 + 0.5) * window.innerHeight}px`;
        } else {
          this.nuodengEl.style.display = 'none';
        }
      } else {
        this.nuodengEl.style.display = 'none';
      }
    }
  }

  destroy() {
    World.scene.remove(this.root);
    this.satelliteMeshes.forEach(m => World.scene.remove(m));
    this.satelliteMeshes = [];
    this.satelliteHitCds = [];
    if (this.ohEl && this.ohEl.parentNode) this.ohEl.parentNode.removeChild(this.ohEl);
    if (this.nuodengEl && this.nuodengEl.parentNode) this.nuodengEl.parentNode.removeChild(this.nuodengEl);
  }
}

/* =========================================================================
 * 7. 輸入控制 (PC WASD+QERCF+長按Tab戰績+123 / 手機虛擬搖杆)
 * ========================================================================= */
const Input = {
  keys: {},
  joyVec: new THREE.Vector3(),
  joyPointerId: null,
  joyCenter: { x: 0, y: 0 },

  init() {
    window.addEventListener('keydown', e => {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (e.key === 'Tab') {
        e.preventDefault();
        if (Game.running && !e.repeat) {
          HUD.setRosterVisible(true, true);
        }
        return;
      }
      if (SoulSystem.activeChoices && (e.key === '1' || e.key === '2' || e.key === '3')) {
        SoulSystem.pick(parseInt(e.key, 10) - 1);
        return;
      }
      const k = e.key.toLowerCase();
      this.keys[k] = true;
      if (!Game.running || !Game.player) return;
      if (k === 'q' && !e.repeat) Skills.cast(Game.player, 0);
      else if (k === 'e' && !e.repeat) Skills.cast(Game.player, 1);
      else if (k === 'r' && !e.repeat) Skills.cast(Game.player, 2);
      else if (k === 'c' && !e.repeat) Skills.cast(Game.player, 3);
      else if (k === 'f' && !e.repeat && Game.player.hasSleepSkill) Skills.cast(Game.player, 4);
    });

    window.addEventListener('keyup', e => {
      if (e.key === 'Tab') {
        e.preventDefault();
        if (HUD.rosterOpenedByTab) HUD.setRosterVisible(false);
        return;
      }
      const k = e.key.toLowerCase();
      this.keys[k] = false;
      if (k === 'e' && Game.player) Skills.releaseSkill(Game.player, 1);
    });

    window.addEventListener('blur', () => {
      this.keys = {};
      if (Game.player) Skills.releaseSkill(Game.player, 1);
      if (HUD.rosterOpenedByTab) HUD.setRosterVisible(false);
    });

    const zone = document.getElementById('joystick-zone');
    const knob = document.getElementById('joystick-knob');
    const maxR = 46;

    zone.addEventListener('pointerdown', e => {
      if (this.joyPointerId !== null) return;
      this.joyPointerId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      const rect = zone.getBoundingClientRect();
      this.joyCenter.x = rect.left + rect.width / 2;
      this.joyCenter.y = rect.top + rect.height / 2;
      this.updateJoy(e.clientX, e.clientY, knob, maxR);
    });
    zone.addEventListener('pointermove', e => {
      if (e.pointerId !== this.joyPointerId) return;
      this.updateJoy(e.clientX, e.clientY, knob, maxR);
    });
    const end = e => {
      if (e.pointerId !== this.joyPointerId) return;
      this.joyPointerId = null;
      this.joyVec.set(0, 0, 0);
      knob.style.transform = 'translate(0px, 0px)';
    };
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);
  },

  updateJoy(cx, cy, knob, maxR) {
    let dx = cx - this.joyCenter.x;
    let dy = cy - this.joyCenter.y;
    const d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    this.joyVec.set(dx / maxR, 0, dy / maxR);
  },

  getMoveVector() {
    const v = new THREE.Vector3();
    if (this.keys['w']) v.z -= 1;
    if (this.keys['s']) v.z += 1;
    if (this.keys['a']) v.x -= 1;
    if (this.keys['d']) v.x += 1;
    let out = v.lengthSq() > 0 ? v.normalize() : (this.joyVec.lengthSq() > 0.02 ? this.joyVec.clone() : v);
    if (out.lengthSq() > 0.001) {
      if (Settings.data.cameraRotate && typeof Game.camYaw === 'number') {
        const yaw = Game.camYaw;
        const fwd = -out.z;
        const right = out.x;
        const wx = fwd * Math.sin(yaw) - right * Math.cos(yaw);
        const wz = fwd * Math.cos(yaw) + right * Math.sin(yaw);
        out.set(wx, 0, wz);
      } else if (Game.isRedBottomView()) {
        // 紅方視角（紅方在下、藍方在上）：固定俯視鏡頭旋轉 180°，移動方向同步反轉
        out.x = -out.x;
        out.z = -out.z;
      }
    }
    return out;
  }
};

/* =========================================================================
 * 8. 練習模式控制台 (假人定時攻擊 / 自動躲避隕星 / 自動移動)
 * ========================================================================= */
const Practice = {
  autoAttack: false,
  autoDodge: false,
  autoMove: false,
  wanderTarget: null,
  wanderTimer: 0,
  attackTimer: 0,
  collapsed: false,

  resetState() {
    this.autoAttack = false;
    this.autoDodge = false;
    this.autoMove = false;
    this.wanderTarget = null;
    this.wanderTimer = 0;
    this.attackTimer = 0;
    this.syncUI();
  },

  toggleCollapse() {
    this.collapsed = !this.collapsed;
    document.getElementById('prac-body').classList.toggle('collapsed', this.collapsed);
    document.getElementById('prac-arrow').textContent = this.collapsed ? '▶' : '▼';
  },

  toggleAttack() {
    this.autoAttack = !this.autoAttack;
    this.attackTimer = 0.6;
    this.syncUI();
  },

  toggleDodge() {
    this.autoDodge = !this.autoDodge;
    this.syncUI();
  },

  toggleMove() {
    this.autoMove = !this.autoMove;
    this.wanderTarget = null;
    this.wanderTimer = 0;
    this.syncUI();
  },

  pickWanderTarget() {
    const angle = Math.random() * Math.PI * 2;
    const radius = 5 + Math.random() * (Game.arenaRadius - 11);
    this.wanderTarget = new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    this.wanderTimer = 2.2 + Math.random() * 2.3;
  },

  resetAll() {
    if (Game.player) {
      const p = Game.player;
      p.hp = p.maxHp;
      p.cooldowns = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      p.charges = [
        [p.maxCharges[0], p.maxCharges[1], p.maxCharges[2]],
        [p.maxCharges[0], p.maxCharges[1], p.maxCharges[2]],
        [p.maxCharges[0], p.maxCharges[1], p.maxCharges[2]]
      ];
      p.switchCd = 0;
      p.switchCharges = p.maxCharges[3];
      p.shogiS1Count = 0;
      p.shogiS1Promoted = false;
      p.shogiS2Count = 0;
      p.shogiS2Promoted = false;
      p.nuodengUses = 0;
      p.nuodengTimer = 0;
      p.allNighterTimer = 0;
      p.antiAddictionTimer = 0;
      p.hypnosSleepTimer = 0;
      p.phoebeLockTimer = 0;
      p.phoebeLaserTimer = 0;
      p.setPhoebeHats(0);
      p.sneakyUsesLeft = 3;
      p.refreshShogiModel();
      HUD.renderSkillBars();
    }
    const dummy = Game.units.find(u => u.isDummy);
    if (dummy) {
      dummy.hp = dummy.maxHp;
      dummy.slow10Timer = 0;
      dummy.slow50Timer = 0;
      dummy.stunTimer = 0;
      dummy.hypnosSleepTimer = 0;
      dummy.pastaWrapTimer = 0;
      dummy.phoebeLockTimer = 0;
      dummy.setPhoebeHats(0);
    }
    UI.toast('已重置假人、血量、冷卻與技能狀態');
  },

  switchChar(charId) {
    if (!Game.running || Game.mode !== 'practice') return;
    const c = CHARACTERS.find(ch => ch.id === charId && ch.unlocked);
    if (!c) return;
    const prevAtk = this.autoAttack;
    const prevDodge = this.autoDodge;
    const prevMove = this.autoMove;
    UI.selectedCharId = charId;
    Game.startOfflineMatch('practice', 'normal');
    this.autoAttack = prevAtk;
    this.autoDodge = prevDodge;
    this.autoMove = prevMove;
    this.syncUI();
    UI.toast(`已切換角色：${c.avatar} ${c.name}`);
  },

  syncUI() {
    document.getElementById('prac-btn-attack').classList.toggle('on', this.autoAttack);
    document.getElementById('prac-atk-state').textContent = this.autoAttack ? '開' : '關';
    document.getElementById('prac-btn-dodge').classList.toggle('on', this.autoDodge);
    document.getElementById('prac-dodge-state').textContent = this.autoDodge ? '開' : '關';
    document.getElementById('prac-btn-move').classList.toggle('on', this.autoMove);
    document.getElementById('prac-move-state').textContent = this.autoMove ? '開' : '關';
    const charRow = document.getElementById('prac-char-row');
    if (charRow) {
      const curId = Game.player ? Game.player.charId : UI.selectedCharId;
      charRow.innerHTML = CHARACTERS.filter(c => c.unlocked).map(c => `
        <button class="prac-char-btn ${c.id === curId ? 'active' : ''}" onclick="Practice.switchChar('${c.id}')">${c.avatar} ${c.name}</button>
      `).join('');
    }
  },

  update(dt, dummy) {
    if (!dummy || !dummy.alive) return;

    let dodging = false;
    if (this.autoDodge && dummy.stunTimer <= 0) {
      for (const m of World.meteors) {
        const diff = new THREE.Vector3().subVectors(dummy.root.position, m.pos);
        diff.y = 0;
        const d = diff.length();
        if (d < m.radius + 0.6) {
          if (d < 0.05) diff.set(1, 0, 0);
          diff.normalize();
          const spd = dummy.getCurrentSpeed();
          dummy.root.position.addScaledVector(diff, spd * dt);
          dummy.facing.copy(diff);
          dummy.root.rotation.y = Math.atan2(diff.x, diff.z);
          dodging = true;
          break;
        }
      }
    }

    if (!dodging && this.autoMove && dummy.stunTimer <= 0 && dummy.dashTimer <= 0) {
      this.wanderTimer -= dt;
      if (!this.wanderTarget || this.wanderTimer <= 0) this.pickWanderTarget();
      const toTarget = new THREE.Vector3().subVectors(this.wanderTarget, dummy.root.position);
      toTarget.y = 0;
      if (toTarget.length() < 1.2) {
        this.pickWanderTarget();
      } else {
        toTarget.normalize();
        dummy.facing.lerp(toTarget, Math.min(1, dt * 4.5)).normalize();
        const spd = dummy.getCurrentSpeed();
        dummy.root.position.addScaledVector(dummy.facing, spd * dt);
        dummy.root.rotation.y = Math.atan2(dummy.facing.x, dummy.facing.z);
      }
    }

    if (this.autoAttack && Game.player && Game.player.alive) {
      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.attackTimer = 3.0;
        const dir = new THREE.Vector3().subVectors(Game.player.root.position, dummy.root.position);
        dir.y = 0;
        if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
        dir.normalize();

        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.5, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xff9100 })
        );
        orb.position.set(dummy.root.position.x, 1.3, dummy.root.position.z);
        World.scene.add(orb);
        Sound.play('shot');

        World.projectiles.push({
          type: 'dummyOrb',
          owner: dummy,
          team: dummy.team,
          visualOnly: false,
          mesh: orb,
          vel: dir.multiplyScalar(13),
          damage: 100,
          radius: 1.25,
          maxDist: 38,
          traveled: 0,
          hitIds: new Set()
        });
      }
    }
  }
};

/* =========================================================================
 * 9. 場地動態事件（代碼超載點 / 占點高分點）
 * ========================================================================= */
const ArenaEvents = {
  overloadTimer: 12,
  nodeSeq: 0,

  reset() {
    this.overloadTimer = Game.isEliminationMode() ? 10.0 : (10 + Math.random() * 10);
    this.nodeSeq = 0;
  },

  spawnOverloadNode(x, z, pointOwnerId = null) {
    const id = 'ov_' + Date.now() + '_' + (++this.nodeSeq);
    if (Game.isOnline) {
      if (!MultiplayerManager.isHost) return;
      MultiplayerManager.sendEvent({ kind: 'node_spawn', nodeId: id, x, z, pointOwnerId });
    }
    this.spawnOverloadNodeLocal(id, x, z, pointOwnerId);
  },

  spawnOverloadNodeLocal(id, x, z, pointOwnerId = null) {
    if (World.overloadNodes.some(n => n.id === id)) return;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const oct = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 0),
      new THREE.MeshStandardMaterial({
        color: pointOwnerId ? 0xffd54f : 0x00e5ff,
        emissive: pointOwnerId ? 0xff9100 : 0x00e5ff,
        emissiveIntensity: 0.65
      })
    );
    oct.position.y = 1.6;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.2, 1.55, 24),
      new THREE.MeshBasicMaterial({ color: pointOwnerId ? 0xffd54f : 0x22ff88, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;
    g.add(oct, ring);
    World.scene.add(g);

    const tagEl = document.createElement('div');
    tagEl.className = 'world-tag';
    tagEl.style.color = pointOwnerId ? '#ffd54f' : '#00e5ff';
    tagEl.textContent = pointOwnerId ? '⚡高分超載點' : '⚡代碼超載點';
    document.getElementById('world-overlay').appendChild(tagEl);

    World.overloadNodes.push({ id, group: g, oct, ring, pos: new THREE.Vector3(x, 0, z), pointOwnerId, tagEl });
  },

  removeOverloadNodeById(id) {
    const idx = World.overloadNodes.findIndex(n => n.id === id);
    if (idx === -1) return;
    const n = World.overloadNodes[idx];
    World.scene.remove(n.group);
    if (n.tagEl && n.tagEl.parentNode) n.tagEl.parentNode.removeChild(n.tagEl);
    World.overloadNodes.splice(idx, 1);
  },

  // 修復超載 -2s 冷卻可能導致雙充能卡死的問題
  reduceUnitCooldowns(unit, sec) {
    for (let f = 0; f < 3; f++) {
      for (let s = 0; s < 3; s++) {
        if (unit.charges[f][s] < unit.maxCharges[s]) {
          unit.cooldowns[f][s] = Math.max(0, unit.cooldowns[f][s] - sec);
          if (unit.cooldowns[f][s] <= 0) {
            unit.charges[f][s]++;
            if (unit.charges[f][s] < unit.maxCharges[s]) {
              unit.cooldowns[f][s] = Skills.getEffectiveCooldown(unit, s, Skills.getBaseCooldown(unit, f, s));
            }
          }
        }
      }
    }
    if (unit.switchCharges < unit.maxCharges[3]) {
      unit.switchCd = Math.max(0, unit.switchCd - sec);
      if (unit.switchCd <= 0) {
        unit.switchCharges++;
        if (unit.switchCharges < unit.maxCharges[3]) {
          unit.switchCd = Skills.getEffectiveCooldown(unit, 3, 5);
        }
      }
    }
  },

  applyRandomOverloadEffect(unit) {
    Sound.play('promote');
    // 1. 僅在有升級機制的模式升 1 級（人頭模式無升級，改給臨時魂選）
    if (!Game.isEliminationMode()) {
      Game.grantLevelUp(unit, true);
    }
    if (unit.charId === 'yakiniku') {
      unit.satiety = Math.min(100, (unit.satiety || 0) + 5);
      unit.deliciousness = Math.min(100, (unit.deliciousness || 0) + 2);
      if (unit.isPlayer) HUD.updatePassiveBar();
    }
    // 2. 隨機觸發 6 種超載效果之一
    const roll = Math.floor(Math.random() * 6);
    if (roll === 0) {
      const heal = Math.round(unit.maxHp * 0.30);
      unit.hp = Math.min(unit.maxHp, unit.hp + heal);
      HUD.spawnPopup(unit.root.position, `💚超載回血 30% (+${heal})`, '#22ff88');
    } else if (roll === 1) {
      unit.speedBuffTimer = Math.max(unit.speedBuffTimer, 3.0);
      HUD.spawnPopup(unit.root.position, '⚡超載加速 ×1.8 (3s)', '#00e5ff');
    } else if (roll === 2) {
      unit.nextAttackDouble = true;
      HUD.spawnPopup(unit.root.position, '⚡下次攻擊傷害 ×2!', '#ffd54f');
    } else if (roll === 3) {
      unit.nextDamageTenth = true;
      HUD.spawnPopup(unit.root.position, '🛡️下次受擊傷害 ×0.1!', '#80d8ff');
    } else if (roll === 4) {
      unit.overloadPushLeft = 3;
      unit.overloadPushTick = 0;
      HUD.spawnPopup(unit.root.position, '💨超載彈開周圍敵人 ×3!', '#00e5ff');
    } else {
      Skills.refreshAllCooldowns(unit);
      HUD.spawnPopup(unit.root.position, '🔄刷新所有技能冷卻!', '#22ff88');
    }
  },

  initCapturePoints() {
    const isTeamScore = Game.isTeamScoreMode();
    const specs = isTeamScore
      ? [{ id: 1, x: 0, z: 0, radius: 12.5, captureTime: 2.5, isTeamPoint: true, label: '中央大高分點' }]
      : [0, 1, 2, 3].map(i => {
          const a = (i / 4) * Math.PI * 2 + 0.35;
          const r = Game.arenaRadius * (0.36 + (i % 2) * 0.16);
          return { id: i + 1, x: Math.cos(a) * r, z: Math.sin(a) * r, radius: 8.5, captureTime: 5.0, isTeamPoint: false, label: `高分點 #${i + 1}` };
        });

    for (const sp of specs) {
      const g = new THREE.Group();
      g.position.set(sp.x, 0, sp.z);

      const baseRing = new THREE.Mesh(
        new THREE.RingGeometry(sp.radius - 0.45, sp.radius, 56),
        new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      baseRing.rotation.x = -Math.PI / 2;
      baseRing.position.y = 0.1;

      const fill = new THREE.Mesh(
        new THREE.CircleGeometry(sp.radius - 0.45, 56),
        new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.14 })
      );
      fill.rotation.x = -Math.PI / 2;
      fill.position.y = 0.08;

      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.78, 6.2, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })
      );
      pillar.position.y = 3.1;

      const progRing = new THREE.Mesh(
        new THREE.RingGeometry(1.0, 1.45, 36),
        new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      progRing.rotation.x = -Math.PI / 2;
      progRing.position.y = 0.14;
      progRing.scale.setScalar(0.01);

      g.add(baseRing, fill, pillar, progRing);
      World.scene.add(g);

      const tagEl = document.createElement('div');
      tagEl.className = 'world-tag';
      tagEl.style.color = '#ffffff';
      tagEl.textContent = `${sp.label} (未佔領)`;
      document.getElementById('world-overlay').appendChild(tagEl);

      World.capturePoints.push({
        id: sp.id,
        label: sp.label,
        isTeamPoint: sp.isTeamPoint,
        captureTime: sp.captureTime,
        group: g,
        baseRing,
        fill,
        pillar,
        progRing,
        pos: new THREE.Vector3(sp.x, 0, sp.z),
        radius: sp.radius,
        ownerId: null,
        ownerTeam: null,
        capturingUnitId: null,
        capturingTeam: null,
        progress: 0,
        scoreTick: 1.0,
        bonusNodeTimer: 20.0,
        tagEl
      });
    }
  },

  update(dt) {
    if (Game.mode === 'practice' || Game.roundTransitionTimer > 0) return;

    // 1. 超載點刷新規則：人頭模式 10s 後中央每 20s 刷新；2v2 積分僅在中央高分點內 10~20s 刷新；其餘模式全場 10~20s 刷新
    if (!Game.isOnline || MultiplayerManager.isHost) {
      this.overloadTimer -= dt;
      if (this.overloadTimer <= 0) {
        if (Game.isEliminationMode()) {
          this.overloadTimer = 20.0;
          this.spawnOverloadNode(0, 0, null);
        } else if (Game.isTeamScoreMode()) {
          this.overloadTimer = 10 + Math.random() * 10;
          const a = Math.random() * Math.PI * 2;
          const r = Math.random() * 10.2;
          this.spawnOverloadNode(Math.cos(a) * r, Math.sin(a) * r, null);
        } else {
          this.overloadTimer = 10 + Math.random() * 10;
          const a = Math.random() * Math.PI * 2;
          const r = Math.random() * (Game.arenaRadius - 6);
          this.spawnOverloadNode(Math.cos(a) * r, Math.sin(a) * r, null);
        }
      }
    }

    // 2. 更新代碼超載點動畫與拾取
    for (let i = World.overloadNodes.length - 1; i >= 0; i--) {
      const n = World.overloadNodes[i];
      n.oct.rotation.y += dt * 2.4;
      n.oct.position.y = 1.6 + Math.sin(performance.now() * 0.004 + i) * 0.25;

      const p = n.pos.clone();
      p.y = 2.8;
      p.project(World.camera);
      if (p.z <= 1) {
        n.tagEl.style.opacity = '1';
        n.tagEl.style.left = `${(p.x * 0.5 + 0.5) * window.innerWidth}px`;
        n.tagEl.style.top = `${(-p.y * 0.5 + 0.5) * window.innerHeight}px`;
      } else {
        n.tagEl.style.opacity = '0';
      }

      for (const u of Game.units) {
        if (!u.alive || u.isDummy || u.isRemote || u.isCatAttached) continue;
        const d = Math.hypot(u.root.position.x - n.pos.x, u.root.position.z - n.pos.z);
        if (d <= 2.3) {
          if (Game.isOnline) MultiplayerManager.sendEvent({ kind: 'node_pickup', nodeId: n.id });
          const isRat = (u.charId === 'rat');
          if (isRat) {
            // 老鼠收集超載點進被動資源（代價：不觸發超載點隨機效果）
            u.resources.overload = (u.resources.overload || 0) + 1;
            Sound.play('promote');
            HUD.spawnPopup(u.root.position, '⚡+1 超載資源(無效果)', '#ffd54f');
            if (u.isPlayer) HUD.renderSkillBars();
          }
          if (n.pointOwnerId) {
            if (u.id === n.pointOwnerId) {
              if (!isRat) this.applyRandomOverloadEffect(u);
              Game.addScore(u, 1.0, '高分超載');
            } else {
              Sound.play('boom');
              Game.addScore(u, 0.5, '摧毀超載點');
            }
          } else {
            if (!isRat) this.applyRandomOverloadEffect(u);
            // 人頭模式：拾取超載點觸發一次臨時魂選（僅本回合生效）
            if (Game.isEliminationMode()) {
              if (u.isPlayer) SoulSystem.enqueueForPlayer(true);
              else if (!u.isRemote) SoulSystem.autoPickForAI(u, true);
            } else if (Game.modeConfig && Game.modeConfig.hasCapture && !Game.isTeamScoreMode()) {
              Game.addScore(u, 0.5, '超載積分');
            }
          }
          this.removeOverloadNodeById(n.id);
          break;
        }
      }
    }

    // 3. 占點模式 / 2v2積分模式高分點邏輯
    if (!Game.modeConfig || !Game.modeConfig.hasCapture || World.capturePoints.length === 0) return;
    for (const cp of World.capturePoints) {
      const inside = Game.units.filter(u =>
        u.alive && !u.isDummy && !u.isCatAttached &&
        Math.hypot(u.root.position.x - cp.pos.x, u.root.position.z - cp.pos.z) <= cp.radius
      );
      const capTime = cp.captureTime || 5.0;

      if (cp.isTeamPoint) {
        const blueIn = inside.filter(u => u.team === 'blue').length;
        const redIn = inside.filter(u => u.team === 'red').length;
        let contested = false;
        if (blueIn > 0 && redIn === 0) {
          if (cp.ownerTeam !== 'blue') {
            if (cp.capturingTeam === 'blue') cp.progress = Math.min(capTime, cp.progress + dt);
            else { cp.capturingTeam = 'blue'; cp.progress = dt; }
            if (cp.progress >= capTime) {
              cp.ownerTeam = 'blue';
              cp.progress = 0;
              cp.capturingTeam = null;
              cp.baseRing.material.color.setHex(0x40c4ff);
              cp.fill.material.color.setHex(0x40c4ff);
              cp.pillar.material.color.setHex(0x40c4ff);
              HUD.spawnPopup(cp.pos, '🔵 藍方佔領中央高分點！', '#40c4ff');
              Sound.play('promote');
            }
          }
        } else if (redIn > 0 && blueIn === 0) {
          if (cp.ownerTeam !== 'red') {
            if (cp.capturingTeam === 'red') cp.progress = Math.min(capTime, cp.progress + dt);
            else { cp.capturingTeam = 'red'; cp.progress = dt; }
            if (cp.progress >= capTime) {
              cp.ownerTeam = 'red';
              cp.progress = 0;
              cp.capturingTeam = null;
              cp.baseRing.material.color.setHex(0xff5252);
              cp.fill.material.color.setHex(0xff5252);
              cp.pillar.material.color.setHex(0xff5252);
              HUD.spawnPopup(cp.pos, '🔴 紅方佔領中央高分點！', '#ff5252');
              Sound.play('promote');
            }
          }
        } else if (blueIn > 0 && redIn > 0) {
          contested = true;
        } else {
          cp.progress = Math.max(0, cp.progress - dt * 1.2);
        }

        cp.progRing.scale.setScalar(Math.max(0.01, (cp.progress / capTime) * (cp.radius * 0.68)));

        if (cp.ownerTeam) {
          cp.scoreTick -= dt;
          if (cp.scoreTick <= 0) {
            cp.scoreTick += 1.0;
            Game.addTeamScore(cp.ownerTeam, 1, null, cp.pos);
          }
        }

        const p = cp.pos.clone();
        p.y = 3.5;
        p.project(World.camera);
        if (p.z <= 1) {
          cp.tagEl.style.opacity = '1';
          cp.tagEl.style.left = `${(p.x * 0.5 + 0.5) * window.innerWidth}px`;
          cp.tagEl.style.top = `${(-p.y * 0.5 + 0.5) * window.innerHeight}px`;
          const ownerCol = cp.ownerTeam === 'blue' ? '#40c4ff' : (cp.ownerTeam === 'red' ? '#ff6e6e' : '#ffffff');
          cp.tagEl.style.color = contested ? '#ffd54f' : ownerCol;
          cp.tagEl.textContent = contested
            ? '⚔️ 中央高分點 爭奪中!'
            : (cp.progress > 0.05
                ? `${cp.capturingTeam === 'blue' ? '🔵藍方' : '🔴紅方'}佔領中 ${Math.round((cp.progress / capTime) * 100)}%`
                : `中央高分點 (${cp.ownerTeam === 'blue' ? '🔵藍方控制 +1/s' : (cp.ownerTeam === 'red' ? '🔴紅方控制 +1/s' : '未佔領')})`);
        } else {
          cp.tagEl.style.opacity = '0';
        }
        continue;
      }

      if (inside.length === 1) {
        const u = inside[0];
        if (cp.ownerId !== u.id) {
          if (cp.capturingUnitId === u.id) {
            cp.progress = Math.min(capTime, cp.progress + dt);
          } else {
            cp.capturingUnitId = u.id;
            cp.progress = dt;
          }
          if (cp.progress >= capTime) {
            cp.ownerId = u.id;
            cp.ownerTeam = u.team;
            cp.progress = 0;
            cp.capturingUnitId = null;
            cp.bonusNodeTimer = 20.0;
            const col = u.accentColor || (u.team === 'ally' ? 0x22ff88 : 0xff5252);
            cp.baseRing.material.color.setHex(col);
            cp.fill.material.color.setHex(col);
            cp.pillar.material.color.setHex(col);
            HUD.spawnPopup(cp.pos, `${u.name} 佔領高分點！`, '#' + col.toString(16).padStart(6, '0'));
            Sound.play('promote');
          }
        }
      } else {
        cp.progress = Math.max(0, cp.progress - dt * 1.5);
      }

      cp.progRing.scale.setScalar(Math.max(0.01, (cp.progress / capTime) * 5.6));

      if (cp.ownerId) {
        const owner = Game.units.find(u => u.id === cp.ownerId);
        if (owner) {
          cp.scoreTick -= dt;
          if (cp.scoreTick <= 0) {
            cp.scoreTick += 1.0;
            if (!owner.isRemote) {
              Game.addScore(owner, 0.2, null, cp.pos);
            }
          }
          cp.bonusNodeTimer -= dt;
          if (cp.bonusNodeTimer <= 0) {
            cp.bonusNodeTimer = 20.0;
            if ((!Game.isOnline || MultiplayerManager.isHost) && Math.random() < 0.5) {
              const ang = Math.random() * Math.PI * 2;
              this.spawnOverloadNode(cp.pos.x + Math.cos(ang) * 5.2, cp.pos.z + Math.sin(ang) * 5.2, cp.ownerId);
            }
          }
        }
      }

      const p = cp.pos.clone();
      p.y = 3.2;
      p.project(World.camera);
      if (p.z <= 1) {
        cp.tagEl.style.opacity = '1';
        cp.tagEl.style.left = `${(p.x * 0.5 + 0.5) * window.innerWidth}px`;
        cp.tagEl.style.top = `${(-p.y * 0.5 + 0.5) * window.innerHeight}px`;
        const owner = cp.ownerId ? Game.units.find(u => u.id === cp.ownerId) : null;
        const colHex = owner ? ('#' + (owner.accentColor || 0xff5252).toString(16).padStart(6, '0')) : '#ffffff';
        cp.tagEl.style.color = colHex;
        cp.tagEl.textContent = cp.progress > 0.05
          ? `高分點 #${cp.id} 佔領中 ${Math.round((cp.progress / capTime) * 100)}%`
          : `高分點 #${cp.id} (${owner ? owner.name : '未佔領'})`;
      } else {
        cp.tagEl.style.opacity = '0';
      }
    }
  }
};

/* =========================================================================
 * 10. HUD、連擊、小地圖、飄字與 Tab 戰績/魂選面板
 * ========================================================================= */
const HUD = {
  popups: [],
  comboCount: 0,
  comboTimer: 0,
  rosterVisible: false,
  rosterOpenedByTab: false,
  rosterRefreshTick: 0,

  setRosterVisible(show, byTab = false) {
    this.rosterVisible = !!show;
    this.rosterOpenedByTab = show ? !!byTab : false;
    const modal = document.getElementById('roster-modal');
    if (!modal) return;
    modal.classList.toggle('active', this.rosterVisible);
    if (this.rosterVisible) this.renderRoster();
  },

  toggleRoster() {
    this.setRosterVisible(!this.rosterVisible, false);
  },

  renderRoster() {
    const listEl = document.getElementById('roster-list');
    if (!listEl) return;
    const isCap = !!(Game.modeConfig && Game.modeConfig.hasCapture);
    const sorted = [...Game.units].sort((a, b) => {
      if (isCap && b.score !== a.score) return b.score - a.score;
      if (b.kills !== a.kills) return b.kills - a.kills;
      return a.deaths - b.deaths;
    });

    listEl.innerHTML = sorted.map(u => {
      const counts = new Map();
      (u.pickedSouls || []).forEach(name => counts.set(name, (counts.get(name) || 0) + 1));
      const soulsHtml = counts.size > 0
        ? Array.from(counts.entries()).map(([name, cnt]) =>
            `<span class="roster-soul-tag">${name}${cnt > 1 ? ` ×${cnt}` : ''}</span>`
          ).join('')
        : `<span class="roster-soul-empty">尚未獲得魂選</span>`;

      const stateText = !u.alive
        ? (u.respawnTimer > 0 ? `復活中 ${u.respawnTimer.toFixed(1)}s` : '陣亡')
        : (u.isCatAttached ? '🐱 附身中' : `HP ${Math.ceil(u.hp)}/${u.maxHp}`);

      return `
        <div class="roster-row ${u.isPlayer ? 'is-me' : ''}">
          <div class="roster-row-top">
            <span>
              ${u.name} ${u.isPlayer ? '<span style="color:var(--neon-green)">(你)</span>' : ''}
              <span style="font-size:11px; color:var(--text-dim); margin-left:6px;">${stateText}</span>
            </span>
            <div class="roster-stats">
              ${isCap ? `<span>積分 ${u.score.toFixed(1)}</span><span>Lv.${u.level}</span>` : ''}
              <span class="roster-kd">K/D: ${u.kills} / ${u.deaths}</span>
            </div>
          </div>
          <div class="roster-souls">
            <span style="color:var(--text-dim); font-weight:700;">已選魂選：</span>
            ${soulsHtml}
          </div>
        </div>
      `;
    }).join('');
  },

  registerComboHit() {
    this.comboCount++;
    this.comboTimer = 3.5;
    const box = document.getElementById('combo-display');
    document.getElementById('combo-num').textContent = this.comboCount;
    box.classList.add('show', 'bump');
    setTimeout(() => box.classList.remove('bump'), 110);
  },

  updateCombo(dt) {
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
        document.getElementById('combo-display').classList.remove('show');
      }
    }
  },

  updateMinimap() {
    const showMap = !!(Game.modeConfig && (Game.modeConfig.hasCapture || Game.modeConfig.isTeamMode));
    if (!showMap || !Game.player) return;
    const canvas = document.getElementById('minimap-canvas');
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const cx = w / 2, cy = h / 2, mapR = w / 2 - 4;
    const scale = mapR / Game.arenaRadius;
    // 紅方視角時小地圖同步旋轉 180°，確保己方始終在下方、敵方在上方
    const dir = Game.isRedBottomView() ? -1 : 1;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(4, 18, 11, 0.9)';
    ctx.beginPath(); ctx.arc(cx, cy, mapR, 0, Math.PI * 2); ctx.fill();

    for (const cp of World.capturePoints) {
      if (cp.isTeamPoint) {
        ctx.fillStyle = cp.ownerTeam === 'blue' ? 'rgba(64,196,255,0.45)' : (cp.ownerTeam === 'red' ? 'rgba(255,82,82,0.45)' : 'rgba(255,213,79,0.28)');
        ctx.beginPath();
        ctx.arc(cx + cp.pos.x * scale * dir, cy + cp.pos.z * scale * dir, Math.max(6, cp.radius * scale), 0, Math.PI * 2);
        ctx.fill();
      } else {
        const owner = cp.ownerId ? Game.units.find(u => u.id === cp.ownerId) : null;
        ctx.fillStyle = owner ? ('#' + (owner.accentColor || 0xff5252).toString(16).padStart(6, '0')) : '#ffd54f';
        ctx.beginPath();
        ctx.arc(cx + cp.pos.x * scale * dir, cy + cp.pos.z * scale * dir, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (const n of World.overloadNodes) {
      ctx.fillStyle = n.pointOwnerId ? '#ffd54f' : '#00e5ff';
      ctx.beginPath();
      ctx.arc(cx + n.pos.x * scale * dir, cy + n.pos.z * scale * dir, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const u of Game.units) {
      if (!u.alive) continue;
      ctx.fillStyle = u.isPlayer ? '#00ff88' : (u.team === 'blue' ? '#40c4ff' : (u.team === 'red' ? '#ff5252' : ('#' + (u.accentColor || 0xff4757).toString(16).padStart(6, '0'))));
      ctx.beginPath();
      ctx.arc(cx + u.root.position.x * scale * dir, cy + u.root.position.z * scale * dir, u.isPlayer ? 4.4 : 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  updateControlVisibility() {
    const showMobile = Settings.shouldShowMobileControls();
    document.getElementById('battle-hud')?.classList.toggle('mobile-ui', showMobile);
    document.getElementById('mobile-controls').classList.toggle('visible', showMobile);
    document.getElementById('pc-skill-bar').style.display = showMobile ? 'none' : 'flex';
    document.getElementById('pc-hint').style.display = showMobile ? 'none' : 'block';
  },

  updatePassiveBar() {
    const bar = document.getElementById('passive-bar');
    const p = Game.player;
    if (!bar || !p) return;
    if (p.charId === 'rat') {
      const r = p.resources || { wood: 0, stone: 0, iron: 0, overload: 0 };
      const nextBp = Skills.getNextMindustryBlueprint(r);
      const sneakyTip = p.sneakyUsesLeft > 0 ? `陰險被動：不動3s隱身(剩${p.sneakyUsesLeft}次)` : '陰險被動已失效';
      bar.innerHTML = `<span style="color:var(--neon-green)">🐭被動【資源】</span> 🪵木:${r.wood} 🪨石:${r.stone} ⛓️鐵:${r.iron} ⚡超載:${r.overload} <span style="color:var(--neon-gold)">｜可建:${nextBp ? nextBp.name : '不足'}</span> <span style="color:var(--text-dim)">｜${sneakyTip}</span>`;
    } else if (p.charId === 'yakiniku') {
      const sat = Math.round(p.satiety || 0);
      const del = Math.round(p.deliciousness || 0);
      const moodTxt = p.mood === 'best' ? '⬆絕好調' : (p.mood === 'worst' ? '⬇絕不調' : '普通');
      bar.innerHTML = `<span style="color:#ffab40">🥩【焼肉が好き】</span> <span class="yaki-meter">飽食 ${sat} <span class="yaki-meter-track"><span class="yaki-meter-fill sat" style="width:${sat}%"></span></span></span> <span class="yaki-meter">美味 ${del} <span class="yaki-meter-track"><span class="yaki-meter-fill del" style="width:${del}%"></span></span></span> <span style="color:var(--text-dim)">｜干勁:${moodTxt}${p.duoBoostActive ? ' · 👯雙排×1.5' : ''}</span>`;
    } else if (p.charId === 'pasta') {
      const dPct = Math.round(p.getEffectiveDodgeChance() * 100);
      const rateTxt = (p.uma2Timer > 0 && p.uma2Grades) ? `｜🎰評分:${p.uma2Grades}` : '';
      bar.innerHTML = `<span style="color:#ffd54f">🍝被動【靈動身法】</span> 基礎閃避 +30% · 當前閃避 ${dPct}%${rateTxt}${p.duoBoostActive ? ' <span style="color:var(--neon-green)">｜👯雙排×1.5</span>' : ''}`;
    } else if (p.charId === 'hypnos') {
      const healTable = [500, 400, 300, 200, 100];
      const nextHeal = healTable[Math.min(p.nuodengUses || 0, healTable.length - 1)];
      const stateTxt = p.allNighterTimer > 0 ? `<span style="color:#00e5ff">🎮通宵開黑 ${p.allNighterTimer.toFixed(1)}s</span>` : (p.antiAddictionTimer > 0 ? `<span style="color:#b0bec5">⛔防沉迷 ${p.antiAddictionTimer.toFixed(1)}s</span>` : (p.nuodengTimer > 0 ? `<span style="color:#ff80ab">💖諾登守護無敵</span>` : '🌫️催眠霧內隱身·驚醒×2傷'));
      bar.innerHTML = `<span style="color:#e1bee7">🪽【修普諾斯】</span> ${stateTxt} <span style="color:#ff80ab">｜下次諾登:+${nextHeal}血</span>`;
    } else if (p.charId === 'phoebe') {
      const laserTxt = p.phoebeLaserTimer > 0 ? `<span style="color:#ffd54f">✨聖光激光 ${p.phoebeLaserTimer.toFixed(1)}s（按 C 可提前取消）</span>` : '🎩帽子疊層 · 每頂令激光傷害 ×1.1';
      bar.innerHTML = `<span style="color:#40c4ff">🎩【菲比啾比】</span> ${laserTxt}`;
    } else {
      bar.innerHTML = `<span style="color:var(--neon-green)">♟️被動【三形態】</span> 飛車 ${p.shogiS1Count}/5 · 隕星 ${p.shogiS2Count}/3 升變龍王｜三形態獨立冷卻`;
    }
  },

  renderSkillBars() {
    if (!Game.player) return;
    const p = Game.player;
    const charData = CHARACTERS.find(c => c.id === p.charId) || CHARACTERS[0];
    const fIdx = p.charId === 'chariot' ? p.form : 0;
    const formData = charData.forms[fIdx];
    const formLabel = (p.charId === 'chariot' && p.form === 2 && p.isAnyPromoted()) ? '日本將棋·龍王' : formData.name;
    document.getElementById('hud-form-label').textContent = formLabel;

    const lvlEl = document.getElementById('hud-level-pill');
    if ((Game.modeConfig && Game.modeConfig.hasLeveling) || p.level > 1) {
      lvlEl.style.display = 'inline';
      lvlEl.textContent = `| Lv.${p.level}/20`;
    } else {
      lvlEl.style.display = 'none';
    }

    const items = [
      ...formData.skills.map((s, idx) => ({ ...s, slot: idx })),
      { ...charData.switchSkill, slot: 3 }
    ];
    if (p.hasSleepSkill) {
      items.push({ name: '睡覺', key: 'F', icon: '💤', cd: 0, slot: 4 });
    }

    const buildHtml = (isMobile) => items.map(item => {
      let label = item.shortLabel || item.name;
      let icon = item.icon;
      let sub = '';
      let isPromotedSlot = false;
      let isExhausted = false;
      let isSleepActive = (item.slot === 4 && p.isSleeping);

      if (item.slot === 0 && p.replaceS1 === 'swap') {
        label = '王車移位'; icon = '🔀';
      } else if (item.slot === 0 && p.replaceS1 === 'rook') {
        icon = '飛';
        if (p.shogiS1Promoted) { label = '龍王'; sub = '已升變'; isPromotedSlot = true; }
        else { label = '飛車'; sub = `累計 ${p.shogiS1Count}/5`; }
      } else if (item.slot === 2 && p.replaceS3Dash) {
        label = '橫豎移動'; icon = '💨';
      } else if (p.charId === 'rat') {
        if (item.slot === 1) {
          const bp = Skills.getNextMindustryBlueprint(p.resources);
          sub = bp ? `建:${bp.name}` : '缺資源';
        } else if (item.slot === 2) {
          sub = `剩 ${p.sneakyUsesLeft}/3`;
          isExhausted = p.sneakyUsesLeft <= 0;
        }
      } else if (p.charId === 'yakiniku') {
        if (item.slot === 1) sub = '長按施法';
        else if (item.slot === 3) sub = p.hp < 300 ? '最後衝刺!' : '蓄力衝刺';
      } else if (p.charId === 'pasta') {
        if (item.slot === 0) sub = (p.gundamTimer > 0 && p.gundamHp > 0) ? `甲:${Math.ceil(p.gundamHp)}` : '800甲/16s';
        else if (item.slot === 3) sub = (p.uma2Timer > 0 && p.uma2Grades) ? `[${p.uma2Grades}]` : '抽S~D';
      } else if (p.charId === 'hypnos') {
        const healTable = [500, 400, 300, 200, 100];
        if (item.slot === 0) sub = '8s霧/隱身';
        else if (item.slot === 1) sub = p.allNighterTimer > 0 ? '通宵中!' : (p.antiAddictionTimer > 0 ? '防沉迷' : '6s爆發');
        else if (item.slot === 2) sub = `回${healTable[Math.min(p.nuodengUses || 0, healTable.length - 1)]}血`;
        else if (item.slot === 3) sub = '4連發×100';
      } else if (p.charId === 'phoebe') {
        if (item.slot === 0) sub = '疊帽/50傷';
        else if (item.slot === 1) sub = '擊退/300傷';
        else if (item.slot === 2) sub = '禁移1s';
        else if (item.slot === 3) sub = p.phoebeLaserTimer > 0 ? '按C取消!' : '10s激光';
      } else if (p.form === 2 && item.slot === 0) {
        if (p.shogiS1Promoted) { label = item.promotedName; sub = '已升變'; isPromotedSlot = true; }
        else sub = `累計 ${p.shogiS1Count}/5`;
      } else if (p.form === 2 && item.slot === 1) {
        if (p.shogiS2Promoted) { label = item.promotedName; sub = '已升變'; isPromotedSlot = true; }
        else sub = `累計 ${p.shogiS2Count}/3`;
      } else if (item.slot === 4) {
        sub = p.isSleeping ? '回血中' : '+15HP/s';
      }

      const maxC = item.slot < 4 ? p.maxCharges[item.slot] : 1;
      const curC = item.slot === 3 ? p.switchCharges : (item.slot < 3 ? p.charges[fIdx][item.slot] : 1);

      return `
        <div class="skill-slot ${isPromotedSlot ? 'promoted' : ''} ${isSleepActive ? 'sleep-active' : ''} ${isExhausted ? 'exhausted' : ''}" data-slot="${item.slot}"
             onpointerdown="event.stopPropagation(); Skills.cast(Game.player, ${item.slot})"
             onpointerup="Skills.releaseSkill(Game.player, ${item.slot})"
             onpointerleave="Skills.releaseSkill(Game.player, ${item.slot})"
             onpointercancel="Skills.releaseSkill(Game.player, ${item.slot})">
          ${isMobile ? '' : `<span class="skill-key">${item.key}</span>`}
          ${maxC > 1 ? `<span class="skill-charges">x${curC}</span>` : ''}
          <div class="skill-icon">${icon}</div>
          <div class="skill-name">${label}</div>
          ${sub ? `<div class="skill-sub">${sub}</div>` : ''}
          <div class="skill-cd-mask"></div>
        </div>
      `;
    }).join('');

    document.getElementById('pc-skill-bar').innerHTML = buildHtml(false);
    document.getElementById('mobile-skill-pad').innerHTML = buildHtml(true);
    this.updatePassiveBar();
  },

  updateSkillCooldowns() {
    if (!Game.player) return;
    const p = Game.player;
    const fIdx = p.charId === 'chariot' ? p.form : 0;
    document.querySelectorAll('.skill-slot').forEach(el => {
      const idx = parseInt(el.dataset.slot, 10);
      if (idx === 4) {
        el.classList.toggle('sleep-active', p.isSleeping);
        el.classList.remove('on-cd');
        return;
      }
      el.classList.toggle('channeling', p.charId === 'yakiniku' && idx === 1 && p.sonicActive);
      const cd = idx === 3 ? p.switchCd : p.cooldowns[fIdx][idx];
      const curC = idx === 3 ? p.switchCharges : p.charges[fIdx][idx];
      const mask = el.querySelector('.skill-cd-mask');
      const chgEl = el.querySelector('.skill-charges');
      if (chgEl) chgEl.textContent = `x${curC}`;

      if (curC <= 0 && cd > 0) {
        el.classList.add('on-cd');
        mask.textContent = cd >= 1 ? Math.ceil(cd) : cd.toFixed(1);
      } else {
        el.classList.remove('on-cd');
        mask.textContent = '';
      }
    });

    let buffs = '';
    if (p.isCatAttached) buffs += `<span class="buff-pill" style="color:#ff80ab">🐱 魔法貓貓附身中（完全無敵）</span>`;
    if (p.catAttachedByIds.size > 0) buffs += `<span class="buff-pill" style="color:#ff80ab">🐱 貓貓祝福 (+10HP/s · 傷×1.1)</span>`;
    if (p.selfCatRegen > 0) buffs += `<span class="buff-pill" style="color:#ff80ab">🐱 貓貓覺醒 (+${p.selfCatRegen}HP/s)</span>`;
    if (p.isSleeping) buffs += `<span class="buff-pill" style="color:#80d8ff">💤 睡眠回血 +15/s</span>`;
    if (p.isStealthed) buffs += `<span class="buff-pill" style="color:#b388ff">🫥 隱身中</span>`;
    if (p.blindTimer > 0) buffs += `<span class="buff-pill" style="color:#b4ff00">👁️ 致盲 ${p.blindTimer.toFixed(1)}s</span>`;
    if (p.bufferGateSlow) buffs += `<span class="buff-pill" style="color:#ffb300">🚧 緩衝門減速 ×0.8</span>`;
    if (p.duoBoostActive) buffs += `<span class="buff-pill" style="color:#69f0ae">👯 雙排加速 ×1.5</span>`;
    if (p.gundamTimer > 0 && p.gundamHp > 0) buffs += `<span class="buff-pill" style="color:#40c4ff">🤖 高達 ${Math.ceil(p.gundamHp)}甲 (${p.gundamTimer.toFixed(1)}s)</span>`;
    if (p.uma2Timer > 0 && p.uma2Grades) buffs += `<span class="buff-pill" style="color:#ffd54f">🎰 評分 [${p.uma2Grades}] (${p.uma2Timer.toFixed(1)}s)</span>`;
    if (p.hunterBuffTimer > 0) buffs += `<span class="buff-pill" style="color:#ff5252">🔥 獵殺者 速×2 傷×1.67 (${p.hunterBuffTimer.toFixed(1)}s)</span>`;
    if (p.hunterDebuffTimer > 0) buffs += `<span class="buff-pill" style="color:#b0bec5">虛弱 傷×0.67 (${p.hunterDebuffTimer.toFixed(1)}s)</span>`;
    if (p.umaPrepTimer > 0) buffs += `<span class="buff-pill" style="color:#ffd54f">🏇 賽馬娘蓄力 (${p.umaPrepTimer.toFixed(1)}s)</span>`;
    if (p.umaSprintTimer > 0) buffs += `<span class="buff-pill" style="color:#ff4081">🏇 ${p.umaLastSpurt ? '最後衝刺' : '賽馬娘衝刺'} (${p.umaSprintTimer.toFixed(1)}s)</span>`;
    if (p.pastaWrapTimer > 0) buffs += `<span class="buff-pill" style="color:#ffd54f">🍝 意粉纏繞 (${p.pastaWrapTimer.toFixed(1)}s)</span>`;
    if (p.nextAttackDouble) buffs += `<span class="buff-pill" style="color:#ffd54f">⚡ 下次攻擊傷害×2</span>`;
    if (p.nextDamageTenth) buffs += `<span class="buff-pill" style="color:#80d8ff">🛡️ 下次受擊傷害×0.1</span>`;
    if (p.tadpoleMomId && p.tadpoleTimer > 0) {
      const mom = Game.units.find(u => u.id === p.tadpoleMomId);
      buffs += `<span class="buff-pill" style="color:#80d8ff">🫧 媽媽：${mom ? mom.name : '?'} (${Math.ceil(p.tadpoleTimer)}s)</span>`;
    }
    const effDodge = p.getEffectiveDodgeChance();
    if (effDodge > 0) buffs += `<span class="buff-pill" style="color:#00e5ff">💨 閃避 ${Math.round(effDodge * 100)}%</span>`;
    if (p.shieldTimer > 0) buffs += `<span class="buff-pill" style="color:#ff7043">🛡️ 霸王護盾 ${p.shieldTimer.toFixed(1)}s</span>`;
    if (p.stunTimer > 0) buffs += `<span class="buff-pill" style="color:#ffd54f">⚡ 被將軍控制 ${p.stunTimer.toFixed(1)}s</span>`;
    if (p.slow10Timer > 0) buffs += `<span class="buff-pill" style="color:#40c4ff">❄️ 減速10% ${p.slow10Timer.toFixed(1)}s</span>`;
    if (p.slow50Timer > 0) buffs += `<span class="buff-pill" style="color:#00e676">🐉 龍舞減速50% ${p.slow50Timer.toFixed(1)}s</span>`;
    if (p.speedBuffTimer > 0) buffs += `<span class="buff-pill" style="color:#00e5ff">⚡ 超載加速×1.8 (${p.speedBuffTimer.toFixed(1)}s)</span>`;
    if (p.castLockTimer > 0) buffs += `<span class="buff-pill" style="color:#ffd54f">♛ 皇后支援施法中</span>`;
    document.getElementById('hud-buffs').innerHTML = buffs;
    if (p.charId === 'yakiniku' || p.charId === 'pasta' || p.charId === 'hypnos' || p.charId === 'phoebe') this.updatePassiveBar();

    const lowHp = p.alive && p.hp < 300;
    document.getElementById('low-hp-vignette').classList.toggle('active', lowHp);
    const blindVig = document.getElementById('blind-vignette');
    if (blindVig) blindVig.classList.toggle('active', p.alive && p.blindTimer > 0);
  },

  spawnPopup(worldPos, text, color) {
    const el = document.createElement('div');
    el.className = 'float-popup';
    el.style.color = color;
    el.textContent = text;
    document.getElementById('world-overlay').appendChild(el);
    this.popups.push({
      el,
      pos: worldPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.4, 2.6, 0)),
      life: 0.95,
      maxLife: 0.95
    });
  },

  updatePopups(dt) {
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.pos.y += dt * 2.3;
      const proj = p.pos.clone().project(World.camera);
      p.el.style.left = `${(proj.x * 0.5 + 0.5) * window.innerWidth}px`;
      p.el.style.top = `${(-proj.y * 0.5 + 0.5) * window.innerHeight}px`;
      p.el.style.opacity = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
        this.popups.splice(i, 1);
      }
    }
  }
};

/* =========================================================================
 * 11. 介面導覽、圖鑑與複製工具
 * ========================================================================= */
const UI = {
  selectedGameModeId: 'normal',
  normalMatchMode: '1v1',
  selectedMode: '1v1',
  selectedPlayType: 'online',
  selectedCharId: 'chariot',
  teamSubMode: 'score',
  customTeam: 'blue',
  customBlueCount: 2,
  customRedCount: 2,
  toastTimer: null,

  showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    if (id) document.getElementById(id).classList.add('active');
  },

  toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  },

  renderGameModes() {
    document.getElementById('game-mode-cards').innerHTML = GAME_MODES.map(m => `
      <div class="mode-card ${m.id === this.selectedGameModeId ? 'selected' : ''}" onclick="UI.setGameMode('${m.id}')">
        <span class="mode-tag">${m.tag}</span>
        <h3>${m.name}</h3>
        <p>${m.desc}</p>
      </div>
    `).join('');
  },

  setGameMode(id) {
    this.selectedGameModeId = id;
    this.renderGameModes();
    const branch = document.getElementById('normal-scale-branch');
    const teamBranch = document.getElementById('team-submode-branch');
    const customCfg = document.getElementById('custom-room-config');
    if (id === 'normal') {
      if (branch) branch.style.display = 'block';
      if (teamBranch) teamBranch.style.display = 'none';
      if (customCfg) customCfg.style.display = 'none';
      this.setMatchMode(this.normalMatchMode);
    } else if (id === 'mode_2v2' || id === 'custom') {
      if (branch) branch.style.display = 'none';
      if (teamBranch) teamBranch.style.display = 'block';
      if (customCfg) customCfg.style.display = (id === 'custom') ? 'block' : 'none';
      this.selectedMode = 'team';
      this.setTeamSubMode(this.teamSubMode);
      if (id === 'custom') {
        this.setCustomTeam(this.customTeam);
        this.setCustomCount('blue', this.customBlueCount);
        this.setCustomCount('red', this.customRedCount);
      }
    } else {
      if (branch) branch.style.display = 'none';
      if (teamBranch) teamBranch.style.display = 'none';
      if (customCfg) customCfg.style.display = 'none';
      this.selectedMode = '1vmany';
    }
  },

  setTeamSubMode(sub) {
    this.teamSubMode = sub === 'elimination' ? 'elimination' : 'score';
    document.getElementById('card-sub-score')?.classList.toggle('selected', this.teamSubMode === 'score');
    document.getElementById('card-sub-elim')?.classList.toggle('selected', this.teamSubMode === 'elimination');
  },

  setCustomTeam(team) {
    this.customTeam = team === 'red' ? 'red' : 'blue';
    document.getElementById('btn-custom-team-blue')?.classList.toggle('active', this.customTeam === 'blue');
    document.getElementById('btn-custom-team-red')?.classList.toggle('active', this.customTeam === 'red');
  },

  setCustomCount(team, cnt) {
    const n = Math.max(1, Math.min(4, cnt));
    if (team === 'blue') this.customBlueCount = n;
    else this.customRedCount = n;
    for (let i = 1; i <= 4; i++) {
      document.getElementById(`btn-${team}-cnt-${i}`)?.classList.toggle('active', i === n);
    }
  },

  openModeSelect() {
    this.setGameMode(this.selectedGameModeId);
    this.showScreen('screen-mode');
  },

  setMatchMode(m) {
    if (this.selectedGameModeId === 'normal') this.normalMatchMode = m;
    this.selectedMode = m;
    document.getElementById('card-mode-1v1').classList.toggle('selected', m === '1v1');
    document.getElementById('card-mode-1vmany').classList.toggle('selected', m === '1vmany');
  },

  setPlayType(t) {
    this.selectedPlayType = t;
    document.getElementById('card-play-online').classList.toggle('selected', t === 'online');
    document.getElementById('card-play-offline').classList.toggle('selected', t === 'offline');
  },

  getModeDisplaySubTitle() {
    if (this.selectedGameModeId === 'mode_2v2') {
      return `2v2 · ${this.teamSubMode === 'elimination' ? '人頭模式' : '積分模式'}`;
    }
    if (this.selectedGameModeId === 'custom') {
      return `${this.customBlueCount}v${this.customRedCount} · ${this.teamSubMode === 'elimination' ? '人頭模式' : '積分模式'}`;
    }
    const effectiveMode = this.selectedGameModeId === 'capture' ? '1vmany' : this.selectedMode;
    return effectiveMode === '1v1' ? '1v1 單挑' : '1v多 混戰';
  },

  goToCharSelect() {
    this.isPracticeSelect = false;
    const gm = GAME_MODES.find(m => m.id === this.selectedGameModeId) || GAME_MODES[0];
    const modeTitle = this.getModeDisplaySubTitle();
    const playTitle = this.selectedPlayType === 'online' ? '線上聯機' : '單機人機';
    document.getElementById('char-select-title').textContent = `♟️ 選擇角色 · ${gm.name} · ${modeTitle}（${playTitle}）`;
    document.getElementById('btn-char-next').textContent = this.selectedPlayType === 'online' ? '🌐 前往聯機大廳 →' : '🚀 進入戰場';
    this.renderCharSelect();
    this.showScreen('screen-char');
  },

  backFromCharSelect() {
    if (this.isPracticeSelect) {
      this.isPracticeSelect = false;
      this.showScreen('screen-title');
    } else {
      this.showScreen('screen-mode');
    }
  },

  confirmCharSelect() {
    if (this.isPracticeSelect) {
      this.isPracticeSelect = false;
      this.selectedMode = 'practice';
      Game.startOfflineMatch('practice', 'normal');
      return;
    }
    const isTeam = (this.selectedGameModeId === 'mode_2v2' || this.selectedGameModeId === 'custom');
    const effectiveMode = isTeam ? 'team' : (this.selectedGameModeId === 'capture' ? '1vmany' : this.selectedMode);
    if (this.selectedPlayType === 'online') {
      if (!MultiplayerManager.isConfigured()) {
        document.getElementById('config-modal').classList.add('active');
        return;
      }
      const gm = GAME_MODES.find(m => m.id === this.selectedGameModeId) || GAME_MODES[0];
      document.getElementById('lobby-title').textContent = `🌐 線上聯機大廳 · ${gm.name} · ${this.getModeDisplaySubTitle()}`;
      this.showScreen('screen-lobby');
    } else {
      Game.startOfflineMatch(effectiveMode, this.selectedGameModeId, {
        teamSubMode: this.teamSubMode,
        playerTeam: this.selectedGameModeId === 'custom' ? this.customTeam : 'blue',
        blueCount: this.selectedGameModeId === 'mode_2v2' ? 2 : this.customBlueCount,
        redCount: this.selectedGameModeId === 'mode_2v2' ? 2 : this.customRedCount
      });
    }
  },

  openPractice() {
    this.isPracticeSelect = true;
    document.getElementById('char-select-title').textContent = '🎯 假人練習場 · 選擇角色';
    document.getElementById('btn-char-next').textContent = '🎯 進入假人練習場';
    this.renderCharSelect();
    this.showScreen('screen-char');
  },

  renderCharSelect() {
    document.getElementById('char-select-grid').innerHTML = CHARACTERS.map(c => `
      <div class="char-card ${c.unlocked ? '' : 'locked'} ${c.id === this.selectedCharId ? 'selected' : ''}"
           onclick="UI.pickChar('${c.id}')">
        <div class="char-avatar">${c.avatar}</div>
        <div class="char-name">${c.name}</div>
        <div class="char-role">${c.role}</div>
      </div>
    `).join('');
    const cur = CHARACTERS.find(c => c.id === this.selectedCharId);
    document.getElementById('char-select-preview').innerHTML = `<strong>${cur.name}</strong>（HP ${cur.hp} · 無普攻）：${cur.summary}`;
  },

  pickChar(id) {
    const c = CHARACTERS.find(x => x.id === id);
    if (!c || !c.unlocked) { this.toast('預留角色位，敬請期待'); return; }
    this.selectedCharId = id;
    this.renderCharSelect();
  },

  copyRoomCode() {
    const code = MultiplayerManager.roomCode;
    if (!code) return;
    const ta = document.createElement('textarea');
    ta.value = code;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      this.toast(`已複製房號：${code}`);
    } catch (e) {
      this.toast(`房號為：${code}`);
    }
    document.body.removeChild(ta);
  },

  rotateDismissed: false,

  openCodex() {
    this.switchCodexTab('chars');
    this.renderCodex('chariot');
    this.renderCodexSouls();
    this.showScreen('screen-codex');
  },

  switchCodexTab(tab) {
    const isChars = tab === 'chars';
    document.getElementById('codex-tab-chars')?.classList.toggle('active', isChars);
    document.getElementById('codex-tab-souls')?.classList.toggle('active', !isChars);
    const cv = document.getElementById('codex-chars-view');
    const sv = document.getElementById('codex-souls-view');
    if (cv) cv.style.display = isChars ? 'grid' : 'none';
    if (sv) sv.style.display = isChars ? 'none' : 'block';
  },

  renderCodexSouls() {
    const grid = document.getElementById('soul-codex-grid');
    if (!grid || typeof SOUL_CHOICES === 'undefined') return;
    grid.innerHTML = SOUL_CHOICES.map(s => `
      <div class="soul-codex-card">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
          <span style="font-size:14px; font-weight:900; color:#fff;">${s.icon} ${s.name}</span>
          <span class="soul-codex-badge ${s.unique ? 'unique' : ''}">${s.unique ? '唯一' : '可疊加'}</span>
        </div>
        <div style="font-size:12px; color:var(--text-dim); line-height:1.5;">${s.desc}</div>
      </div>
    `).join('');
  },

  renderCodex(activeId) {
    document.getElementById('codex-list').innerHTML = CHARACTERS.map(c => `
      <div class="codex-item ${c.id === activeId ? 'active' : ''} ${c.unlocked ? '' : 'locked'}"
           onclick="UI.renderCodex('${c.id}')">
        <span>${c.avatar} ${c.name}</span>
        <span style="font-size:11px;">${c.unlocked ? '已開放' : '未開放'}</span>
      </div>
    `).join('');

    const c = CHARACTERS.find(x => x.id === activeId);
    const detail = document.getElementById('codex-detail');
    if (!c.unlocked) {
      detail.innerHTML = `<h3 style="color:var(--text-dim); margin-bottom:8px;">${c.name}</h3><p style="font-size:13px; color:var(--text-dim);">該角色位已預留，敬請期待後續更新。</p>`;
      return;
    }

    let html = `
      <h3 style="font-size:20px; color:var(--neon-green); margin-bottom:6px;">${c.avatar} ${c.name} <span style="font-size:12px; color:#fff;">（HP ${c.hp}）</span></h3>
      ${c.passiveShort ? `<div class="notice-bar" style="margin-bottom:8px;">${c.passiveShort}</div>` : ''}
      <p style="font-size:12px; color:var(--text-dim); line-height:1.6;">${c.summary}</p>
      <div class="form-section">
        <div class="form-title">${c.id === 'rat' ? '4 技能' : '通用切換技能'}</div>
        <div class="skill-row">
          <div class="skill-row-head"><span>[${c.switchSkill.key}] ${c.switchSkill.name}</span><span class="skill-cd-tag">冷卻 ${c.switchSkill.cd}s</span></div>
          <div>${c.switchSkill.desc}</div>
        </div>
      </div>
    `;
    c.forms.forEach(f => {
      html += `<div class="form-section"><div class="form-title">${c.id === 'rat' ? '核心技能組' : '形態：' + f.name}</div>`;
      f.skills.forEach(s => {
        html += `
          <div class="skill-row">
            <div class="skill-row-head"><span>[${s.key}] ${s.name}</span><span class="skill-cd-tag">冷卻 ${s.cd}s</span></div>
            <div>${s.desc}</div>
          </div>
        `;
      });
      html += `</div>`;
    });
    detail.innerHTML = html;
  },

  openSettings() {
    Settings.apply();
    this.showScreen('screen-settings');
  },

  async requestLandscapeFullscreen() {
    try {
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape').catch(() => {});
      this.dismissRotateHint();
      this.toast('已切換全螢幕橫屏模式');
    } catch (_) {
      this.toast('請將手機橫放，或「加入主畫面」以無網址列開啟');
    }
  },

  dismissRotateHint() {
    this.rotateDismissed = true;
    document.getElementById('rotate-hint')?.classList.remove('active');
  },

  checkOrientation() {
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const isPortrait = window.innerHeight > window.innerWidth;
    const el = document.getElementById('rotate-hint');
    if (!el) return;
    el.classList.toggle('active', isMobile && isPortrait && !this.rotateDismissed);
  }
};

/* =========================================================================
 * 12. 遊戲主循環、自由混戰判定與 AI 邏輯
 * ========================================================================= */
const Game = {
  running: false,
  isOnline: false,
  onlineRound: 0,
  mode: '1v1',
  modeConfig: GAME_MODES[0],
  teamSubMode: 'score',
  teamScores: { blue: 0, red: 0 },
  roundNum: 1,
  roundTransitionTimer: 0,
  lastRoomOpts: null,
  arenaRadius: BASE_ARENA_RADIUS,
  matchTimeLeft: 600,
  isOvertime: false,
  units: [],
  player: null,
  lockedTarget: null,
  lastTime: 0,
  lobbyAngle: 0,

  isTeamMode() {
    return !!(this.modeConfig && this.modeConfig.isTeamMode);
  },
  isTeamScoreMode() {
    return this.isTeamMode() && this.teamSubMode === 'score';
  },
  isEliminationMode() {
    return this.isTeamMode() && this.teamSubMode === 'elimination';
  },
  // 紅方玩家視角：紅方在下、藍方在上（與藍方視角藍方在下、紅方在上對稱）
  isRedBottomView() {
    return this.isTeamMode() && !!(this.player && this.player.team === 'red');
  },

  // 統一敵我判定：支援 2v2/自訂藍紅隊、占點模式自由混戰 (FFA)、魔法貓貓無敵、小蝌蚪找媽媽互不攻擊
  isHostile(a, b) {
    if (!a || !b || a === b || !a.alive || !b.alive) return false;
    if (b.isCatAttached) return false;
    if (a.tadpoleMomId === b.id && a.tadpoleTimer > 0) return false;
    if (b.tadpoleMomId === a.id && b.tadpoleTimer > 0) return false;
    if (this.isTeamMode()) return a.team !== b.team;
    if (this.modeConfig && this.modeConfig.hasCapture) {
      return a.id !== b.id;
    }
    return a.team !== b.team;
  },

  findNearestEnemy(caster) {
    if (!caster) return null;
    let best = null, bestD = Infinity;
    for (const u of this.units) {
      if (!this.isHostile(caster, u)) continue;
      const d = caster.root.position.distanceTo(u.root.position);
      if (d < bestD) { bestD = d; best = u; }
    }
    return best;
  },

  // 僅搜尋螢幕視野內最近的敵人
  findNearestInViewEnemy(caster) {
    if (!caster) return null;
    let best = null, bestD = Infinity;
    for (const u of this.units) {
      if (!this.isHostile(caster, u)) continue;
      if (!Skills.isTargetInView(caster, u)) continue;
      const d = caster.root.position.distanceTo(u.root.position);
      if (d < bestD) { bestD = d; best = u; }
    }
    return best;
  },

  // 切換鎖定（按鈕）：僅在視野內敵人之間輪換
  cycleTarget() {
    const enemies = this.units.filter(u => this.isHostile(this.player, u) && Skills.isTargetInView(this.player, u));
    if (enemies.length === 0) {
      this.lockedTarget = null;
      UI.toast('視野內沒有敵方目標');
      return;
    }
    if (enemies.length === 1) {
      this.lockedTarget = enemies[0];
      UI.toast(`已鎖定目標：${this.lockedTarget.name}`);
      return;
    }
    const idx = enemies.indexOf(this.lockedTarget);
    this.lockedTarget = enemies[(idx + 1) % enemies.length];
    UI.toast(`切換鎖定：${this.lockedTarget.name}`);
  },

  addScore(unit, basePoints, labelPrefix = null, popupPos = null) {
    if (!this.modeConfig || !this.modeConfig.hasCapture || !unit) return;
    if (this.isTeamScoreMode()) {
      this.addTeamScore(unit.team, basePoints, labelPrefix, popupPos || unit.root.position);
      return;
    }
    const gained = basePoints * (this.isOvertime ? 2 : 1);
    unit.score += gained;
    const txt = labelPrefix ? `${labelPrefix} +${gained.toFixed(1)} 分` : `+${gained.toFixed(1)} 分`;
    HUD.spawnPopup(popupPos || unit.root.position, txt, '#ffd54f');
    if (this.isOnline && unit.isPlayer) MultiplayerManager.pushLocalState(true);
    if (unit.score >= (this.modeConfig.winScore || 100)) {
      this.finishCaptureMatch(unit);
    }
  },

  addTeamScore(team, basePoints, labelPrefix = null, popupPos = null) {
    if (!this.isTeamScoreMode() || (team !== 'blue' && team !== 'red')) return;
    const gained = basePoints * (this.isOvertime ? 2 : 1);
    this.teamScores[team] = (this.teamScores[team] || 0) + gained;
    const teamTag = team === 'blue' ? '🔵藍方' : '🔴紅方';
    const col = team === 'blue' ? '#40c4ff' : '#ff6e6e';
    if (popupPos) {
      const txt = labelPrefix ? `${teamTag} ${labelPrefix} +${gained}分` : `${teamTag} +${gained}分`;
      HUD.spawnPopup(popupPos, txt, col);
    }
    // 常規時間率先達 250 分直接獲勝；進入 30s 加時後取消 250 分上限，改由加時結束比總分
    if (!this.isOvertime && this.teamScores[team] >= (this.modeConfig.winScore || 250)) {
      this.finishTeamMatch(team, `${teamTag}率先達到 ${this.modeConfig.winScore || 250} 分！`);
    }
  },

  grantLevelUp(unit, fromOverload = false) {
    if (!unit || unit.level >= 20) return;
    if (this.isEliminationMode()) return;
    unit.level++;
    HUD.spawnPopup(unit.root.position, fromOverload ? `⚡超載升級！Lv.${unit.level}` : `升級！Lv.${unit.level}`, '#22ff88');
    const allowSoul = !!(this.modeConfig && this.modeConfig.hasLeveling);
    const shouldOfferSoul = allowSoul && ((unit.level - 1) % 2 === 0);
    if (unit.isPlayer) {
      if (shouldOfferSoul) SoulSystem.enqueueForPlayer(false);
      HUD.renderSkillBars();
    } else if (!unit.isRemote && shouldOfferSoul) {
      SoulSystem.autoPickForAI(unit, false);
    }
  },

  onUnitKill(killer) {
    if (!killer) return;
    killer.kills++;
    // 燒肉被動：每次擊殺獲得 10 飽食度、5 美味度
    if (killer.charId === 'yakiniku') {
      killer.satiety = Math.min(100, (killer.satiety || 0) + 10);
      killer.deliciousness = Math.min(100, (killer.deliciousness || 0) + 5);
      HUD.spawnPopup(killer.root.position, '🥩 擊殺 +10飽/+5味', '#ffab40');
      if (killer.isPlayer) HUD.updatePassiveBar();
    }
    if (this.isTeamScoreMode()) {
      this.addTeamScore(killer.team, 2, '擊殺', killer.root.position);
      this.grantLevelUp(killer, false);
      return;
    }
    if (!this.modeConfig || !this.modeConfig.hasLeveling) return;

    this.addScore(killer, 1.0, '擊殺');
    this.grantLevelUp(killer, false);
  },

  setupModeEnvironment(gameModeId, opts = {}) {
    const baseCfg = GAME_MODES.find(m => m.id === gameModeId) || GAME_MODES[0];
    const cfg = { ...baseCfg };
    this.teamSubMode = opts.teamSubMode || 'score';
    this.teamScores = { blue: 0, red: 0 };
    this.roundNum = 1;
    this.roundTransitionTimer = 0;
    this.lastRoomOpts = { ...opts };

    if (cfg.isTeamMode) {
      if (this.teamSubMode === 'elimination') {
        cfg.mapScale = 1;
        cfg.hasCapture = false;
        cfg.hasLeveling = false;
        cfg.hasRespawn = false;
        cfg.winScore = 10;
        cfg.durationSec = 0;
        cfg.overtimeSec = 0;
      } else {
        cfg.mapScale = 1.5;
        cfg.hasCapture = true;
        cfg.hasLeveling = true;
        cfg.hasRespawn = true;
        cfg.winScore = 250;
        cfg.durationSec = 300;
        cfg.overtimeSec = 30;
      }
    }
    this.modeConfig = cfg;
    this.arenaRadius = BASE_ARENA_RADIUS * (cfg.mapScale || 1);
    World.setArenaScale(cfg.mapScale || 1);
    ArenaEvents.reset();
    SoulSystem.reset();
    HUD.setRosterVisible(false);

    this.isOvertime = false;
    this.matchTimeLeft = cfg.durationSec || 600;

    const showCenterHud = !!(cfg.hasCapture || cfg.isTeamMode);
    document.getElementById('capture-hud-center').classList.toggle('visible', showCenterHud);
    document.getElementById('minimap-wrap').classList.toggle('visible', showCenterHud);
    const otBanner = document.getElementById('cap-overtime-banner');
    if (otBanner) {
      otBanner.classList.remove('show');
      otBanner.textContent = this.isTeamScoreMode()
        ? '🔥 加時賽 30s：積分×2 · 取消 250 分上限'
        : '🔥 加時賽：積分×2 · 冷卻×50%';
    }
    document.getElementById('cap-timer-box').classList.remove('overtime');
    const blueSideEl = document.getElementById('cap-team-blue');
    const redSideEl = document.getElementById('cap-team-red');
    if (blueSideEl) blueSideEl.style.display = 'none';
    if (redSideEl) redSideEl.style.display = 'none';
    const capBoard = document.getElementById('cap-scoreboard');
    if (capBoard) capBoard.innerHTML = '';
    document.getElementById('respawn-banner').classList.remove('show');
    document.getElementById('round-banner')?.classList.remove('show');
    if (cfg.hasCapture) ArenaEvents.initCapturePoints();
  },

  spawnFixedMarker(x, z, color) {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 2.3, 24),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.08, z);
    World.scene.add(m);
    World.spawnMarkers.push(m);
  },

  getTeamSpawnPosition(team, idxInTeam, teamSize) {
    const spDist = this.arenaRadius * (this.isTeamScoreMode() ? 0.68 : 0.62);
    const spread = Math.min(7.5, (this.arenaRadius * 0.75) / Math.max(1, teamSize));
    const x = (idxInTeam - (teamSize - 1) / 2) * spread;
    const z = team === 'blue' ? spDist : -spDist;
    return { x, z };
  },

  snapCameraToPlayer() {
    if (!this.player) return;
    this.camYaw = this.isRedBottomView() ? 0 : Math.PI;
    this.camFocusPos = this.player.root.position.clone();
    const zOff = this.isRedBottomView() ? -23 : 23;
    const follow = (this.modeConfig && (this.modeConfig.hasCapture || this.modeConfig.isTeamMode)) ? 1.0 : 0.72;
    World.camera.position.set(this.player.root.position.x * follow, 21.5, this.player.root.position.z * follow + zOff);
    World.camera.lookAt(this.player.root.position.x * follow, 0.8, this.player.root.position.z * follow);
  },

  startOfflineMatch(mode, gameModeId = 'normal', opts = {}) {
    this.clearMatch();
    this.isOnline = false;
    const isTeamGame = (gameModeId === 'mode_2v2' || gameModeId === 'custom');
    const effectiveMode = isTeamGame ? 'team' : ((gameModeId === 'capture' && mode !== 'practice') ? '1vmany' : mode);
    this.mode = effectiveMode;
    this.setupModeEnvironment(effectiveMode === 'practice' ? 'normal' : gameModeId, opts);
    this.running = true;

    UI.showScreen(null);
    document.getElementById('result-modal').classList.remove('active');
    document.getElementById('battle-hud').classList.add('active');

    const pracPanel = document.getElementById('practice-panel');
    const charNameMap = { chariot: '車', rat: '老鼠', yakiniku: '燒肉', pasta: '意粉' };
    const myCharId = UI.selectedCharId || 'chariot';
    const myCharName = charNameMap[myCharId] || '車';

    if (isTeamGame) {
      pracPanel.classList.remove('visible');
      const blueCount = Math.max(1, Math.min(4, opts.blueCount || 2));
      const redCount = Math.max(1, Math.min(4, opts.redCount || 2));
      const myTeam = (opts.playerTeam === 'red') ? 'red' : 'blue';
      const subText = this.teamSubMode === 'elimination' ? '人頭模式' : '積分模式';
      document.getElementById('hud-mode-label').textContent = `${this.modeConfig.name} · ${blueCount}v${redCount} ${subText} (${myTeam === 'blue' ? '🔵藍方視角' : '🔴紅方視角'})`;
      document.getElementById('btn-switch-target').style.display = 'inline-flex';

      const aiPool = ['yakiniku', 'pasta', 'rat', 'chariot'];
      let aiSeq = 0;
      // 生成藍方（位於 +Z 側）
      for (let i = 0; i < blueCount; i++) {
        const sp = this.getTeamSpawnPosition('blue', i, blueCount);
        const isMe = (myTeam === 'blue' && i === 0);
        const cId = isMe ? myCharId : aiPool[(aiSeq++) % aiPool.length];
        const u = new Unit({
          id: isMe ? 'player' : `blue_ai_${i + 1}`,
          name: isMe ? `你 · ${myCharName}` : `🔵藍隊${i + 1} · ${charNameMap[cId]}`,
          charId: cId,
          team: 'blue',
          isPlayer: isMe,
          x: sp.x,
          z: sp.z,
          accentColor: isMe ? 0x22ff88 : 0x40c4ff
        });
        this.units.push(u);
        if (isMe) this.player = u;
        if (this.modeConfig.hasRespawn) this.spawnFixedMarker(sp.x, sp.z, 0x40c4ff);
      }
      // 生成紅方（位於 -Z 側）
      for (let i = 0; i < redCount; i++) {
        const sp = this.getTeamSpawnPosition('red', i, redCount);
        const isMe = (myTeam === 'red' && i === 0);
        const cId = isMe ? myCharId : aiPool[(aiSeq++) % aiPool.length];
        const u = new Unit({
          id: isMe ? 'player' : `red_ai_${i + 1}`,
          name: isMe ? `你 · ${myCharName}` : `🔴紅隊${i + 1} · ${charNameMap[cId]}`,
          charId: cId,
          team: 'red',
          isPlayer: isMe,
          x: sp.x,
          z: sp.z,
          accentColor: isMe ? 0x22ff88 : 0xff5252
        });
        this.units.push(u);
        if (isMe) this.player = u;
        if (this.modeConfig.hasRespawn) this.spawnFixedMarker(sp.x, sp.z, 0xff5252);
      }
      if (this.isEliminationMode()) this.showRoundBanner(`第 1 回合開始！（先奪 10 分獲勝）`, 2.0);
    } else {
      const labels = { '1v1': `${this.modeConfig.name} · 1v1`, '1vmany': `${this.modeConfig.name} · 1v多`, 'practice': '假人練習場' };
      document.getElementById('hud-mode-label').textContent = labels[effectiveMode];
      document.getElementById('btn-switch-target').style.display = (effectiveMode === '1vmany') ? 'inline-flex' : 'none';

      const spDist = this.modeConfig.hasCapture ? this.arenaRadius * 0.76 : 12;
      this.player = new Unit({ id: 'player', name: `你 · ${myCharName}`, charId: myCharId, team: 'ally', isPlayer: true, x: 0, z: spDist, accentColor: 0x22ff88 });
      if (effectiveMode === 'practice' && myCharId === 'rat') {
        this.player.resources = { wood: 2, stone: 2, iron: 2, overload: 2 };
      }
      this.units.push(this.player);
      if (this.modeConfig.hasRespawn) this.spawnFixedMarker(0, spDist, 0x22ff88);

      if (effectiveMode === 'practice') {
        Practice.resetState();
        pracPanel.classList.add('visible');
        this.units.push(new Unit({ id: 'dummy', name: '訓練假人', team: 'enemy', isDummy: true, x: 0, z: -8 }));
      } else if (effectiveMode === '1v1') {
        pracPanel.classList.remove('visible');
        this.units.push(new Unit({ id: 'ai_1', name: '對手 · 車', charId: 'chariot', team: 'enemy', x: 0, z: -spDist, accentColor: 0xff5252 }));
        if (this.modeConfig.hasRespawn) this.spawnFixedMarker(0, -spDist, 0xff5252);
      } else {
        pracPanel.classList.remove('visible');
        const aiColors = [0xff5252, 0xff9100, 0xba68c8];
        const aiPool = ['yakiniku', 'pasta', 'rat', 'chariot'];
        const pts = [{ x: -spDist, z: 0 }, { x: 0, z: -spDist }, { x: spDist, z: 0 }];
        pts.forEach((pt, idx) => {
          const col = aiColors[idx % aiColors.length];
          const aiChar = aiPool[idx % aiPool.length];
          this.units.push(new Unit({ id: `ai_${idx + 1}`, name: `對手${idx + 1} · ${charNameMap[aiChar]}`, charId: aiChar, team: 'enemy', x: pt.x, z: pt.z, accentColor: col }));
          if (this.modeConfig.hasRespawn) this.spawnFixedMarker(pt.x, pt.z, col);
        });
      }
    }

    this.lockedTarget = null;
    this.snapCameraToPlayer();
    HUD.updateControlVisibility();
    HUD.renderSkillBars();
    if (Settings.data.bgm) BGM.start();
  },

  startOnlineMatch(mode, playerList, round, gameModeId = 'normal', opts = {}) {
    this.clearMatch();
    this.isOnline = true;
    this.onlineRound = round;
    const isTeamGame = (gameModeId === 'mode_2v2' || gameModeId === 'custom');
    this.mode = isTeamGame ? 'team' : (gameModeId === 'capture' ? '1vmany' : mode);
    this.setupModeEnvironment(gameModeId, opts);
    this.running = true;

    UI.showScreen(null);
    document.getElementById('result-modal').classList.remove('active');
    document.getElementById('battle-hud').classList.add('active');
    document.getElementById('practice-panel').classList.remove('visible');

    const subText = isTeamGame ? (this.teamSubMode === 'elimination' ? '人頭模式' : '積分模式') : '';
    document.getElementById('hud-mode-label').textContent = `聯機 · ${this.modeConfig.name}${subText ? ' · ' + subText : ''} (房號 ${MultiplayerManager.roomCode})`;
    document.getElementById('btn-switch-target').style.display = (playerList.length > 2) ? 'inline-flex' : 'none';

    const sorted = [...playerList].sort((a, b) => a.id.localeCompare(b.id));
    const spDist = this.modeConfig.hasCapture ? this.arenaRadius * 0.76 : 14;
    const remoteColors = [0xff5252, 0xff9100, 0xba68c8, 0x40c4ff, 0xffeb3b, 0xff80ab, 0x64ffda, 0xce93d8];

    const blueMembers = sorted.filter(p => p.team === 'blue');
    const redMembers = sorted.filter(p => p.team === 'red');

    sorted.forEach((p, idx) => {
      const isMe = (p.id === MultiplayerManager.playerId);
      const isBot = !!p.isBot;
      const isHostSimBot = isBot && MultiplayerManager.isHost;
      let sp, unitTeam, col;
      if (isTeamGame) {
        unitTeam = (p.team === 'red') ? 'red' : 'blue';
        const teamArr = unitTeam === 'blue' ? blueMembers : redMembers;
        const idxInTeam = Math.max(0, teamArr.indexOf(p));
        sp = this.getTeamSpawnPosition(unitTeam, idxInTeam, teamArr.length);
        col = isMe ? 0x22ff88 : (unitTeam === 'blue' ? 0x40c4ff : 0xff5252);
      } else {
        const angle = (idx / Math.max(1, sorted.length)) * Math.PI * 2;
        sp = { x: Math.sin(angle) * spDist, z: Math.cos(angle) * spDist };
        unitTeam = isMe ? 'ally' : 'enemy';
        col = isMe ? 0x22ff88 : remoteColors[idx % remoteColors.length];
      }
      const u = new Unit({
        id: p.id,
        name: p.name,
        charId: p.charId || 'chariot',
        team: unitTeam,
        isPlayer: isMe,
        isRemote: !isMe && !isHostSimBot,
        isOnlineBot: isHostSimBot,
        x: sp.x,
        z: sp.z,
        accentColor: col
      });
      this.units.push(u);
      if (this.modeConfig.hasRespawn) this.spawnFixedMarker(sp.x, sp.z, col);
      if (isMe) this.player = u;
    });

    if (this.isEliminationMode()) this.showRoundBanner(`第 1 回合開始！（先奪 10 分獲勝）`, 2.0);
    this.lockedTarget = null;
    this.snapCameraToPlayer();
    MultiplayerManager.pushLocalState(true);
    HUD.updateControlVisibility();
    HUD.renderSkillBars();
    if (Settings.data.bgm) BGM.start();
  },

  showRoundBanner(text, durSec = 2.4) {
    const el = document.getElementById('round-banner');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(this._roundBannerTimer);
    this._roundBannerTimer = setTimeout(() => el.classList.remove('show'), durSec * 1000);
  },

  startNextEliminationRound() {
    this.roundNum++;
    SoulSystem.clearPendingTemp();
    // 清理上一回合殘留的飛行物、隕星、工事、資源與超載點
    World.projectiles.forEach(p => World.scene.remove(p.mesh));
    World.projectiles = [];
    World.meteors.forEach(m => { World.scene.remove(m.ringGroup); World.scene.remove(m.mesh); });
    World.meteors = [];
    World.overloadNodes.forEach(n => {
      World.scene.remove(n.group);
      if (n.tagEl && n.tagEl.parentNode) n.tagEl.parentNode.removeChild(n.tagEl);
    });
    World.overloadNodes = [];
    if (typeof Structures !== 'undefined') Structures.clear();
    if (typeof ResourceNodes !== 'undefined') ResourceNodes.clear();
    if (typeof HypnosFogs !== 'undefined') HypnosFogs.clear();

    ArenaEvents.overloadTimer = 10.0;

    for (const u of this.units) {
      if (!u.isRemote) {
        SoulSystem.resetTempSoulsForNewRound(u);
      }
      u.alive = true;
      u.respawnTimer = 0;
      u.root.visible = true;
      u.ohEl.style.display = 'flex';
      u.root.position.copy(u.spawnPos);
      const dirZ = u.team === 'red' ? 1 : -1;
      u.facing.set(0, 0, dirZ);
      u.root.rotation.y = Math.atan2(0, dirZ);
      u.stunTimer = 0;
      u.shieldTimer = 0;
      u.slow10Timer = 0;
      u.slow50Timer = 0;
      u.speedBuffTimer = 0;
      u.castLockTimer = 0;
      u.dashTimer = 0;
      u.blindTimer = 0;
      u.pastaWrapTimer = 0;
      u.hypnosSleepTimer = 0;
      u.allNighterTimer = 0;
      u.antiAddictionTimer = 0;
      u.nuodengTimer = 0;
      u.soulArrowShotsLeft = 0;
      u.sonicActive = false;
      u.hunterBuffTimer = 0;
      u.hunterDebuffTimer = 0;
      u.umaPrepTimer = 0;
      u.umaSprintTimer = 0;
      u.ultraDodgeTimer = 0;
      u.nextAttackDouble = false;
      u.nextDamageTenth = false;
      u.overloadPushLeft = 0;
      u.exitGundam('');
      u.hp = u.maxHp;
    }
    this.lockedTarget = null;
    this.snapCameraToPlayer();
    Sound.play('promote');
    this.showRoundBanner(`⚔️ 第 ${this.roundNum} 回合開始！（藍 ${this.teamScores.blue} : ${this.teamScores.red} 紅）`, 2.2);
    if (this.isOnline) MultiplayerManager.pushLocalState(true);
  },

  restartMatch() {
    if (this.isOnline) {
      if (MultiplayerManager.isHost) MultiplayerManager.hostStartMatch();
      else UI.toast('請等待房主點擊「再來一局」');
    } else {
      this.startOfflineMatch(this.mode, this.modeConfig ? this.modeConfig.id : 'normal', this.lastRoomOpts || {});
    }
  },

  exitToLobby() {
    BGM.stop();
    if (this.isOnline) MultiplayerManager.leaveRoom();
    this.clearMatch();
    this.running = false;
    this.isOnline = false;
    World.setArenaScale(1);
    HUD.setRosterVisible(false);
    document.getElementById('battle-hud').classList.remove('active');
    document.getElementById('result-modal').classList.remove('active');
    document.getElementById('low-hp-vignette').classList.remove('active');
    document.getElementById('combo-display').classList.remove('show');
    document.getElementById('respawn-banner').classList.remove('show');
    document.getElementById('round-banner')?.classList.remove('show');
    SoulSystem.reset();
    UI.showScreen('screen-title');
  },

  clearMatch() {
    this.units.forEach(u => u.destroy());
    this.units = [];
    this.player = null;
    this.lockedTarget = null;
    World.clearTransient();
  },

  showResultButtons() {
    const rematchBtn = document.getElementById('btn-rematch');
    const inviteBtn = document.getElementById('btn-rematch-invite');
    const panel = document.getElementById('rematch-panel');
    if (rematchBtn) rematchBtn.style.display = (!this.isOnline || MultiplayerManager.isHost) ? 'inline-flex' : 'none';
    if (inviteBtn) inviteBtn.style.display = this.isOnline ? 'inline-flex' : 'none';
    if (panel && !this.isOnline) { panel.style.display = 'none'; panel.innerHTML = ''; }
  },

  applyRemoteMatchResult(res) {
    if (!res || !this.running) return;
    if (res.kind === 'team') {
      if (res.teamScores) this.teamScores = { ...res.teamScores };
      this.finishTeamMatch(res.winnerTeam || 'draw', res.reasonText || '', true);
    } else if (res.kind === 'capture') {
      const winUnit = this.units.find(u => u.id === res.winnerId) || { id: res.winnerId, name: res.winnerName || '獲勝者', score: res.winnerScore || 0, isPlayer: res.winnerId === MultiplayerManager.playerId };
      if (typeof res.winnerScore === 'number') winUnit.score = res.winnerScore;
      this.finishCaptureMatch(winUnit, true);
    } else if (res.kind === 'normal') {
      this.running = false;
      BGM.stop();
      HUD.setRosterVisible(false);
      const title = document.getElementById('result-title');
      const desc = document.getElementById('result-desc');
      const isWin = this.player && res.winnerId === this.player.id;
      title.textContent = isWin ? '🎉 勝利！' : '💀 對戰結束';
      title.style.color = isWin ? '#22ff88' : '#ff5252';
      desc.textContent = isWin ? '你成功擊敗了所有對手！' : `獲勝者：${res.winnerName || '對手'}`;
      this.showResultButtons();
      document.getElementById('result-modal').classList.add('active');
    }
  },

  finishTeamMatch(winnerTeam, reasonText = '', fromRemote = false) {
    if (!this.running) return;
    this.running = false;
    BGM.stop();
    SoulSystem.reset();
    HUD.setRosterVisible(false);
    document.getElementById('round-banner')?.classList.remove('show');
    const title = document.getElementById('result-title');
    const desc = document.getElementById('result-desc');

    const myTeam = this.player ? this.player.team : 'blue';
    if (winnerTeam === 'draw') {
      title.textContent = '🤝 平局！';
      title.style.color = '#ffd54f';
      desc.textContent = `雙方戰成平手（🔵 藍方 ${this.teamScores.blue} : ${this.teamScores.red} 紅方 🔴）`;
    } else {
      const isWin = (winnerTeam === myTeam);
      title.textContent = isWin ? '🏆 陣營勝利！' : '💀 陣營戰敗';
      title.style.color = isWin ? '#22ff88' : '#ff5252';
      const winLabel = winnerTeam === 'blue' ? '🔵 藍方' : '🔴 紅方';
      desc.textContent = `${winLabel}獲勝！${reasonText}（最終比分 🔵 ${this.teamScores.blue} : ${this.teamScores.red} 🔴）`;
    }
    this.showResultButtons();
    document.getElementById('result-modal').classList.add('active');
    if (this.isOnline && !fromRemote) {
      MultiplayerManager.broadcastMatchEnd({ kind: 'team', winnerTeam, reasonText, teamScores: { ...this.teamScores } });
    }
  },

  finishCaptureMatch(winner, fromRemote = false) {
    if (!this.running) return;
    this.running = false;
    BGM.stop();
    SoulSystem.reset();
    HUD.setRosterVisible(false);
    const title = document.getElementById('result-title');
    const desc = document.getElementById('result-desc');

    const isWin = winner && winner.isPlayer;
    title.textContent = isWin ? '🏆 占點勝利！' : '💀 對戰結束';
    title.style.color = isWin ? '#22ff88' : '#ff5252';
    desc.textContent = `獲勝者：${winner ? winner.name : '無'}（${winner ? winner.score.toFixed(1) : '0.0'} 分）`;
    this.showResultButtons();
    document.getElementById('result-modal').classList.add('active');
    if (this.isOnline && !fromRemote && winner) {
      MultiplayerManager.broadcastMatchEnd({ kind: 'capture', winnerId: winner.id, winnerName: winner.name, winnerScore: Number((winner.score || 0).toFixed(1)) });
    }
  },

  checkMatchEnd() {
    if (!this.running || this.mode === 'practice' || (this.modeConfig && this.modeConfig.hasRespawn)) return;
    if (this.isEliminationMode()) {
      if (this.roundTransitionTimer > 0) return;
      const blueAlive = this.units.some(u => u.team === 'blue' && u.alive);
      const redAlive = this.units.some(u => u.team === 'red' && u.alive);
      if (!blueAlive || !redAlive) {
        const roundWinner = blueAlive ? 'blue' : (redAlive ? 'red' : (this.player ? this.player.team : 'blue'));
        this.teamScores[roundWinner] = (this.teamScores[roundWinner] || 0) + 1;
        const winLabel = roundWinner === 'blue' ? '🔵 藍方' : '🔴 紅方';
        if (this.teamScores[roundWinner] >= (this.modeConfig.winScore || 10)) {
          this.finishTeamMatch(roundWinner, `${winLabel}率先奪得 ${this.modeConfig.winScore || 10} 分！`);
          return;
        }
        // 每回合結束：雙方所有單位觸發一次永久魂選，3.2 秒後開啟下一回合並清除臨時魂選
        Sound.play('promote');
        this.showRoundBanner(`${winLabel}贏得第 ${this.roundNum} 回合！（${this.teamScores.blue} : ${this.teamScores.red}）· 觸發永久魂選`, 3.1);
        for (const u of this.units) {
          if (u.isPlayer) SoulSystem.enqueueForPlayer(false);
          else if (!u.isRemote) SoulSystem.autoPickForAI(u, false);
        }
        this.roundTransitionTimer = 3.2;
      }
      return;
    }
    const pAlive = this.player && this.player.alive;
    const eAlive = this.units.some(u => u.team === 'enemy' && u.alive);
    if (!pAlive || !eAlive) {
      this.running = false;
      BGM.stop();
      HUD.setRosterVisible(false);
      const title = document.getElementById('result-title');
      const desc = document.getElementById('result-desc');

      const survivor = this.units.find(u => u.alive);
      if (pAlive) {
        title.textContent = '🎉 勝利！';
        title.style.color = '#22ff88';
        desc.textContent = '你成功擊敗了所有對手！';
      } else {
        title.textContent = '💀 戰敗';
        title.style.color = '#ff5252';
        desc.textContent = '血量歸零，再來一局吧！';
      }
      this.showResultButtons();
      document.getElementById('result-modal').classList.add('active');
      if (this.isOnline && survivor) {
        MultiplayerManager.broadcastMatchEnd({ kind: 'normal', winnerId: survivor.id, winnerName: survivor.name });
      }
    }
  },

  updateCaptureTimer(dt) {
    const blueEl = document.getElementById('cap-team-blue');
    const redEl = document.getElementById('cap-team-red');
    const boardEl = document.getElementById('cap-scoreboard');
    if (this.isEliminationMode()) {
      if (this.roundTransitionTimer > 0) {
        this.roundTransitionTimer -= dt;
        if (this.roundTransitionTimer <= 0) {
          this.roundTransitionTimer = 0;
          this.startNextEliminationRound();
        }
      }
      document.getElementById('cap-timer-box').textContent = `第${this.roundNum}回合`;
      if (blueEl) { blueEl.style.display = 'inline-flex'; blueEl.textContent = `🔵 ${this.teamScores.blue}/10`; }
      if (redEl) { redEl.style.display = 'inline-flex'; redEl.textContent = `🔴 ${this.teamScores.red}/10`; }
      if (boardEl) boardEl.innerHTML = '';
      return;
    }
    if (!this.modeConfig || !this.modeConfig.hasCapture) return;
    this.matchTimeLeft -= dt;
    if (this.matchTimeLeft <= 0) {
      if (!this.isOvertime) {
        this.isOvertime = true;
        this.matchTimeLeft = this.modeConfig.overtimeSec || 60;
        document.getElementById('cap-timer-box').classList.add('overtime');
        document.getElementById('cap-overtime-banner').classList.add('show');
        UI.toast(this.isTeamScoreMode()
          ? '🔥 進入 30 秒加時賽！所有積分×2，取消 250 分上限！'
          : '🔥 進入 1 分鐘加時賽！積分×2、冷卻×50%');
        Sound.play('promote');
      } else {
        if (this.isTeamScoreMode()) {
          const b = this.teamScores.blue || 0;
          const r = this.teamScores.red || 0;
          const winT = b > r ? 'blue' : (r > b ? 'red' : 'draw');
          this.finishTeamMatch(winT, '加時賽結束，依總分決勝！');
        } else {
          const sorted = [...this.units].sort((a, b) => b.score - a.score);
          this.finishCaptureMatch(sorted[0]);
        }
        return;
      }
    }
    const sec = Math.max(0, Math.ceil(this.matchTimeLeft));
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    document.getElementById('cap-timer-box').textContent = (this.isOvertime ? '加時 ' : '') + `${mm}:${ss}`;

    if (this.isTeamScoreMode()) {
      const capTxt = this.isOvertime ? '' : '/250';
      if (blueEl) { blueEl.style.display = 'inline-flex'; blueEl.textContent = `🔵 ${this.teamScores.blue}${capTxt}`; }
      if (redEl) { redEl.style.display = 'inline-flex'; redEl.textContent = `🔴 ${this.teamScores.red}${capTxt}`; }
      if (boardEl) boardEl.innerHTML = '';
    } else {
      if (blueEl) blueEl.style.display = 'none';
      if (redEl) redEl.style.display = 'none';
      const top = [...this.units].sort((a, b) => b.score - a.score);
      if (boardEl) {
        boardEl.innerHTML = top.map(u => `
          <span class="cap-score-pill ${u.isPlayer ? 'me' : ''}">${u.name}: ${u.score.toFixed(1)}</span>
        `).join('');
      }
    }
  },

  updatePlayer(dt) {
    const p = this.player;
    if (!p) return;
    if (p.alive) {
      // 魔法貓貓附身、賽馬娘衝刺、催眠昏睡、諾登守護、菲比封鎖或激光期間，跳過常規自由移動與轉向
      if (!p.isCatAttached && p.stunTimer <= 0 && p.hypnosSleepTimer <= 0 && p.nuodengTimer <= 0 && p.phoebeLockTimer <= 0 && p.phoebeLaserTimer <= 0 && p.castLockTimer <= 0 && p.dashTimer <= 0 && p.umaSprintTimer <= 0) {
        const move = Input.getMoveVector();
        if (move.lengthSq() > 0.01) {
          if (p.isSleeping) p.wakeUp('起身');
          const spd = p.getCurrentSpeed();
          p.root.position.x += move.x * spd * dt;
          p.root.position.z += move.z * spd * dt;
          p.facing.copy(move).normalize();
          p.root.rotation.y = Math.atan2(move.x, move.z);
        }
      }
    }
    // 即使房主陣亡或復活中，仍持續同步本地與線上人機狀態，避免人機在其他玩家畫面定住
    if (this.isOnline) MultiplayerManager.pushLocalState(false);
  },

  updateAI(dt, ai) {
    if (!ai.alive || ai.isCatAttached) return;
    if (ai.stunTimer > 0 || ai.hypnosSleepTimer > 0 || ai.nuodengTimer > 0 || ai.phoebeLockTimer > 0 || ai.phoebeLaserTimer > 0 || ai.castLockTimer > 0 || ai.dashTimer > 0 || ai.umaSprintTimer > 0) return;

    // 防禦性兜底：若非睡覺魂選持有者卻處於睡眠狀態，立即喚醒
    if (ai.isSleeping && !ai.hasSleepSkill) ai.wakeUp();

    // 1. 優先躲避隕星
    let dodging = false;
    for (const m of World.meteors) {
      const diff = new THREE.Vector3().subVectors(ai.root.position, m.pos);
      diff.y = 0;
      if (diff.length() < m.radius + 0.6) {
        if (ai.isSleeping) ai.wakeUp();
        if (diff.lengthSq() < 0.01) diff.set(1, 0, 0);
        diff.normalize();
        const spd = ai.getCurrentSpeed();
        ai.root.position.addScaledVector(diff, spd * dt);
        ai.facing.copy(diff);
        ai.root.rotation.y = Math.atan2(diff.x, diff.z);
        dodging = true;
        break;
      }
    }

    // 2. 尋找最近的合法敵人（占點模式為 FFA，包含其他 AI 與玩家！）
    const enemy = this.findNearestEnemy(ai);
    const enemyDist = enemy ? ai.root.position.distanceTo(enemy.root.position) : Infinity;

    // AI 若擁有睡覺魂選且殘血安全時自動小睡回血
    if (!dodging && ai.hasSleepSkill) {
      if (ai.isSleeping) {
        if (ai.hp >= ai.maxHp * 0.85 || enemyDist < 14) ai.wakeUp();
        else return;
      } else if (ai.hp < ai.maxHp * 0.35 && enemyDist > 18) {
        Skills.cast(ai, 4);
        return;
      }
    }

    const isCap = !!(this.modeConfig && this.modeConfig.hasCapture);
    ai.aiStrafeTimer -= dt;
    if (ai.aiStrafeTimer <= 0) {
      ai.aiStrafeTimer = 1.2 + Math.random() * 1.4;
      ai.aiStrafeDir = (ai.aiStrafeDir || 1) * -1;
    }

    if (!dodging) {
      let moved = false;
      let activeCp = null;
      let navTarget = null;

      // 2a. 優先拾取超載點（任意模式）與老鼠資源點
      let bestNode = null, bestNodeD = isCap ? 20 : 16;
      for (const n of World.overloadNodes) {
        const d = ai.root.position.distanceTo(n.pos);
        if (d < bestNodeD) { bestNodeD = d; bestNode = n; }
      }

      let bestRes = null, bestResD = 26;
      if (ai.charId === 'rat' && typeof ResourceNodes !== 'undefined' && ResourceNodes.nodes.length > 0) {
        for (const r of ResourceNodes.nodes) {
          const d = ai.root.position.distanceTo(r.pos);
          if (d < bestResD) { bestResD = d; bestRes = r; }
        }
      }

      // 2b. 占點模式 / 2v2積分模式：找最近未歸己方所有的高分點
      let bestCp = null, bestCpD = Infinity;
      if (isCap) {
        for (const cp of World.capturePoints) {
          if (cp.isTeamPoint ? (cp.ownerTeam === ai.team) : (cp.ownerId === ai.id)) continue;
          const d = ai.root.position.distanceTo(cp.pos);
          if (d < bestCpD) { bestCpD = d; bestCp = cp; }
        }
      }

      if (bestNode && (!bestCp || bestNodeD < bestCpD) && enemyDist > 7) {
        navTarget = bestNode.pos;
      } else if (bestRes && enemyDist > 9 && (!bestCp || bestResD < bestCpD)) {
        navTarget = bestRes.pos;
      } else if (bestCp && (enemyDist > 11 || bestCpD < 32)) {
        navTarget = bestCp.pos;
        activeCp = bestCp;
      }

      // 移動向目標點（若已在高分點內圈，改為在圈內環繞拉扯，絕不原地站樁）
      if (navTarget) {
        const toObj = new THREE.Vector3().subVectors(navTarget, ai.root.position);
        toObj.y = 0;
        const objDist = toObj.length();
        const stopDist = activeCp ? 2.2 : 0.6;
        if (objDist > stopDist) {
          toObj.normalize();
          const spd = ai.getCurrentSpeed() * 0.9;
          ai.root.position.addScaledVector(toObj, spd * dt);
          if (!enemy || enemyDist > 22) {
            ai.facing.copy(toObj);
            ai.root.rotation.y = Math.atan2(toObj.x, toObj.z);
          }
          moved = true;
        } else if (activeCp) {
          // 在高分點內圈繞圈走位，一邊佔點一邊躲技能
          const rel = new THREE.Vector3().subVectors(ai.root.position, activeCp.pos);
          rel.y = 0;
          if (rel.lengthSq() < 0.04) rel.set(1, 0, 0);
          const relLen = rel.length();
          rel.normalize();
          const tangent = new THREE.Vector3(-rel.z * ai.aiStrafeDir, 0, rel.x * ai.aiStrafeDir);
          // 保持在距離點心 1.5 ~ 3.2 的範圍內繞圈
          if (relLen > 3.2) tangent.addScaledVector(rel, -0.7);
          else if (relLen < 1.3) tangent.addScaledVector(rel, 0.5);
          tangent.normalize();
          ai.root.position.addScaledVector(tangent, ai.getCurrentSpeed() * 0.72 * dt);
          if (!enemy) {
            ai.facing.copy(tangent);
            ai.root.rotation.y = Math.atan2(tangent.x, tangent.z);
          }
          moved = true;
        }
      }

      // 面向最近敵人並走位交戰
      if (enemy) {
        const toE = new THREE.Vector3().subVectors(enemy.root.position, ai.root.position);
        toE.y = 0;
        if (toE.lengthSq() > 0.001) {
          ai.facing.copy(toE).normalize();
          ai.root.rotation.y = Math.atan2(ai.facing.x, ai.facing.z);
        }

        if (!moved) {
          const strafe = new THREE.Vector3(-ai.facing.z * ai.aiStrafeDir, 0, ai.facing.x * ai.aiStrafeDir);
          const move = new THREE.Vector3();
          if (enemyDist > 13) move.add(ai.facing);
          else if (enemyDist < 5.5) move.sub(ai.facing);
          move.addScaledVector(strafe, 0.82);

          // 貼近場地邊界時加入向心修正，避免卡牆角發呆
          const edgeDist = Math.hypot(ai.root.position.x, ai.root.position.z);
          if (edgeDist > this.arenaRadius - 4.5) {
            const inward = new THREE.Vector3(-ai.root.position.x, 0, -ai.root.position.z).normalize();
            move.addScaledVector(inward, 1.15);
          }

          if (move.lengthSq() > 0.01) {
            move.normalize();
            const spd = ai.getCurrentSpeed() * 0.85;
            ai.root.position.addScaledVector(move, spd * dt);
            moved = true;
          }
        }
      }

      // 兜底巡邏：當暫無敵人（例如對手復活中/附身中）且無資源點時，持續在場地內巡邏，永不原地掛機
      if (!moved) {
        if (!ai.aiPatrolPos || ai.root.position.distanceTo(ai.aiPatrolPos) < 3.0) {
          const ang = Math.random() * Math.PI * 2;
          const rad = (0.2 + Math.random() * 0.5) * this.arenaRadius;
          ai.aiPatrolPos = new THREE.Vector3(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
        }
        const toP = new THREE.Vector3().subVectors(ai.aiPatrolPos, ai.root.position);
        toP.y = 0;
        if (toP.lengthSq() > 0.01) {
          toP.normalize();
          ai.root.position.addScaledVector(toP, ai.getCurrentSpeed() * 0.78 * dt);
          ai.facing.copy(toP);
          ai.root.rotation.y = Math.atan2(toP.x, toP.z);
        }
      }
    }

    // 3. 技能施放決策（對視野內的最近敵人——可能是玩家也可能是其他 AI）
    if (ai.charId === 'yakiniku' && ai.sonicActive) {
      ai.aiSonicHold = (ai.aiSonicHold || 0) - dt;
      if (ai.aiSonicHold <= 0 || !enemy || enemyDist > 12) ai.sonicActive = false;
    }
    ai.aiTimer -= dt;
    if (ai.aiTimer <= 0) {
      // 老鼠資源足夠時即使暫無近距離敵人也能先佈置工事
      if (ai.charId === 'rat' && Skills.getNextMindustryBlueprint(ai.resources) && ai.charges[0][1] > 0) {
        ai.aiTimer = 0.95 + Math.random() * 0.85;
        Skills.cast(ai, 1);
      } else if (ai.charId === 'yakiniku' && ai.charges[0][0] > 0 && (ai.hp < ai.maxHp * 0.85 || ai.satiety < 55)) {
        ai.aiTimer = 0.8;
        Skills.cast(ai, 0);
      } else if (enemy && enemyDist <= 25) {
        ai.aiTimer = 0.95 + Math.random() * 0.95;
        if (ai.charId === 'rat') {
          if (enemyDist <= 5.5 && ai.switchCharges > 0) Skills.cast(ai, 3);
          else if (ai.hp < 450 && ai.sneakyUsesLeft > 0 && ai.charges[0][2] > 0) Skills.cast(ai, 2);
          else if (ai.charges[0][0] > 0) Skills.cast(ai, 0);
        } else if (ai.charId === 'yakiniku') {
          if (ai.switchCharges > 0 && enemyDist > 8 && enemyDist < 22 && ai.umaPrepTimer <= 0) Skills.cast(ai, 3);
          else if (ai.charges[0][2] > 0 && enemyDist < 17) Skills.cast(ai, 2);
          else if (enemyDist <= 10.5 && !ai.sonicActive) {
            Skills.cast(ai, 1);
            ai.aiSonicHold = 1.6;
          }
        } else if (ai.charId === 'pasta') {
          if (ai.charges[0][0] > 0 && (enemyDist < 16 || ai.hp < ai.maxHp * 0.75)) Skills.cast(ai, 0);
          else if (ai.switchCharges > 0) Skills.cast(ai, 3);
          else if (ai.charges[0][2] > 0 && enemyDist < 22) Skills.cast(ai, 2);
          else if (ai.charges[0][1] > 0 && enemyDist < 14) Skills.cast(ai, 1);
        } else if (ai.charId === 'hypnos') {
          if (ai.antiAddictionTimer <= 0) {
            if (ai.charges[0][2] > 0 && ai.hp < ai.maxHp * 0.55) Skills.cast(ai, 2);
            else if (ai.charges[0][0] > 0 && enemyDist < 8.5) Skills.cast(ai, 0);
            else if (ai.charges[0][1] > 0 && ai.hp > 520 && enemyDist < 18) Skills.cast(ai, 1);
            else if (ai.switchCharges > 0 && enemyDist < 24) Skills.cast(ai, 3);
          }
        } else if (ai.charId === 'phoebe') {
          if (ai.charges[0][2] > 0 && enemyDist < 19) Skills.cast(ai, 2);
          else if (ai.switchCharges > 0 && enemyDist < 22 && ((enemy && (enemy.phoebeHats || 0) >= 3) || enemyDist < 14)) Skills.cast(ai, 3);
          else if (ai.charges[0][1] > 0 && enemyDist < 18) Skills.cast(ai, 1);
          else if (ai.charges[0][0] > 0 && enemyDist < 24) Skills.cast(ai, 0);
        } else if (ai.form === 0) {
          if (ai.charges[0][0] > 0 && enemyDist < 18) Skills.cast(ai, 0);
          else if (ai.charges[0][1] > 0 && enemyDist < 14) Skills.cast(ai, 1);
          else if (ai.charges[0][2] > 0 && enemyDist < 24) Skills.cast(ai, 2);
          else if (ai.switchCharges > 0 && Math.random() < 0.5) Skills.cast(ai, 3);
        } else if (ai.form === 1) {
          if (ai.charges[1][1] > 0 && enemyDist < 17) Skills.cast(ai, 1);
          else if (ai.charges[1][0] > 0 && enemyDist < 22 && Math.random() < 0.35) Skills.cast(ai, 0);
          else if (ai.charges[1][2] > 0 && enemyDist > 11) Skills.cast(ai, 2);
          else if (ai.switchCharges > 0 && Math.random() < 0.5) Skills.cast(ai, 3);
        } else {
          if (ai.charges[2][2] > 0 && enemyDist < 20) Skills.cast(ai, 2);
          else if (ai.charges[2][1] > 0 && enemyDist < 20) Skills.cast(ai, 1);
          else if (ai.charges[2][0] > 0 && enemyDist < 22) Skills.cast(ai, 0);
          else if (ai.switchCharges > 0 && Math.random() < 0.45) Skills.cast(ai, 3);
        }
      }
    }
  },

  loop(now) {
    requestAnimationFrame(t => this.loop(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000 || 0.016);
    this.lastTime = now;

    World.updateCodeDome(dt);
    if (World.particles && !Settings.data.antiMotionSickness) World.particles.rotation.y += dt * 0.05;

    if (this.running && this.player) {
      this.updatePlayer(dt);

      // 先更新攝影機矩陣，確保視野內索敵與 UI 投影精準同步
      let shakeX = 0, shakeY = 0;
      if (World.shakeTimer > 0) {
        World.shakeTimer = Math.max(0, World.shakeTimer - dt);
        if (!Settings.data.antiMotionSickness) {
          shakeX = (Math.random() - 0.5) * World.shakeIntensity;
          shakeY = (Math.random() - 0.5) * World.shakeIntensity;
        }
        if (World.shakeTimer <= 0) World.shakeIntensity = 0;
      }

      if (Settings.data.cameraRotate) {
        const targetYaw = Math.atan2(this.player.facing.x, this.player.facing.z);
        if (typeof this.camYaw !== 'number') this.camYaw = targetYaw;
        if (!this.camFocusPos) this.camFocusPos = this.player.root.position.clone();
        this.camFocusPos.lerp(this.player.root.position, Math.min(1, dt * 10));
        let diff = targetYaw - this.camYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        // 倒車/急回頭（>125°）時不強行甩鏡頭，僅在順向轉彎或衝刺時以溫和角速度平穩轉動，杜絕轉完甩屏
        const isBacking = Math.abs(diff) > 2.2 && this.player.umaSprintTimer <= 0;
        if (!isBacking && Math.abs(diff) > 0.04) {
          const maxStep = 1.55 * dt;
          const smoothStep = diff * Math.min(1, dt * 2.6);
          this.camYaw += Math.max(-maxStep, Math.min(maxStep, smoothStep));
        }
        const camX = this.camFocusPos.x - Math.sin(this.camYaw) * 20 + shakeX;
        const camZ = this.camFocusPos.z - Math.cos(this.camYaw) * 20;
        World.camera.position.set(camX, 15.2 + shakeY, camZ);
        World.camera.lookAt(
          this.camFocusPos.x + Math.sin(this.camYaw) * 4.2,
          1.3,
          this.camFocusPos.z + Math.cos(this.camYaw) * 4.2
        );
      } else {
        const redBottom = this.isRedBottomView();
        this.camYaw = redBottom ? 0 : Math.PI;
        const fullFollow = !!(this.modeConfig && (this.modeConfig.hasCapture || this.modeConfig.isTeamMode));
        const follow = fullFollow ? 1.0 : 0.72;
        const camX = this.player.root.position.x * follow;
        const camZ = this.player.root.position.z * follow + (redBottom ? -23 : 23);
        World.camera.position.x += (camX - World.camera.position.x) * Math.min(1, dt * 6) + shakeX;
        World.camera.position.y += (21.5 - World.camera.position.y) * Math.min(1, dt * 6) + shakeY;
        World.camera.position.z += (camZ - World.camera.position.z) * Math.min(1, dt * 6);
        World.camera.lookAt(
          this.player.root.position.x * (fullFollow ? 1.0 : 0.55),
          0.8,
          this.player.root.position.z * (fullFollow ? 1.0 : 0.55)
        );
      }
      World.camera.updateMatrixWorld();

      for (const u of this.units) {
        if (u.isDummy) Practice.update(dt, u);
        else if (!u.isPlayer && !u.isRemote) this.updateAI(dt, u);
        u.update(dt);
      }
      ResourceNodes.update(dt);
      Structures.update(dt);
      HypnosFogs.update(dt);
      SoulRuntime.update(dt);
      ArenaEvents.update(dt);
      this.updateCaptureTimer(dt);
      Skills.updateProjectiles(dt);
      Skills.updateMeteors(dt);
      World.updateVfx(dt);
      HUD.updateSkillCooldowns();
      HUD.updateCombo(dt);
      HUD.updateMinimap();
      HUD.updatePopups(dt);

      if (HUD.rosterVisible) {
        HUD.rosterRefreshTick += dt;
        if (HUD.rosterRefreshTick >= 0.25) {
          HUD.rosterRefreshTick = 0;
          HUD.renderRoster();
        }
      }

      // 索敵鎖定：僅鎖定在螢幕視野內的合法敵對目標，離開視野立刻釋放並改鎖視野內最近敵人
      if (
        this.lockedTarget &&
        (!this.isHostile(this.player, this.lockedTarget) || !Skills.isTargetInView(this.player, this.lockedTarget))
      ) {
        this.lockedTarget = null;
      }
      if (!this.lockedTarget) {
        this.lockedTarget = this.findNearestInViewEnemy(this.player);
      }
      if (this.lockedTarget && this.lockedTarget.alive) {
        World.lockRing.visible = true;
        World.lockRing.position.set(this.lockedTarget.root.position.x, 0.08, this.lockedTarget.root.position.z);
      } else {
        World.lockRing.visible = false;
      }
    } else {
      if (!Settings.data.antiMotionSickness) {
        this.lobbyAngle += dt * 0.14;
      }
      World.camera.position.set(Math.cos(this.lobbyAngle) * 30, 18, Math.sin(this.lobbyAngle) * 30);
      World.camera.lookAt(0, 2, 0);
    }

    World.renderer.render(World.scene, World.camera);
  }
};

window.onload = function () {
  World.init();
  Input.init();
  Settings.apply();
  UI.checkOrientation();
  window.addEventListener('resize', () => UI.checkOrientation());
  setTimeout(() => {
    const sp = document.getElementById('splash-screen');
    if (sp) {
      sp.classList.add('fade-out');
      setTimeout(() => { sp.style.display = 'none'; }, 650);
    }
  }, 850);
  Game.lastTime = performance.now();
  requestAnimationFrame(t => Game.loop(t));
};
