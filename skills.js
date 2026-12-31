/* =========================================================================
 * 技能執行與聯機特效同步系統（所有對敵技能皆須在視野內才可施放）
 * ========================================================================= */
const Skills = {
  // 檢查目標是否在視野範圍內（玩家為螢幕可視區內，AI 為有效視野距離 26 內）
  isTargetInView(caster, target) {
    if (!caster || !target || !target.alive) return false;
    if (target.isCatAttached) return false;
    if (target.isStealthed && !target.isStealthRevealedFor(caster)) return false;
    if (caster.isPlayer) {
      const pos = target.root.position.clone();
      pos.y = 1.2;
      pos.project(World.camera);
      return pos.z >= -1 && pos.z <= 1 && Math.abs(pos.x) <= 0.98 && Math.abs(pos.y) <= 0.98;
    }
    const dist = Math.hypot(
      target.root.position.x - caster.root.position.x,
      target.root.position.z - caster.root.position.z
    );
    return dist <= 26;
  },

  // 僅回傳視野內的合法敵方目標，避免超遠距離隔空施法
  getTarget(caster) {
    if (!caster) return null;
    if (caster.isPlayer) {
      if (
        Game.lockedTarget &&
        Game.lockedTarget.alive &&
        Game.isHostile(caster, Game.lockedTarget) &&
        this.isTargetInView(caster, Game.lockedTarget)
      ) {
        return Game.lockedTarget;
      }
      return Game.findNearestInViewEnemy(caster);
    }
    const nearest = Game.findNearestEnemy(caster);
    return (nearest && this.isTargetInView(caster, nearest)) ? nearest : null;
  },

  // 統一取得視野內目標；若致盲或視野內無目標則提示並不消耗冷卻
  requireTargetInView(caster, skillName) {
    if (caster.blindTimer > 0) {
      if (caster.isPlayer) UI.toast(`👁️ 你處於致盲狀態，無法使用鎖定技能「${skillName}」！`);
      return null;
    }
    let target = this.getTarget(caster);
    if (!target || !this.isTargetInView(caster, target)) {
      if (caster.isPlayer) {
        const blockedByTadpole = Game.units.some(u =>
          u !== caster && u.alive && !u.isDummy && u.team !== caster.team &&
          this.isTargetInView(caster, u) &&
          ((caster.tadpoleMomId === u.id && caster.tadpoleTimer > 0) ||
           (u.tadpoleMomId === caster.id && u.tadpoleTimer > 0))
        );
        if (blockedByTadpole) {
          UI.toast(`🐸 你與對方受「小蝌蚪找媽媽」保護，暫時無法互相攻擊！`);
        } else {
          UI.toast(`目標不在視野內，無法使用${skillName}！`);
        }
      }
      return null;
    }
    return target;
  },

  getBaseCooldown(unit, form, slotIndex) {
    if (slotIndex === 4) return 0;
    if (slotIndex === 0 && unit.replaceS1 === 'swap') return 3;
    if (slotIndex === 0 && unit.replaceS1 === 'rook') return 1;
    if (slotIndex === 2 && unit.replaceS3Dash) return 2;
    if (unit.charId === 'rat') return [1.5, 5, 10, 3][slotIndex] ?? 3;
    if (unit.charId === 'yakiniku') return [8, 0, 15, 18][slotIndex] ?? 8;
    if (unit.charId === 'pasta') return [60, 15, 3, 10][slotIndex] ?? 10;
    if (unit.charId === 'hypnos') return [15, 30, 20, 3][slotIndex] ?? 3;
    if (unit.charId === 'phoebe') return [1, 10, 30, 30][slotIndex] ?? 1;
    if (slotIndex === 3) return 5;
    return CHARACTERS[0].forms[form].skills[slotIndex].cd;
  },

  getEffectiveCooldown(unit, slotIndex, baseCd) {
    if (baseCd <= 0) return 0;
    const levelMult = Math.pow(0.99, Math.max(0, (unit.level || 1) - 1));
    const otMult = Game.isOvertime ? 0.5 : 1.0;
    // 修普諾斯「通宵開黑」期間：除 2 技能(slot 1)外其餘技能新進入冷卻時間×0.5（已進入冷卻的不受影響）
    const allNighterMult = (unit.allNighterTimer > 0 && slotIndex !== 1) ? 0.5 : 1.0;
    const reduced = baseCd - (unit.flatCdReduce ? (unit.flatCdReduce[slotIndex] || 0) : 0);
    return Math.max(0.3, reduced * levelMult * otMult * allNighterMult);
  },

  // 刷新所有技能冷卻（每局限定次數如老鼠陰險 3 次不刷新）
  refreshAllCooldowns(unit) {
    for (let f = 0; f < 3; f++) {
      for (let s = 0; s < 3; s++) {
        unit.cooldowns[f][s] = 0;
        unit.charges[f][s] = unit.maxCharges[s];
      }
    }
    unit.switchCd = 0;
    unit.switchCharges = unit.maxCharges[3];
    if (unit.isPlayer) HUD.renderSkillBars();
  },

  consumeCharge(caster, form, slotIndex, baseCd) {
    const effCd = this.getEffectiveCooldown(caster, slotIndex, baseCd);
    if (slotIndex === 3) {
      caster.switchCharges = Math.max(0, caster.switchCharges - 1);
      if (caster.switchCharges < caster.maxCharges[3] && caster.switchCd <= 0) {
        caster.switchCd = effCd;
      }
    } else {
      caster.charges[form][slotIndex] = Math.max(0, caster.charges[form][slotIndex] - 1);
      if (caster.charges[form][slotIndex] < caster.maxCharges[slotIndex] && caster.cooldowns[form][slotIndex] <= 0) {
        caster.cooldowns[form][slotIndex] = effCd;
      }
    }
  },

  triggerAura(caster, type) {
    if (caster.isCatAttached) return;
    const radius = type === 'push' ? 7.0 : 10.0;
    const color = type === 'push' ? 0x00e5ff : 0xba68c8;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.6, radius, 32),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(caster.root.position.x, 0.25, caster.root.position.z);
    World.addVfx(ring, 0.45, (m, p) => {
      const s = type === 'push' ? (0.3 + p * 0.8) : (1.1 - p * 0.8);
      m.scale.setScalar(Math.max(0.1, s));
      m.material.opacity = 0.5 * (1 - p);
    });
    for (const u of Game.units) {
      if (!Game.isHostile(caster, u)) continue;
      const diff = new THREE.Vector3().subVectors(u.root.position, caster.root.position);
      diff.y = 0;
      const d = diff.length();
      if (d > 0.05 && d <= radius) {
        diff.normalize();
        const delta = type === 'push' ? 3.8 : -3.4;
        if (!u.isRemote) u.root.position.addScaledVector(diff, delta);
      }
    }
  },

  cast(caster, slotIndex) {
    if (!caster || !caster.alive || caster.stunTimer > 0) return false;
    if (caster.hypnosSleepTimer > 0) {
      if (caster.isPlayer) UI.toast('💤 你正在昏睡中，無法移動或施放技能！');
      return false;
    }
    if (caster.antiAddictionTimer > 0) {
      if (caster.isPlayer) UI.toast(`⛔ 防沉迷狀態（剩 ${caster.antiAddictionTimer.toFixed(1)}s），無法施放技能！`);
      return false;
    }
    if (caster.nuodengTimer > 0) {
      if (caster.isPlayer) UI.toast('💖 正在諾登守護中回血！');
      return false;
    }
    // 菲比啾比 4 技能激光期間：再次按 4 技能可提前取消，其餘技能鎖定
    if (caster.phoebeLaserTimer > 0) {
      if (caster.charId === 'phoebe' && slotIndex === 3) {
        this.stopPhoebeLaser(caster, true);
        return true;
      }
      if (caster.isPlayer) UI.toast('✨ 激光釋放中（再按 C 鍵可提前取消）');
      return false;
    }
    // 魔法貓貓附身期間無法攻擊與施放技能
    if (caster.isCatAttached) {
      if (caster.isPlayer) UI.toast('魔法貓貓附身中，無法施放技能！');
      return false;
    }

    // 額外技能：睡覺 (slot 4)
    if (slotIndex === 4) {
      return this.castSleep(caster);
    }

    // 施放任何其他技能會解除睡眠
    if (caster.isSleeping) caster.wakeUp();

    if (caster.castLockTimer > 0) return false;

    // ---- 角色分流：老鼠 ----
    if (caster.charId === 'rat') {
      if (slotIndex === 3) {
        if (caster.switchCharges <= 0) return false;
        return this.castVampireBlade(caster);
      }
      if (caster.charges[0][slotIndex] <= 0) return false;
      if (slotIndex === 0 && caster.replaceS1 === 'swap') return this.castKingRookSwap(caster, 0, 0);
      if (slotIndex === 0 && caster.replaceS1 === 'rook') return this.castShogiRook(caster, 0, 0);
      if (slotIndex === 2 && caster.replaceS3Dash) return this.castDash(caster, 0, 2);
      if (slotIndex === 0) return this.castBlowdart(caster);
      if (slotIndex === 1) return this.castMindustry(caster);
      if (slotIndex === 2) return this.castSneaky(caster);
      return false;
    }

    // ---- 角色分流：燒肉 ----
    if (caster.charId === 'yakiniku') {
      if (slotIndex === 3) {
        if (caster.switchCharges <= 0) return false;
        return this.castUmaMusume(caster);
      }
      if (slotIndex === 1) {
        return this.startSonicWave(caster);
      }
      if (caster.charges[0][slotIndex] <= 0) return false;
      if (slotIndex === 0 && caster.replaceS1 === 'swap') return this.castKingRookSwap(caster, 0, 0);
      if (slotIndex === 0 && caster.replaceS1 === 'rook') return this.castShogiRook(caster, 0, 0);
      if (slotIndex === 2 && caster.replaceS3Dash) return this.castDash(caster, 0, 2);
      if (slotIndex === 0) return this.castYakinikuEat(caster);
      if (slotIndex === 2) return this.castHunterPower(caster);
      return false;
    }

    // ---- 角色分流：意粉 ----
    if (caster.charId === 'pasta') {
      if (slotIndex === 3) {
        if (caster.switchCharges <= 0) return false;
        return this.castUmaMusume2(caster);
      }
      if (caster.charges[0][slotIndex] <= 0) return false;
      if (slotIndex === 0 && caster.replaceS1 === 'swap') return this.castKingRookSwap(caster, 0, 0);
      if (slotIndex === 0 && caster.replaceS1 === 'rook') return this.castShogiRook(caster, 0, 0);
      if (slotIndex === 2 && caster.replaceS3Dash) return this.castDash(caster, 0, 2);
      if (slotIndex === 0) return this.castGundam(caster);
      if (slotIndex === 1) return this.castUltraDodge(caster);
      if (slotIndex === 2) return this.castPastaWrap(caster);
      return false;
    }

    // ---- 角色分流：修普諾斯 ----
    if (caster.charId === 'hypnos') {
      if (slotIndex === 3) {
        if (caster.switchCharges <= 0) return false;
        return this.castSoulArrowBarrage(caster);
      }
      if (caster.charges[0][slotIndex] <= 0) return false;
      if (slotIndex === 0 && caster.replaceS1 === 'swap') return this.castKingRookSwap(caster, 0, 0);
      if (slotIndex === 0 && caster.replaceS1 === 'rook') return this.castShogiRook(caster, 0, 0);
      if (slotIndex === 2 && caster.replaceS3Dash) return this.castDash(caster, 0, 2);
      if (slotIndex === 0) return this.castHypnosFog(caster);
      if (slotIndex === 1) return this.castInternetAddict(caster);
      if (slotIndex === 2) return this.castCallNuodeng(caster);
      return false;
    }

    // ---- 角色分流：菲比啾比 ----
    if (caster.charId === 'phoebe') {
      if (slotIndex === 3) {
        if (caster.switchCharges <= 0) return false;
        return this.castPhoebeLaser(caster);
      }
      if (caster.charges[0][slotIndex] <= 0) return false;
      if (slotIndex === 0 && caster.replaceS1 === 'swap') return this.castKingRookSwap(caster, 0, 0);
      if (slotIndex === 0 && caster.replaceS1 === 'rook') return this.castShogiRook(caster, 0, 0);
      if (slotIndex === 2 && caster.replaceS3Dash) return this.castDash(caster, 0, 2);
      if (slotIndex === 0) return this.castPhoebeHat(caster);
      if (slotIndex === 1) return this.castPhoebeSteelCoil(caster);
      if (slotIndex === 2) return this.castPhoebeLock(caster);
      return false;
    }

    if (slotIndex === 3) {
      if (caster.switchCharges <= 0) return false;
      this.consumeCharge(caster, caster.form, 3, 5);
      caster.setForm((caster.form + 1) % 3);
      Sound.play('form');
      if (caster.isPlayer) HUD.renderSkillBars();
      return true;
    }

    const f = caster.form;
    if (caster.charges[f][slotIndex] <= 0) return false;

    // 替換技能類魂選（切換形態不失效，覆蓋新形態技能）
    if (slotIndex === 0 && caster.replaceS1 === 'swap') return this.castKingRookSwap(caster, f, 0);
    if (slotIndex === 0 && caster.replaceS1 === 'rook') return this.castShogiRook(caster, f, 0);
    if (slotIndex === 2 && caster.replaceS3Dash) return this.castDash(caster, f, 2);

    if (f === 0) {
      if (slotIndex === 0) return this.castCheckmate(caster);
      if (slotIndex === 1) return this.castOverlordShield(caster);
      if (slotIndex === 2) return this.castChariotFrost(caster);
    } else if (f === 1) {
      if (slotIndex === 0) return this.castKingRookSwap(caster, 1, 0);
      if (slotIndex === 1) return this.castSummonAllies(caster);
      if (slotIndex === 2) return this.castDash(caster, 1, 2);
    } else if (f === 2) {
      if (slotIndex === 0) return this.castShogiRook(caster, 2, 0);
      if (slotIndex === 1) return this.castMeteorKnight(caster);
      if (slotIndex === 2) return this.castDragonDance(caster);
    }
    return false;
  },

  // =========================================================================
  // 老鼠專屬四技能：吹箭 / mindustry / 陰險 / 吸血刀
  // =========================================================================
  castBlowdart(caster) {
    this.consumeCharge(caster, 0, 0, 1.5);
    Sound.play('shot');
    const target = caster.blindTimer <= 0 ? this.getTarget(caster) : null;
    let dir = caster.facing.clone();
    if (target) {
      dir.subVectors(target.root.position, caster.root.position);
      dir.y = 0;
    }
    if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
    dir.normalize();
    caster.facing.copy(dir);
    caster.root.rotation.y = Math.atan2(dir.x, dir.z);

    if (Game.isOnline && caster.isPlayer) {
      MultiplayerManager.sendEvent({
        kind: 'vfx_dart',
        x: caster.root.position.x,
        z: caster.root.position.z,
        dx: dir.x,
        dz: dir.z
      });
    }
    this.spawnBlowdartProj(caster, caster.root.position.x, caster.root.position.z, dir, false);
    return true;
  },

  spawnBlowdartProj(caster, x, z, dir, visualOnly) {
    const geom = new THREE.ConeGeometry(0.22, 1.4, 8);
    geom.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geom, new THREE.MeshBasicMaterial({ color: 0xb4ff00 }));
    mesh.position.set(x, 1.15, z);
    mesh.rotation.y = Math.atan2(dir.x, dir.z);
    World.scene.add(mesh);

    World.projectiles.push({
      type: 'blowdart',
      owner: caster,
      team: caster.team,
      visualOnly,
      mesh,
      vel: dir.clone().multiplyScalar(34),
      damage: Math.round(200 * caster.getAttackDamageMult()),
      radius: 1.0,
      maxDist: 30,
      traveled: 0,
      hitIds: new Set()
    });
  },

  getNextMindustryBlueprint(res) {
    // 嚴格遞減優先級：隱形地雷 > 炮塔 > 排斥器 > 城牆 > 緩衝門
    if (!res) return null;
    if ((res.overload || 0) >= 2) return { type: 'mine', name: '隱形地雷', cost: { overload: 2 } };
    if ((res.wood || 0) >= 1 && (res.stone || 0) >= 1 && (res.iron || 0) >= 1) return { type: 'turret', name: '炮塔', cost: { wood: 1, stone: 1, iron: 1 } };
    if ((res.stone || 0) >= 1 && (res.iron || 0) >= 1) return { type: 'repulsor', name: '排斥器', cost: { stone: 1, iron: 1 } };
    if ((res.wood || 0) >= 1 && (res.stone || 0) >= 1) return { type: 'wall', name: '城牆', cost: { wood: 1, stone: 1 } };
    if ((res.wood || 0) >= 1 && (res.iron || 0) >= 1) return { type: 'buffer_gate', name: '緩衝門', cost: { wood: 1, iron: 1 } };
    return null;
  },

  castMindustry(caster) {
    const bp = this.getNextMindustryBlueprint(caster.resources);
    if (!bp) {
      if (caster.isPlayer) UI.toast('資源不足！需要：2超載(地雷) / 1木1石1鐵(炮塔) / 1石1鐵(排斥器) / 1木1石(城牆) / 1木1鐵(緩衝門)');
      return false;
    }
    this.consumeCharge(caster, 0, 1, 5);
    for (const [k, v] of Object.entries(bp.cost)) {
      caster.resources[k] = Math.max(0, (caster.resources[k] || 0) - v);
    }
    const dir = caster.facing.clone();
    dir.y = 0;
    if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
    dir.normalize();
    const buildPos = caster.root.position.clone().addScaledVector(dir, 2.5);
    const dist = Math.hypot(buildPos.x, buildPos.z);
    const maxR = Game.arenaRadius - 1.5;
    if (dist > maxR) {
      buildPos.x = (buildPos.x / dist) * maxR;
      buildPos.z = (buildPos.z / dist) * maxR;
    }
    Structures.spawn(bp.type, caster, buildPos, Math.atan2(dir.x, dir.z));
    Sound.play('form');
    if (caster.isPlayer) {
      UI.toast(`🏗️ 建造【${bp.name}】成功！`);
      HUD.renderSkillBars();
    }
    return true;
  },

  castSneaky(caster) {
    if (caster.sneakyUsesLeft <= 0) {
      if (caster.isPlayer) UI.toast('陰險次數已用盡（本局上限 3 次，被動亦已失效）');
      return false;
    }
    this.consumeCharge(caster, 0, 2, 10);
    caster.sneakyUsesLeft--;
    caster.activeStealthTimer = 3.0;
    caster.isStealthed = true;
    Sound.play('shield');
    HUD.spawnPopup(caster.root.position, `🫥 隱身 3s (剩 ${caster.sneakyUsesLeft} 次)`, '#b388ff');
    if (caster.isPlayer) HUD.renderSkillBars();
    return true;
  },

  vfxVampireSlash(pos, rotY) {
    const geom = new THREE.RingGeometry(0.6, 5.5, 24, 1, -Math.PI / 2, Math.PI);
    const slash = new THREE.Mesh(
      geom,
      new THREE.MeshBasicMaterial({ color: 0xff1744, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    slash.rotation.x = -Math.PI / 2;
    slash.rotation.z = rotY - Math.PI / 2;
    slash.position.set(pos.x, 0.45, pos.z);
    World.addVfx(slash, 0.28, (m, p) => { m.material.opacity = 0.78 * (1 - p); });
  },

  castVampireBlade(caster) {
    this.consumeCharge(caster, 0, 3, 3);
    const target = caster.blindTimer <= 0 ? this.getTarget(caster) : null;
    let dir = caster.facing.clone();
    if (target) {
      dir.subVectors(target.root.position, caster.root.position);
      dir.y = 0;
    }
    if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
    dir.normalize();
    caster.facing.copy(dir);
    caster.root.rotation.y = Math.atan2(dir.x, dir.z);

    const range = 5.5;
    const rotY = caster.root.rotation.y;
    Sound.play('dash');
    this.vfxVampireSlash(caster.root.position, rotY);
    if (Game.isOnline && caster.isPlayer) {
      MultiplayerManager.sendEvent({ kind: 'vfx_vamp', x: caster.root.position.x, z: caster.root.position.z, rotY });
    }

    const dmg = Math.round(300 * caster.getAttackDamageMult());
    let hitCount = 0;
    for (const u of Game.units) {
      if (!Game.isHostile(caster, u)) continue;
      const diff = new THREE.Vector3().subVectors(u.root.position, caster.root.position);
      diff.y = 0;
      const d = diff.length();
      if (d <= range + Math.max(0.5, 0.9 * (u.scaleMult || 1))) {
        const dot = d < 0.05 ? 1 : diff.normalize().dot(dir);
        if (dot >= -0.05) {
          if (u.takeDamage(dmg, false, `🩸 -${dmg}`, caster)) hitCount++;
        }
      }
    }
    // 同步揮擊前方半圓內的敵方工事（含排斥器全額近戰傷害與隱形地雷 AoE）
    if (typeof Structures !== 'undefined') {
      Structures.damageInSemicircle(caster, caster.root.position, dir, range + 0.6, dmg);
    }
    if (hitCount > 0) {
      const heal = 125 + hitCount * 100;
      caster.hp = Math.min(caster.maxHp, caster.hp + heal);
      HUD.spawnPopup(caster.root.position, `🩸 吸血 +${heal}`, '#22ff88');
    }
    return true;
  },

  // ---- 燒肉技能組 ----
  releaseSkill(caster, slotIndex) {
    if (!caster) return;
    if (caster.charId === 'yakiniku' && slotIndex === 1) {
      caster.sonicActive = false;
    }
  },

  castYakinikuEat(caster) {
    this.consumeCharge(caster, 0, 0, 8);
    const heal = Math.round(caster.maxHp * 0.10);
    caster.hp = Math.min(caster.maxHp, caster.hp + heal);
    caster.satiety = Math.min(100, (caster.satiety || 0) + 20);
    caster.deliciousness = Math.min(100, (caster.deliciousness || 0) + 10);
    Sound.play('promote');
    HUD.spawnPopup(caster.root.position, `🥩 吃燒肉 +${heal}HP (+20飽/+10味)`, '#ffab40');
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 2.2, 24),
      new THREE.MeshBasicMaterial({ color: 0xff9100, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(caster.root.position.x, 0.35, caster.root.position.z);
    World.addVfx(ring, 0.45, (m, p) => { m.scale.setScalar(1 + p * 0.9); m.material.opacity = 0.85 * (1 - p); });
    if (caster.isPlayer) HUD.updatePassiveBar();
    return true;
  },

  startSonicWave(caster) {
    if (!caster || !caster.alive || caster.stunTimer > 0) return false;
    caster.sonicActive = true;
    if (caster.sonicTick <= 0) caster.sonicTick = 0.01;
    return true;
  },

  emitSonicPulse(caster) {
    const sat = Math.max(0, Math.min(100, caster.satiety || 0));
    const del = Math.max(0, Math.min(100, caster.deliciousness || 0));
    const radius = 7.5 * (1 + sat / 100); // 最高 +100% (15.0)
    // 最近距離每 0.1s 傷害依當前移速決定（原速度為 15），無上限成長
    const speedRatio = caster.getCurrentSpeed(true) / BASE_SPEED;
    const speedScale = speedRatio >= 1
      ? (1 + (speedRatio - 1) * 0.35)
      : Math.max(0.55, speedRatio);
    const baseDmg = 15 * speedScale * (1 + del / 100);
    const dmgMult = caster.getAttackDamageMult();

    // 聲波擴散環特效
    caster.sonicVfxAcc = (caster.sonicVfxAcc || 0) + 0.1;
    if (caster.sonicVfxAcc >= 0.2) {
      caster.sonicVfxAcc = 0;
      Sound.play('shot');
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.5, 1.0, 28),
        new THREE.MeshBasicMaterial({ color: 0xff9100, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(caster.root.position.x, 0.32, caster.root.position.z);
      World.addVfx(ring, 0.32, (m, p) => {
        m.scale.setScalar(0.8 + p * radius);
        m.material.opacity = 0.72 * (1 - p);
      });
    }

    for (const u of Game.units) {
      if (!Game.isHostile(caster, u)) continue;
      const d = Math.hypot(u.root.position.x - caster.root.position.x, u.root.position.z - caster.root.position.z);
      if (d <= radius) {
        const falloff = Math.max(0.28, 1 - (d / radius) * 0.72);
        const dmg = Math.max(1, Math.round(baseDmg * falloff * dmgMult));
        u.takeDamage(dmg, false, `🔊 -${dmg}`, caster);
      }
    }
    if (typeof Structures !== 'undefined') {
      Structures.damageInRadius(caster, caster.root.position, radius, Math.round(baseDmg * 0.7 * dmgMult), true);
    }
  },

  castHunterPower(caster) {
    this.consumeCharge(caster, 0, 2, 15);
    caster.hunterBuffTimer = 5.0;
    caster.hunterDebuffTimer = 0;
    Sound.play('dragon');
    HUD.spawnPopup(caster.root.position, '🔥 獵殺者之力! 速×2 傷×1.67 (5s)', '#ff5252');
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.0, 2.8, 24),
      new THREE.MeshBasicMaterial({ color: 0xff1744, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(caster.root.position.x, 0.3, caster.root.position.z);
    World.addVfx(ring, 0.5, (m, p) => { m.scale.setScalar(1 + p * 1.3); m.material.opacity = 0.9 * (1 - p); });
    return true;
  },

  castUmaMusume(caster) {
    if (caster.umaPrepTimer > 0 || caster.umaSprintTimer > 0) return false;
    this.consumeCharge(caster, 0, 3, 18);
    caster.umaPrepTimer = 1.5;
    caster.umaLastSpurt = (caster.hp < 300);
    caster.umaHitCds = new Map();
    Sound.play('shield');
    HUD.spawnPopup(
      caster.root.position,
      caster.umaLastSpurt ? '🏇 最後衝刺蓄力! (1.5s→7s)' : '🏇 賽馬娘蓄力! (1.5s→5s)',
      caster.umaLastSpurt ? '#ff4081' : '#ffd54f'
    );
    return true;
  },

  // ---- 意粉技能組 ----
  castGundam(caster) {
    if (caster.gundamTimer > 0 && caster.gundamHp > 0) return false;
    this.consumeCharge(caster, 0, 0, 60);
    caster.gundamHp = 800;
    caster.gundamMaxHp = 800;
    caster.gundamTimer = 16.0;
    caster.gundamLaserTick = 2.0;
    caster.stunTimer = 0;
    caster.slow10Timer = 0;
    caster.slow50Timer = 0;
    caster.pastaWrapTimer = 0;
    caster.updateVisualScale();
    if (caster.gundamMesh) caster.gundamMesh.visible = true;
    Sound.play('promote');
    World.addShake(0.45, 0.22);
    HUD.spawnPopup(caster.root.position, '🤖 高達啟動! (800護甲 / 16s)', '#40c4ff');
    return true;
  },

  fireGundamLaser(caster) {
    const range = 18;
    const enemies = Game.units.filter(u =>
      Game.isHostile(caster, u) &&
      Math.hypot(u.root.position.x - caster.root.position.x, u.root.position.z - caster.root.position.z) <= range
    );
    if (enemies.length === 0) return;
    Sound.play('shot');
    const dmg = Math.round(175 * caster.getAttackDamageMult());
    for (const u of enemies) {
      const start = caster.root.position.clone().add(new THREE.Vector3(0, 2.2, 0));
      const end = u.root.position.clone().add(new THREE.Vector3(0, 1.3, 0));
      const diff = new THREE.Vector3().subVectors(end, start);
      const len = diff.length();
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, len, 8),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.92 })
      );
      beam.position.copy(start).addScaledVector(diff, 0.5);
      beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.clone().normalize());
      World.addVfx(beam, 0.28, (m, p) => { m.material.opacity = 0.92 * (1 - p); });
      u.takeDamage(dmg, false, `⚡高達 -${dmg}`, caster);
    }
  },

  castUltraDodge(caster) {
    this.consumeCharge(caster, 0, 1, 15);
    caster.ultraDodgeTimer = 5.0;
    Sound.play('dash');
    HUD.spawnPopup(caster.root.position, '💨 超高閃避 +50% (5s)', '#00e5ff');
    return true;
  },

  castPastaWrap(caster) {
    const target = this.requireTargetInView(caster, '意粉', caster.charId === 'pasta');
    if (!target) return false;
    this.consumeCharge(caster, 0, 2, 3);
    if (target.charId === 'pasta') {
      // 意粉對決意粉：直接造成 300 傷害
      Sound.play('boom');
      const dmg = Math.round(300 * caster.getAttackDamageMult());
      target.takeDamage(dmg, false, `🍝同類直擊 -${dmg}`, caster);
      return true;
    }
    Sound.play('ice');
    if (Game.isOnline && target.isRemote) {
      MultiplayerManager.sendEvent({ kind: 'pasta_wrap', targetId: target.id });
    } else if (!target.tryBlockWithShield()) {
      target.applyPastaWrap(caster);
    }
    return true;
  },

  rollUma2Grade() {
    const r = Math.random();
    if (r < 0.08) return 'S';
    if (r < 0.26) return 'A';
    if (r < 0.54) return 'B';
    if (r < 0.80) return 'C';
    return 'D';
  },

  castUmaMusume2(caster) {
    this.consumeCharge(caster, 0, 3, 10);
    // 先還原舊的血量上限加成
    if (caster.uma2HpBonus > 0) {
      caster.maxHp = Math.max(100, caster.maxHp - caster.uma2HpBonus);
      caster.hp = Math.min(caster.hp, caster.maxHp);
      caster.uma2HpBonus = 0;
    }
    const atkMap = { S: 2.0, A: 1.55, B: 1.25, C: 1.05, D: 0.9 };
    const hpMap = { S: 500, A: 320, B: 180, C: 80, D: 0 };
    const spdMap = { S: 1.5, A: 1.32, B: 1.18, C: 1.06, D: 0.95 };
    const gAtk = this.rollUma2Grade();
    const gHp = this.rollUma2Grade();
    const gSpd = this.rollUma2Grade();
    caster.uma2AtkMult = atkMap[gAtk];
    caster.uma2HpBonus = hpMap[gHp];
    caster.uma2SpdMult = spdMap[gSpd];
    caster.uma2Grades = `${gAtk}${gHp}${gSpd}`;
    caster.uma2Timer = 10.0;
    if (caster.uma2HpBonus > 0) {
      caster.maxHp += caster.uma2HpBonus;
      caster.hp += caster.uma2HpBonus;
    }
    Sound.play('promote');
    HUD.spawnPopup(caster.root.position, `🏇 評分 [${caster.uma2Grades}] (10s)`, '#ffd54f');
    // 若三項評分全部 ≥ B（不含 C/D），向周圍發射 500 傷害衝擊波
    const highSet = ['S', 'A', 'B'];
    if (highSet.includes(gAtk) && highSet.includes(gHp) && highSet.includes(gSpd)) {
      const shockR = 16;
      const shockDmg = 500;
      Sound.play('boom');
      World.addShake(0.65, 0.25);
      HUD.spawnPopup(caster.root.position, '💥 全B+衝擊波 (500傷)!', '#00e5ff');
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.8, 1.8, 36),
        new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(caster.root.position.x, 0.45, caster.root.position.z);
      World.addVfx(ring, 0.55, (m, p) => {
        m.scale.setScalar(1 + p * (shockR / 1.5));
        m.material.opacity = 0.95 * (1 - p);
      });
      for (const u of Game.units) {
        if (!Game.isHostile(caster, u)) continue;
        if (Math.hypot(u.root.position.x - caster.root.position.x, u.root.position.z - caster.root.position.z) <= shockR) {
          u.takeDamage(shockDmg, false, `💥衝擊波 -${shockDmg}`, caster);
        }
      }
      if (typeof Structures !== 'undefined') {
        Structures.damageInRadius(caster, caster.root.position, shockR, shockDmg, true);
      }
    }
    return true;
  },

  // =========================================================================
  // 修普諾斯專屬四技能：催眠霧 / 網癮少年 / 呼叫諾登 / 魂之巨矢連射
  // =========================================================================
  castHypnosFog(caster) {
    this.consumeCharge(caster, 0, 0, 15);
    Sound.play('ice');
    const pos = caster.root.position.clone();
    if (typeof HypnosFogs !== 'undefined') {
      HypnosFogs.spawn(caster, pos, false);
    }
    if (Game.isOnline && caster.isPlayer) {
      MultiplayerManager.sendEvent({ kind: 'vfx_hypnos_fog', x: pos.x, z: pos.z });
    }
    HUD.spawnPopup(pos, '🌫️ 催眠霧 (8s)', '#ce93d8');
    return true;
  },

  castInternetAddict(caster) {
    this.consumeCharge(caster, 0, 1, 30);
    caster.allNighterTimer = 6.0;
    caster.allNighterTick = 1.0;
    caster.antiAddictionTimer = 0;
    Sound.play('promote');
    World.addShake(0.35, 0.16);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 2.2, 24),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(caster.root.position.x, 0.35, caster.root.position.z);
    World.addVfx(ring, 0.45, (m, p) => { m.scale.setScalar(1 + p * 1.4); m.material.opacity = 0.9 * (1 - p); });
    HUD.spawnPopup(caster.root.position, '🎮 通宵開黑! 傷×1.8 速×1.3 (6s)', '#00e5ff');
    if (caster.isPlayer) HUD.updatePassiveBar();
    return true;
  },

  castCallNuodeng(caster) {
    this.consumeCharge(caster, 0, 2, 20);
    const healTable = [500, 400, 300, 200, 100];
    const totalHeal = healTable[Math.min(caster.nuodengUses || 0, healTable.length - 1)];
    caster.nuodengUses = (caster.nuodengUses || 0) + 1;
    caster.nuodengDuration = 2.5;
    caster.nuodengTimer = 2.5;
    caster.nuodengHealRemaining = totalHeal;
    caster.nuodengHealRate = totalHeal / 2.5;
    caster.dashTimer = 0;
    Sound.play('shield');
    HUD.spawnPopup(caster.root.position, `💖 呼叫諾登! 無敵回血 +${totalHeal}`, '#ff80ab');
    if (Game.isOnline && (caster.isPlayer || caster.isOnlineBot)) {
      MultiplayerManager.sendEvent({ kind: 'vfx_nuodeng', casterId: caster.id, dur: 2.5 });
      MultiplayerManager.pushLocalState(true);
    }
    if (caster.isPlayer) { HUD.renderSkillBars(); HUD.updatePassiveBar(); }
    return true;
  },

  castSoulArrowBarrage(caster) {
    this.consumeCharge(caster, 0, 3, 3);
    const target = caster.blindTimer <= 0 ? this.getTarget(caster) : null;
    let dir = caster.facing.clone();
    if (target) {
      dir.subVectors(target.root.position, caster.root.position);
      dir.y = 0;
    }
    if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
    dir.normalize();
    caster.facing.copy(dir);
    caster.root.rotation.y = Math.atan2(dir.x, dir.z);
    // 立即發射第 1 發，剩餘 3 發每 0.11s 連續射出
    this.fireSingleSoulArrow(caster, dir);
    caster.soulArrowShotsLeft = 3;
    caster.soulArrowTick = 0.11;
    caster.soulArrowDir = dir.clone();
    return true;
  },

  fireSingleSoulArrow(caster, dir) {
    Sound.play('shot');
    const sx = caster.root.position.x + dir.x * 0.9;
    const sz = caster.root.position.z + dir.z * 0.9;
    if (Game.isOnline && caster.isPlayer) {
      MultiplayerManager.sendEvent({ kind: 'vfx_soul_arrow', x: sx, z: sz, dx: dir.x, dz: dir.z });
    }
    this.spawnSoulArrowProj(caster, sx, sz, dir, false);
  },

  spawnSoulArrowProj(caster, x, z, dir, visualOnly) {
    const g = new THREE.Group();
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xce93d8 })
    );
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 1.1, 8),
      new THREE.MeshBasicMaterial({ color: 0xab47bc, transparent: true, opacity: 0.72 })
    );
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.65;
    g.add(orb, core, tail);
    g.position.set(x, 1.2, z);
    g.rotation.y = Math.atan2(dir.x, dir.z);
    World.scene.add(g);

    World.projectiles.push({
      type: 'soul_arrow',
      owner: caster,
      team: caster.team,
      visualOnly,
      mesh: g,
      vel: dir.clone().multiplyScalar(32),
      damage: Math.round(100 * caster.getAttackDamageMult()),
      radius: 1.05,
      maxDist: 30,
      traveled: 0,
      hitIds: new Set()
    });
  },

  // ---- 菲比啾比技能組 ----
  castPhoebeHat(caster) {
    this.consumeCharge(caster, 0, 0, 1);
    const target = caster.blindTimer <= 0 ? this.getTarget(caster) : null;
    let dir = caster.facing.clone();
    if (target) {
      dir.subVectors(target.root.position, caster.root.position);
      dir.y = 0;
    }
    if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
    dir.normalize();
    caster.facing.copy(dir);
    caster.root.rotation.y = Math.atan2(dir.x, dir.z);
    Sound.play('shot');
    const sx = caster.root.position.x + dir.x * 0.9;
    const sz = caster.root.position.z + dir.z * 0.9;
    if (Game.isOnline && caster.isPlayer) {
      MultiplayerManager.sendEvent({ kind: 'vfx_phoebe_hat', x: sx, z: sz, dx: dir.x, dz: dir.z });
    }
    this.spawnPhoebeHatProj(caster, sx, sz, dir, false);
    return true;
  },

  spawnPhoebeHatProj(caster, x, z, dir, visualOnly) {
    const g = new THREE.Group();
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.78, 0.08, 18),
      new THREE.MeshStandardMaterial({ color: 0xfafcff, roughness: 0.4 })
    );
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.44, 0.28, 16),
      new THREE.MeshStandardMaterial({ color: 0xfafcff, roughness: 0.4 })
    );
    crown.position.y = 0.16;
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.46, 0.09, 16),
      new THREE.MeshBasicMaterial({ color: 0x1e3a8a })
    );
    ribbon.position.y = 0.07;
    g.add(brim, crown, ribbon);
    g.position.set(x, 1.35, z);
    World.scene.add(g);
    // 與炮塔子彈同速（22）
    World.projectiles.push({
      type: 'phoebe_hat',
      owner: caster,
      team: caster.team,
      visualOnly,
      mesh: g,
      vel: dir.clone().multiplyScalar(22),
      damage: Math.round(50 * caster.getAttackDamageMult()),
      radius: 1.0,
      maxDist: 28,
      traveled: 0,
      hitIds: new Set()
    });
  },

  castPhoebeSteelCoil(caster) {
    this.consumeCharge(caster, 0, 1, 10);
    const target = caster.blindTimer <= 0 ? this.getTarget(caster) : null;
    let dir = caster.facing.clone();
    if (target) {
      dir.subVectors(target.root.position, caster.root.position);
      dir.y = 0;
    }
    if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
    dir.normalize();
    caster.facing.copy(dir);
    caster.root.rotation.y = Math.atan2(dir.x, dir.z);
    Sound.play('dash');
    const sx = caster.root.position.x + dir.x * 1.1;
    const sz = caster.root.position.z + dir.z * 1.1;
    if (Game.isOnline && caster.isPlayer) {
      MultiplayerManager.sendEvent({ kind: 'vfx_phoebe_coil', x: sx, z: sz, dx: dir.x, dz: dir.z });
    }
    this.spawnPhoebeCoilProj(caster, sx, sz, dir, false);
    return true;
  },

  spawnPhoebeCoilProj(caster, x, z, dir, visualOnly) {
    const g = new THREE.Group();
    const roll = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.88, 1.35, 20),
      new THREE.MeshStandardMaterial({ color: 0x90a4ae, metalness: 0.82, roughness: 0.25 })
    );
    outer.rotation.z = Math.PI / 2;
    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 1.4, 16),
      new THREE.MeshStandardMaterial({ color: 0x263238, metalness: 0.6, roughness: 0.5 })
    );
    inner.rotation.z = Math.PI / 2;
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.89, 0.06, 8, 20),
      new THREE.MeshBasicMaterial({ color: 0x40c4ff })
    );
    band.rotation.y = Math.PI / 2;
    roll.add(outer, inner, band);
    g.add(roll);
    g.userData.roll = roll;
    g.position.set(x, 0.9, z);
    g.rotation.y = Math.atan2(dir.x, dir.z);
    World.scene.add(g);
    World.projectiles.push({
      type: 'phoebe_coil',
      owner: caster,
      team: caster.team,
      visualOnly,
      mesh: g,
      vel: dir.clone().multiplyScalar(20),
      damage: Math.round(300 * caster.getAttackDamageMult()),
      radius: 1.35,
      maxDist: 30,
      traveled: 0,
      hitIds: new Set()
    });
  },

  castPhoebeLock(caster) {
    const target = this.requireTargetInView(caster, '封鎖');
    if (!target) return false;
    this.consumeCharge(caster, 0, 2, 30);
    Sound.play('ice');
    if (Game.isOnline && target.isRemote) {
      MultiplayerManager.sendEvent({ kind: 'phoebe_lock', targetId: target.id, dur: 1.0 });
    } else {
      target.applyPhoebeLock(1.0, caster);
    }
    HUD.spawnPopup(caster.root.position, '🔒 封鎖敵方 1s!', '#40c4ff');
    return true;
  },

  castPhoebeLaser(caster) {
    this.consumeCharge(caster, 0, 3, 30);
    const target = caster.blindTimer <= 0 ? this.getTarget(caster) : null;
    let dir = caster.facing.clone();
    if (target) {
      dir.subVectors(target.root.position, caster.root.position);
      dir.y = 0;
    }
    if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
    dir.normalize();
    caster.facing.copy(dir);
    caster.root.rotation.y = Math.atan2(dir.x, dir.z);
    caster.phoebeLaserDir = dir.clone();
    caster.phoebeLaserTimer = 10.0;
    caster.phoebeLaserTick = 0.01;
    caster.phoebeLaserHitIds = new Set();
    caster.dashTimer = 0;
    Sound.play('dragon');
    HUD.spawnPopup(caster.root.position, '✨ 聖光激光! (10s · 按C可取消)', '#ffd54f');
    if (Game.isOnline && (caster.isPlayer || caster.isOnlineBot)) MultiplayerManager.pushLocalState(true);
    if (caster.isPlayer) { HUD.renderSkillBars(); HUD.updatePassiveBar(); }
    return true;
  },

  tickPhoebeLaser(caster) {
    const dir = caster.phoebeLaserDir || caster.facing;
    const maxLen = 28;
    const halfW = 1.65;
    for (const u of Game.units) {
      if (!Game.isHostile(caster, u) || !u.alive || u.isCatAttached) continue;
      const rx = u.root.position.x - caster.root.position.x;
      const rz = u.root.position.z - caster.root.position.z;
      const along = rx * dir.x + rz * dir.z;
      if (along < 0 || along > maxLen) continue;
      const perp = Math.abs(rx * (-dir.z) + rz * dir.x);
      const hitW = halfW + Math.max(0.35, 0.7 * (u.scaleMult || 1));
      if (perp <= hitW) {
        const hats = u.phoebeHats || 0;
        const dmg = Math.round(20 * Math.pow(1.1, hats) * caster.getAttackDamageMult());
        const hit = u.takeDamage(dmg, false, hats > 0 ? `✨激光(${hats}帽) -${dmg}` : `✨激光 -${dmg}`, caster);
        if (hit) {
          if (!caster.phoebeLaserHitIds) caster.phoebeLaserHitIds = new Set();
          caster.phoebeLaserHitIds.add(u.id);
        }
      }
    }
  },

  stopPhoebeLaser(caster, manual = false) {
    if (caster.phoebeLaserTimer <= 0 && (!caster.phoebeLaserHitIds || caster.phoebeLaserHitIds.size === 0)) return;
    caster.phoebeLaserTimer = 0;
    if (caster.phoebeLaserMesh) caster.phoebeLaserMesh.visible = false;
    // 僅清除本次激光受擊過的目標頭上的帽子（未受擊則保留）
    if (caster.phoebeLaserHitIds && caster.phoebeLaserHitIds.size > 0) {
      for (const tid of caster.phoebeLaserHitIds) {
        const u = Game.units.find(x => x.id === tid);
        if (u && (u.phoebeHats || 0) > 0) {
          if (Game.isOnline && u.isRemote) {
            MultiplayerManager.sendEvent({ kind: 'phoebe_hat_clear', targetId: u.id });
          } else {
            u.clearPhoebeHats();
          }
        }
      }
      caster.phoebeLaserHitIds.clear();
    }
    if (manual) HUD.spawnPopup(caster.root.position, '✨ 已取消激光', '#ffd54f');
    if (Game.isOnline && (caster.isPlayer || caster.isOnlineBot)) MultiplayerManager.pushLocalState(true);
    if (caster.isPlayer) { HUD.renderSkillBars(); HUD.updatePassiveBar(); }
  },

  castSleep(caster) {
    if (!caster.hasSleepSkill || caster.castLockTimer > 0) return false;
    if (caster.isSleeping) {
      caster.wakeUp('主動醒來');
      return true;
    }
    caster.isSleeping = true;
    caster.sleepHealTick = 1.0;
    caster.dashTimer = 0;
    Sound.play('shield');
    HUD.spawnPopup(caster.root.position, '💤 進入睡眠 (+15HP/s)', '#80d8ff');
    if (caster.isPlayer) HUD.renderSkillBars();
    return true;
  },

  castCheckmate(caster) {
    const target = this.requireTargetInView(caster, '將軍');
    if (!target) return false;
    this.consumeCharge(caster, 0, 0, 20);
    Sound.play('stun');

    if (Game.isOnline && target.isRemote) {
      MultiplayerManager.sendEvent({ kind: 'stun', targetId: target.id, dur: 1.0 });
    } else if (target.isImmuneToControlAndSlow()) {
      HUD.spawnPopup(target.root.position, '🤖 免疫控制!', '#40c4ff');
    } else if (!target.tryBlockWithShield()) {
      target.stunTimer = Math.max(target.stunTimer, 1.0);
      target.castLockTimer = 0;
      if (target.isSleeping) target.wakeUp('驚醒!');
      HUD.spawnPopup(target.root.position, '將軍! 眩暈1s', '#ffd54f');
    }
    this.vfxCheckmate(target.root.position);
    return true;
  },

  vfxCheckmate(pos) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 2.1, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, 2.9, pos.z);
    World.addVfx(ring, 0.7, (m, p) => {
      m.scale.setScalar(1.3 - p * 0.5);
      m.material.opacity = 1 - p;
    });
  },

  castOverlordShield(caster) {
    this.consumeCharge(caster, 0, 1, 10);
    caster.shieldTimer = 3.0;
    Sound.play('shield');
    HUD.spawnPopup(caster.root.position, '霸王護盾 3s', '#ff7043');
    return true;
  },

  castChariotFrost(caster) {
    const target = this.requireTargetInView(caster, '一車子寒');
    if (!target) return false;
    this.consumeCharge(caster, 0, 2, 8);
    Sound.play('ice');

    if (Game.isOnline && target.isRemote) {
      MultiplayerManager.sendEvent({ kind: 'slow10', targetId: target.id, dur: 5.0 });
    } else if (!target.tryBlockWithShield()) {
      target.slow10Timer = Math.max(target.slow10Timer, 5.0);
      HUD.spawnPopup(target.root.position, '減速10%', '#40c4ff');
    }
    this.vfxFrost(target.root.position);
    return true;
  },

  vfxFrost(pos) {
    const ice = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.7, 0),
      new THREE.MeshBasicMaterial({ color: 0x40c4ff, transparent: true, opacity: 0.7, wireframe: true })
    );
    ice.position.set(pos.x, 1.4, pos.z);
    World.addVfx(ice, 0.55, (m, p) => {
      m.rotation.y += 0.16;
      m.scale.setScalar(1 + p * 0.5);
      m.material.opacity = 0.7 * (1 - p);
    });
  },

  castKingRookSwap(caster, formIdx = 1, slotIdx = 0) {
    const target = this.requireTargetInView(caster, '王車移位');
    if (!target) return false;
    this.consumeCharge(caster, formIdx, slotIdx, 3);

    const posA = caster.root.position.clone();
    const posB = target.root.position.clone();
    caster.root.position.copy(posB);
    if (Game.isOnline && target.isRemote) {
      MultiplayerManager.sendEvent({ kind: 'swap', targetId: target.id, newX: posA.x, newZ: posA.z, ax: posA.x, az: posA.z, bx: posB.x, bz: posB.z });
    } else {
      target.root.position.copy(posA);
    }
    Sound.play('swap');
    this.vfxSwap(posA, posB);
    return true;
  },

  vfxSwap(posA, posB) {
    [{ p: posA, col: 0x00e5ff }, { p: posB, col: 0xffd54f }].forEach(({ p, col }) => {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.15, 8, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
      );
      beam.position.set(p.x, 4, p.z);
      World.addVfx(beam, 0.45, (m, prog) => {
        m.scale.set(1 - prog * 0.7, 1, 1 - prog * 0.7);
        m.material.opacity = 0.78 * (1 - prog);
      });
    });
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(posA.x, 1.4, posA.z),
      new THREE.Vector3(posB.x, 1.4, posB.z)
    ]);
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x22ff88, transparent: true, opacity: 0.9 }));
    World.addVfx(line, 0.35, (m, prog) => { m.material.opacity = 1 - prog; });
  },

  castSummonAllies(caster) {
    const target = this.requireTargetInView(caster, '皇后支援');
    if (!target) return false;
    this.consumeCharge(caster, 1, 1, 10);
    caster.castLockTimer = 1.4;
    Sound.play('form');

    const lockedPos = target.root.position.clone();
    if (Game.isOnline && caster.isPlayer) {
      MultiplayerManager.sendEvent({ kind: 'vfx_allies', tx: lockedPos.x, tz: lockedPos.z });
    }
    this.spawnAlliesBarrage(caster, lockedPos, false);
    return true;
  },

  spawnAlliesBarrage(caster, lockedPos, visualOnly) {
    const radius = 9.0;
    const aim = lockedPos.clone();
    for (let i = 0; i < 12; i++) {
      const angle = ((i % 8) / 8) * Math.PI * 2 + (i >= 8 ? Math.PI / 8 : 0);
      setTimeout(() => {
        if (!Game.running || !caster.alive || caster.stunTimer > 0 || caster.isCatAttached) return;
        const spawn = new THREE.Vector3(aim.x + Math.cos(angle) * radius, 1.2, aim.z + Math.sin(angle) * radius);

        const isQueen = i % 2 === 0;
        const ghost = new THREE.Mesh(
          isQueen ? new THREE.ConeGeometry(0.55, 2.0, 8) : new THREE.OctahedronGeometry(0.65),
          new THREE.MeshBasicMaterial({ color: isQueen ? 0xffd54f : 0x00e5ff, transparent: true, opacity: 0.85 })
        );
        ghost.position.copy(spawn);
        World.addVfx(ghost, 0.32, (m, p) => { m.material.opacity = 0.85 * (1 - p); });

        const vel = new THREE.Vector3().subVectors(aim, spawn);
        vel.y = 0;
        if (vel.lengthSq() < 0.01) vel.set(1, 0, 0);
        vel.normalize().multiplyScalar(27);

        const projMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 10, 10),
          new THREE.MeshBasicMaterial({ color: isQueen ? 0xffd54f : 0x00e5ff })
        );
        projMesh.position.copy(spawn);
        World.scene.add(projMesh);
        Sound.play('shot');

        World.projectiles.push({
          type: 'allyShot',
          owner: caster,
          team: caster.team,
          visualOnly,
          mesh: projMesh,
          vel,
          damage: Math.round(50 * caster.damageMult),
          radius: 1.15,
          maxDist: 18,
          traveled: 0,
          hitIds: new Set()
        });
      }, i * 110);
    }
  },

  castDash(caster, formIdx = 1, slotIdx = 2) {
    this.consumeCharge(caster, formIdx, slotIdx, 2);
    const dir = caster.isPlayer ? Input.getMoveVector() : caster.facing.clone();
    if (dir.lengthSq() < 0.01) dir.copy(caster.facing);
    dir.normalize();

    caster.dashVel.copy(dir).multiplyScalar(34);
    caster.dashTimer = 0.24;
    Sound.play('dash');

    const trail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.95, 2.2, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 })
    );
    trail.position.set(caster.root.position.x, 1.1, caster.root.position.z);
    World.addVfx(trail, 0.35, (m, p) => { m.material.opacity = 0.65 * (1 - p); });
    return true;
  },

  castShogiRook(caster, formIdx = 2, slotIdx = 0) {
    const target = this.getTarget(caster);
    this.consumeCharge(caster, formIdx, slotIdx, 1);
    Sound.play('shot');

    let dir = caster.facing.clone();
    if (target) {
      dir.subVectors(target.root.position, caster.root.position);
      dir.y = 0;
    }
    if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
    dir.normalize();

    const promoted = caster.shogiS1Promoted;
    if (Game.isOnline && caster.isPlayer) {
      MultiplayerManager.sendEvent({
        kind: 'vfx_rook',
        x: caster.root.position.x,
        z: caster.root.position.z,
        dx: dir.x,
        dz: dir.z,
        promoted
      });
    }
    this.spawnShogiRookProj(caster, caster.root.position.x, caster.root.position.z, dir, promoted, false);
    return true;
  },

  spawnShogiRookProj(caster, x, z, dir, promoted, visualOnly) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(promoted ? 1.15 : 0.85, 0.45, promoted ? 1.35 : 1.05),
      new THREE.MeshStandardMaterial({
        color: promoted ? 0xff3d00 : 0xe5c185,
        emissive: promoted ? 0xff6d00 : 0x442200,
        emissiveIntensity: promoted ? 0.6 : 0.2
      })
    );
    mesh.position.set(x, 1.15, z);
    mesh.rotation.y = Math.atan2(dir.x, dir.z);
    World.scene.add(mesh);

    World.projectiles.push({
      type: 'shogiRook',
      owner: caster,
      team: caster.team,
      visualOnly,
      mesh,
      vel: dir.clone().multiplyScalar(26),
      damage: Math.round((promoted ? 100 : 50) * caster.damageMult),
      radius: 1.35,
      maxDist: 22,
      traveled: 0,
      promoted,
      hitIds: new Set()
    });
  },

  spawnDragonBurst(owner, pos, visualOnly = false) {
    Sound.play('boom');
    World.addShake(0.42, 0.18);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 2.8, 24),
      new THREE.MeshBasicMaterial({ color: 0xff6d00, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, 0.5, pos.z);
    World.addVfx(ring, 0.35, (m, p) => { m.scale.setScalar(1 + p * 1.4); m.material.opacity = 1 - p; });

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      const mini = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.3, 0.72),
        new THREE.MeshBasicMaterial({ color: 0xffab40 })
      );
      mini.position.set(pos.x, 1.0, pos.z);
      mini.rotation.y = Math.atan2(dir.x, dir.z);
      World.scene.add(mini);

      World.projectiles.push({
        type: 'shogiSplit',
        owner,
        team: owner.team,
        visualOnly,
        mesh: mini,
        vel: dir.multiplyScalar(22),
        damage: Math.round(25 * owner.damageMult),
        radius: 1.0,
        maxDist: 10,
        traveled: 0,
        hitIds: new Set()
      });
    }
  },

  castMeteorKnight(caster) {
    const target = this.requireTargetInView(caster, '隕星龍騎士');
    if (!target) return false;
    this.consumeCharge(caster, 2, 1, 8);

    const promoted = caster.shogiS2Promoted;
    let impactPos;

    if (!promoted) {
      const backDir = target.facing.clone().negate();
      backDir.y = 0;
      if (backDir.lengthSq() < 0.01) backDir.set(0, 0, -1);
      backDir.normalize();

      const tpPos = target.root.position.clone().addScaledVector(backDir, 1.1);
      const dist = Math.hypot(tpPos.x, tpPos.z);
      const maxR = Game.arenaRadius - 1.5;
      if (dist > maxR) {
        tpPos.x = (tpPos.x / dist) * maxR;
        tpPos.z = (tpPos.z / dist) * maxR;
      }
      caster.root.position.copy(tpPos);
      impactPos = tpPos.clone();
      Sound.play('swap');
    } else {
      impactPos = target.root.position.clone();
      Sound.play('dragon');
    }

    if (Game.isOnline && caster.isPlayer) {
      MultiplayerManager.sendEvent({ kind: 'vfx_meteor', x: impactPos.x, z: impactPos.z });
    }
    this.spawnMeteor(caster, impactPos, false);
    return true;
  },

  spawnMeteor(caster, impactPos, visualOnly) {
    const ringGroup = new THREE.Group();
    ringGroup.position.set(impactPos.x, 0.1, impactPos.z);

    const outer = new THREE.Mesh(
      new THREE.RingGeometry(METEOR_RADIUS - 0.22, METEOR_RADIUS, 48),
      new THREE.MeshBasicMaterial({ color: 0xff3d00, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    outer.rotation.x = -Math.PI / 2;

    const fill = new THREE.Mesh(
      new THREE.CircleGeometry(METEOR_RADIUS, 48),
      new THREE.MeshBasicMaterial({ color: 0xff5252, side: THREE.DoubleSide, transparent: true, opacity: 0.2 })
    );
    fill.rotation.x = -Math.PI / 2;

    const inner = new THREE.Mesh(
      new THREE.RingGeometry(METEOR_RADIUS - 0.15, METEOR_RADIUS, 48),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.02;

    ringGroup.add(outer, fill, inner);
    World.scene.add(ringGroup);

    const meteorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.4, 3.2),
      new THREE.MeshStandardMaterial({ color: 0xff6d00, emissive: 0xff3d00, emissiveIntensity: 0.85 })
    );
    meteorMesh.position.set(impactPos.x, 28, impactPos.z);
    World.scene.add(meteorMesh);

    World.meteors.push({
      owner: caster,
      team: caster.team,
      visualOnly,
      pos: impactPos.clone(),
      radius: METEOR_RADIUS,
      timer: METEOR_DELAY,
      maxTimer: METEOR_DELAY,
      ringGroup,
      innerRing: inner,
      meteorMesh
    });
  },

  castDragonDance(caster) {
    const target = this.requireTargetInView(caster, '車墓：龍舞');
    if (!target) return false;
    this.consumeCharge(caster, 2, 2, 15);
    Sound.play('dragon');

    if (Game.isOnline && target.isRemote) {
      MultiplayerManager.sendEvent({ kind: 'slow50', targetId: target.id, dur: 5.0 });
    } else if (target.isImmuneToControlAndSlow() || target.umaSprintTimer > 0) {
      HUD.spawnPopup(target.root.position, '免疫減速!', '#40c4ff');
    } else if (!target.tryBlockWithShield()) {
      target.slow50Timer = Math.max(target.slow50Timer, 5.0);
      HUD.spawnPopup(target.root.position, '龍舞! 減速50%', '#00e676');
    }
    return true;
  },

  updateProjectiles(dt) {
    for (let i = World.projectiles.length - 1; i >= 0; i--) {
      const p = World.projectiles[i];
      const step = p.vel.length() * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.traveled += step;
      if (p.type === 'phoebe_hat') p.mesh.rotation.y += dt * 11;
      if (p.type === 'phoebe_coil' && p.mesh.userData.roll) p.mesh.userData.roll.rotation.x += dt * 12;

      let remove = false;
      if (!p.visualOnly && typeof Structures !== 'undefined') {
        const stRes = Structures.handleProjectileCollision(p);
        if (stRes === 'blocked') remove = true;
        else if (stRes === 'reflected') {
          p.mesh.rotation.y = Math.atan2(p.vel.x, p.vel.z);
          continue;
        }
      }
      if (!remove && !p.visualOnly) {
        for (const u of Game.units) {
          if (!Game.isHostile(p.owner, u) || p.hitIds.has(u.id)) continue;
          const hitRadius = p.radius + Math.max(0.45, 0.9 * (u.scaleMult || 1));
          const d = Math.hypot(u.root.position.x - p.mesh.position.x, u.root.position.z - p.mesh.position.z);
          if (d <= hitRadius) {
            p.hitIds.add(u.id);
            const hit = u.takeDamage(p.damage, false, null, p.owner);
            if (p.type === 'blowdart' && hit) {
              u.applyBlind(1.0, p.owner);
            }
            if (p.type === 'phoebe_hat' && hit) {
              if (Game.isOnline && u.isRemote) {
                MultiplayerManager.sendEvent({ kind: 'phoebe_hat_add', targetId: u.id, count: 1 });
              } else {
                u.addPhoebeHat(1);
              }
            }
            if (p.type === 'phoebe_coil' && hit) {
              const kDir = p.vel.clone().normalize();
              const kx = kDir.x * 5.0;
              const kz = kDir.z * 5.0;
              if (Game.isOnline && u.isRemote) {
                MultiplayerManager.sendEvent({ kind: 'phoebe_knockback', targetId: u.id, kx, kz });
              } else if (!u.isImmuneToControlAndSlow()) {
                u.root.position.x += kx;
                u.root.position.z += kz;
                const dist = Math.hypot(u.root.position.x, u.root.position.z);
                const maxR = Game.arenaRadius - 1.3;
                if (dist > maxR) { u.root.position.x = (u.root.position.x / dist) * maxR; u.root.position.z = (u.root.position.z / dist) * maxR; }
              }
              Sound.play('boom');
              HUD.spawnPopup(u.root.position, '⚙️ 鋼卷擊退!', '#40c4ff');
            }

            if (p.type === 'shogiRook') {
              if (!p.owner.shogiS1Promoted) {
                p.owner.shogiS1Count++;
                if (p.owner.shogiS1Count >= 5) {
                  p.owner.shogiS1Promoted = true;
                  p.owner.refreshShogiModel();
                  Sound.play('promote');
                  HUD.spawnPopup(p.owner.root.position, '升變·龍王!', '#ffd54f');
                  if (p.owner.isPlayer) HUD.renderSkillBars();
                } else if (p.owner.isPlayer) {
                  HUD.spawnPopup(p.owner.root.position, `累計 ${p.owner.shogiS1Count}/5`, '#ffd54f');
                  HUD.renderSkillBars();
                }
                remove = true;
                break;
              }
            } else {
              remove = true;
              break;
            }
          }
        }
      }

      if (!remove && p.traveled >= p.maxDist) {
        if (p.type === 'shogiRook' && p.promoted) {
          this.spawnDragonBurst(p.owner, p.mesh.position.clone(), p.visualOnly);
        }
        remove = true;
      }

      if (remove) {
        World.scene.remove(p.mesh);
        World.projectiles.splice(i, 1);
      }
    }
  },

  updateMeteors(dt) {
    for (let i = World.meteors.length - 1; i >= 0; i--) {
      const m = World.meteors[i];
      m.timer -= dt;
      const prog = 1 - Math.max(0, m.timer) / m.maxTimer;

      m.innerRing.scale.setScalar(Math.max(0.05, 1 - prog));
      m.meteorMesh.position.y = 28 * (1 - prog * prog) + 0.8;
      m.meteorMesh.rotation.x += dt * 5;
      m.meteorMesh.rotation.y += dt * 3;

      if (m.timer <= 0) {
        Sound.play('boom');
        World.addShake(0.65, 0.26);
        const boom = new THREE.Mesh(
          new THREE.SphereGeometry(m.radius, 20, 14),
          new THREE.MeshBasicMaterial({ color: 0xff5722, transparent: true, opacity: 0.72 })
        );
        boom.position.set(m.pos.x, 1.0, m.pos.z);
        World.addVfx(boom, 0.4, (mesh, p) => {
          mesh.scale.setScalar(0.6 + p * 0.65);
          mesh.material.opacity = 0.72 * (1 - p);
        });

        if (!m.visualOnly) {
          let hitEnemy = false;
          for (const u of Game.units) {
            if (!u.alive || u.isCatAttached) continue;
            const d = Math.hypot(u.root.position.x - m.pos.x, u.root.position.z - m.pos.z);
            if (d <= m.radius) {
              if (u === m.owner) {
                u.takeDamage(100, true, '自傷 -100', m.owner);
              } else if (Game.isHostile(m.owner, u)) {
                const dmg = Math.round(200 * m.owner.damageMult);
                u.takeDamage(dmg, false, `-${dmg}`, m.owner);
                hitEnemy = true;
              }
            }
          }
          if (typeof Structures !== 'undefined') {
            Structures.damageInRadius(m.owner, m.pos, m.radius, Math.round(200 * m.owner.damageMult), true);
          }

          if (!m.owner.shogiS2Promoted && hitEnemy) {
            m.owner.shogiS2Count++;
            if (m.owner.shogiS2Count >= 3) {
              m.owner.shogiS2Promoted = true;
              m.owner.refreshShogiModel();
              Sound.play('promote');
              HUD.spawnPopup(m.owner.root.position, '升變·龍王!', '#ffd54f');
            } else if (m.owner.isPlayer) {
              HUD.spawnPopup(m.owner.root.position, `隕星累計 ${m.owner.shogiS2Count}/3`, '#ffd54f');
            }
            if (m.owner.isPlayer) HUD.renderSkillBars();
          }
        }

        World.scene.remove(m.ringGroup);
        World.scene.remove(m.meteorMesh);
        World.meteors.splice(i, 1);
      }
    }
  }
};
