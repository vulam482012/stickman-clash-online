(function (global) {
    'use strict';

    const PASSIVE_DEFS = {
        fire: {
            name: 'Hỏa Ấn',
            desc: 'Đòn trúng thứ 4 liên tiếp tự động kích nổ lửa phụ + thiêu đốt.',
            color: '#ff9f1c'
        },
        lightning: {
            name: 'Tích Điện',
            desc: 'Lướt né hoặc Perfect Parry tích xung điện, đòn kế tăng tốc & +18% sát thương.',
            color: '#00e5ff'
        },
        hammer: {
            name: 'Thép Cứng',
            desc: 'Giảm 25% sát thương nhận vào khi đang vung đòn kết thúc Combo hoặc Chiêu thức.',
            color: '#fde047'
        },
        ice: {
            name: 'Sương Giá',
            desc: 'Đánh trúng đối thủ đang bị Làm Chậm 3 lần sẽ Đóng Băng ngắn 0.7s.',
            color: '#7dd3fc'
        },
        shadow: {
            name: 'Đâm Lén',
            desc: 'Tấn công từ sau lưng đối thủ gây thêm +15% sát thương.',
            color: '#e879f9'
        },
        wind: {
            name: 'Hồi Sinh Gió',
            desc: 'Đạt chuỗi combo >= 4 hit hồi +8 HP (hồi chiêu nội tại 5s).',
            color: '#34d399'
        },
        blood: {
            name: 'Cuồng Huyết',
            desc: 'Khi HP dưới 40%, nhận hút máu nhẹ trên đòn đánh và +10% sát thương.',
            color: '#fb7185'
        },
        light: {
            name: 'Hào Quang Hộ Mệnh',
            desc: 'Mỗi lần Perfect Parry nhận thêm +15 khí và khiên hấp thụ 18 sát thương (3s).',
            color: '#fef08a'
        },
        void: {
            name: 'Dư Chấn Không Gian',
            desc: 'Mỗi khi dùng skill dịch chuyển/cổng để lại vết nứt nổ trễ sau 0.45s.',
            color: '#a78bfa'
        },
        mecha: {
            name: 'Quá Tải Plasma',
            desc: 'Cứ sau 3 lần dùng đòn đánh/skill bắn thêm 1 tia laser phụ khóa hướng đối thủ.',
            color: '#38bdf8'
        }
    };

    const CHAOS_RULES = [
        { id: 'low_gravity', name: 'Trọng Lực Thấp', desc: 'Nhảy siêu cao, dễ nối Air Combo!', gravityMult: 0.52, jumpMult: 1.15 },
        { id: 'turbo_speed', name: 'Tốc Độ x1.5', desc: 'Di chuyển & ra đòn nhanh hơn 50%!', speedMult: 1.5 },
        { id: 'mega_damage', name: 'Sát Thương x1.7', desc: 'Mọi đòn đánh gây 170% sát thương!', dmgMult: 1.7 },
        { id: 'infinite_ki', name: 'Khí Vô Hạn', desc: 'Năng lượng luôn đầy 100%!', infiniteEnergy: true },
        { id: 'hyper_cd', name: 'Siêu Hồi Chiêu', desc: 'Thời gian hồi chiêu giảm 70%!', cdMult: 0.3 },
        { id: 'super_kb', name: 'Siêu Hất Văng', desc: 'Lực đẩy & nảy tường tăng cực mạnh!', kbMult: 1.65 }
    ];

    function rollChaosRule(prevId = null) {
        const pool = prevId ? CHAOS_RULES.filter(r => r.id !== prevId) : CHAOS_RULES;
        return pool[Math.floor(Math.random() * pool.length)] || CHAOS_RULES[0];
    }

    function getArcadeTowerConfig(playerCharIdx) {
        const order = [];
        for (let i = 0; i < 10; i++) {
            if (i !== playerCharIdx) order.push(i);
        }
        order.push(playerCharIdx); // Tầng 10 đối đầu bản thể BOSS
        return order.map((charIdx, idx) => {
            const floor = idx + 1;
            let diff = 'easy';
            if (floor >= 4 && floor <= 6) diff = 'medium';
            else if (floor >= 7 && floor <= 9) diff = 'hard';
            else if (floor === 10) diff = 'boss';
            return {
                floor,
                charIdx,
                diff,
                isBoss: floor === 10,
                hpMult: floor === 10 ? 1.25 : (floor >= 7 ? 1.08 : 1.0)
            };
        });
    }

    function getArcadeFloorReward(floor) {
        const xp = 30 + floor * 12;
        const coins = 20 + floor * 10;
        return { xp, coins };
    }

    function initFighterPassive(fighter) {
        fighter.passive = {
            hitStreak: 0,
            charged: false,
            slowHits: 0,
            healCd: 0,
            actionCount: 0,
            wallBounceUsed: false
        };
    }

    function updateFighterPassive(fighter, dt) {
        if (!fighter.passive) initFighterPassive(fighter);
        if (fighter.passive.healCd > 0) {
            fighter.passive.healCd = Math.max(0, fighter.passive.healCd - dt);
        }
        if (fighter.stunTimer <= 0 && fighter.state !== 'hitstun' && fighter.state !== 'ko') {
            fighter.passive.wallBounceUsed = false;
        }
    }

    function modifyOutgoingDamage(attacker, defender, baseDmg, game) {
        if (!attacker || !attacker.char) return baseDmg;
        if (!attacker.passive) initFighterPassive(attacker);
        let dmg = baseDmg;
        const id = attacker.char.id;

        if (id === 'lightning' && attacker.passive.charged) {
            attacker.passive.charged = false;
            dmg = Math.round(dmg * 1.18);
            if (game) {
                game.spawnBurst(defender.x, defender.y - 55, '#00e5ff', 10, 260);
                game.spawnFloatingText(attacker.x, attacker.y - 135, '⚡ TÍCH ĐIỆN!', '#00e5ff', 0.95);
            }
        } else if (id === 'shadow' && defender) {
            const behind = (attacker.x < defender.x && defender.facing === 1) || (attacker.x > defender.x && defender.facing === -1);
            if (behind) {
                dmg = Math.round(dmg * 1.15);
                if (game) {
                    game.spawnFloatingText(defender.x, defender.y - 140, '🗡️ ĐÂM LÉN!', '#e879f9', 0.92);
                }
            }
        } else if (id === 'blood' && attacker.hp < attacker.maxHp * 0.4) {
            dmg = Math.round(dmg * 1.10);
        }

        if (game && game.chaos && game.chaos.active && game.chaos.rule && game.chaos.rule.dmgMult) {
            dmg = Math.round(dmg * game.chaos.rule.dmgMult);
        }
        return Math.max(1, dmg);
    }

    function modifyIncomingDamage(defender, baseDmg, game) {
        if (!defender || !defender.char) return baseDmg;
        if (defender.char.id === 'hammer' && defender.state === 'attack' && defender.attackData && (defender.attackData.heavy || defender.attackData.name === 'comboFinisher' || defender.attackData.name === 'projectile' || defender.attackData.name === 'superBeam')) {
            if (game) {
                game.spawnFloatingText(defender.x, defender.y - 130, '🛡️ THÉP CỨNG!', '#fde047', 0.85);
            }
            return Math.max(1, Math.round(baseDmg * 0.75));
        }
        return baseDmg;
    }

    function onAfterAttackHit(attacker, defender, isFullHit, damageDealt, game) {
        if (!attacker || !attacker.char || !isFullHit) return;
        if (!attacker.passive) initFighterPassive(attacker);
        const id = attacker.char.id;

        if (id === 'fire') {
            attacker.passive.hitStreak += 1;
            if (attacker.passive.hitStreak >= 4) {
                attacker.passive.hitStreak = 0;
                defender.burnTimer = Math.max(defender.burnTimer, 2.2);
                const bonus = 12;
                if (game && game.training && game.training.active) {
                    defender.hp = Math.max(1, defender.hp - bonus);
                } else {
                    defender.hp = Math.max(0, defender.hp - bonus);
                }
                if (game) {
                    game.spawnShockwave(defender.x, defender.y - 52, '#ff9f1c', 90);
                    game.spawnBurst(defender.x, defender.y - 55, '#ff3b5c', 14, 300);
                    game.spawnFloatingText(defender.x, defender.y - 150, '🔥 HỎA ẤN +12!', '#ff9f1c', 1.08);
                    if (defender.hp <= 0 && !(game.training && game.training.active)) {
                        defender.triggerKO(attacker.facing * 260, game);
                    }
                }
            }
        } else if (id === 'ice' && defender.slowTimer > 0) {
            attacker.passive.slowHits += 1;
            if (attacker.passive.slowHits >= 3) {
                attacker.passive.slowHits = 0;
                if (defender.ccImmunityTimer <= 0 && defender.superArmorTimer <= 0) {
                    defender.freezeTimer = Math.max(defender.freezeTimer, 0.7);
                    defender.wasCCed = true;
                    if (game) {
                        game.spawnShockwave(defender.x, defender.y - 55, '#7dd3fc', 95);
                        game.spawnFloatingText(defender.x, defender.y - 148, '❄️ SƯƠNG GIÁ!', '#7dd3fc', 1.05);
                    }
                }
            }
        } else if (id === 'wind' && attacker.comboCount >= 4 && attacker.passive.healCd <= 0) {
            attacker.passive.healCd = 5.0;
            const healed = Math.min(8, attacker.maxHp - attacker.hp);
            if (healed > 0) {
                attacker.hp += healed;
                if (game) {
                    game.spawnBurst(attacker.x, attacker.y - 50, '#34d399', 8, 160);
                    game.spawnFloatingText(attacker.x, attacker.y - 125, `🍃 +${healed} HP`, '#34d399', 0.92);
                }
            }
        } else if (id === 'blood' && attacker.hp < attacker.maxHp * 0.4 && damageDealt > 0) {
            const vamp = Math.max(1, Math.min(Math.round(damageDealt * 0.14), attacker.maxHp - attacker.hp));
            if (vamp > 0) {
                attacker.hp += vamp;
                if (game) {
                    game.spawnFloatingText(attacker.x, attacker.y - 120, `🩸 +${vamp}`, '#fb7185', 0.8);
                }
            }
        }
    }

    function onDashOrParry(fighter, kind, game) {
        if (!fighter || !fighter.char) return;
        if (!fighter.passive) initFighterPassive(fighter);
        const id = fighter.char.id;
        if (id === 'lightning') {
            fighter.passive.charged = true;
            if (game) {
                game.spawnBurst(fighter.x, fighter.y - 50, '#00e5ff', 8, 180);
                game.spawnFloatingText(fighter.x, fighter.y - 125, '⚡ TÍCH ĐIỆN', '#00e5ff', 0.85);
            }
        } else if (id === 'light' && kind === 'parry') {
            fighter.energy = Math.min(fighter.maxEnergy, fighter.energy + 15);
            fighter.holyShieldHp = Math.max(fighter.holyShieldHp || 0, 18);
            fighter.holyShieldTimer = Math.max(fighter.holyShieldTimer || 0, 3.0);
            if (game) {
                game.spawnShockwave(fighter.x, fighter.y - 55, '#fef08a', 85);
                game.spawnFloatingText(fighter.x, fighter.y - 148, '✨ HỘ MỆNH +15 Khí', '#fef08a', 0.95);
            }
        }
    }

    function onActionUsed(fighter, opponent, game) {
        if (!fighter || !fighter.char || !opponent || !game) return;
        if (!fighter.passive) initFighterPassive(fighter);
        if (fighter.char.id === 'mecha') {
            fighter.passive.actionCount += 1;
            if (fighter.passive.actionCount % 3 === 0) {
                const dx = opponent.x - fighter.x;
                const dy = (opponent.y - 52) - (fighter.y - 62);
                const len = Math.max(1, Math.hypot(dx, dy));
                const spd = 820;
                game.spawnProjectile({
                    x: fighter.x + fighter.facing * 24,
                    y: fighter.y - 62,
                    vx: (dx / len) * spd,
                    vy: (dy / len) * spd,
                    radius: 8,
                    damage: 9,
                    kbX: (dx >= 0 ? 1 : -1) * 140,
                    kbY: -120,
                    hitstun: 0.2,
                    color: '#38bdf8',
                    accent: '#f97316',
                    owner: fighter,
                    type: 'laser',
                    life: 1.0
                });
                game.sound.play('beam');
                game.spawnFloatingText(fighter.x, fighter.y - 125, '🤖 QUÁ TẢI!', '#38bdf8', 0.85);
            }
        }
    }

    function onVoidTeleport(fighter, oldX, oldY, game) {
        if (!fighter || !fighter.char || fighter.char.id !== 'void' || !game) return;
        if (game.delayedExplosions) {
            game.delayedExplosions.push({
                x: oldX,
                y: oldY - 48,
                r: 78,
                damage: 11,
                dir: fighter.facing,
                delay: 0.45,
                color: '#a78bfa',
                owner: fighter
            });
            game.spawnGroundRing(oldX, oldY, '#a78bfa', 58);
            game.spawnFloatingText(oldX, oldY - 105, '🌌 DƯ CHẤN', '#c4b5fd', 0.82);
        }
    }

    function checkAndTriggerClash(p1, p2, game) {
        if (!p1 || !p2 || !game) return false;
        if (!p1.attackData || !p2.attackData || p1.attackHitApplied || p2.attackHitApplied) return false;
        const hb1 = p1.getActiveHitbox();
        const hb2 = p2.getActiveHitbox();
        if (!hb1 || !hb2) return false;
        if (!game.rectsOverlap(hb1, hb2)) return false;

        p1.attackHitApplied = true;
        p2.attackHitApplied = true;
        p1.vx = -p1.facing * 320;
        p2.vx = -p2.facing * 320;

        const cx = (hb1.x + hb1.w * 0.5 + hb2.x + hb2.w * 0.5) * 0.5;
        const cy = (hb1.y + hb1.h * 0.5 + hb2.y + hb2.h * 0.5) * 0.5;

        game.hitstop = Math.max(game.hitstop, 0.12);
        game.shake = Math.max(game.shake, 14);
        game.impactFrameTimer = Math.max(game.impactFrameTimer, 0.045);
        game.sound.play('parry');
        game.spawnShockwave(cx, cy, '#fde047', 120);
        game.spawnShockwave(cx, cy, '#38bdf8', 85);
        game.spawnHitSpark(cx, cy, 1, '#fde047', '#ffffff', true);
        game.spawnHitSpark(cx, cy, -1, '#38bdf8', '#ffffff', true);
        game.spawnFloatingText(cx, cy - 55, '⚡ CLASH!', '#fde047', 1.35);
        return true;
    }

    function canWallBounce(fighter) {
        if (!fighter) return false;
        if (!fighter.passive) initFighterPassive(fighter);
        if (fighter.passive.wallBounceUsed) return false;
        fighter.passive.wallBounceUsed = true;
        return true;
    }

    global.StickmanExtras = {
        PASSIVE_DEFS,
        CHAOS_RULES,
        rollChaosRule,
        getArcadeTowerConfig,
        getArcadeFloorReward,
        initFighterPassive,
        updateFighterPassive,
        modifyOutgoingDamage,
        modifyIncomingDamage,
        onAfterAttackHit,
        onDashOrParry,
        onActionUsed,
        onVoidTeleport,
        checkAndTriggerClash,
        canWallBounce
    };
})(window);
