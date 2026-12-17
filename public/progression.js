(function (global) {
    'use strict';

    const STORAGE_KEY = 'stickman_clash_profile_v1';

    const SKIN_CATALOG = {
        fire: [
            { id: 'crimson_inferno', name: 'Hỏa Ngục Đỏ Đen', cost: 100, color: '#dc2626', accent: '#f97316', coreColor: '#fef2f2' },
            { id: 'blue_flame', name: 'Lam Hỏa Thanh Long', cost: 150, color: '#2563eb', accent: '#38bdf8', coreColor: '#eff6ff' },
            { id: 'solar_gold', name: 'Thái Dương Kim Viêm', cost: 220, color: '#ea580c', accent: '#fde047', coreColor: '#fffbeb' }
        ],
        lightning: [
            { id: 'violet_storm', name: 'Tử Lôi Bão Tố', cost: 100, color: '#9333ea', accent: '#e879f9', coreColor: '#faf5ff' },
            { id: 'golden_volt', name: 'Hoàng Kim Điện', cost: 150, color: '#eab308', accent: '#fef08a', coreColor: '#ffffff' },
            { id: 'crimson_bolt', name: 'Huyết Lôi Đỏ', cost: 220, color: '#e11d48', accent: '#fb7185', coreColor: '#fff1f2' }
        ],
        hammer: [
            { id: 'obsidian_titan', name: 'Hắc Thiết Ma Vương', cost: 100, color: '#64748b', accent: '#f43f5e', coreColor: '#f8fafc' },
            { id: 'emerald_jade', name: 'Ngọc Bích Cổ Đại', cost: 150, color: '#059669', accent: '#6ee7b7', coreColor: '#ecfdf5' },
            { id: 'ruby_colossus', name: 'Hồng Ngọc Khổng Lồ', cost: 220, color: '#be123c', accent: '#fbbf24', coreColor: '#fff1f2' }
        ],
        ice: [
            { id: 'abyss_frost', name: 'Băng Vực Thẳm', cost: 100, color: '#0284c7', accent: '#67e8f9', coreColor: '#f0f9ff' },
            { id: 'sakura_ice', name: 'Băng Hoa Anh Đào', cost: 150, color: '#ec4899', accent: '#fbcfe8', coreColor: '#fdf2f8' },
            { id: 'aurora_prism', name: 'Cực Quang Băng', cost: 220, color: '#14b8a6', accent: '#a7f3d0', coreColor: '#f0fdfa' }
        ],
        shadow: [
            { id: 'crimson_reaper', name: 'Tử Thần Huyết Nguyệt', cost: 100, color: '#be123c', accent: '#fda4af', coreColor: '#fff1f2' },
            { id: 'emerald_phantom', name: 'U Linh Lục Bảo', cost: 150, color: '#10b981', accent: '#a7f3d0', coreColor: '#ecfdf5' },
            { id: 'silver_eclipse', name: 'Bạch Nhật Thực', cost: 220, color: '#94a3b8', accent: '#e2e8f0', coreColor: '#ffffff' }
        ],
        wind: [
            { id: 'autumn_gale', name: 'Thu Phong Lá Đỏ', cost: 100, color: '#ea580c', accent: '#fdba74', coreColor: '#fff7ed' },
            { id: 'cyan_tempest', name: 'Thanh Phong Bão', cost: 150, color: '#06b6d4', accent: '#a5f3fc', coreColor: '#ecfeff' },
            { id: 'gold_bamboo', name: 'Kim Trúc Đạo Sĩ', cost: 220, color: '#ca8a04', accent: '#bef264', coreColor: '#fefce8' }
        ],
        blood: [
            { id: 'noir_katana', name: 'Hắc Huyết Ảnh', cost: 100, color: '#9f1239', accent: '#f43f5e', coreColor: '#ffe4e6' },
            { id: 'violet_curse', name: 'Ma Kiếm Tím', cost: 150, color: '#7e22ce', accent: '#e879f9', coreColor: '#faf5ff' },
            { id: 'white_fang', name: 'Bạch Nha Huyết', cost: 220, color: '#cbd5e1', accent: '#fb7185', coreColor: '#ffffff' }
        ],
        light: [
            { id: 'azure_paladin', name: 'Thiên Thanh Kỵ Sĩ', cost: 100, color: '#0ea5e9', accent: '#bae6fd', coreColor: '#ffffff' },
            { id: 'rose_seraph', name: 'Hồng Thiên Sứ', cost: 150, color: '#f43f5e', accent: '#fde68a', coreColor: '#fff1f2' },
            { id: 'dawn_prism', name: 'Bình Minh Rực Rỡ', cost: 220, color: '#f97316', accent: '#fef08a', coreColor: '#ffffff' }
        ],
        void: [
            { id: 'abyss_cyan', name: 'Hư Không Lam', cost: 100, color: '#4f46e5', accent: '#38bdf8', coreColor: '#eef2ff' },
            { id: 'crimson_rift', name: 'Vết Nứt Đỏ', cost: 150, color: '#be185d', accent: '#fb7185', coreColor: '#fdf2f8' },
            { id: 'starlight_gold', name: 'Tinh Tú Hoàng Kim', cost: 220, color: '#7c3aed', accent: '#fde047', coreColor: '#faf5ff' }
        ],
        mecha: [
            { id: 'stealth_black', name: 'Cơ Giáp Tàng Hình', cost: 100, color: '#475569', accent: '#38bdf8', coreColor: '#f1f5f9' },
            { id: 'unit_violet', name: 'Đơn Vị Tím Xanh', cost: 150, color: '#8b5cf6', accent: '#4ade80', coreColor: '#f5f3ff' },
            { id: 'crimson_frame', name: 'Chiến Cơ Đỏ Trắng', cost: 220, color: '#e11d48', accent: '#facc15', coreColor: '#ffffff' }
        ]
    };

    const TRAIL_CATALOG = [
        { id: 'default', name: 'Mặc Định (Theo Tướng)', cost: 0, color: null, accent: null, core: '#ffffff' },
        { id: 'crimson_flame', name: 'Huyết Hỏa Long', cost: 120, color: '#ef4444', accent: '#f97316', core: '#fef08a' },
        { id: 'cyber_neon', name: 'Cyber Neon', cost: 140, color: '#06b6d4', accent: '#ec4899', core: '#ffffff' },
        { id: 'golden_jade', name: 'Ngọc Bích Hoàng Kim', cost: 160, color: '#10b981', accent: '#facc15', core: '#ecfdf5' },
        { id: 'void_eclipse', name: 'Nhật Thực Hư Không', cost: 180, color: '#8b5cf6', accent: '#f43f5e', core: '#fdf4ff' },
        { id: 'frost_prism', name: 'Băng Tinh Lăng Kính', cost: 200, color: '#38bdf8', accent: '#a5f3fc', core: '#ffffff' }
    ];

    const TITLE_CATALOG = [
        { id: 'tan_binh', name: 'Tân Binh', cost: 0, badgeClass: 'bg-slate-700/80 text-slate-200 border-slate-500/50' },
        { id: 'kiem_khach', name: 'Kiếm Khách', cost: 80, badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50' },
        { id: 'pha_don_su', name: 'Phá Đòn Sư', cost: 120, badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50' },
        { id: 'chien_than', name: 'Chiến Thần', cost: 180, badgeClass: 'bg-rose-500/25 text-rose-200 border-rose-400/55' },
        { id: 'bat_bai', name: 'Bất Bại', cost: 240, badgeClass: 'bg-amber-500/25 text-amber-200 border-amber-400/60' },
        { id: 'vo_song', name: 'Vô Song Võ Đạo', cost: 320, badgeClass: 'bg-fuchsia-500/25 text-fuchsia-200 border-fuchsia-400/60' },
        { id: 'chinh_phuc_thap_10', name: 'Chinh Phục Tháp 10', cost: 0, unlockOnly: true, badgeClass: 'bg-gradient-to-r from-amber-500/35 to-rose-500/35 text-amber-200 border-amber-300/75' }
    ];

    function defaultProfile() {
        return {
            name: 'Chiến Binh',
            level: 1,
            xp: 0,
            coins: 150,
            totalMatches: 0,
            wins: 0,
            currentStreak: 0,
            bestStreak: 0,
            unlockedSkins: [],
            equippedSkins: {},
            unlockedTrails: ['default'],
            equippedTrail: 'default',
            unlockedTitles: ['tan_binh'],
            equippedTitle: 'tan_binh'
        };
    }

    function loadProfile() {
        try {
            const raw = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
            if (!raw) return defaultProfile();
            const parsed = JSON.parse(raw);
            const def = defaultProfile();
            return {
                ...def,
                ...parsed,
                unlockedSkins: Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : [],
                equippedSkins: parsed.equippedSkins && typeof parsed.equippedSkins === 'object' ? parsed.equippedSkins : {},
                unlockedTrails: Array.isArray(parsed.unlockedTrails) && parsed.unlockedTrails.length ? parsed.unlockedTrails : ['default'],
                unlockedTitles: Array.isArray(parsed.unlockedTitles) && parsed.unlockedTitles.length ? parsed.unlockedTitles : ['tan_binh']
            };
        } catch (_err) {
            return defaultProfile();
        }
    }

    let profile = loadProfile();

    function saveProfile() {
        try {
            if (global.localStorage) {
                global.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
            }
        } catch (_err) {
            // Bỏ qua nếu trình duyệt chặn localStorage
        }
    }

    function getXpNeeded(level) {
        return 100 + Math.max(0, level - 1) * 55;
    }

    function setName(newName) {
        const clean = String(newName || '').trim().slice(0, 18);
        if (!clean) return profile.name;
        profile.name = clean;
        saveProfile();
        renderProfileUI();
        return profile.name;
    }

    function getEquippedSkin(charId, baseChar) {
        const skinId = profile.equippedSkins[charId] || 'default';
        if (skinId === 'default') {
            return {
                skinId: 'default',
                name: 'Mặc Định',
                color: baseChar.color,
                accent: baseChar.accent,
                coreColor: baseChar.coreColor
            };
        }
        const list = SKIN_CATALOG[charId] || [];
        const found = list.find(s => s.id === skinId);
        if (!found) {
            return {
                skinId: 'default',
                name: 'Mặc Định',
                color: baseChar.color,
                accent: baseChar.accent,
                coreColor: baseChar.coreColor
            };
        }
        return {
            skinId: found.id,
            name: found.name,
            color: found.color,
            accent: found.accent,
            coreColor: found.coreColor
        };
    }

    function getEquippedTrail() {
        return TRAIL_CATALOG.find(t => t.id === profile.equippedTrail) || TRAIL_CATALOG[0];
    }

    function getEquippedTitle() {
        return TITLE_CATALOG.find(t => t.id === profile.equippedTitle) || TITLE_CATALOG[0];
    }

    function buyOrEquipSkin(charId, skinId) {
        if (skinId === 'default') {
            profile.equippedSkins[charId] = 'default';
            saveProfile();
            return { ok: true, action: 'equipped', msg: 'Đã trang bị trang phục mặc định.' };
        }
        const list = SKIN_CATALOG[charId] || [];
        const item = list.find(s => s.id === skinId);
        if (!item) return { ok: false, msg: 'Không tìm thấy skin!' };
        const key = `${charId}:${skinId}`;
        if (profile.unlockedSkins.includes(key)) {
            profile.equippedSkins[charId] = skinId;
            saveProfile();
            return { ok: true, action: 'equipped', msg: `Đã trang bị ${item.name}!` };
        }
        if (profile.coins < item.cost) {
            return { ok: false, msg: `Không đủ Xu (cần ${item.cost} Xu)!` };
        }
        profile.coins -= item.cost;
        profile.unlockedSkins.push(key);
        profile.equippedSkins[charId] = skinId;
        saveProfile();
        return { ok: true, action: 'bought', msg: `Đã mở khóa & trang bị ${item.name}!` };
    }

    function buyOrEquipTrail(trailId) {
        const item = TRAIL_CATALOG.find(t => t.id === trailId);
        if (!item) return { ok: false, msg: 'Không tìm thấy vệt chém!' };
        if (profile.unlockedTrails.includes(trailId)) {
            profile.equippedTrail = trailId;
            saveProfile();
            return { ok: true, action: 'equipped', msg: `Đã trang bị vệt chém ${item.name}!` };
        }
        if (profile.coins < item.cost) {
            return { ok: false, msg: `Không đủ Xu (cần ${item.cost} Xu)!` };
        }
        profile.coins -= item.cost;
        profile.unlockedTrails.push(trailId);
        profile.equippedTrail = trailId;
        saveProfile();
        return { ok: true, action: 'bought', msg: `Đã mở khóa & trang bị ${item.name}!` };
    }

    function buyOrEquipTitle(titleId) {
        const item = TITLE_CATALOG.find(t => t.id === titleId);
        if (!item) return { ok: false, msg: 'Không tìm thấy danh hiệu!' };
        if (profile.unlockedTitles.includes(titleId)) {
            profile.equippedTitle = titleId;
            saveProfile();
            return { ok: true, action: 'equipped', msg: `Đã trang bị danh hiệu [${item.name}]!` };
        }
        if (item.unlockOnly) {
            return { ok: false, msg: 'Vượt Tầng 10 Tháp Arcade để mở khóa danh hiệu này!' };
        }
        if (profile.coins < item.cost) {
            return { ok: false, msg: `Không đủ Xu (cần ${item.cost} Xu)!` };
        }
        profile.coins -= item.cost;
        profile.unlockedTitles.push(titleId);
        profile.equippedTitle = titleId;
        saveProfile();
        return { ok: true, action: 'bought', msg: `Đã mở khóa danh hiệu [${item.name}]!` };
    }

    function recordMatchResult({ won, mode, myStats, durationSec, isTraining }) {
        if (isTraining) {
            return { skipped: true, xpGained: 0, coinsGained: 0, leveledUp: false };
        }
        const oldLevel = profile.level;
        const oldXp = profile.xp;
        const xpNeededBefore = getXpNeeded(oldLevel);

        profile.totalMatches += 1;
        if (won) {
            profile.wins += 1;
            profile.currentStreak += 1;
            if (profile.currentStreak > profile.bestStreak) {
                profile.bestStreak = profile.currentStreak;
            }
        } else {
            profile.currentStreak = 0;
        }

        const modeBonus = (mode === 'online') ? 1.25 : (mode === 'ai' ? 1.1 : 1.0);
        const parryBonus = Math.min(20, (myStats && myStats.parries ? myStats.parries : 0) * 5);
        const dmgBonus = Math.min(25, Math.floor((myStats && myStats.dmg ? myStats.dmg : 0) / 40));
        const streakBonus = won ? Math.min(25, (profile.currentStreak - 1) * 5) : 0;

        const baseXp = won ? 65 : 28;
        const baseCoins = won ? 45 : 18;

        const xpGained = Math.round((baseXp + dmgBonus + parryBonus) * modeBonus);
        const coinsGained = Math.round((baseCoins + Math.floor(parryBonus * 0.8) + streakBonus) * modeBonus);

        profile.coins += coinsGained;
        profile.xp += xpGained;

        while (profile.xp >= getXpNeeded(profile.level)) {
            profile.xp -= getXpNeeded(profile.level);
            profile.level += 1;
        }

        saveProfile();
        renderProfileUI();

        return {
            skipped: false,
            won,
            durationSec: Math.max(1, Math.round(durationSec || 0)),
            xpGained,
            coinsGained,
            oldLevel,
            newLevel: profile.level,
            leveledUp: profile.level > oldLevel,
            oldXp,
            xpNeededBefore,
            newXp: profile.xp,
            xpNeededAfter: getXpNeeded(profile.level),
            totalCoins: profile.coins,
            currentStreak: profile.currentStreak
        };
    }

    function renderProfileUI() {
        const nameEl = document.getElementById('profileNameText');
        const lvEl = document.getElementById('profileLevelBadge');
        const xpFillEl = document.getElementById('profileXpFill');
        const xpTextEl = document.getElementById('profileXpText');
        const coinsEl = document.getElementById('profileCoinsText');
        const titleEl = document.getElementById('profileTitleBadge');
        const statsEl = document.getElementById('profileStatsMini');

        const title = getEquippedTitle();
        const xpNeed = getXpNeeded(profile.level);
        const pct = Math.min(100, Math.max(0, Math.round((profile.xp / xpNeed) * 100)));

        if (nameEl) nameEl.textContent = profile.name;
        if (lvEl) lvEl.textContent = `Lv.${profile.level}`;
        if (xpFillEl) xpFillEl.style.width = `${pct}%`;
        if (xpTextEl) xpTextEl.textContent = `${profile.xp}/${xpNeed} XP`;
        if (coinsEl) coinsEl.textContent = `${profile.coins}`;
        if (titleEl) {
            titleEl.textContent = title.name;
            titleEl.className = `px-1.5 py-0.5 rounded text-[9px] font-bold border ${title.badgeClass}`;
        }
        if (statsEl) {
            statsEl.textContent = `${profile.wins}T / ${profile.totalMatches} Trận • Chuỗi: ${profile.currentStreak}`;
        }
    }

    // ============================================================
    // CỬA HÀNG MỸ PHẨM (SKIN / VỆT CHÉM / DANH HIỆU)
    // ============================================================
    let activeShopTab = 'skins';
    let activeShopCharIdx = 0;

    function openShop(characters, currentCharIdx, onEquipCallback) {
        const modal = document.getElementById('shopModalOverlay');
        if (!modal) return;
        if (Number.isInteger(currentCharIdx)) activeShopCharIdx = currentCharIdx;
        modal._characters = characters || [];
        modal._onEquip = onEquipCallback || null;
        modal.classList.remove('hidden');
        renderShop(modal);
    }

    function closeShop() {
        const modal = document.getElementById('shopModalOverlay');
        if (modal) modal.classList.add('hidden');
    }

    function renderShop(modal) {
        if (!modal) modal = document.getElementById('shopModalOverlay');
        if (!modal) return;
        const chars = modal._characters || [];
        const coinsEl = document.getElementById('shopCoinsDisplay');
        const msgEl = document.getElementById('shopStatusMsg');
        const bodyEl = document.getElementById('shopBodyContent');
        const tabBtns = modal.querySelectorAll('[data-shop-tab]');

        if (coinsEl) coinsEl.textContent = `${profile.coins} Xu`;
        tabBtns.forEach(btn => {
            const isAct = btn.dataset.shopTab === activeShopTab;
            btn.className = isAct
                ? 'px-3 py-1 rounded-xl text-xs font-bold bg-amber-500/25 border border-amber-400/70 text-amber-200'
                : 'px-3 py-1 rounded-xl text-xs font-bold bg-slate-800/80 border border-slate-700 text-slate-300 hover:bg-slate-700/70';
        });

        if (!bodyEl) return;

        const notify = (res) => {
            if (msgEl) {
                msgEl.textContent = res.msg;
                msgEl.className = `text-xs font-semibold ${res.ok ? 'text-emerald-300' : 'text-rose-300'}`;
            }
            renderProfileUI();
            if (res.ok && typeof modal._onEquip === 'function') modal._onEquip();
            renderShop(modal);
        };

        if (activeShopTab === 'skins') {
            const ch = chars[activeShopCharIdx] || chars[0];
            if (!ch) return;
            const skins = SKIN_CATALOG[ch.id] || [];
            const equippedId = profile.equippedSkins[ch.id] || 'default';

            let charTabsHtml = '<div class="flex flex-wrap gap-1 mb-2.5">';
            chars.forEach((c, idx) => {
                const sel = idx === activeShopCharIdx;
                charTabsHtml += `<button type="button" data-shop-char="${idx}" class="px-2 py-1 rounded-lg text-[10px] font-bold border transition ${
                    sel ? 'bg-cyan-500/25 border-cyan-400 text-white' : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                }">${c.emoji} ${c.name}</button>`;
            });
            charTabsHtml += '</div>';

            const allSkins = [
                { id: 'default', name: 'Mặc Định', cost: 0, color: ch.color, accent: ch.accent, coreColor: ch.coreColor },
                ...skins
            ];

            let gridHtml = '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">';
            allSkins.forEach(sk => {
                const unlocked = sk.id === 'default' || profile.unlockedSkins.includes(`${ch.id}:${sk.id}`);
                const equipped = equippedId === sk.id;
                gridHtml += `
                    <div class="rounded-xl p-2.5 bg-slate-950/80 border ${equipped ? 'border-emerald-400/75' : 'border-slate-800'} flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2.5 min-w-0">
                            <div class="w-9 h-9 rounded-lg shrink-0 border border-white/20" style="background: linear-gradient(135deg, ${sk.color}, ${sk.accent});"></div>
                            <div class="min-w-0 text-left">
                                <div class="text-xs font-bold text-white truncate">${sk.name}</div>
                                <div class="text-[10px] text-slate-400">${unlocked ? (equipped ? 'Đang trang bị' : 'Đã sở hữu') : `Giá: ${sk.cost} Xu`}</div>
                            </div>
                        </div>
                        <button type="button" data-buy-skin="${ch.id}|${sk.id}" class="px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                            equipped
                                ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 cursor-default'
                                : (unlocked
                                    ? 'bg-cyan-500/25 border border-cyan-400/60 text-cyan-100 hover:bg-cyan-500/40'
                                    : 'bg-amber-500/25 border border-amber-400/60 text-amber-200 hover:bg-amber-500/40')
                        }">${equipped ? '✓ Đang Dùng' : (unlocked ? 'Trang Bị' : `🪙 ${sk.cost}`)}</button>
                    </div>
                `;
            });
            gridHtml += '</div>';
            bodyEl.innerHTML = charTabsHtml + gridHtml;

            bodyEl.querySelectorAll('[data-shop-char]').forEach(b => {
                b.addEventListener('click', () => {
                    activeShopCharIdx = Number(b.dataset.shopChar) || 0;
                    renderShop(modal);
                });
            });
            bodyEl.querySelectorAll('[data-buy-skin]').forEach(b => {
                b.addEventListener('click', () => {
                    const [cid, sid] = b.dataset.buySkin.split('|');
                    notify(buyOrEquipSkin(cid, sid));
                });
            });
        } else if (activeShopTab === 'trails') {
            let html = '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">';
            TRAIL_CATALOG.forEach(tr => {
                const unlocked = profile.unlockedTrails.includes(tr.id);
                const equipped = profile.equippedTrail === tr.id;
                const grad = tr.color
                    ? `linear-gradient(90deg, ${tr.color}, ${tr.accent}, ${tr.core})`
                    : 'linear-gradient(90deg, #94a3b8, #e2e8f0)';
                html += `
                    <div class="rounded-xl p-2.5 bg-slate-950/80 border ${equipped ? 'border-emerald-400/75' : 'border-slate-800'} flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2.5 min-w-0">
                            <div class="w-10 h-4 rounded-full shrink-0 border border-white/25" style="background: ${grad};"></div>
                            <div class="min-w-0 text-left">
                                <div class="text-xs font-bold text-white truncate">${tr.name}</div>
                                <div class="text-[10px] text-slate-400">${unlocked ? (equipped ? 'Đang trang bị' : 'Đã sở hữu') : `Giá: ${tr.cost} Xu`}</div>
                            </div>
                        </div>
                        <button type="button" data-buy-trail="${tr.id}" class="px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                            equipped
                                ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200'
                                : (unlocked
                                    ? 'bg-cyan-500/25 border border-cyan-400/60 text-cyan-100 hover:bg-cyan-500/40'
                                    : 'bg-amber-500/25 border border-amber-400/60 text-amber-200 hover:bg-amber-500/40')
                        }">${equipped ? '✓ Đang Dùng' : (unlocked ? 'Trang Bị' : `🪙 ${tr.cost}`)}</button>
                    </div>
                `;
            });
            html += '</div>';
            bodyEl.innerHTML = html;
            bodyEl.querySelectorAll('[data-buy-trail]').forEach(b => {
                b.addEventListener('click', () => notify(buyOrEquipTrail(b.dataset.buyTrail)));
            });
        } else {
            let html = '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">';
            TITLE_CATALOG.forEach(tl => {
                const unlocked = profile.unlockedTitles.includes(tl.id);
                const equipped = profile.equippedTitle === tl.id;
                html += `
                    <div class="rounded-xl p-2.5 bg-slate-950/80 border ${equipped ? 'border-emerald-400/75' : 'border-slate-800'} flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <span class="px-2 py-0.5 rounded text-[10px] font-bold border ${tl.badgeClass}">${tl.name}</span>
                        </div>
                        <button type="button" data-buy-title="${tl.id}" class="px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                            equipped
                                ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200'
                                : (unlocked
                                    ? 'bg-cyan-500/25 border border-cyan-400/60 text-cyan-100 hover:bg-cyan-500/40'
                                    : (tl.unlockOnly ? 'bg-slate-800 border border-slate-600 text-slate-400' : 'bg-amber-500/25 border border-amber-400/60 text-amber-200 hover:bg-amber-500/40'))
                        }">${equipped ? '✓ Đang Dùng' : (unlocked ? 'Trang Bị' : (tl.unlockOnly ? '🏆 Tháp 10' : `🪙 ${tl.cost}`))}</button>
                    </div>
                `;
            });
            html += '</div>';
            bodyEl.innerHTML = html;
            bodyEl.querySelectorAll('[data-buy-title]').forEach(b => {
                b.addEventListener('click', () => notify(buyOrEquipTitle(b.dataset.buyTitle)));
            });
        }
    }

    function bindShopTabs() {
        const modal = document.getElementById('shopModalOverlay');
        if (!modal) return;
        modal.querySelectorAll('[data-shop-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeShopTab = btn.dataset.shopTab;
                renderShop(modal);
            });
        });
        const closeBtn = document.getElementById('btnCloseShop');
        if (closeBtn) closeBtn.addEventListener('click', closeShop);
    }

    function formatDuration(sec) {
        const s = Math.max(0, Math.round(sec || 0));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    function renderMatchSummary(data) {
        const el = document.getElementById('summaryBody');
        if (!el) return;
        const { p1Name, p2Name, p1Wins, p2Wins, winnerLabel, p1Stats, p2Stats, durationSec, reward } = data;
        const pctAfter = reward && !reward.skipped
            ? Math.min(100, Math.round((reward.newXp / reward.xpNeededAfter) * 100))
            : 0;

        el.innerHTML = `
            <div class="text-center mb-2">
                <div class="inline-block px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-amber-500/20 text-amber-300 border border-amber-400/40 mb-1">
                    TỶ SỐ ${p1Wins} - ${p2Wins} • THỜI GIAN ${formatDuration(durationSec)}
                </div>
                <h3 class="font-display text-xl sm:text-2xl font-extrabold text-white">🏆 ${winnerLabel} CHIẾN THẮNG!</h3>
            </div>
            <div class="grid grid-cols-3 gap-1.5 text-xs bg-slate-950/80 border border-slate-800 rounded-2xl p-2.5 mb-2.5">
                <div class="font-bold text-rose-300 truncate text-left">${p1Name}</div>
                <div class="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Chỉ Số Trận</div>
                <div class="font-bold text-cyan-300 truncate text-right">${p2Name}</div>

                <div class="text-left font-bold text-white">${p1Stats.dmg}</div>
                <div class="text-[11px] text-slate-300">Tổng Sát Thương</div>
                <div class="text-right font-bold text-white">${p2Stats.dmg}</div>

                <div class="text-left font-bold text-white">${p1Stats.hits}</div>
                <div class="text-[11px] text-slate-300">Số Đòn Trúng</div>
                <div class="text-right font-bold text-white">${p2Stats.hits}</div>

                <div class="text-left font-bold text-amber-300">${p1Stats.maxCombo} Hit</div>
                <div class="text-[11px] text-slate-300">Combo Dài Nhất</div>
                <div class="text-right font-bold text-amber-300">${p2Stats.maxCombo} Hit</div>

                <div class="text-left font-bold text-emerald-300">${p1Stats.parries}</div>
                <div class="text-[11px] text-slate-300">Perfect Parry</div>
                <div class="text-right font-bold text-emerald-300">${p2Stats.parries}</div>
            </div>
            ${reward && !reward.skipped ? `
                <div class="rounded-2xl bg-gradient-to-r from-amber-500/15 via-slate-900/90 to-cyan-500/15 border border-amber-400/35 p-2.5 text-left">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div class="flex items-center gap-2">
                            <span class="px-2 py-0.5 rounded-lg bg-sky-500/20 border border-sky-400/45 text-sky-200 text-xs font-bold">+${reward.xpGained} XP</span>
                            <span class="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/45 text-amber-200 text-xs font-bold">+${reward.coinsGained} Xu 🪙</span>
                        </div>
                        ${reward.leveledUp
                            ? `<span class="px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/60 text-emerald-200 text-[11px] font-extrabold animate-pulse">🎉 LÊN CẤP! Lv.${reward.oldLevel} → Lv.${reward.newLevel}</span>`
                            : `<span class="text-[11px] font-bold text-slate-300">Lv.${reward.newLevel} (${reward.newXp}/${reward.xpNeededAfter} XP)</span>`
                        }
                    </div>
                    <div class="w-full h-2 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
                        <div class="h-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-500" style="width: ${pctAfter}%;"></div>
                    </div>
                </div>
            ` : ''}
        `;
    }

    function grantArcadeReward({ floor, xp, coins, clearedTower = false }) {
        const oldLevel = profile.level;
        profile.coins += coins;
        profile.xp += xp;
        if (clearedTower) {
            profile.totalMatches += 1;
            profile.wins += 1;
            if (!profile.unlockedTitles.includes('chinh_phuc_thap_10')) {
                profile.unlockedTitles.push('chinh_phuc_thap_10');
            }
            profile.equippedTitle = 'chinh_phuc_thap_10';
        }
        while (profile.xp >= getXpNeeded(profile.level)) {
            profile.xp -= getXpNeeded(profile.level);
            profile.level += 1;
        }
        saveProfile();
        renderProfileUI();
        return {
            floor,
            xpGained: xp,
            coinsGained: coins,
            oldLevel,
            newLevel: profile.level,
            leveledUp: profile.level > oldLevel,
            titleUnlocked: clearedTower ? 'Chinh Phục Tháp 10' : null
        };
    }

    global.StickmanProgression = {
        SKIN_CATALOG,
        TRAIL_CATALOG,
        TITLE_CATALOG,
        getProfile: () => profile,
        saveProfile,
        setName,
        getXpNeeded,
        getEquippedSkin,
        getEquippedTrail,
        getEquippedTitle,
        buyOrEquipSkin,
        buyOrEquipTrail,
        buyOrEquipTitle,
        recordMatchResult,
        grantArcadeReward,
        renderProfileUI,
        openShop,
        closeShop,
        bindShopTabs,
        renderMatchSummary
    };
})(window);
