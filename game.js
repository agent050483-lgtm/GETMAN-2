
const hempBushImg = new Image();
hempBushImg.src = 'hemp_bush.png';
const hempPickupAudio = new Audio('hemp_pickup.wav');
let hempBuffTimer = 0; // seconds remaining (10s)
let hempBushes = [];


const javelinSoldierImg = new Image();
javelinSoldierImg.src = 'javelin_soldier.png';


const tankTileImgs = {
    brick: (() => { const i = new Image(); i.src = 'tank_brick.png'; return i; })(),
    concrete: (() => { const i = new Image(); i.src = 'tank_concrete.png'; return i; })(),
    grass: (() => { const i = new Image(); i.src = 'tank_grass.png'; return i; })(),
    water: (() => { const i = new Image(); i.src = 'tank_water.png'; return i; })(),
};

let _tankAudioCtx = null;
function playTankMoveSound(isEnemy) {
    try {
        if (!_tankAudioCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            _tankAudioCtx = new AC();
        }
        if (_tankAudioCtx.state === 'suspended') _tankAudioCtx.resume();
        const now = _tankAudioCtx.currentTime;
        const osc = _tankAudioCtx.createOscillator();
        const gain = _tankAudioCtx.createGain();
        osc.type = isEnemy ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(isEnemy ? 58 : 72, now);
        osc.frequency.linearRampToValueAtTime(isEnemy ? 46 : 62, now + 0.09);
        gain.gain.setValueAtTime(isEnemy ? 0.025 : 0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(gain);
        gain.connect(_tankAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
    } catch (e) {}
}

const enemyTankImgs = [0, 1, 2, 3].map(i => {
    const img = new Image();
    img.src = `enemy_tank_${i}_2.png`;
    return img;
});

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resize() {
    const oldGroundY = (typeof getGroundY === 'function' && canvas.height > 0) ? getGroundY() : null;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    let currentPlayer = null;
    try { currentPlayer = (typeof player !== 'undefined') ? player : null; } catch (e) { currentPlayer = null; }
    if (oldGroundY !== null && currentPlayer && typeof currentPlayer.y === 'number') {
        const newGroundY = getGroundY();
        const deltaY = newGroundY - oldGroundY;
        if (deltaY !== 0) {
            player.y += deltaY;
            platforms.forEach(p => {
                p.y += deltaY;
                if (typeof p.baseY === 'number') p.baseY += deltaY;
                if (typeof p.drawTop === 'number') p.drawTop += deltaY;
            });
            ladders.forEach(l => { l.y += deltaY; });
            ropes.forEach(r => { r.y += deltaY; });
            crates.forEach(c => { c.y += deltaY; });
            barrels.forEach(b => { b.y += deltaY; });
            items.forEach(it => { it.y += deltaY; });
            enemies.forEach(en => { en.y += deltaY; en.baseY += deltaY; en.supportY += deltaY; });
        }
    }
}
window.addEventListener('resize', resize);
resize();

// ==========================================
// СПРАЙТИ (ПРОСТО ЗАМІНИ АБО ДОКИНЬ ЦІ PNG-ФАЙЛИ В КОРІНЬ ПАПКИ З ГРОЮ)
// ==========================================
const SPRITE_PATHS = {
    enemy_unr_red: 'enemy_unr_red.png',
    enemy_unr_red_walk_0: 'enemy_unr_red_walk_0.png',
    enemy_unr_red_walk_1: 'enemy_unr_red_walk_1.png',
    enemy_unr_red_walk_2: 'enemy_unr_red_walk_2.png',
    enemy_unr_red_walk_3: 'enemy_unr_red_walk_3.png',
    enemy_unr_red_walk_4: 'enemy_unr_red_walk_4.png',
    enemy_unr_red_walk_5: 'enemy_unr_red_walk_5.png',
    enemy_unr_cheka: 'enemy_unr_cheka.png',
    enemy_unr_cheka_walk_0: 'enemy_unr_cheka_walk_0.png',
    enemy_unr_cheka_walk_1: 'enemy_unr_cheka_walk_1.png',
    enemy_unr_cheka_walk_2: 'enemy_unr_cheka_walk_2.png',
    enemy_unr_cheka_walk_3: 'enemy_unr_cheka_walk_3.png',
    enemy_unr_cheka_walk_4: 'enemy_unr_cheka_walk_4.png',
    enemy_unr_cheka_walk_5: 'enemy_unr_cheka_walk_5.png',
    enemy_unr_white: 'enemy_unr_white.png',
    enemy_unr_white_walk_0: 'enemy_unr_white_walk_0.png',
    enemy_unr_white_walk_1: 'enemy_unr_white_walk_1.png',
    enemy_unr_white_walk_2: 'enemy_unr_white_walk_2.png',
    enemy_unr_white_walk_3: 'enemy_unr_white_walk_3.png',
    enemy_unr_white_walk_4: 'enemy_unr_white_walk_4.png',
    enemy_unr_white_walk_5: 'enemy_unr_white_walk_5.png',
    enemy_unr_polish: 'enemy_unr_polish.png',
    enemy_unr_polish_walk_0: 'enemy_unr_polish_walk_0.png',
    enemy_unr_polish_walk_1: 'enemy_unr_polish_walk_1.png',
    enemy_unr_polish_walk_2: 'enemy_unr_polish_walk_2.png',
    enemy_unr_polish_walk_3: 'enemy_unr_polish_walk_3.png',
    enemy_unr_polish_walk_4: 'enemy_unr_polish_walk_4.png',
    enemy_unr_polish_walk_5: 'enemy_unr_polish_walk_5.png',
    hero: 'hero_sprite.png',
    // ОКРЕМІ СПРАЙТИ ГЕРОЯ ПІД КОЖНУ ЕПОХУ (просто закинь відповідний PNG у корінь гри)
    hero_era0: 'hero_sprite.png', // Епоха 1: Козацька доба (якщо немає — бере hero_sprite.png)
    hero_era1: 'hero_era1.png', // Епоха 2: АТО / Сучасна війна
    hero_era2: 'hero_sprite.png', // Епоха 3: Переможне Майбутнє
    // Опціональні кадри анімації під кожну епоху (hero_era1_walk_0..5.png, hero_era1_attack_0..5.png, hero_era1_jump_0..5.png)
    hero_era0_attack_0: 'hero_attack_0.png',
    hero_era0_attack_1: 'hero_attack_1.png',
    hero_era0_attack_2: 'hero_attack_2.png',
    hero_era0_attack_3: 'hero_attack_3.png',
    hero_era0_attack_4: 'hero_attack_4.png',
    hero_era0_attack_5: 'hero_attack_5.png',
    hero_era0_walk_0: 'hero_walk_0.png',
    hero_era0_walk_1: 'hero_walk_1.png',
    hero_era0_walk_2: 'hero_walk_2.png',
    hero_era0_walk_3: 'hero_walk_3.png',
    hero_era0_walk_4: 'hero_walk_4.png',
    hero_era0_walk_5: 'hero_walk_5.png',
    hero_era0_jump_0: 'hero_jump_0.png',
    hero_era0_jump_1: 'hero_jump_1.png',
    hero_era0_jump_2: 'hero_jump_2.png',
    hero_era0_jump_3: 'hero_jump_3.png',
    hero_era0_jump_4: 'hero_jump_4.png',
    hero_era0_jump_5: 'hero_jump_5.png',
    hero_era1_attack_0: 'hero_era1_attack_0.png',
    hero_era1_attack_1: 'hero_era1_attack_1.png',
    hero_era1_attack_2: 'hero_era1_attack_2.png',
    hero_era1_attack_3: 'hero_era1_attack_3.png',
    hero_era1_attack_4: 'hero_era1_attack_4.png',
    hero_era1_attack_5: 'hero_era1_attack_5.png',
    hero_era1_kick_0: 'hero_era1_kick_0.png',
    hero_era1_kick_1: 'hero_era1_kick_1.png',
    hero_era1_kick_2: 'hero_era1_kick_2.png',
    hero_era1_kick_3: 'hero_era1_kick_3.png',
    hero_era1_kick_4: 'hero_era1_kick_4.png',
    hero_era1_kick_5: 'hero_era1_kick_5.png',
    kick: 'kick_sprite.png',
    hero_era1_walk_0: 'hero_era1_attack_0.png',
    hero_era1_walk_1: 'hero_era1_attack_1.png',
    hero_era1_walk_2: 'hero_era1_attack_2.png',
    hero_era1_walk_3: 'hero_era1_attack_3.png',
    hero_era1_walk_4: 'hero_era1_attack_4.png',
    hero_era1_walk_5: 'hero_era1_attack_5.png',
    hero_era1_jump_0: 'hero_era2_jump_0.png',
    hero_era1_jump_1: 'hero_era2_jump_1.png',
    hero_era1_jump_2: 'hero_era2_jump_2.png',
    hero_era1_jump_3: 'hero_era2_jump_3.png',
    hero_era1_jump_4: 'hero_era2_jump_4.png',
    hero_era1_jump_5: 'hero_era2_jump_5.png',
    hero_era2_attack_0: 'hero_sprite.png',
    hero_era2_attack_1: 'hero_sprite.png',
    hero_era2_attack_2: 'hero_sprite.png',
    hero_era2_attack_3: 'hero_sprite.png',
    hero_era2_attack_4: 'hero_sprite.png',
    hero_era2_attack_5: 'hero_sprite.png',
    hero_era2_walk_0: 'hero_sprite.png',
    hero_era2_walk_1: 'hero_sprite.png',
    hero_era2_walk_2: 'hero_sprite.png',
    hero_era2_walk_3: 'hero_sprite.png',
    hero_era2_walk_4: 'hero_sprite.png',
    hero_era2_walk_5: 'hero_sprite.png',
    hero_era2_jump_0: 'hero_era2_jump_0.png',
    hero_era2_jump_1: 'hero_era2_jump_1.png',
    hero_era2_jump_2: 'hero_era2_jump_2.png',
    hero_era2_jump_3: 'hero_era2_jump_3.png',
    hero_era2_jump_4: 'hero_era2_jump_4.png',
    hero_era2_jump_5: 'hero_era2_jump_5.png',
    hero_attack_0: 'hero_attack_0.png',
    hero_attack_1: 'hero_attack_1.png',
    hero_attack_2: 'hero_attack_2.png',
    hero_attack_3: 'hero_attack_3.png',
    hero_attack_4: 'hero_attack_4.png',
    hero_attack_5: 'hero_attack_5.png',
    hero_walk_0: 'hero_walk_0.png',
    hero_walk_1: 'hero_walk_1.png',
    hero_walk_2: 'hero_walk_2.png',
    hero_walk_3: 'hero_walk_3.png',
    hero_walk_4: 'hero_walk_4.png',
    hero_walk_5: 'hero_walk_5.png',
    hero_jump_0: 'hero_jump_0.png',
    hero_jump_1: 'hero_jump_1.png',
    hero_jump_2: 'hero_jump_2.png',
    hero_jump_3: 'hero_jump_3.png',
    hero_jump_4: 'hero_jump_4.png',
    hero_jump_5: 'hero_jump_5.png',
    hero_climb_0: 'hero_climb_0.png',
    hero_climb_1: 'hero_climb_1.png',
    hero_climb_2: 'hero_climb_2.png',
    hero_climb_3: 'hero_climb_3.png',
    hero_climb_4: 'hero_climb_4.png',
    hero_climb_5: 'hero_climb_5.png',
    bg_village: 'ukraine_village_bg.jpg', // Запасне фото, якщо відео ще не завантажилось
    bg_bridge: 'crimean_bridge_bg.jpg',
    moskva_stamp: 'moskva_stamp.png',
    ladder: 'ladder_sprite.png',
    grave_polish_catholic: 'grave_polish_catholic.png',
    grave_ottoman_islam: 'grave_ottoman_islam.png',
    grave_celtic_cross: 'grave_celtic_cross.png',
    grave_skull_bones: 'grave_skull_bones.png',
    grave_gothic_catholic: 'grave_gothic_catholic.png',
    grave_tatar_islam: 'grave_tatar_islam.png',
    grave_orthodox_cross: 'grave_orthodox_cross.png',
    grave_cracked_cross: 'grave_cracked_cross.png',
    grave_obelisk: 'grave_obelisk.png',
    grave_wooden_cross: 'grave_wooden_cross.png',
    // Заглушки для ворогів, яким можна додати окремі надгробки пізніше:
    rope: 'rope_sprite.png',
    grass_parallax: 'grass_parallax.png',
    hata_hidden_bg: 'hata_hidden_bg.jpg',
    hata_hidden_bg_2: 'hata_hidden_bg_2.jpg',
    bg_sich: 'zaporozhska_sich_bg.jpg', // Запасне фото, якщо відео Запорозької Січі ще не завантажилось
    khmelnychchyna_bg: 'khmelnychchyna_bg_6.jpg',
    flying_car: 'flying_car.png',
    future_bg_1: 'future_bg_1.jpg',
    future_bg_2: 'future_bg_2.jpg',
    future_bg_3: 'future_bg_3.jpg',
    future_bg_4: 'future_bg_4.jpg',
    cossack_plat_wide_1: 'cossack_plat_wide_1.png',
    cossack_plat_wide_2: 'cossack_plat_wide_2.png',
    cossack_plat_wide_3: 'cossack_plat_wide_3.png',
    cossack_plat_wide_4: 'cossack_plat_wide_4.png',
    cossack_plat_isl_1: 'cossack_plat_isl_1.png',
    cossack_plat_isl_2: 'cossack_plat_isl_2.png',
    cossack_plat_isl_3: 'cossack_plat_isl_3.png',
    cossack_plat_isl_4: 'cossack_plat_isl_4.png',
    modern_plat_1: 'modern_plat_1.png',
    modern_plat_2: 'modern_plat_2.png',
    modern_plat_3: 'modern_plat_3.png',
    modern_plat_4: 'modern_plat_4.png',

    // Запасні базові спрайти епох
    enemy_era0: 'russian_shooter.png',
    enemy_era1: 'modern_enemy.png',
    enemy_era2: 'future_enemy.png',

    // 6 ОКРЕМИХ ВОРОГІВ ДЛЯ БЛОКУ 1 (Козацька доба)
    enemy_b1_1: 'enemy_b1_1.png', // Яничар-мечник
    enemy_b1_1_walk_0: 'enemy_b1_1_walk_0.png',
    enemy_b1_1_walk_1: 'enemy_b1_1_walk_1.png',
    enemy_b1_1_walk_2: 'enemy_b1_1_walk_2.png',
    enemy_b1_1_walk_3: 'enemy_b1_1_walk_3.png',
    enemy_b1_1_walk_4: 'enemy_b1_1_walk_4.png',
    enemy_b1_1_walk_5: 'enemy_b1_1_walk_5.png',
    enemy_b1_1_shoot_0: 'enemy_b1_1_shoot_0.png',
    enemy_b1_1_shoot_1: 'enemy_b1_1_shoot_1.png',
    enemy_b1_1_shoot_2: 'enemy_b1_1_shoot_2.png',
    enemy_b1_1_shoot_3: 'enemy_b1_1_shoot_3.png',
    enemy_b1_1_shoot_4: 'enemy_b1_1_shoot_4.png',
    enemy_b1_1_shoot_5: 'enemy_b1_1_shoot_5.png',
    enemy_b1_2: 'enemy_b1_2.png', // Яничар-стрілець
    enemy_b1_3: 'enemy_b1_3.png', // Ординець-нападник
    enemy_b1_3_walk_0: 'enemy_b1_3_walk_0.png',
    enemy_b1_3_walk_1: 'enemy_b1_3_walk_1.png',
    enemy_b1_3_walk_2: 'enemy_b1_3_walk_2.png',
    enemy_b1_3_walk_3: 'enemy_b1_3_walk_3.png',
    enemy_b1_3_walk_4: 'enemy_b1_3_walk_4.png',
    enemy_b1_3_walk_5: 'enemy_b1_3_walk_5.png',
    enemy_b1_4: 'enemy_b1_4.png', // Крилатий гусар
    enemy_b1_5: 'enemy_b1_5.png', // Рейтар-пікінер
    enemy_b1_5_walk_0: 'enemy_b1_5_walk_0.png',
    enemy_b1_5_walk_1: 'enemy_b1_5_walk_1.png',
    enemy_b1_5_walk_2: 'enemy_b1_5_walk_2.png',
    enemy_b1_5_walk_3: 'enemy_b1_5_walk_3.png',
    enemy_b1_5_walk_4: 'enemy_b1_5_walk_4.png',
    enemy_b1_5_walk_5: 'enemy_b1_5_walk_5.png',
    enemy_b1_5_attack_0: 'enemy_b1_5_attack_0.png',
    enemy_b1_5_attack_1: 'enemy_b1_5_attack_1.png',
    enemy_b1_5_attack_2: 'enemy_b1_5_attack_2.png',
    enemy_b1_5_attack_3: 'enemy_b1_5_attack_3.png',
    enemy_b1_5_attack_4: 'enemy_b1_5_attack_4.png',
    enemy_b1_5_attack_5: 'enemy_b1_5_attack_5.png',
    enemy_b1_6: 'enemy_b1_6.png', // Стрілець-бердишник
    enemy_b1_6_walk_0: 'russian_shooter_walk_0.png',
    enemy_b1_6_walk_1: 'russian_shooter_walk_1.png',
    enemy_b1_6_walk_2: 'russian_shooter_walk_2.png',
    enemy_b1_6_walk_3: 'russian_shooter_walk_3.png',
    enemy_b1_6_attack_0: 'russian_shooter_attack_0.png',
    enemy_b1_6_attack_1: 'russian_shooter_attack_1.png',
    enemy_b1_6_attack_2: 'russian_shooter_attack_2.png',
    enemy_b1_6_attack_3: 'russian_shooter_attack_3.png',
    enemy_b1_6_attack_4: 'russian_shooter_attack_4.png',
    enemy_b1_6_attack_5: 'russian_shooter_attack_5.png',

    // 6 ОКРЕМИХ ВОРОГІВ ДЛЯ БЛОКУ 2 (Сучасність та Війна)
    enemy_b2_1: 'enemy_b2_7.png', // Окупант-автоматник
    enemy_b2_2: 'enemy_b2_8.png', // Штурмовик-найманець
    enemy_b2_3: 'enemy_b2_9.png', // Ворожий FPV-дрон
    enemy_b2_4: 'enemy_b2_10.png', // Десантник РФ
    enemy_b2_5: 'enemy_b2_11.png', // Тікток-бойовик
    enemy_b2_6: 'enemy_b2_12.png', // Оператор ПТРК
    enemy_b2_7: 'enemy_b2_7.png', // Мутант-автоматник
    enemy_b2_8: 'enemy_b2_8.png', // Мутант-кулеметник
    enemy_b2_9: 'enemy_b2_9.png', // Мутант-снайпер
    enemy_b2_10: 'enemy_b2_10.png', // Мутант-щитовик
    enemy_b2_11: 'enemy_b2_11.png', // Мутант-гранатометник
    enemy_b2_12: 'enemy_b2_12.png', // Десантник у береті

    // 6 ОКРЕМИХ ВОРОГІВ ДЛЯ БЛОКУ 3 (Чорнобаївка та Майбутнє)
    enemy_b3_1: 'future_enemy.png', // Гелікоптер Чорнобаївки
    enemy_b3_2: 'future_enemy.png', // Дрон-перехоплювач
    enemy_b3_3: 'future_enemy.png', // Кібер-окупант
    enemy_b3_4: 'future_enemy.png', // Бойовий робот-крокун
    enemy_b3_5: 'future_enemy.png', // Орбітальний дрон
    enemy_b3_6: 'future_enemy.png', // Важкий штурмовий бот

    barrel: 'barrel_sprite.png',
    crate: 'crate_sprite.png',
    vodka: 'vodka_sprite.png',
    pistol: 'pistol_sprite.png',
    heart: 'heart_sprite.png',
    knife: 'knife_sprite.png',
    saber: 'saber_sprite.png',
    flag: 'flag_sprite.png'
};


const periscopeImgs = {
    ship: new Image(),
    shipDamaged: new Image(),
    torpedo: new Image(),
    soldier: new Image(),
    boat304: new Image(),
    boatGray: new Image(),
    boatP176: new Image(),
    boatRib: new Image()
};
periscopeImgs.ship.src = 'cruiser_moskva.png';
periscopeImgs.shipDamaged.src = 'cruiser_moskva_damaged.png';
periscopeImgs.torpedo.src = 'neptune_torpedo.png';
periscopeImgs.boat304.src = 'enemy_boat_304.png';
periscopeImgs.boatGray.src = 'enemy_boat_gray.png';
periscopeImgs.boatP176.src = 'enemy_boat_p176.png';
periscopeImgs.boatRib.src = 'enemy_boat_rib.png';

function playPeriscopeExplosionSfx() {
    try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { playSfx('crate_break'); return; }
        const ac = window._periAudioCtx || (window._periAudioCtx = new AC());
        if (ac.state === 'suspended') ac.resume();
        const now = ac.currentTime;
        // Низький потужний удар вибуху
        const osc = ac.createOscillator();
        const gOsc = ac.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
        gOsc.gain.setValueAtTime(0.45, now);
        gOsc.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.connect(gOsc); gOsc.connect(ac.destination);
        osc.start(now); osc.stop(now + 0.62);
        // Шум вибухової хвилі
        const bufSize = Math.floor(ac.sampleRate * 0.7);
        const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
        const noise = ac.createBufferSource();
        noise.buffer = buf;
        const filter = ac.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, now);
        filter.frequency.exponentialRampToValueAtTime(120, now + 0.65);
        const gNoise = ac.createGain();
        gNoise.gain.setValueAtTime(0.55, now);
        gNoise.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        noise.connect(filter); filter.connect(gNoise); gNoise.connect(ac.destination);
        noise.start(now);
    } catch (e) {
        playSfx('crate_break');
    }
}

function speakRussianShipLine() {
    try {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance('Руський корабель пішов на хер!');
        u.lang = 'uk-UA';
        u.rate = 0.95;
        u.pitch = 0.85;
        u.volume = 1.0;
        window.speechSynthesis.speak(u);
    } catch (e) {}
}


const kholodnyiYarBgImg = new Image(); kholodnyiYarBgImg.src = 'kholodnyi_yar_bg.jpg';

const sprites = {};
for (let key in SPRITE_PATHS) {
    const img = new Image();
    img.src = SPRITE_PATHS[key];
    img.loaded = false;
    let gridRenderTimer = null;
    img.onload = () => {
        img.loaded = true;
        if (typeof renderLevelsGrid === 'function') {
            clearTimeout(gridRenderTimer);
            gridRenderTimer = setTimeout(renderLevelsGrid, 120);
        }
    };
    sprites[key] = img;
}

// Зациклене відео заднього фону (ukraine_village_bg.mp4) замість статичного фото
const bgVillageVideo = document.createElement('video');
bgVillageVideo.src = 'ukraine_village_bg.mp4';
bgVillageVideo.loop = true;
bgVillageVideo.muted = true;
bgVillageVideo.autoplay = true;
bgVillageVideo.playsInline = true;
bgVillageVideo.setAttribute('playsinline', '');
bgVillageVideo.setAttribute('muted', '');
bgVillageVideo.preload = 'metadata';
bgVillageVideo.ready = false;

bgVillageVideo.addEventListener('loadeddata', () => {
    bgVillageVideo.ready = true;
    bgVillageVideo.play().catch(() => {});
});
bgVillageVideo.addEventListener('canplay', () => {
    bgVillageVideo.ready = true;
    if (bgVillageVideo.paused) bgVillageVideo.play().catch(() => {});
});
// Гарантоване зациклення на випадок, якщо браузер ігнорує loop
bgVillageVideo.addEventListener('ended', () => {
    bgVillageVideo.currentTime = 0;
    bgVillageVideo.play().catch(() => {});
});

// Зациклене відео заднього фону Запорозької Січі (zaporozhska_sich_bg.mp4)
const bgSichVideo = document.createElement('video');
bgSichVideo.src = 'zaporozhska_sich_bg.mp4';
bgSichVideo.loop = true;
bgSichVideo.muted = true;
bgSichVideo.autoplay = true;
bgSichVideo.playsInline = true;
bgSichVideo.setAttribute('playsinline', '');
bgSichVideo.setAttribute('muted', '');
bgSichVideo.preload = 'metadata';
bgSichVideo.ready = false;

bgSichVideo.addEventListener('loadeddata', () => {
    bgSichVideo.ready = true;
    bgSichVideo.play().catch(() => {});
});
bgSichVideo.addEventListener('canplay', () => {
    bgSichVideo.ready = true;
    if (bgSichVideo.paused) bgSichVideo.play().catch(() => {});
});
bgSichVideo.addEventListener('ended', () => {
    bgSichVideo.currentTime = 0;
    bgSichVideo.play().catch(() => {});
});

const bgBridgeVideo = document.createElement('video');
bgBridgeVideo.src = 'crimean_bridge_bg.mp4';
bgBridgeVideo.loop = true;
bgBridgeVideo.muted = true;
bgBridgeVideo.autoplay = true;
bgBridgeVideo.playsInline = true;
bgBridgeVideo.setAttribute('playsinline', '');
bgBridgeVideo.setAttribute('muted', '');
bgBridgeVideo.preload = 'metadata';
bgBridgeVideo.ready = false;

bgBridgeVideo.addEventListener('loadeddata', () => {
    bgBridgeVideo.ready = true;
    bgBridgeVideo.play().catch(() => {});
});
bgBridgeVideo.addEventListener('canplay', () => {
    bgBridgeVideo.ready = true;
    if (bgBridgeVideo.paused) bgBridgeVideo.play().catch(() => {});
});
bgBridgeVideo.addEventListener('ended', () => {
    bgBridgeVideo.currentTime = 0;
    bgBridgeVideo.play().catch(() => {});
});

// Відео заднього фону для рівня «Зміїний острів та крейсер Москва»
const bgSnakeVideo = document.createElement('video');
bgSnakeVideo.src = 'snake_island_bg.mp4';
bgSnakeVideo.loop = true;
bgSnakeVideo.muted = true;
bgSnakeVideo.autoplay = true;
bgSnakeVideo.playsInline = true;
bgSnakeVideo.setAttribute('playsinline', '');
bgSnakeVideo.setAttribute('muted', '');
bgSnakeVideo.preload = 'metadata';
bgSnakeVideo.ready = false;

bgSnakeVideo.addEventListener('loadeddata', () => {
    bgSnakeVideo.ready = true;
    bgSnakeVideo.play().catch(() => {});
});
bgSnakeVideo.addEventListener('canplay', () => {
    bgSnakeVideo.ready = true;
    if (bgSnakeVideo.paused) bgSnakeVideo.play().catch(() => {});
});
bgSnakeVideo.addEventListener('ended', () => {
    bgSnakeVideo.currentTime = 0;
    bgSnakeVideo.play().catch(() => {});
});

// Відео заднього фону для рівня 4 «Холодний Яр та УНР»
const bgKholodnyiVideo = document.createElement('video');
bgKholodnyiVideo.src = 'kholodnyi_yar_bg.mp4';
bgKholodnyiVideo.loop = true;
bgKholodnyiVideo.muted = true;
bgKholodnyiVideo.autoplay = true;
bgKholodnyiVideo.playsInline = true;
bgKholodnyiVideo.setAttribute('playsinline', '');
bgKholodnyiVideo.setAttribute('muted', '');
bgKholodnyiVideo.preload = 'metadata';
bgKholodnyiVideo.ready = false;

bgKholodnyiVideo.addEventListener('loadeddata', () => {
    bgKholodnyiVideo.ready = true;
    bgKholodnyiVideo.play().catch(() => {});
});
bgKholodnyiVideo.addEventListener('canplay', () => {
    bgKholodnyiVideo.ready = true;
    if (bgKholodnyiVideo.paused) bgKholodnyiVideo.play().catch(() => {});
});
bgKholodnyiVideo.addEventListener('ended', () => {
    bgKholodnyiVideo.currentTime = 0;
    bgKholodnyiVideo.play().catch(() => {});
});

function ensureBgVideosPlaying() {
    if (bgKholodnyiVideo && bgKholodnyiVideo.paused && bgKholodnyiVideo.readyState >= 2) {
        bgKholodnyiVideo.play().catch(() => {});
    }
    if (bgSnakeVideo && bgSnakeVideo.paused && bgSnakeVideo.readyState >= 2) {
        bgSnakeVideo.play().catch(() => {});
    }
    if (bgVillageVideo && bgVillageVideo.paused && bgVillageVideo.readyState >= 2) {
        bgVillageVideo.play().catch(() => {});
    }
    if (bgSichVideo && bgSichVideo.paused && bgSichVideo.readyState >= 2) {
        bgSichVideo.play().catch(() => {});
    }
    if (bgBridgeVideo && bgBridgeVideo.paused && bgBridgeVideo.readyState >= 2) {
        bgBridgeVideo.play().catch(() => {});
    }
}



// ==========================================
// НАДГРОБКИ ВОРОГІВ (РОЗПОДІЛ ПО РЕЛІГІЯХ ТА ТИПАХ)
// ==========================================
const ENEMY_GRAVE_MAP = {
    // 1-ша епоха (Козацтво / УНР / Холодний Яр — релігійні надгробки)
    // Іслам
    enemy_b1_1: ['grave_ottoman_islam'],          // Яничар-ветеран
    enemy_b1_2: ['grave_ottoman_islam'],          // Яничар-стрілець
    // Католицизм
    enemy_b1_3: ['grave_gothic_catholic', 'grave_polish_catholic'], // Рейтар-пікінер
    enemy_b1_4: ['grave_polish_catholic'],        // Крилатий гусар
    enemy_unr_polish: ['grave_polish_catholic'],  // Польські війська
    // Православ'я
    enemy_b1_5: ['grave_orthodox_cross'],         // Пікінер
    enemy_b1_6: ['grave_orthodox_cross'],         // Стрілець-бердишник
    enemy_unr_white: ['grave_obelisk', 'grave_orthodox_cross'], // Біла армія Денікіна
    // Атеїсти / більшовики / ЧК
    enemy_unr_cheka: ['grave_skull_bones'],
    enemy_unr_red: ['grave_skull_bones'],

    // 2-га епоха (Сучасна війна — лише піхота / мутанти, БЕЗ дронів/катерів/кораблів)
    enemy_b2_1: ['grave_cracked_cross'],          // Окупант-автоматник
    enemy_b2_2: ['grave_wooden_cross'],
    enemy_b2_3: ['grave_cracked_cross'],          // Оператор ПТРК
    enemy_b2_7: ['grave_celtic_cross'],           // Штурмовик-найманець
    enemy_b2_8: ['grave_cracked_cross'],
    enemy_b2_9: ['grave_obelisk', 'grave_cracked_cross'], // Снайпер
    enemy_b2_10: ['grave_skull_bones'],           // Мутант-щитовик
    enemy_b2_11: ['grave_skull_bones'],           // Мутант-кулеметник
    enemy_b2_12: ['grave_wooden_cross']           // Десантник
};

function getEnemyGraveSprite(en) {
    // Жодних надгробків для дронів, FPV, зондів, роботів, катерів та кораблів
    if (en.flying || en.isDrone || en.isBoat || en.isShip) return null;
    if (['enemy_b2_4', 'enemy_b2_5', 'enemy_b2_6', 'boat304', 'boatP176', 'ship', 'future_enemy',
         'enemy_b3_1', 'enemy_b3_2', 'enemy_b3_3', 'enemy_b3_4', 'enemy_b3_5', 'enemy_b3_6'].includes(en.spriteKey)) {
        return null;
    }
    if (en.era === 2) return null; // 3-тя епоха (майбутнє) без надгробків
    const keys = ENEMY_GRAVE_MAP[en.spriteKey];
    if (!keys) return null;
    for (const k of keys) {
        const sp = sprites[k];
        if (sp && sp.complete && sp.naturalWidth > 0) return sp;
    }
    return null;
}

// ==========================================
// ФРАЗИ ВОРОГІВ ПРИ НАБЛИЖЕННІ ГЕРОЯ
// ==========================================

// === V39.4: Спрайти авто для міні-гри гонки (синє Пежо героя + трафік) ===
const V394_CAR_SPRITES = {};
['car_peugeot_blue.png','car_gold_sedan.png','car_bus_yellow.png','car_van_white.png','car_wagon_blue_red.png','car_retro_cream.png'].forEach(fn => {
    const im = new Image();
    im.src = fn;
    V394_CAR_SPRITES[fn] = im;
});


// === V39.5: Захист анімації лазіння ворогів (лише на драбині або канаті) ===
function v395IsOnLadderOrRope(e) {
    if (!e) return false;
    const ladders = (typeof worldLadders !== 'undefined' && Array.isArray(worldLadders)) ? worldLadders : [];
    const ropes = (typeof worldRopes !== 'undefined' && Array.isArray(worldRopes)) ? worldRopes : [];
    const ex = e.x + (e.w || 32) * 0.5;
    const ey = e.y + (e.h || 48) * 0.5;
    for (const l of ladders) {
        if (ex >= l.x - 24 && ex <= l.x + (l.w || 48) + 24 && ey >= l.y - 24 && ey <= l.y + (l.h || 160) + 24) return true;
    }
    for (const r of ropes) {
        if (ex >= r.x - 24 && ex <= r.x + (r.w || 24) + 24 && ey >= r.y - 24 && ey <= r.y + (r.h || 160) + 24) return true;
    }
    return false;
}

const ENEMY_PHRASES = {
    // Доба козацтва
    enemy_b1_1: ['Аллах акбар!', 'Тримайся, козаче!', 'Ятаган не схибить!'],
    enemy_b1_2: ['Стріляй!', 'Не підходь!', 'Вогню!'],
    enemy_b1_3: ['За шляхту!', 'На спис!', 'Боронися!'],
    enemy_b1_4: ['За Віру і Короля!', 'Стій, бунтівнику!', 'Вперед, гусари!'],
    enemy_b1_5: ['Стій!', 'На піку!', 'Куди преш?!'],
    enemy_b1_6: ['Бердиш чекає!', 'Не пройдеш!', 'До бою!'],
    // УНР / Холодний Яр
    enemy_unr_cheka: ['Руки вгору!', 'Стій, петлюрівцю!', 'Контра!'],
    enemy_unr_polish: ['Stój!', 'Za Polskę!', 'Nie przejdziesz!'],
    enemy_unr_red: ['Стой! Стреляю!', 'Даёшь!', 'Не уйдёшь!'],
    enemy_unr_white: ['Стой, стреляю!', 'За единую!', 'Ни шагу назад!'],
    // Сучасна війна
    enemy_b2_1: ['Ложись!', 'Назад!', 'Вот он!'],
    enemy_b2_2: ['В укрытие!', 'Огонь!', 'Держи позицию!'],
    enemy_b2_3: ['Берегись!', 'ПТРК к бою!', 'Не подпустим!'],
    enemy_b2_4: ['В-з-з-з...', 'Наводжусь!', 'Тікай!'],
    enemy_b2_5: ['Бж-ж-ж!', 'Бачу ціль!', 'Не сховаєшся!'],
    enemy_b2_6: ['Шукаю ціль!', 'Зверху!', 'Контакт!'],
    enemy_b2_7: ['Гар-р-р!', 'Огонь!', 'Ура-а!'],
    enemy_b2_8: ['Пуск!', 'Зупинити!', 'Бережись!'],
    enemy_b2_9: ['Снайпер бачить!', 'Не рухайся!', 'Ти на мушці!'],
    enemy_b2_10: ['Щит тримає!', 'Не проб\'єш!', 'Вперед!'],
    enemy_b2_11: ['Тра-та-та!', 'Лягай!', 'Накриваю!'],
    enemy_b2_12: ['Вперед, десант!', 'Не відступати!', 'Огонь!'],
    boat304: ['Повний вперед!', 'Огонь з борту!', 'Не підпустим!'],
    boatP176: ['Всі на палубу!', 'Стріляй!', 'Тримай курс!'],
    ship: ['Курс тримати!', 'ППО, вогонь!', 'Тривога!'],
    // Майбутнє
    future_enemy: ['ЦІЛЬ ВИЯВЛЕНО', 'ЛІКВІДАЦІЯ', 'УВАГА: ПОРУШНИК'],
    enemy_b3_1: ['СИСТЕМА: ВОГОНЬ', 'БЛОКУВАТИ', 'ЦІЛЬ БЛИЗЬКО'],
    enemy_b3_2: ['СКАНУВАННЯ...', 'ПОРУШНИК', 'АКТИВУЮ ЗБРОЮ'],
    enemy_b3_3: ['ШТУРМ', 'НЕ ПРОЙДЕШ', 'АТАКА'],
    enemy_b3_4: ['ПРОТОКОЛ: ЗНИЩИТИ', 'ТРИВОГА', 'ВОГОНЬ'],
    enemy_b3_5: ['КРОК ДО КОНТАКТУ', 'ЗАХОПЛЕННЯ ЦІЛІ', 'ЛІКВІДАЦІЯ'],
    enemy_b3_6: ['ІНІЦІАЛІЗАЦІЯ', 'ПЕРЕХОПЛЕННЯ', 'НЕ ВТЕЧЕШ']
};

function getEnemyPhraseList(en) {
    if (en.spriteKey && ENEMY_PHRASES[en.spriteKey]) return ENEMY_PHRASES[en.spriteKey];
    if (en.era === 1) return ['Стій!', 'Вогонь!', 'Виявлено ціль!'];
    if (en.era === 2) return ['ЦІЛЬ ВИЯВЛЕНО', 'ПОРУШНИК', 'АТАКА'];
    return ['Стій!', 'До бою!', 'Не пройдеш!'];
}

let enemyVoiceCooldown = 0;

const ENEMY_VOICE_OGG = {
    'enemy_b1_1': [
        'voice_b1_1_allah_akbar.ogg',
        'voice_b1_1_hold_cossack.ogg',
        'voice_b1_1_yatagan.ogg'
    ]
};
let enemyVoiceAudio = null;
function playEnemyOggVoice(en, text) {
    try {
        const list = en && en.spriteKey ? ENEMY_VOICE_OGG[en.spriteKey] : null;
        if (!list || !list.length) return false;
        let file = null;
        if (text && text.includes('Аллах')) file = list[0];
        else if (text && text.includes('Тримайся')) file = list[1];
        else if (text && text.includes('Ятаган')) file = list[2];
        else file = list[Math.floor(Math.random() * list.length)];
        if (!file) return false;
        if (enemyVoiceAudio) {
            enemyVoiceAudio.pause();
            enemyVoiceAudio.currentTime = 0;
        }
        const aud = new Audio(file);
        aud.volume = 1.0;
        aud.playbackRate = 0.94;
        enemyVoiceAudio = aud;
        aud.play().catch(() => {});
        return true;
    } catch (e) {
        return false;
    }
}

function speakEnemyPhrase(en, text) {
    if (isMuted || !text) return;
    if (playEnemyOggVoice(en, text)) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const now = performance.now();
    if (now < enemyVoiceCooldown) return;
    enemyVoiceCooldown = now + 2600;
    try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const isRussian = /[ыэъё]/i.test(text) || ['enemy_unr_red', 'enemy_unr_white', 'enemy_b2_1', 'enemy_b2_2'].includes(en.spriteKey);
        const isPolish = ['enemy_unr_polish'].includes(en.spriteKey);
        utter.lang = isPolish ? 'pl-PL' : (isRussian ? 'ru-RU' : 'uk-UA');
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const langPrefix = utter.lang.slice(0, 2).toLowerCase();
        const maleHints = ['male', 'man', 'david', 'mark', 'dmitry', 'pavel', 'ivan', 'ostap', 'andriy', 'marek', 'piotr', 'tomasz', 'jacek', 'george', 'daniel', 'arthur', 'maxim', 'ruslan'];
        const femaleHints = ['female', 'woman', 'zira', 'helena', 'irina', 'svetlana', 'anna', 'maria', 'zosia', 'paulina', 'eva', 'nataliya', 'olga', 'milena'];
        const langVoices = voices.filter(v => (v.lang || '').toLowerCase().startsWith(langPrefix));
        const pool = langVoices.length ? langVoices : voices;
        const chosenMale =
            pool.find(v => maleHints.some(h => (v.name || '').toLowerCase().includes(h))) ||
            pool.find(v => !femaleHints.some(h => (v.name || '').toLowerCase().includes(h))) ||
            null;
        if (chosenMale) utter.voice = chosenMale;
        utter.rate = en.era === 2 ? 0.94 : 0.86;
        utter.pitch = en.era === 2 ? 0.42 : (en.spriteKey === 'enemy_b1_1' ? 0.48 : 0.52);
        utter.volume = 1.0;
        window.speechSynthesis.speak(utter);
    } catch (e) {}
}


// ==========================================
// ЗВУКИ ТА МЕЛОДІЇ ПІД КОЖНУ ЕПОХУ (ВИПРАВЛЕНО ШЛЯХИ + WEB AUDIO FALLBACK)
// ==========================================
const SFX_PATHS = {
    saber: 'saber.wav',
    pistol: 'pistol.wav',
    knife: 'knife.wav',
    crate_break: 'crate_break.wav',
    pickup: 'pickup.wav',
    jump: 'jump.wav',
    enemy_hit: 'enemy_hit.wav',
    enemy_die: 'enemy_die.wav',
    defeat: 'defeat.wav',
    vodka: 'vodka.wav'
};

const LEVEL_BGM = { 0: 'bgm_lvl1_cossack_sich.mp3', 1: 'bgm_lvl2_khmelnychchyna.mp3' };

const ERA_BGM = {
    0: 'bgm_lvl1_cossack_sich.mp3',
    1: 'bgm_modern.wav',
    2: 'bgm_future.wav'
};

const sfxPool = {};
for (const key in SFX_PATHS) {
    const audio = new Audio(SFX_PATHS[key]);
    audio.preload = 'metadata';
    audio.volume = 0.78;
    sfxPool[key] = audio;
}

let isMuted = false;
let bgmAudio = null;
let currentBgmSrc = '';
let currentEraForAudio = 0;
let audioUnlocked = false;
let audioCtx = null;

function ensureAudioUnlocked() {
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    if (!audioUnlocked) {
        audioUnlocked = true;
        if (!isMuted && bgmAudio && bgmAudio.paused) {
            bgmAudio.play().catch(() => {});
        }
    }
}

window.addEventListener('pointerdown', ensureAudioUnlocked, { passive: true });
window.addEventListener('keydown', ensureAudioUnlocked, { passive: true });

function playSynthFallback(key) {
    if (isMuted || !audioCtx) return;
    try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = key === 'pistol' ? 'sawtooth' : 'triangle';
        const freqs = { saber: 420, pistol: 150, knife: 760, crate_break: 190, pickup: 620, jump: 320, enemy_hit: 130, defeat: 165, vodka: 480 };
        osc.frequency.setValueAtTime(freqs[key] || 300, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.16);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
    } catch (e) {}
}

function playSfx(key) {
    if (isMuted) return;
    ensureAudioUnlocked();
    const base = sfxPool[key];
    if (!base) {
        playSynthFallback(key);
        return;
    }
    const shot = base.cloneNode();
    shot.volume = base.volume;
    shot.play().catch(() => playSynthFallback(key));
}

function playEraMusic(eraIdx, levelIdx = currentLevelIdx) {
    currentEraForAudio = eraIdx;
    const src = (LEVEL_BGM && LEVEL_BGM[levelIdx]) || ERA_BGM[eraIdx] || ERA_BGM[0];
    if (bgmAudio && currentBgmSrc === src) {
        if (!isMuted && bgmAudio.paused) bgmAudio.play().catch(() => {});
        return;
    }
    stopBgm();
    currentBgmSrc = src;
    bgmAudio = new Audio(src);
    bgmAudio.loop = true;
    bgmAudio.volume = 0.38;
    if (!isMuted) {
        bgmAudio.play().catch(() => {});
    }
}

function stopBgm() {
    if (bgmAudio) {
        bgmAudio.pause();
        bgmAudio.currentTime = 0;
        bgmAudio = null;
        currentBgmSrc = '';
    }
}

function toggleMute() {
    ensureAudioUnlocked();
    isMuted = !isMuted;
    const btn = document.getElementById('btn-mute');
    if (btn) btn.innerText = isMuted ? '🔇' : '🔊';
    if (isMuted) {
        if (bgmAudio) bgmAudio.pause();
    } else {
        if (bgmAudio) bgmAudio.play().catch(() => {});
        else playEraMusic(currentEraForAudio);
    }
}

// ==========================================
// КАТАЛОГ ВОРОГІВ ІЗ ІСТОРИЧНОЮ ДОВІДКОЮ (З'ЯВЛЯЄТЬСЯ 1 РАЗ ПРИ ПЕРШОМУ ЗНИЩЕННІ)
// ==========================================
const ERA_ENEMY_TYPES = {
    0: [
        {
            spriteKey: 'enemy_b1_2', fallbackKey: 'enemy_era0', label: 'Яничар-стрілець', hp: 2, vx: -1.15, flying: false,
            country: 'Османська імперія',
            weapon: 'Фітільний мушкет, ятаган та кинджал',
            lore: 'Елітна регулярна піхота Османської імперії. Яничари славилися влучною стрільбою з довгих рушниць та запеклим ближнім боєм.'
        },
        {
            spriteKey: 'enemy_b1_3', fallbackKey: 'enemy_era0', label: 'Ординець-нападник', hp: 2, vx: 2.2, flying: false,
            country: 'Кримське ханство / Ногайська орда',
            weapon: 'Складений лук, крива шабля та круглий щит',
            lore: 'Швидкий степовий воїн у ламелярному обладунку. Здійснював раптові набіги на українські землі та бився верхи і пішки.'
        },
        {
            spriteKey: 'enemy_b1_4', fallbackKey: 'enemy_era0', label: 'Крилатий гусар', hp: 3, vx: -2.0, flying: false,
            country: 'Річ Посполита',
            weapon: 'Довга піка-копія, шабля та кончар',
            lore: 'Важка ударна кавалерія Речі Посполитої в латах із характерними крилами за спиною, що створювали грізний шум під час атаки.'
        },
        {
            spriteKey: 'enemy_b1_5', fallbackKey: 'enemy_era0', label: 'Рейтар-пікінер', hp: 3, vx: 1.7, flying: false,
            country: 'Річ Посполита / Європейські найманці',
            weapon: 'Спис-піка, палаш та колісцевий пістоль',
            lore: 'Закований у сталеву кірасу та шолом-шишак найманий воїн, який тримав щільний стрій проти козацьких атак.'
        },
        {
            spriteKey: 'enemy_b1_6', fallbackKey: 'enemy_era0', label: 'Стрілець-бердишник', hp: 4, vx: -2.1, flying: false,
            country: 'Московське царство',
            weapon: 'Важкий бердиш (бойова сокира) та пищаль',
            lore: 'Служилий піхотинець Московського царства. Використовував довгий бердиш як для рубаючих ударів, так і як підставку для стрільби з пищалі.'
        },
        {
            spriteKey: 'enemy_b1_1', fallbackKey: 'enemy_era0', label: 'Яничар-ветеран', hp: 3, vx: 2.55, flying: false,
            country: 'Османська імперія',
            weapon: 'Кремнієва рушниця та бойовий ятаган',
            lore: 'Загартований у походах воїн султанської гвардії, озброєний важкою рушницею з порохівницею на поясі.'
        }
    ],
    1: [
        {
            spriteKey: 'enemy_b2_1', fallbackKey: 'enemy_era1', label: 'Окупант-автоматник', hp: 2, vx: 1.8, flying: false,
            country: 'Російська Федерація (ЗС РФ)',
            weapon: 'Автомат АК-74 / АК-12 та гранати',
            lore: 'Піхотинець окупаційних військ РФ, що вторглися на суверенну територію України.'
        },
        {
            spriteKey: 'enemy_b2_2', fallbackKey: 'enemy_era1', label: 'Штурмовик-найманець', hp: 3, vx: -2.1, flying: false,
            country: 'Російська Федерація (ПВК)',
            weapon: 'Штурмова гвинтівка та бронежилет',
            lore: 'Найманець російських штурмових підрозділів, який намагається прорвати українську оборону.'
        },
        {
            spriteKey: 'enemy_b2_3', fallbackKey: 'enemy_era1', label: 'Ворожий FPV-дрон', hp: 2, vx: 2.6, flying: true,
            country: 'Російська Федерація',
            weapon: 'Кумулятивний боєприпас на дроні-камікадзе',
            lore: 'Ударний безпілотник ворога, який атакує з повітря та потребує швидкої реакції.'
        },
        {
            spriteKey: 'enemy_b2_4', fallbackKey: 'enemy_era1', label: 'Десантник РФ', hp: 3, vx: -1.9, flying: false,
            country: 'Російська Федерація (ПДВ)',
            weapon: 'Автомат АКС-74 та підствольний гранатомет',
            lore: 'Вояк російських повітряно-десантних військ, розгромлених українськими силами під Гостомелем та на півдні.'
        },
        {
            spriteKey: 'enemy_b2_5', fallbackKey: 'enemy_era1', label: 'Гелікоптер Чорнобаївки', hp: 3, vx: 2.2, flying: true,
            country: 'Російська Федерація (ВКС РФ)',
            weapon: 'Некеровані ракети та авіаційна гармата',
            lore: 'Ударний гелікоптер окупантів, що став мішенню легендарної серії розгромів на аеродромі Чорнобаївка.'
        },
        {
            spriteKey: 'enemy_b2_6', fallbackKey: 'enemy_era1', label: 'Оператор ПТРК', hp: 4, vx: -1.7, flying: false,
            country: 'Російська Федерація',
            weapon: 'Протитанковий ракетний комплекс «Корнет»',
            lore: 'Розрахунок протитанкової зброї ворога, що прикриває позиції окупантів на висотах.'
        },
        {
            spriteKey: 'enemy_b2_7', fallbackKey: 'enemy_era1', label: 'Мутант-автоматник', hp: 3, vx: 2.0, flying: false,
            country: 'Російська Федерація',
            weapon: 'Автомат АК-74',
            lore: 'Агресивний мутант-піхотинець у касці з позначкою «Z», що суне вперед.'
        },
        {
            spriteKey: 'enemy_b2_8', fallbackKey: 'enemy_era1', label: 'Мутант-кулеметник', hp: 4, vx: -1.7, flying: false,
            country: 'Російська Федерація',
            weapon: 'Кулемет ПКМ зі стрічковим живленням',
            lore: 'Важкий мутант із кулеметною стрічкою, який тримає позицію щільним вогнем.'
        },
        {
            spriteKey: 'enemy_b2_9', fallbackKey: 'enemy_era1', label: 'Мутант-снайпер', hp: 2, vx: 1.5, flying: false,
            country: 'Російська Федерація',
            weapon: 'Снайперська гвинтівка з оптичним прицілом',
            lore: 'Замаскований у маскхалаті мутант-стрілець, небезпечний на дистанції.'
        },
        {
            spriteKey: 'enemy_b2_10', fallbackKey: 'enemy_era1', label: 'Мутант-щитовик', hp: 5, vx: -1.4, flying: false,
            country: 'Російська Федерація',
            weapon: 'Штурмовий щит та кийок',
            lore: 'Броньований мутант зі щитом, який намагається прорвати оборону.'
        },
        {
            spriteKey: 'enemy_b2_11', fallbackKey: 'enemy_era1', label: 'Мутант-гранатометник', hp: 3, vx: 1.8, flying: false,
            country: 'Російська Федерація',
            weapon: 'Ручний протитанковий гранатомет (РПГ)',
            lore: 'Мутант із гранатометом на плечі, що завдає потужних ударів.'
        },
        {
            spriteKey: 'enemy_b2_12', fallbackKey: 'enemy_era1', label: 'Десантник у береті', hp: 3, vx: -1.9, flying: false,
            country: 'Російська Федерація (ПДВ)',
            weapon: 'Автомат та скляна пляшка',
            lore: 'Десантник у блакитному береті й тільняшці з автоматом та пляшкою.'
        }
    ],
    2: [
        {
            spriteKey: 'enemy_b3_1', fallbackKey: 'enemy_era2', label: 'Бойовий дрон-порушник', hp: 2, vx: 2.2, flying: true,
            country: 'Безпілотна система повітряного простору',
            weapon: 'Імпульсний випромінювач',
            lore: 'Автономний дрон-порушник, якого перехоплює українська повітряна варта майбутнього.'
        },
        {
            spriteKey: 'enemy_b3_2', fallbackKey: 'enemy_era2', label: 'Дрон-перехоплювач', hp: 2, vx: -2.5, flying: true,
            country: 'Повітряний флот супротивника',
            weapon: 'Плазмовий розрядник',
            lore: 'Швидкісний повітряний перехоплювач, що патрулює висотні коридори.'
        },
        {
            spriteKey: 'enemy_b3_3', fallbackKey: 'enemy_era2', label: 'Кібер-диверсант', hp: 3, vx: 2.0, flying: false,
            country: 'Ворожий кібер-корпус',
            weapon: 'Електромагнітний карабін',
            lore: 'Броньований диверсант у екзоскелеті, що намагається проникнути на оборонні платформи.'
        },
        {
            spriteKey: 'enemy_b3_4', fallbackKey: 'enemy_era2', label: 'Робот-крокун', hp: 4, vx: -1.8, flying: false,
            country: 'Автоматизований бойовий комплекс',
            weapon: 'Спарені лазерні турелі',
            lore: 'Важка крокуюча машина з посиленою бронею на верхніх ярусах.'
        },
        {
            spriteKey: 'enemy_b3_5', fallbackKey: 'enemy_era2', label: 'Орбітальний зонд', hp: 3, vx: 2.4, flying: true,
            country: 'Орбитальна розвідка ворога',
            weapon: 'Іонний промінь',
            lore: 'Висотний розвідувально-ударний апарат, що маневрує над хмарами.'
        },
        {
            spriteKey: 'enemy_b3_6', fallbackKey: 'enemy_era2', label: 'Штурмовий бот', hp: 4, vx: -2.1, flying: false,
            country: 'Механізований загін',
            weapon: 'Імпульсна гармата та енергощит',
            lore: 'Важкий бойовий андроїд, який охороняє підступи до фінішного маяка.'
        }
    ]
};

const LEVELS = [
    // ================= БЛОК 1 (Рівні 1–4: Козацька доба) =================
    {
        era: 0,
        shortTitle: "1. ЗАПОРОЗЬКА СІЧ (1556)",
        desc: "Мала Хортиця, укріплення Байди та козацькі укріплення.",
        name: "РІВЕНЬ 1: ЗАПОРОЗЬКА СІЧ (1556)",
        historyTitle: "1556 РІК — ЗАСНУВАННЯ СІЧІ НА МАЛІЙ ХОРТИЦІ",
        historyText: "Козацькі укріплення стають форпостом свободи. Підіймайся вгору по драбинах і канатах, розбивай ящики та стережися пляшки горілки!",
        sky: ["#1e3c72", "#2a5298"],
        ground: "#3b5e2b",
        sceneType: "cossack_sich",
        flyingCar: false
    },
    {
        era: 0,
        shortTitle: "2. ХМЕЛЬНИЧЧИНА (1648)",
        desc: "Визвольна війна Б. Хмельницького та козацькі походи.",
        name: "РІВЕНЬ 2: ХМЕЛЬНИЧЧИНА (1648)",
        historyTitle: "1648 РІК — ВИЗВОЛЬНА ВІЙНА ПІД ПРОВОДОМ Б. ХМЕЛЬНИЦЬКОГО",
        historyText: "Підіймаються козацькі полки. Збирай ножі та пістолі, проходь багатоповерхові платформи й веди наступ.",
        sky: ["#ff7e5f", "#feb47b"],
        ground: "#4a5d23",
        sceneType: "cossack_steppe",
        bgKey: "khmelnychchyna_bg",
        flyingCar: false
    },
    {
        era: 0,
        shortTitle: "3. ДОБА МАЗЕПИ (1709)",
        desc: "Козацьке бароко, собори та боротьба за державність.",
        name: "РІВЕНЬ 3: ДОБА ГЕТЬМАНА МАЗЕПИ (1709)",
        historyTitle: "1709 РІК — ДОБА МАЗЕПИ ТА КОЗАЦЬКОГО БАРОКО",
        historyText: "Час розквіту культури й боротьби за незалежність Гетьманщини. Підіймайся драбинами й канатами та тримай стрій.",
        sky: ["#2c3e50", "#4ca1af"],
        ground: "#5c4033",
        sceneType: "cossack_baroque",
        flyingCar: false
    },
    {
        era: 0,
        shortTitle: "4. ХОЛОДНИЙ ЯР ТА УНР (1918)",
        desc: "Холодноярська республіка (1919–1922), брати Чучупаки та боротьба УНР.",
        name: "РІВЕНЬ 4: ХОЛОДНИЙ ЯР ТА УНР (1918)",
        historyTitle: "ХОЛОДНИЙ ЯР ТА УНР (1919–1922)",
        historyText: "Холодноярська республіка (1919–1922) у Черкащині діяла на землях УНР з центром у с. Мельники та осередком біля Мотронинського монастиря. Під проводом братів Чучупаків повстанці боролися проти окупантів і взаємодіяли з Армією УНР під час Першого Зимового походу (1920). Гасло — «Воля України — або смерть»; спадщину збережено у спогадах Ю. Горліса-Горського та нацпарку «Холодний Яр» (6833 га, 2022).",
        sky: ["#232526", "#414345"],
        ground: "#2e3b27",
        sceneType: "cossack_kholodnyi",
        flyingCar: false
    },

    // ================= БЛОК 2 (Рівні 5–8: Сучасність та Повномасштабна війна) =================
    {
        era: 1,
        shortTitle: "5. АТО ТА ООС (2014–2021)",
        desc: "Початок спротиву, блокпости та стійкість українських воїнів.",
        name: "РІВЕНЬ 5: АТО / ООС — СХІДНИЙ РУБІЖ",
        historyTitle: "АТО ТА ООС — ПЕРШІ РОКИ НЕЗЛАМНОСТІ",
        historyText: "Українські захисники тримають оборону проти окупантів на всіх висотах. Рухайся вперед і долай перешкоди.",
        sky: ["#37474f", "#78909c"],
        ground: "#4e5938",
        sceneType: "modern_ato",
        flyingCar: false
    },
    {
        era: 1,
        shortTitle: "6. ПОВНОМАСШТАБНА ВІЙНА (2022)",
        desc: "Оборона Києва й острова Зміїний, контрнаступи ЗСУ та затоплення крейсера «Москва».",
        name: "РІВЕНЬ 6: ПОВНОМАСШТАБНА ВІЙНА — ЗМІЇНИЙ ТА КРЕЙСЕР «МОСКВА»",
        historyTitle: "ПОВНОМАСШТАБНА ВІЙНА (2022) — ОСТРІВ ЗМІЇНИЙ ТА ЗАТОПЛЕННЯ КРЕЙСЕРА «МОСКВА»",
        historyText: "24 лютого 2022 року російський флагман крейсер «Москва» атакував острів Зміїний, де українські прикордонники та морпіхи дали легендарну відповідь ворожому кораблю. А вже 13–14 квітня 2022 року в районі острова Зміїний ВМС України вразили крейсер «Москва» двома крилатими ракетами РК-360МЦ «Нептун», після чого флагман Чорноморського флоту РФ пішов на дно!",
        sky: ["#263238", "#546e7a"],
        ground: "#3e4732",
        sceneType: "modern_war",
        thumbKey: "moskva_stamp",
        flyingCar: false
    },
    {
        era: 1,
        shortTitle: "7. ЛЕГЕНДАРНА ЧОРНОБАЇВКА (26:0)",
        desc: "Бермудський трикутник ворога — розгром окупантів на Херсонщині!",
        name: "РІВЕНЬ 7: ЛЕГЕНДАРНА ЧОРНОБАЇВКА (СЕРІЯ 26:0)",
        historyTitle: "ЧОРНОБАЇВКА — НЕЗЛАМНИЙ РУБІЖ ХЕРСОНЩИНИ",
        historyText: "Легендарний аеродром Чорнобаївка, де російські окупанти знову і знову зазнавали нищівного розгрому від ЗСУ!",
        sky: ["#1f1c2c", "#928dab"],
        ground: "#2e4033",
        sceneType: "chornobaivka",
        flyingCar: false
    },
    {
        era: 1,
        shortTitle: "8. ПІДРИВ КРИМСЬКОГО МОСТУ (08.10.2022)",
        desc: "Визначна операція ураження незаконної переправи окупантів.",
        name: "РІВЕНЬ 8: ПІДРИВ КРИМСЬКОГО МОСТУ — 08.10.2022",
        historyTitle: "08.10.2022 — ПІДРИВ КРИМСЬКОГО МОСТУ",
        historyText: "Точний удар по незаконній переправі ворога через Керченську протоку! Пройди палаючий міст до переможного прапора!",
        sky: ["#1a237e", "#0288d1"],
        ground: "#37474f",
        sceneType: "modern_bridge",
        flyingCar: false
    },

    // ================= БЛОК 3 (Рівні 9–12: Переможне Майбутнє з 4 новими фонами) =================
    {
        era: 2,
        shortTitle: "9. НІЧНИЙ НЕОНОВИЙ КИЇВ ПЕРЕМОГИ",
        desc: "Політ ВПРАВО над Дніпром. Перешкоди, лазер і дрони майбутнього.",
        name: "РІВЕНЬ 9: МАЙБУТНЄ — НІЧНИЙ НЕОНОВИЙ КИЇВ",
        historyTitle: "УКРАЇНА ПЕРЕМОГЛА — ЕРА ТЕХНОЛОГІЙ ТА СВОБОДИ",
        historyText: "Величний Київ майбутнього сяє тризубами та вишиванковими вогнями! Тримай курс ВПРАВО, оминай світлофори й знаки та збирай лазер.",
        sky: ["#0b132b", "#1c2541"],
        ground: "#1d3557",
        sceneType: "future_1",
        bgKey: "future_bg_1",
        flyingCar: true,
        flightDir: 1
    },
    {
        era: 2,
        shortTitle: "10. СВІТАНОК НАД ЗОЛОТОВЕРХИМ КИЄВОМ",
        desc: "Політ ВПРАВО над магістралями. Рівномірні вороги та бонус лазера.",
        name: "РІВЕНЬ 10: МАЙБУТНЄ — СВІТАНОК НАД ДНІПРОМ",
        historyTitle: "СВІТАНОК НОВОЇ ЕПОХИ ВІЛЬНОЇ УКРАЇНИ",
        historyText: "Золоті куполи Лаври поєднуються з футуристичними вежами над Дніпром. Тримай курс ВПРАВО в небі Перемоги!",
        sky: ["#ff7e5f", "#feb47b"],
        ground: "#2d6a4f",
        sceneType: "future_2",
        bgKey: "future_bg_2",
        flyingCar: true,
        flightDir: 1
    },
    {
        era: 2,
        shortTitle: "11. ВЕЧІРНІ ВОГНІ МЕГАПОЛІСУ",
        desc: "Політ ВЛІВО над мостами. Літаючі світлофори, знаки та лазер.",
        name: "РІВЕНЬ 11: МАЙБУТНЄ — ВЕЧІРНІЙ МЕГАПОЛІС",
        historyTitle: "НЕЗЛАМНА ДЕРЖАВА ВИСОКИХ ТЕХНОЛОГІЙ",
        historyText: "Багаторівневі естакади, сяючий Тризуб та щит Батьківщини-Матері оберігають мирне небо. Курс ВЛІВО!",
        sky: ["#162447", "#1f4068"],
        ground: "#1b4332",
        sceneType: "future_3",
        bgKey: "future_bg_3",
        flyingCar: true,
        flightDir: -1
    },
    {
        era: 2,
        shortTitle: "12. ФІНАЛ: ЕКО-СТОЛИЦЯ МАЙБУТНЬОГО",
        desc: "Фінальний політ ВЛІВО над зеленим містом. Лазер і вибухи ворогів!",
        name: "РІВЕНЬ 12: ФІНАЛ — КВІТУЧА УКРАЇНА МАЙБУТНЬОГО",
        historyTitle: "ФІНАЛ — КВІТУЧА ТА НЕПЕРЕМОЖНА УКРАЇНА",
        historyText: "Фінальний політ ВЛІВО над зеленим містом майбутнього під мирним небом вільної України!",
        sky: ["#091e3a", "#2f80ed"],
        ground: "#2d6a4f",
        sceneType: "future_4",
        bgKey: "future_bg_4",
        flyingCar: true,
        flightDir: -1
    },
    {
        era: 3,
        shortTitle: "13. Князь Святослав Хоробрий",
        desc: "Похід хороброго князя — «Іду на ви!». Бонусний рівень I.",
        name: "БОНУС 13: КНЯЗЬ СВЯТОСЛАВ ХОРОБРИЙ",
        historyTitle: "СВЯТОСЛАВ ХОРОБРИЙ (942–972)",
        historyText: "Князь-воїн Київської Русі, який розгромив Хозарський каганат та прославився честю: перед походом завжди попереджав ворогів «Іду на ви!».",
        sky: ["#1e3a5f", "#4a6fa5"],
        ground: "#2f4f2f",
        sceneType: "cossack_sich",
        bgKey: "bg_sich",
        bonusAfterMap: true
    },
    {
        era: 3,
        shortTitle: "14. Володимир Великий",
        desc: "Хрещення Русі та Золотий Тризуб. Бонусний рівень II.",
        name: "БОНУС 14: ВОЛОДИМИР ВЕЛИКИЙ",
        historyTitle: "ВОЛОДИМИР ВЕЛИКИЙ (960–1015)",
        historyText: "Великий князь Київський, який у 988 році охрестив Русь-Україну, об'єднав землі та карбував перші золоті й срібні монети зі своїм знаком — Тризубом.",
        sky: ["#0b3c5d", "#328cc1"],
        ground: "#2b580c",
        sceneType: "cossack_village",
        bgKey: "bg_village",
        bonusAfterMap: true
    },
    {
        era: 3,
        shortTitle: "15. Ярослав Мудрий",
        desc: "Золотий вік Києва та Руська Правда. Бонусний рівень III.",
        name: "БОНУС 15: ЯРОСЛАВ МУДРИЙ",
        historyTitle: "ЯРОСЛАВ МУДРИЙ (978–1054)",
        historyText: "Створив перший звід законів «Руська Правда», звів Софійський собор і заснував першу бібліотеку. За його правління Київ став однією з найвеличніших столиць Європи.",
        sky: ["#2c3e50", "#8e6e3e"],
        ground: "#3a5a40",
        sceneType: "cossack_sich",
        bgKey: "bg_sich",
        bonusAfterMap: true
    },
    {
        era: 3,
        shortTitle: "16. Король Данило Галицький",
        desc: "Лев України та корона Європи. Бонусний рівень IV.",
        name: "БОНУС 16: КОРОЛЬ ДАНИЛО ГАЛИЦЬКИЙ",
        historyTitle: "ДАНИЛО ГАЛИЦЬКИЙ (1201–1264)",
        historyText: "Перший король Русі-України, який заснував Львів і Холм, дав відсіч монгольській навалі та зміцнив західні рубежі держави.",
        sky: ["#142850", "#27496d"],
        ground: "#1b4332",
        sceneType: "cossack_village",
        bgKey: "bg_village",
        bonusAfterMap: true
    }
];

let activeEraTab = 0;

function selectEraTab(eraIdx) {
    activeEraTab = eraIdx;
    document.querySelectorAll('.era-tab').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.getAttribute('data-era'), 10) === eraIdx);
    });
    renderLevelsGrid();
}

function renderLevelsGrid() {
    const grid = document.getElementById('levels-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const bonusUnlocked = (typeof isBonusEraUnlocked === 'function') ? isBonusEraUnlocked() : false;
    const bonusTabBtn = document.getElementById('bonus-era-tab');
    if (bonusTabBtn) {
        if (bonusUnlocked) {
            bonusTabBtn.classList.remove('hidden');
            bonusTabBtn.style.display = '';
            bonusTabBtn.innerText = '👑 IV. Бонус: Князі Русі-України (13–16)';
        } else {
            bonusTabBtn.classList.add('hidden');
            bonusTabBtn.style.display = 'none';
            if (activeEraTab === 3) activeEraTab = 0;
        }
    }

    if (activeEraTab === 3 && !bonusUnlocked) {
        const doneCnt = (typeof loadCompletedLevels === 'function') ? loadCompletedLevels().length : 0;
        const mapCnt = (typeof getPlacedPuzzleCount === 'function') ? getPlacedPuzzleCount() : 0;
        const lockBox = document.createElement('div');
        lockBox.style.cssText = 'grid-column:1/-1;background:rgba(15,23,42,0.88);border:2px solid #facc15;border-radius:10px;padding:14px;text-align:center;color:#fef08a;font-weight:bold;';
        lockBox.innerText = `🔒 Епоха «Князі Русі-України» (4 бонусні рівні) відкриється після проходження всіх 12 рівнів і збору карти України!\nПройдено рівнів: ${doneCnt}/12 | Карта України: ${mapCnt}/12`;
        grid.appendChild(lockBox);
    }

    LEVELS.forEach((lvl, idx) => {
        if (lvl.era !== activeEraTab) return;
        const isLockedBonus = !!lvl.bonusAfterMap && !bonusUnlocked;
        const card = document.createElement('div');
        card.className = 'level-card' + (isLockedBonus ? ' locked-bonus' : '');
        card.onclick = () => {
            if (isLockedBonus) {
                const doneCnt = (typeof loadCompletedLevels === 'function') ? loadCompletedLevels().length : 0;
                const mapCnt = (typeof getPlacedPuzzleCount === 'function') ? getPlacedPuzzleCount() : 0;
                alert(`Щоб відкрити бонусний рівень, пройдіть усі 12 рівнів (${doneCnt}/12) та зберіть карту України (${mapCnt}/12).`);
                return;
            }
            startLevel(idx);
        };

        const cvs = document.createElement('canvas');
        cvs.className = 'level-thumb';
        cvs.width = 280;
        cvs.height = 140;
        drawLevelThumbnail(cvs, lvl);

        const info = document.createElement('div');
        info.className = 'level-info';

        const title = document.createElement('div');
        title.className = 'level-title';
        title.innerText = lvl.shortTitle;

        const desc = document.createElement('div');
        desc.className = 'level-desc';
        desc.innerText = lvl.desc;

        info.appendChild(title);
        info.appendChild(desc);
        card.appendChild(cvs);
        card.appendChild(info);
        grid.appendChild(card);
    });
}

function drawLevelThumbnail(cvs, lvl) {
    const tctx = cvs.getContext('2d');
    const w = cvs.width;
    const h = cvs.height;

    if (lvl.thumbKey && sprites[lvl.thumbKey] && sprites[lvl.thumbKey].loaded) {
        tctx.drawImage(sprites[lvl.thumbKey], 0, 0, w, h);
        return;
    }
    if (lvl.bgKey && sprites[lvl.bgKey] && sprites[lvl.bgKey].loaded) {
        tctx.drawImage(sprites[lvl.bgKey], 0, 0, w, h);
        return;
    }
    if (lvl.sceneType === 'modern_war') {
        if (bgSnakeVideo && bgSnakeVideo.ready && bgSnakeVideo.readyState >= 2) {
            tctx.drawImage(bgSnakeVideo, 0, 0, w, h);
            return;
        }
    }
    if (lvl.sceneType === 'modern_bridge') {
        if (bgBridgeVideo && bgBridgeVideo.ready && bgBridgeVideo.readyState >= 2) {
            tctx.drawImage(bgBridgeVideo, 0, 0, w, h);
            return;
        }
        if (sprites.bg_bridge && sprites.bg_bridge.loaded) {
            tctx.drawImage(sprites.bg_bridge, 0, 0, w, h);
            return;
        }
    }
    if (lvl.sceneType === 'cossack_sich') {
        if (bgSichVideo && bgSichVideo.ready && bgSichVideo.readyState >= 2) {
            tctx.drawImage(bgSichVideo, 0, 0, w, h);
            return;
        }
        if (sprites.bg_sich && sprites.bg_sich.loaded) {
            tctx.drawImage(sprites.bg_sich, 0, 0, w, h);
            return;
        }
    }
    if (!lvl.bgKey && lvl.sceneType !== 'modern_bridge' && lvl.sceneType !== 'modern_war' && lvl.sceneType !== 'cossack_sich') {
        if (bgVillageVideo && bgVillageVideo.ready && bgVillageVideo.readyState >= 2) {
            tctx.drawImage(bgVillageVideo, 0, 0, w, h);
            return;
        }
    }

    const grad = tctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, lvl.sky[0]);
    grad.addColorStop(1, lvl.sky[1]);
    tctx.fillStyle = grad;
    tctx.fillRect(0, 0, w, h);

    // Сонце / місяць / сяйво
    tctx.fillStyle = "rgba(255, 224, 102, 0.35)";
    tctx.beginPath();
    tctx.arc(w - 38, 18, 13, 0, Math.PI * 2);
    tctx.fill();

    // Силуети пагорбів або будівель
    tctx.fillStyle = "rgba(20, 28, 22, 0.45)";
    tctx.beginPath();
    tctx.moveTo(0, h - 14);
    tctx.lineTo(35, h - 32);
    tctx.lineTo(80, h - 22);
    tctx.lineTo(130, h - 38);
    tctx.lineTo(185, h - 24);
    tctx.lineTo(w, h - 30);
    tctx.lineTo(w, h - 14);
    tctx.closePath();
    tctx.fill();

    tctx.fillStyle = lvl.ground;
    tctx.fillRect(0, h - 14, w, 14);

    // Деталізовані іконки для рівнів без окремого фото-фону
    if (lvl.sceneType === 'cossack_steppe') {
        // Козацька чайка / курінь та схрещені шаблі
        tctx.fillStyle = "#5c3317";
        tctx.fillRect(24, h - 32, 34, 18);
        tctx.fillStyle = "#d4af37";
        tctx.beginPath();
        tctx.moveTo(20, h - 32); tctx.lineTo(41, h - 46); tctx.lineTo(62, h - 32);
        tctx.fill();
        tctx.strokeStyle = "#ffffff";
        tctx.lineWidth = 2.5;
        tctx.beginPath();
        tctx.moveTo(155, 44); tctx.lineTo(188, 14);
        tctx.moveTo(188, 44); tctx.lineTo(155, 14);
        tctx.stroke();
    } else if (lvl.sceneType === 'cossack_baroque') {
        // Козацький собор із золотими банями
        tctx.fillStyle = "#f5f5dc";
        tctx.fillRect(42, h - 38, 44, 24);
        tctx.fillStyle = "#ffd700";
        tctx.beginPath();
        tctx.arc(52, h - 41, 6, 0, Math.PI * 2);
        tctx.arc(64, h - 46, 8, 0, Math.PI * 2);
        tctx.arc(76, h - 41, 6, 0, Math.PI * 2);
        tctx.fill();
    } else if (lvl.sceneType === 'cossack_kholodnyi') {
        // Дерева Холодного Яру + синьо-жовтий стяг
        tctx.fillStyle = "#1b3b1a";
        for (let tx = 18; tx <= 90; tx += 22) {
            tctx.beginPath();
            tctx.moveTo(tx, h - 14); tctx.lineTo(tx + 10, h - 44); tctx.lineTo(tx + 20, h - 14);
            tctx.fill();
        }
        tctx.fillStyle = "#0057b7";
        tctx.fillRect(140, 16, 44, 12);
        tctx.fillStyle = "#ffd700";
        tctx.fillRect(140, 28, 44, 12);
    } else if (lvl.sceneType === 'chornobaivka') {
        tctx.fillStyle = "rgba(0,0,0,0.55)";
        tctx.fillRect(18, 18, 184, 26);
        tctx.strokeStyle = "#ffd700";
        tctx.strokeRect(18, 18, 184, 26);
        tctx.fillStyle = "#ffd700";
        tctx.font = "bold 14px Oswald, Arial";
        tctx.fillText("ЧОРНОБАЇВКА • 26:0", 42, 36);
    } else {
        // Блокпост / прапор України для сучасності
        tctx.fillStyle = "#37474f";
        tctx.fillRect(26, h - 26, 46, 12);
        tctx.fillStyle = "#0057b7";
        tctx.fillRect(142, 16, 44, 12);
        tctx.fillStyle = "#ffd700";
        tctx.fillRect(142, 28, 44, 12);
    }
}

let currentLevelIdx = 0;
let gameRunning = false;
let cameraX = 0;
let cameraY = 0;
const GRAVITY = 0.65;

// Збільшений розмір світу: довжина 3400px та 4 поверхи вгору!
const LEVEL_WIDTH = 7600;
const LEVEL_FINISH_X = LEVEL_WIDTH - 240;

const BASE_PLAYER_W = 78;
const BASE_PLAYER_H = 132;
const MAX_SCALE = 1.48;

// Нижня земля світу (висока сцена, щоб камера рухалася по X і по Y вгору на 4 поверхи)
function getGroundY() {
    return Math.max(canvas.height + 680, 1420);
}

let player = {};
let platforms = [];
let crates = [];
let barrels = [];
let ladders = [];
let ropes = [];
let enemies = [];
let items = [];
let projectiles = [];
let enemyBullets = [];
let particles = [];
let futureObstacles = [];
let futureExplosions = [];
let laserTimer = 0;
let trafficRedPauseTimer = 0; // 3 сек червоного світла = 180 кадрів
let trafficCycleTimer = 0;
let trafficLightState = 'green'; // 'green' | 'yellow' | 'red'
const ERA3_LEVEL_WIDTH = 8600;
let era3LevelTimer = 0;

const keys = { left: false, right: false, up: false, down: false, boost: false, jumpHeld: false };

function setPlayerScale(newScale) {
    const clamped = Math.min(MAX_SCALE, Math.max(1.0, newScale));
    const oldH = player.h;
    player.scale = clamped;
    player.w = Math.round(BASE_PLAYER_W * clamped);
    player.h = Math.round(BASE_PLAYER_H * clamped);
    if (!player.flyingCar) {
        player.y -= (player.h - oldH);
    }
}

function resetPlayerToBaseSize() {
    const groundY = getGroundY();
    player.scale = 1.0;
    player.kills = 0;
    player.w = BASE_PLAYER_W;
    player.h = BASE_PLAYER_H;
    if (!player.flyingCar) {
        player.y = groundY - player.h;
    }
}

const seenEnemyTypes = new Set();

function showEnemyLoreOnce(en) {
    const typeId = `${en.era}_${en.label}`;
    if (seenEnemyTypes.has(typeId)) return;
    seenEnemyTypes.add(typeId);

    const modal = document.getElementById('enemy-lore-modal');
    if (!modal) return;

    const spr = sprites[en.spriteKey] && sprites[en.spriteKey].loaded ? sprites[en.spriteKey] : sprites[en.fallbackKey];
    const imgEl = document.getElementById('enemy-lore-img');
    if (imgEl) imgEl.src = spr ? spr.src : '';

    document.getElementById('enemy-lore-name').innerText = en.label || 'Ворожий воїн';
    document.getElementById('enemy-lore-country').innerText = `🏴 Держава / Військо: ${en.country || 'Супротивник'}`;
    document.getElementById('enemy-lore-weapon').innerText = `⚔️ Озброєння: ${en.weapon || 'Холодна та вогнепальна зброя'}`;
    document.getElementById('enemy-lore-desc').innerText = en.lore || '';

    keys.left = false;
    keys.right = false;
    keys.up = false;
    keys.down = false;
    gameRunning = false;
    modal.classList.remove('hidden');
}

function closeEnemyLore() {
    const modal = document.getElementById('enemy-lore-modal');
    if (modal) modal.classList.add('hidden');
    if (!document.getElementById('end-modal').classList.contains('hidden')) return;
    gameRunning = true;
    requestAnimationFrame(gameLoop);
}

function onEnemyDefeated(en) {
    player.kills++;
    const totalEnemies = Math.max(1, enemies.length);
    const progress = Math.min(1, player.kills / totalEnemies);
    const targetScale = 1.0 + progress * (MAX_SCALE - 1.0);
    setPlayerScale(targetScale);
    spawnParticles(en.x + en.w / 2, en.y + en.h / 2, "#32cd32", 20);
    updateHUD();
    showEnemyLoreOnce(en);
}

const COSSACK_PLAT_CATALOG = [
    { key: 'cossack_plat_wide_1', natW: 3528, natH: 988, walkRatio: 0.2810 },
    { key: 'cossack_plat_wide_2', natW: 3583, natH: 813, walkRatio: 0.3231 },
    { key: 'cossack_plat_wide_3', natW: 1460, natH: 371, walkRatio: 0.3854 },
    { key: 'cossack_plat_wide_4', natW: 1493, natH: 330, walkRatio: 0.3879 },
    { key: 'cossack_plat_isl_1',  natW: 1226, natH: 510, walkRatio: 0.3588 },
    { key: 'cossack_plat_isl_2',  natW: 1220, natH: 441, walkRatio: 0.3356 },
    { key: 'cossack_plat_isl_3',  natW: 1201, natH: 436, walkRatio: 0.3028 },
    { key: 'cossack_plat_isl_4',  natW: 1288, natH: 457, walkRatio: 0.3195 }
];

// Рівномірне збільшення розмірів платформ першої епохи
const MODERN_PLAT_CATALOG = [
    { key: 'modern_plat_1', natW: 281, natH: 95, walkRatio: 0.6105 },
    { key: 'modern_plat_2', natW: 539, natH: 186, walkRatio: 0.3441 },
    { key: 'modern_plat_3', natW: 424, natH: 192, walkRatio: 0.3438 },
    { key: 'modern_plat_4', natW: 375, natH: 142, walkRatio: 0.2887 }
];

// Рівномірне збільшення розмірів платформ першої епохи

const UNR_ENEMY_TYPES = [
    { key: 'enemy_unr_red',    label: 'Червона армія' },
    { key: 'enemy_unr_cheka',  label: 'ЧК' },
    { key: 'enemy_unr_white',  label: 'Біла армія Денікіна' },
    { key: 'enemy_unr_polish', label: 'Польські війська' }
];
function getUnrEnemySprite(enemyIndex, animTimer) {
    const t = UNR_ENEMY_TYPES[enemyIndex % UNR_ENEMY_TYPES.length];
    const frame = Math.floor((animTimer || 0) / 8) % 6;
    const spr = sprites[`${t.key}_walk_${frame}`] || sprites[t.key];
    return (spr && (spr.loaded || (spr.complete && spr.naturalWidth > 0))) ? { spr, label: t.label } : null;
}

const PLATFORM_SCALE = 2.15;

function buildLevelPlatforms(lvl, groundY) {
    if (lvl.flyingCar) return [];
    const scale = (lvl.era === 0) ? PLATFORM_SCALE : 1.15;

    // ЕПОХА 2 (Сучасність, війна, АТО): платформи з розбитого мосту та дороги без перетинів.
    // Колайдер (plat.y) проходить рівно по середині дороги по білій розмітці (walkRatio).
    if (lvl.era === 1) {
        const modernLayout = [
            // 1-й ярус (groundY - 190): рівномірно аж до прапора (x=7360)
            { specIdx: 0, x: 260,  roadY: groundY - 190, w: 360 },
            { specIdx: 2, x: 1460, roadY: groundY - 190, w: 410 },
            { specIdx: 1, x: 2740, roadY: groundY - 190, w: 480 },
            { specIdx: 3, x: 4060, roadY: groundY - 190, w: 420 },
            { specIdx: 0, x: 5340, roadY: groundY - 190, w: 380 },
            { specIdx: 2, x: 6480, roadY: groundY - 190, w: 410 },

            // 2-й ярус (groundY - 465)
            { specIdx: 2, x: 860,  roadY: groundY - 465, w: 400 },
            { specIdx: 1, x: 2120, roadY: groundY - 465, w: 470, moveAxis: 'x', moveRange: 80, moveSpeed: 1.2 },
            { specIdx: 3, x: 3440, roadY: groundY - 465, w: 420 },
            { specIdx: 0, x: 4740, roadY: groundY - 465, w: 380, moveAxis: 'y', moveRange: 25, moveSpeed: 1.15 },
            { specIdx: 1, x: 5980, roadY: groundY - 465, w: 440 },

            // 3-й ярус (groundY - 740)
            { specIdx: 0, x: 1460, roadY: groundY - 740, w: 390 },
            { specIdx: 2, x: 2880, roadY: groundY - 740, w: 420 },
            { specIdx: 1, x: 4320, roadY: groundY - 740, w: 470 },
            { specIdx: 3, x: 5720, roadY: groundY - 740, w: 420 },

            // 4-й ярус (groundY - 1015)
            { specIdx: 1, x: 2140, roadY: groundY - 1015, w: 470 },
            { specIdx: 2, x: 3780, roadY: groundY - 1015, w: 430 },
            { specIdx: 0, x: 5280, roadY: groundY - 1015, w: 400 }
        ];

        return modernLayout.map((item, idx) => {
            const sp = MODERN_PLAT_CATALOG[item.specIdx];
            const scaledW = Math.round(item.w * scale);
            const drawH = Math.round(scaledW * (sp.natH / sp.natW));
            const walkOffset = Math.round(drawH * sp.walkRatio);
            return {
                x: item.x,
                baseX: item.x,
                y: item.roadY,          // Колайдер рівно по білій розмітці посередині дороги
                baseY: item.roadY,
                w: scaledW,
                h: 20,
                spriteKey: sp.key,
                walkOffset: walkOffset,
                drawTop: item.roadY - walkOffset,
                drawH: drawH,
                moveAxis: item.moveAxis || null,
                moveRange: item.moveRange || 0,
                moveSpeed: item.moveSpeed || 0,
                movePhase: idx * 1.1,
                dx: 0,
                dy: 0
            };
        });
    }

    if (lvl.era !== 0) {
        const rawPlats = [
            // 1-й поверх (1 стрибок)
            { x: 320,  y: groundY - 155, w: 280, h: 18 },
            { x: 920,  y: groundY - 155, w: 300, h: 18 },
            { x: 1580, y: groundY - 155, w: 290, h: 18 },
            { x: 2240, y: groundY - 155, w: 310, h: 18 },
            { x: 2920, y: groundY - 155, w: 320, h: 18 },
            { x: 3520, y: groundY - 155, w: 280, h: 18 },
            // 2-й поверх (2 стрибки)
            { x: 560,  y: groundY - 325, w: 300, h: 18 },
            { x: 1260, y: groundY - 325, w: 320, h: 18 },
            { x: 1960, y: groundY - 325, w: 300, h: 18 },
            { x: 2640, y: groundY - 325, w: 320, h: 18 },
            { x: 3280, y: groundY - 325, w: 300, h: 18 },
            // 3-й поверх (канат / підйом)
            { x: 820,  y: groundY - 505, w: 320, h: 18 },
            { x: 1680, y: groundY - 505, w: 340, h: 18 },
            { x: 2480, y: groundY - 505, w: 320, h: 18 },
            { x: 3120, y: groundY - 505, w: 320, h: 18 },
            // 4-й поверх
            { x: 1160, y: groundY - 685, w: 360, h: 18 },
            { x: 2140, y: groundY - 685, w: 420, h: 18 },
            { x: 2960, y: groundY - 685, w: 380, h: 18 }
        ];
        return rawPlats.map(p => ({
            x: p.x, y: p.y, w: Math.round(p.w * scale), h: p.h
        }));
    }

    // ЕПОХА 1: Велика дистанція між островами без жодного накладання по X чи Y (ширший рівень 7600px).
    const layout = [
        // 1-й ярус (groundY - 210)
        { specIdx: 4, x: 220,  pathY: groundY - 210, w: 250 },
        { specIdx: 0, x: 1280, pathY: groundY - 210, w: 280 },
        { specIdx: 5, x: 2980, pathY: groundY - 210, w: 250 },
        { specIdx: 1, x: 4120, pathY: groundY - 210, w: 280 },
        { specIdx: 6, x: 5860, pathY: groundY - 210, w: 250 },

        // 2-й ярус (groundY - 520): рівномірно аж до прапора
        { specIdx: 6, x: 860,  pathY: groundY - 520, w: 255, moveAxis: 'x', moveRange: 80, moveSpeed: 1.3 },
        { specIdx: 1, x: 2160, pathY: groundY - 520, w: 275 },
        { specIdx: 7, x: 3560, pathY: groundY - 520, w: 255, moveAxis: 'y', moveRange: 25, moveSpeed: 1.2 },
        { specIdx: 3, x: 4980, pathY: groundY - 520, w: 275, moveAxis: 'x', moveRange: 80, moveSpeed: 1.35 },
        { specIdx: 1, x: 6320, pathY: groundY - 520, w: 275 },

        // 3-й ярус (groundY - 830)
        { specIdx: 2, x: 1480, pathY: groundY - 830, w: 275 },
        { specIdx: 5, x: 3080, pathY: groundY - 830, w: 255 },
        { specIdx: 0, x: 4680, pathY: groundY - 830, w: 280 },
        { specIdx: 2, x: 6080, pathY: groundY - 830, w: 270 },

        // 4-й ярус (groundY - 1140)
        { specIdx: 3, x: 2180, pathY: groundY - 1140, w: 285 },
        { specIdx: 0, x: 4160, pathY: groundY - 1140, w: 290 },
        { specIdx: 3, x: 5720, pathY: groundY - 1140, w: 280 }
    ];

    return layout.map((item, idx) => {
        const sp = COSSACK_PLAT_CATALOG[item.specIdx];
        const wideBoost = (sp.key === 'cossack_plat_wide_1' || sp.key === 'cossack_plat_wide_2') ? 1.75 : 1.0;
        const scaledW = Math.round(item.w * scale * wideBoost);
        const drawH = Math.round(scaledW * (sp.natH / sp.natW));
        const walkOffset = Math.round(drawH * sp.walkRatio);
        return {
            x: item.x,
            baseX: item.x,
            y: item.pathY,          // Колайдер проходить рівно по стежці платформи
            baseY: item.pathY,
            w: scaledW,
            h: 20,
            cossackSpriteKey: sp.key,
            walkOffset: walkOffset,
            drawTop: item.pathY - walkOffset,
            drawH: drawH,
            moveAxis: item.moveAxis || null,
            moveRange: item.moveRange || 0,
            moveSpeed: item.moveSpeed || 0,
            movePhase: idx * 1.1,
            dx: 0,
            dy: 0
        };
    });
}

function buildSixEnemiesForLevel(lvl, groundY, levelPlatforms) {
    const UNR_POOL = [
        {
            spriteKey: 'enemy_unr_red', fallbackKey: 'enemy_unr_red', label: 'Більшовицька Червона армія', hp: 3, vx: -1.9, flying: false,
            country: 'РСФРР (більшовики)',
            weapon: 'Гвинтівка Мосіна зі штиком',
            lore: 'Регулярні частини Червоної армії — головний противник Армії УНР та повстанців Холодного Яру.'
        },
        {
            spriteKey: 'enemy_unr_cheka', fallbackKey: 'enemy_unr_cheka', label: 'ЧК (чекісти)', hp: 3, vx: 2.1, flying: false,
            country: 'ВЧК (радянські каральні органи)',
            weapon: 'Пістолет-кулемет / карабін',
            lore: 'Радянські каральні загони, які переслідували повстанців Холодного Яру та підпілля УНР.'
        },
        {
            spriteKey: 'enemy_unr_white', fallbackKey: 'enemy_unr_white', label: 'Біла армія Денікіна', hp: 3, vx: -1.8, flying: false,
            country: 'ЗСПР (білогвардійці)',
            weapon: 'Гвинтівка зі штиком',
            lore: 'Добровольча армія генерала Денікіна, що вела бойові дії проти українських сил.'
        },
        {
            spriteKey: 'enemy_unr_polish', fallbackKey: 'enemy_unr_polish', label: 'Польські війська', hp: 3, vx: 2.0, flying: false,
            country: 'Польська Республіка (1918–1919)',
            weapon: 'Карабін зі штиком',
            lore: 'Противник УНР та ЗУНР у польсько-українській війні 1918–1919 років; у 1920 році УНР уклала союз із Польщею.'
        }
    ];
    const pool = (currentLevelIdx === 3) ? UNR_POOL : (ERA_ENEMY_TYPES[lvl.era] || ERA_ENEMY_TYPES[0]);
    if (lvl.flyingCar) {
        const skyHeights = [140, 260, 380, 200, 440, 170, 320, 460, 230, 350];
        const skyX = [600, 950, 1300, 1650, 2000, 2350, 2700, 3050, 3300, 3520];
        return skyX.map((sx, i) => {
            const template = pool[i % pool.length];
            const ew = 104, eh = 90;
            const topY = Math.max(80, groundY - skyHeights[i % skyHeights.length] - eh);
            return {
                x: sx,
                y: topY,
                baseY: topY,
                w: ew,
                h: eh,
                vx: Math.abs(template.vx || 2.2),
                vy: 0,
                startX: Math.max(300, sx - 120),
                range: 240,
                supportY: groundY,
                platIdx: null,
                hp: template.hp,
                era: lvl.era,
                spriteKey: 'future_enemy',
                fallbackKey: 'enemy_era2',
                label: template.label,
                country: template.country,
                weapon: template.weapon,
                lore: template.lore,
                flying: true,
                defeated: false,
                animPhase: i * 1.15
            };
        });
    }
    const placements = (lvl.era === 0 && currentLevelIdx === 0) ? [
        { platIdx: null, x: 634,  range: 180 }, // Земля
        { platIdx: 0,    x: 403,  range: 220 }, // Нижня платформа 1
        { platIdx: 1,    x: 1025,  range: 320 }, // Нижня платформа 2
        { platIdx: null, x: 1513, range: 180 }, // Земля
        { platIdx: 2,    x: 1781, range: 240 }, // Нижня платформа 3
        { platIdx: 4,    x: 2416, range: 340 }, // Нижня платформа 4
        { platIdx: null, x: 2904, range: 190 }, // Земля
        { platIdx: 5,    x: 3172, range: 230 }, // Нижня платформа 5
        { platIdx: 6,    x: 3770, range: 340 }, // Нижня платформа 6
        { platIdx: null, x: 4246, range: 180 }  // Земля перед фінішем
    ] : [
        { platIdx: null, x: 683,  range: 200 }, // Земля (groundY)
        { platIdx: 1,    x: 1122,  range: 180 }, // Платформа 1-го поверху
        { platIdx: null, x: 1806, range: 220 }, // Земля (центр)
        { platIdx: 9,    x: 1635, range: 190 }, // Платформа 2-го поверху
        { platIdx: 15,   x: 2245, range: 200 }, // Платформа 3-го поверху
        { platIdx: null, x: 2867, range: 230 }, // Земля (далі)
        { platIdx: 20,   x: 2879, range: 210 }, // Платформа 4-го поверху
        { platIdx: 5,    x: 3465, range: 180 }, // Платформа 1-го поверху
        { platIdx: 17,   x: 3806, range: 190 }, // Платформа 3-го поверху
        { platIdx: null, x: 4294, range: 220 }  // Земля перед фінішем
    ];

    return placements.map((pl, i) => {
        const template = pool[i % pool.length];
        const ew = Math.round((template.flying ? 86 : 82) * 1.2);
        const eh = Math.round((template.flying ? 74 : 130) * 1.2);

        let minBoundX = 200;
        let maxBoundX = LEVEL_WIDTH - 240;
        let supportY = groundY;

        if (pl.platIdx !== null && levelPlatforms && levelPlatforms[pl.platIdx]) {
            const p = levelPlatforms[pl.platIdx];
            supportY = p.y;
            minBoundX = p.x + 12;
            maxBoundX = Math.max(minBoundX + 40, p.x + p.w - ew - 12);
        } else {
            minBoundX = Math.max(220, pl.x - 80);
            maxBoundX = Math.min(LEVEL_WIDTH - 260, pl.x + pl.range);
        }

        const clampedStartX = Math.max(minBoundX, Math.min(maxBoundX - 20, pl.x - 40));
        const span = Math.max(20, maxBoundX - clampedStartX);
        const startX0 = clampedStartX + Math.min(span * 0.35, 30);

        const footY = template.flying ? (supportY - 26) : supportY;
        const topY = footY - eh;

        return {
            x: startX0,
            y: topY,
            baseY: topY,
            w: ew,
            h: eh,
            vx: template.vx,
            vy: 0,
            startX: clampedStartX,
            range: span,
            supportY: supportY,
            platIdx: pl.platIdx,
            hp: template.hp,
            era: lvl.era,
            spriteKey: template.spriteKey,
            fallbackKey: template.fallbackKey,
            label: template.label,
            country: template.country,
            weapon: template.weapon,
            lore: template.lore,
            flying: template.flying,
            defeated: false,
            animPhase: i * 1.15
        };
    });
}

function initLevel(levelIdx) {
    currentLevelIdx = levelIdx;
    const lvl = LEVELS[levelIdx];
    const groundY = getGroundY();

    const isLeftFlight = !!lvl.flyingCar;
    const activeWorldW = isLeftFlight ? ERA3_LEVEL_WIDTH : LEVEL_WIDTH;
    const flightDir = (lvl.flightDir === 1) ? 1 : -1;
    laserTimer = 0;
    era3LevelTimer = 0;
    trafficRedPauseTimer = 0;
    trafficCycleTimer = 0;
    trafficLightState = 'green';
    futureExplosions = [];
    futureObstacles = [];
    player = {
        name: "ГЕРОЙ",
        x: isLeftFlight ? (flightDir === 1 ? 220 : activeWorldW - 240) : 110,
        y: isLeftFlight ? groundY - 240 : groundY - BASE_PLAYER_H,
        w: BASE_PLAYER_W,
        h: BASE_PLAYER_H,
        scale: 1.0,
        kills: 0,
        vx: 0,
        vy: 0,
        speed: isLeftFlight ? 7.2 : 5.8,
        jumpForce: -16.2,
        jumpsLeft: 2,
        facing: isLeftFlight ? (flightDir === 1 ? 1 : -1) : 1,
        hp: 4,
        maxHp: 5,
        coins: (typeof player === 'object' && player && typeof player.coins === 'number') ? player.coins : 0,
        knives: 4,
        pistolAmmo: isLeftFlight ? 8 : 3,
        attackTimer: 0,
        attackDuration: 42,
        walkAnimTimer: 0,
        invulnTimer: 0,
        drunkTimer: 0,
        onClimbable: false,
        flyingCar: isLeftFlight,
        flightDir: flightDir,
        boostTimer: 0
    };

    const initViewW = canvas.width / 0.86;
    const initMaxCamX = Math.max(0, activeWorldW - initViewW);
    cameraX = isLeftFlight
        ? Math.max(0, Math.min(initMaxCamX, player.x + player.w / 2 - initViewW * (flightDir === 1 ? 0.32 : 0.68)))
        : 0;
    cameraY = isLeftFlight ? 0 : Math.max(0, player.y - canvas.height * 0.65);
    projectiles = [];
    enemyBullets = [];
    particles = [];

    platforms = buildLevelPlatforms(lvl, groundY);

    const isLvl1OnlyBottom = (lvl.era === 0 && levelIdx === 0);

    ladders = (lvl.flyingCar) ? [] : (lvl.era === 0 ? [
        { x: 560,  y: groundY - 475, w: 54, h: 475 },
        { x: 1580, y: groundY - 475, w: 54, h: 475 },
        { x: 2100, y: groundY - 825, w: 54, h: 825 },
        { x: 2940, y: groundY - 475, w: 54, h: 475 },
        { x: 3180, y: groundY - 825, w: 54, h: 825 }
    ] : [
        { x: 580,  y: groundY - 475, w: 54, h: 475 },
        { x: 1620, y: groundY - 475, w: 54, h: 475 },
        { x: 2140, y: groundY - 825, w: 54, h: 825 },
        { x: 2980, y: groundY - 475, w: 54, h: 475 }
    ]);

    ropes = (lvl.flyingCar) ? [] : (lvl.era === 0 ? [
        { x: 960,  y: groundY - 825, h: 825 },
        { x: 1280, y: groundY - 825, h: 825 },
        { x: 2480, y: groundY - 825, h: 825 },
        { x: 3340, y: groundY - 475, h: 475 }
    ] : [
        { x: 980,  y: groundY - 825, h: 825 },
        { x: 1320, y: groundY - 825, h: 825 },
        { x: 2540, y: groundY - 825, h: 825 }
    ]);
    // Прив'язуємо драбини й канати рівно до верхньої трави/покриття платформ (не вище!) і перед платформою
    for (let lad of ladders) {
        const topPlat = platforms.find(p => lad.x + lad.w * 0.5 >= p.x && lad.x + lad.w * 0.5 <= p.x + p.w && p.y < groundY - 80);
        if (topPlat) {
            lad.y = topPlat.y + 8; // кінець рівно на початку трави платформи
            lad.h = Math.max(120, groundY - lad.y);
        } else {
            lad.y = Math.min(lad.y, groundY - lad.h);
            lad.h = Math.min(lad.h, groundY - lad.y);
        }
    }
    for (let rp of ropes) {
        const anchorPlat = platforms.find(p => rp.x >= p.x && rp.x <= p.x + p.w && p.y < groundY - 120);
        const topY = anchorPlat ? (anchorPlat.y + 8) : Math.max(60, groundY - 620);
        rp.y = topY;
        rp.h = Math.max(160, groundY - topY - 10);
    }

    hempBushes = lvl.flyingCar ? [] : [
        { x: 1180, y: groundY - 110, w: 108, h: 108, taken: false }
    ];
    hempBuffTimer = 0;
    crates = lvl.flyingCar ? [] : (isLvl1OnlyBottom ? [
        { x: 220,  y: groundY - 58, w: 58, h: 58, hits: 0, maxHits: 2, reward: 'pistol', broken: false, vx: 0, vy: 0, hitCooldown: 0 },
        { x: platforms[1].x + 90, y: platforms[1].y - 58, w: 58, h: 58, hits: 0, maxHits: 2, reward: 'heart',  broken: false, vx: 0, vy: 0, hitCooldown: 0 },
        { x: platforms[3].x + 110, y: platforms[3].y - 58, w: 58, h: 58, hits: 0, maxHits: 2, reward: 'pistol', broken: false, vx: 0, vy: 0, hitCooldown: 0 }
    ] : [
        { x: 270,  y: groundY - 58,  w: 58, h: 58, hits: 0, maxHits: 2, reward: 'pistol', broken: false, vx: 0, vy: 0, hitCooldown: 0 },
        { x: 1380, y: (lvl.era === 0 ? groundY - 453 : groundY - 388), w: 58, h: 58, hits: 0, maxHits: 2, reward: 'heart',  broken: false, vx: 0, vy: 0, hitCooldown: 0 },
        { x: 2360, y: (lvl.era === 0 ? groundY - 878 : groundY - 718), w: 58, h: 58, hits: 0, maxHits: 2, reward: 'pistol', broken: false, vx: 0, vy: 0, hitCooldown: 0 }
    ]);

    barrels = lvl.flyingCar ? [] : [
        { x: 460,  y: groundY - 52, w: 52, h: 52, vx: 0, vy: 0, angle: 0, minX: 460,  maxX: 460,  chopped: false, hitCooldown: 0 },
        { x: 1340, y: groundY - 52, w: 52, h: 52, vx: 0, vy: 0, angle: 0, minX: 1340, maxX: 1340, chopped: false, hitCooldown: 0 },
        { x: 2320, y: groundY - 52, w: 52, h: 52, vx: 0, vy: 0, angle: 0, minX: 2320, maxX: 2320, chopped: false, hitCooldown: 0 }
    ];

    if (lvl.flyingCar) {
        const era3Count = 7;
        enemies = [];
        for (let i = 0; i < era3Count; i++) {
            const frac = (i + 1) / (era3Count + 1);
            const ex = Math.round(900 + frac * (ERA3_LEVEL_WIDTH - 1800));
            const ey = groundY - (220 + ((i * 97) % 340));
            enemies.push({
                id: i + 1,
                era: 2,
                label: 'Дрон-перехоплювач',
                spriteKey: 'future_enemy',
                fallbackKey: 'future_enemy',
                x: ex,
                y: ey,
                baseY: ey,
                w: 76,
                h: 64,
                vx: (flightDir === 1 ? -1.4 : 1.4),
                vy: 0,
                hp: 2,
                maxHp: 2,
                damage: 1,
                defeated: false,
                animPhase: i * 1.1,
                minX: Math.max(400, ex - 260),
                maxX: Math.min(ERA3_LEVEL_WIDTH - 400, ex + 260)
            });
        }
        const signTypes = ['stop', 'yield', 'no_entry', 'speed'];
        futureObstacles = [];
        for (let i = 0; i < 14; i++) {
            const ox = Math.round(750 + (i / 14) * (ERA3_LEVEL_WIDTH - 1500));
            const oy = groundY - (160 + ((i * 131) % 410));
            const isLight = (i % 3 === 0);
            futureObstacles.push({
                kind: isLight ? 'traffic_light' : 'road_sign',
                signType: signTypes[i % signTypes.length],
                x: ox,
                y: oy,
                baseY: oy,
                w: isLight ? 44 : 52,
                h: isLight ? 86 : 52,
                phase: i * 0.85,
                hitCooldown: 0,
                triggeredPause: false
            });
        }
    } else {
        enemies = buildSixEnemiesForLevel(lvl, groundY, platforms);
    }

    // Бонуси + 1 ПЛЯШКА ГОРІЛКИ НА КОЖНОМУ РІВНІ (на 1-му рівні прив'язані до стежок нижніх платформ)
    items = lvl.flyingCar ? [
        { x: 3450, y: groundY - 240, type: 'coin',    vx: 0, vy: 0, collected: false },
        { x: 3150, y: groundY - 340, type: 'heart',   vx: 0, vy: 0, collected: false },
        { x: 2850, y: groundY - 190, type: 'pistol',  vx: 0, vy: 0, collected: false },
        { x: 2550, y: groundY - 310, type: 'coin',    vx: 0, vy: 0, collected: false },
        { x: 2250, y: groundY - 220, type: 'heart',   vx: 0, vy: 0, collected: false },
        { x: 1200 + Math.floor(Math.random() * 2100), y: groundY - (180 + Math.floor(Math.random() * 280)), type: 'diamond', vx: 0, vy: 0, collected: false },
        { x: 1650, y: groundY - 350, type: 'coin',    vx: 0, vy: 0, collected: false },
        { x: 1350, y: groundY - 210, type: 'pistol',  vx: 0, vy: 0, collected: false },
        { x: 1050, y: groundY - 300, type: 'heart',   vx: 0, vy: 0, collected: false },
        { x: 750,  y: groundY - 240, type: 'coin',    vx: 0, vy: 0, collected: false },
        { x: 1650, y: groundY - 290, type: 'laser',   durationSec: 11, vx: 0, vy: 0, collected: false },
        { x: 4100, y: groundY - 350, type: 'laser',   durationSec: 13, vx: 0, vy: 0, collected: false },
        { x: 6550, y: groundY - 260, type: 'laser',   durationSec: 12, vx: 0, vy: 0, collected: false }
    ] : (isLvl1OnlyBottom ? [
        { x: platforms[0].x + Math.round(platforms[0].w * 0.45), y: platforms[0].y - 58, type: 'knife',   vx: 0, vy: 0, collected: false },
        { x: platforms[1].x + Math.round(platforms[1].w * 0.65), y: platforms[1].y - 58, type: 'pistol',  vx: 0, vy: 0, collected: false },
        { x: platforms[2].x + Math.round(platforms[2].w * 0.48), y: platforms[2].y - 58, type: 'heart',   vx: 0, vy: 0, collected: false },
        { x: platforms[4].x + Math.round(platforms[4].w * 0.45), y: platforms[4].y - 58, type: 'knife',   vx: 0, vy: 0, collected: false },
        { x: platforms[5].x + Math.round(platforms[5].w * 0.62), y: platforms[5].y - 58, type: 'heart',   vx: 0, vy: 0, collected: false },
        // Пляшка горілки висить прямо над стежкою 4-ї платформи
        { x: platforms[3].x + Math.round(platforms[3].w * 0.50), y: platforms[3].y - 74, type: 'vodka',   vx: 0, vy: 0, collected: false },
        // Алмаз міні-гри випадково з'являється над однією з платформ рівня
        (() => {
            const candPlats = platforms.filter((_, idx) => idx >= 2 && idx <= Math.min(13, platforms.length - 1));
            const chosenPlat = candPlats[Math.floor(Math.random() * candPlats.length)] || platforms[6];
            const ratio = 0.25 + Math.random() * 0.5;
            return { x: chosenPlat.x + Math.round(chosenPlat.w * ratio), y: chosenPlat.y - 68, type: 'diamond', vx: 0, vy: 0, collected: false };
        })()
    ] : [
        { x: 430,  y: groundY - 210, type: 'knife',  vx: 0, vy: 0, collected: false },
        { x: 820,  y: groundY - 540, type: 'pistol', vx: 0, vy: 0, collected: false },
        { x: 1180, y: groundY - 705, type: 'heart',  vx: 0, vy: 0, collected: false },
        { x: 1860, y: groundY - 540, type: 'knife',  vx: 0, vy: 0, collected: false },
        { x: 2540, y: groundY - 705, type: 'heart',  vx: 0, vy: 0, collected: false },
        // Пляшка горілки (1 шт. на рівень — при взятті на 10с інвертує кнопки вліво/вправо і вгору/вниз)
        { x: 1440, y: groundY - 380, type: 'vodka',  vx: 0, vy: 0, collected: false },
        // 1 АЛМАЗ НА РІВЕНЬ — випадково розкиданий по рівню, запускає рандомну міні-гру
        (() => {
            if (platforms && platforms.length > 0) {
                const chosenPlat = platforms[Math.floor(Math.random() * platforms.length)];
                const ratio = 0.25 + Math.random() * 0.5;
                return { x: chosenPlat.x + Math.round(chosenPlat.w * ratio), y: chosenPlat.y - 68, type: 'diamond', vx: 0, vy: 0, collected: false };
            }
            return { x: 850 + Math.floor(Math.random() * 2100), y: groundY - (220 + Math.floor(Math.random() * 320)), type: 'diamond', vx: 0, vy: 0, collected: false };
        })()
    ]);

    const saberBtn = document.getElementById('btn-saber');
    const knifeBtn = document.getElementById('btn-knife');
    const boostBtn = document.getElementById('btn-boost');
    if (saberBtn) {
        saberBtn.classList.toggle('hidden', !!lvl.flyingCar);
        const btnImg = saberBtn.querySelector('img.btn-sprite');
        const btnTxt = saberBtn.querySelector('small');
        if (lvl.era === 1) {
            if (btnImg) btnImg.src = 'kick_sprite.png';
            if (btnTxt) btnTxt.textContent = 'Удар';
        } else {
            if (btnImg) btnImg.src = 'saber_sprite.png';
            if (btnTxt) btnTxt.textContent = 'Шабля';
        }
    }
    if (knifeBtn) knifeBtn.classList.toggle('hidden', !!lvl.flyingCar);
    if (boostBtn) boostBtn.classList.toggle('hidden', !lvl.flyingCar);
    document.getElementById('jump-label').innerText = lvl.flyingCar ? "Вгору" : "Стрибок";
    document.getElementById('history-title').innerText = lvl.historyTitle;
    document.getElementById('history-text').innerText = lvl.historyText;
    document.getElementById('history-modal').classList.remove('hidden');
    updateHUD();
}

function startLevel(levelIdx) {
    try { ensureAudioUnlocked(); } catch (e) {}
    try { ensureBgVideosPlaying(); } catch (e) {}
    try { enterFullscreen(); } catch (e) {}
    const mainMenu = document.getElementById('main-menu');
    const hudEl = document.getElementById('hud');
    const mobCtrl = document.getElementById('mobile-controls');
    if (mainMenu) mainMenu.classList.add('hidden');
    if (hudEl) hudEl.classList.remove('hidden');
    if (mobCtrl) mobCtrl.classList.remove('hidden');
    initLevel(levelIdx);
}

let isPaused = false;

function togglePause() {
    const pauseModal = document.getElementById('pause-modal');
    const pauseBtn = document.getElementById('btn-pause');
    if (!isPaused) {
        if (!gameRunning) return;
        isPaused = true;
        gameRunning = false;
        if (pauseModal) pauseModal.classList.remove('hidden');
        if (pauseBtn) pauseBtn.innerText = '▶';
    } else {
        isPaused = false;
        if (pauseModal) pauseModal.classList.add('hidden');
        if (pauseBtn) pauseBtn.innerText = '⏸';
        gameRunning = true;
        requestAnimationFrame(gameLoop);
    }
}

function closeHistory() {
    try { ensureAudioUnlocked(); } catch (e) {}
    try { ensureBgVideosPlaying(); } catch (e) {}
    isPaused = false;
    const pauseModal = document.getElementById('pause-modal');
    const pauseBtn = document.getElementById('btn-pause');
    const histModal = document.getElementById('history-modal');
    if (pauseModal) pauseModal.classList.add('hidden');
    if (pauseBtn) pauseBtn.innerText = '⏸';
    if (histModal) histModal.classList.add('hidden');
    try { playEraMusic(LEVELS[currentLevelIdx].era, currentLevelIdx); } catch (e) {}
    gameRunning = true;
    draw();
    requestAnimationFrame(gameLoop);
}

function returnToMenu() {
    gameRunning = false;
    isPaused = false;
    const pauseModal = document.getElementById('pause-modal');
    const pauseBtn = document.getElementById('btn-pause');
    if (pauseModal) pauseModal.classList.add('hidden');
    if (pauseBtn) pauseBtn.innerText = '⏸';
    stopBgm();
    activeEraTab = LEVELS[currentLevelIdx].era;
    document.querySelectorAll('.era-tab').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.getAttribute('data-era'), 10) === activeEraTab);
    });
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('mobile-controls').classList.add('hidden');
    document.getElementById('end-modal').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
    renderLevelsGrid();
}

function goNextLevel() {
    const nextIdx = (currentLevelIdx + 1) % LEVELS.length;
    document.getElementById('end-modal').classList.add('hidden');
    startLevel(nextIdx);
}

function jumpOrLift() {
    if (!gameRunning) return;
    ensureAudioUnlocked();
    if (player.flyingCar) {
        player.vy = -7.6;
        playSfx('jump');
        spawnParticles(player.x + player.w / 2, player.y + player.h, "#00e5ff", 6);
        return;
    }
    if (player.onClimbable) {
        player.onClimbable = false;
        player.vy = player.jumpForce;
        player.jumpsLeft = 1;
        playSfx('jump');
        return;
    }
    if (player.jumpsLeft > 0) {
        player.vy = player.jumpForce;
        player.jumpsLeft--;
        playSfx('jump');
        spawnParticles(player.x + player.w / 2, player.y + player.h, "#d4af37", 8);
    }
}

function attackMelee() {
    if (!gameRunning || player.flyingCar || player.attackTimer > 0) return;
    ensureAudioUnlocked();
    player.attackTimer = player.attackDuration; // 42 кадри — плавний виразний удар шаблею
    playSfx('saber');
    const reach = Math.round(120 * player.scale);
    const hitX = player.facing === 1 ? player.x + player.w : player.x - reach;

    barrels.forEach(b => {
        if (!b.chopped && b.hitCooldown === 0 && rectIntersect(hitX, player.y - 10, reach, player.h + 20, b.x, b.y, b.w, b.h)) {
            b.chopped = true;
            playSfx('crate_break');
            spawnParticles(b.x + b.w / 2, b.y + b.h / 2, "#c88a4b", 16);
            items.push({
                x: b.x + b.w / 2 - 24,
                y: b.y - 16,
                type: 'heart',
                vx: player.facing * 2.0,
                vy: -6.0,
                collected: false
            });
        }
    });

    crates.forEach(c => {
        if (!c.broken && c.hitCooldown === 0 && rectIntersect(hitX, player.y - 10, reach, player.h + 20, c.x, c.y, c.w, c.h)) {
            c.hits++;
            c.hitCooldown = 12;
            playSfx('crate_break');
            spawnParticles(c.x + c.w / 2, c.y + c.h / 2, "#d2995b", 10);

            if (c.hits === 1) {
                c.vx = player.facing * 5.5;
                c.vy = -4.5;
            } else if (c.hits >= c.maxHits) {
                c.broken = true;
                c.vx = player.facing * 12.5;
                c.vy = -8.5;
                spawnParticles(c.x + c.w / 2, c.y + c.h / 2, "#ffd700", 20);

                items.push({
                    x: c.x + c.w / 2 - 14,
                    y: c.y - 12,
                    type: 'pistol',
                    vx: player.facing * 2.5,
                    vy: -6.5,
                    collected: false
                });
            }
        }
    });

    enemies.forEach(en => {
        if (!en.defeated && en.hp > 0 && rectIntersect(hitX, player.y - 10, reach, player.h + 20, en.x, en.y, en.w, en.h)) {
            en.hp -= 2 * player.scale;
            en.x += player.facing * 28;
            playSfx('enemy_hit');
            spawnParticles(en.x + en.w / 2, en.y + 40, "#ff3333", 14);
            if (en.hp <= 0 && !en.defeated) {
                en.defeated = true;
                en.deadAt = performance.now();
                if (typeof playSfx === 'function') playSfx('enemy_die');
                onEnemyDefeated(en);
            }
        }
    });
}

function throwKnife() {
    if (!gameRunning || player.flyingCar || player.knives <= 0) return;
    ensureAudioUnlocked();
    player.knives--;
    playSfx('knife');
    updateHUD();
    projectiles.push({
        x: player.x + (player.facing === 1 ? player.w : 0),
        y: player.y + player.h * 0.45,
        vx: player.facing * 12.5,
        vy: -1,
        type: 'knife',
        damage: 1
    });
}

function shootPistol() {
    if (!gameRunning || player.pistolAmmo <= 0) return;
    ensureAudioUnlocked();
    player.pistolAmmo--;
    playSfx('pistol');
    updateHUD();
    spawnParticles(player.x + (player.facing === 1 ? player.w + 10 : -10), player.y + player.h * 0.42, "#ffa500", 14);
    if (laserTimer > 0) {
        projectiles.push({
            x: player.x + (player.facing === 1 ? player.w : 0),
            y: player.y + player.h * 0.42,
            vx: player.facing * 28.0,
            vy: 0,
            type: 'laser',
            damage: 6
        });
    } else {
        projectiles.push({
            x: player.x + (player.facing === 1 ? player.w : 0),
            y: player.y + player.h * 0.42,
            vx: player.facing * 19.0,
            vy: 0,
            type: 'bullet',
            damage: 3
        });
    }
}

function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 1) * 5,
            life: 24,
            color
        });
    }
}

function rectIntersect(x1, y1, w1, h1, x2, y2, w2, h2) {
    return x2 < x1 + w1 && x2 + w2 > x1 && y2 < y1 + h1 && y2 + h2 > y1;
}


function updateEnemySmartAI(en, groundY) {
    if (!en || en.defeated || en.hp <= 0) return;
    if (en._aiSeed === undefined) {
        en._aiSeed = Math.random() * 1000;
        en._patrolDir = (Math.random() < 0.5 ? -1 : 1);
        en._patrolStepsLeft = 2 + Math.floor(Math.random() * 4);
        en._patrolRange = (120 + Math.random() * 240) * (1 + Math.random() * 0.6);
        en._anchorX = en.x;
        en._climbCooldown = 0;
        en._climbingDir = 0;
        en._targetY = null;
    }
    if (en._climbCooldown > 0) en._climbCooldown--;

    if (Math.random() < 0.008) {
        if (en._patrolStepsLeft > 0) {
            en._patrolRange = Math.min(680, en._patrolRange * (1.25 + Math.random() * 0.45));
            en._patrolStepsLeft--;
        } else {
            en._patrolDir *= -1;
            en._patrolStepsLeft = 2 + Math.floor(Math.random() * 4);
            en._patrolRange = 110 + Math.random() * 260;
            en._anchorX = en.x;
        }
    }

    if (en._climbingDir === 0 && en._climbCooldown === 0 && typeof platforms !== 'undefined' && Array.isArray(platforms) && platforms.length > 0 && Math.random() < 0.012) {
        const cx = en.x + (en.w || 40) * 0.5;
        const cand = platforms.find(p => p && p.y < en.y - 30 && cx >= p.x - 30 && cx <= p.x + (p.w || 200) + 30);
        if (cand) {
            en._climbingDir = -1;
            en._targetY = cand.y - (en.h || 70);
        }
    }

    if (en._climbingDir !== 0) {
        const climbSpeed = 2.1;
        en.y += en._climbingDir * climbSpeed;
        en.baseY = en.y;
        en.supportY = en.y;
        if (en._targetY !== null && en.y <= en._targetY) {
            en.y = en._targetY;
            en.baseY = en.y;
            en.supportY = en.y;
            en._climbingDir = 0;
            en._targetY = null;
            en._climbCooldown = 360 + Math.floor(Math.random() * 300);
        }
        return;
    }

    const speed = (en.speed || 1.35) * (0.85 + 0.35 * Math.sin(performance.now() * 0.001 + en._aiSeed));
    en.x += en._patrolDir * speed;
    en.facing = en._patrolDir;

    if (Math.abs(en.x - en._anchorX) > en._patrolRange) {
        en._patrolDir *= -1;
        en._anchorX = en.x;
    }
}

function update() {
    const groundY = getGroundY();

    // Таймер інверсії керування від пляшки горілки (10 секунд = 600 кадрів)
    const isDrunk = player.drunkTimer > 0;
    const drunkBadge = document.getElementById('drunk-badge');
    if (isDrunk) {
        player.drunkTimer--;
        if (drunkBadge) {
            drunkBadge.classList.remove('hidden');
            drunkBadge.innerText = `🍾 НАВПАКИ: ${Math.ceil(player.drunkTimer / 60)}с`;
        }
    } else if (drunkBadge) {
        drunkBadge.classList.add('hidden');
    }

    // Якщо взяв горілку — кнопки перемішуються (вліво <-> вправо, вгору <-> вниз)
    const effLeft  = isDrunk ? keys.right : keys.left;
    const effRight = isDrunk ? keys.left  : keys.right;
    const effUp    = isDrunk ? keys.down  : keys.up;
    const effDown  = isDrunk ? keys.up    : keys.down;

    if (player.flyingCar) {
        const dir = (player.flightDir === 1) ? 1 : -1;
        player.facing = dir;

        // Цикл світлофора: червоне світло зупиняє рух екрана на 3 секунди (180 кадрів)
        const boosting = keys.boost || player.boostTimer > 0;
        if (player.boostTimer > 0) player.boostTimer--;

        if (trafficRedPauseTimer > 0) {
            trafficRedPauseTimer--;
            trafficLightState = 'red';
            player.vx = 0;
            player.vy = 0;
        } else {
            trafficCycleTimer++;
            if (trafficCycleTimer < 360) {
                trafficLightState = 'green';
            } else if (trafficCycleTimer < 440) {
                trafficLightState = 'yellow';
            } else {
                trafficCycleTimer = 0;
                trafficLightState = 'green';
            }

            const baseCruise = (boosting ? 12.6 : 6.6) * dir;
            const manualShift = effLeft ? -3.2 : (effRight ? 3.2 : 0);
            player.vx = baseCruise + manualShift;

            player.x += player.vx;
            if (player.x < 0) player.x = 0;
            if (player.x > ERA3_LEVEL_WIDTH - player.w) player.x = ERA3_LEVEL_WIDTH - player.w;

            // Перевірка наближення до літаючого світлофора -> червоне світло на 3 сек
            for (const obs of futureObstacles) {
                if (obs.kind === 'traffic_light' && !obs.triggeredPause) {
                    const distX = Math.abs((player.x + player.w / 2) - (obs.x + obs.w / 2));
                    const distY = Math.abs((player.y + player.h / 2) - (obs.y + obs.h / 2));
                    if (distX < 130 && distY < 160 && trafficLightState !== 'green') {
                        obs.triggeredPause = true;
                        trafficRedPauseTimer = 180; // 3 секунди
                        trafficLightState = 'red';
                        break;
                    }
                }
            }
        }

        const liftHeld = effUp || keys.jumpHeld;
        const vertSpeed = boosting ? 7.6 : 5.8;
        if (liftHeld) player.vy = -vertSpeed;
        else if (effDown) player.vy = vertSpeed;
        else player.vy *= 0.85;

        player.y += player.vy;
        if (player.y < 54) { player.y = 54; player.vy = 0; }
        if (player.y + player.h > groundY - 12) { player.y = groundY - 12 - player.h; player.vy = 0; }

        if (boosting && Math.random() < 0.75) {
            spawnParticles(player.x + player.w * 1.35, player.y + player.h * 0.55, "#00e5ff", 2);
        }
    } else {
        if (effLeft) { player.vx = -player.speed; player.facing = -1; }
        else if (effRight) { player.vx = player.speed; player.facing = 1; }
        else { player.vx = 0; }

        player.x += player.vx;
        if (player.x < 0) player.x = 0;
        if (player.x > LEVEL_WIDTH - player.w) player.x = LEVEL_WIDTH - player.w;
        // Перевірка драбин і канатів
        let touchingClimbable = false;
        for (let lad of ladders) {
            if (rectIntersect(player.x + 12, player.y, player.w - 24, player.h, lad.x, lad.y, lad.w, lad.h)) {
                touchingClimbable = true;
                if (effUp || effDown) {
                    player.onClimbable = true;
                    player.jumpsLeft = 2;
                }
            }
        }
        if (!touchingClimbable) {
            for (let rp of ropes) {
                if (rectIntersect(player.x + 14, player.y, player.w - 28, player.h, rp.x - 12, rp.y, 24, rp.h)) {
                    touchingClimbable = true;
                    if (effUp || effDown) {
                        player.onClimbable = true;
                        player.jumpsLeft = 2;
                    }
                }
            }
        }
        if (hempBuffTimer > 0) {
            hempBuffTimer = Math.max(0, hempBuffTimer - 1 / 60);
            if (typeof canvas !== 'undefined' && canvas) {
                canvas.style.filter = hempBuffTimer > 0 ? 'saturate(1.9) contrast(1.12)' : '';
            }
        } else if (typeof canvas !== 'undefined' && canvas && canvas.style.filter) {
            canvas.style.filter = '';
        }
        if (hempBushes && hempBushes.length) {
            for (const hb of hempBushes) {
                if (!hb.taken && rectIntersect(player.x, player.y, player.w, player.h, hb.x, hb.y, hb.w, hb.h)) {
                    hb.taken = true;
                    hempBuffTimer = 10.0;
                    try { hempPickupAudio.currentTime = 0; hempPickupAudio.play().catch(()=>{}); } catch(e) {}
                }
            }
        }
        if (!touchingClimbable) player.onClimbable = false;

        if (player.onClimbable) {
            player.vy = 0;
            if (effUp) player.y -= 5.0;
            if (effDown) player.y += 5.0;
            if (effUp || effDown) {
                player.climbAnimTimer = (player.climbAnimTimer || 0) + 1;
            }
        } else {
            player.vy += GRAVITY;
            player.y += player.vy;
        }

        if (player.y + player.h >= groundY) {
            player.y = groundY - player.h;
            player.vy = 0;
            player.jumpsLeft = 2;
        }

        // Оновлення рухомих платформ (вліво-вправо та вгору-вниз)
        for (let plat of platforms) {
            const prevX = plat.x;
            const prevY = plat.y;
            if (plat.moveAxis === 'x') {
                plat.movePhase = (plat.movePhase || 0) + 0.02 * (plat.moveSpeed || 1.4);
                plat.x = plat.baseX + Math.sin(plat.movePhase) * plat.moveRange;
            } else if (plat.moveAxis === 'y') {
                plat.movePhase = (plat.movePhase || 0) + 0.02 * (plat.moveSpeed || 1.3);
                plat.y = plat.baseY + Math.sin(plat.movePhase) * plat.moveRange;
                if (typeof plat.walkOffset === 'number') {
                    plat.drawTop = plat.y - plat.walkOffset;
                }
            }
            plat.dx = plat.x - prevX;
            plat.dy = plat.y - prevY;
        }

        // Колізія з платформами 4 поверхів (по стежці + перенесення гравця рухомою платформою)
        for (let plat of platforms) {
            const pathInset = (plat.cossackSpriteKey || plat.spriteKey) ? Math.round(plat.w * 0.05) : 6;
            if (player.vy >= 0 &&
                player.x + player.w > plat.x + pathInset &&
                player.x < plat.x + plat.w - pathInset &&
                player.y + player.h >= plat.y &&
                player.y + player.h - player.vy <= plat.y + 22) {
                player.x += (plat.dx || 0);
                player.y = plat.y - player.h;
                player.vy = 0;
                player.jumpsLeft = 2;
            }
        }

        for (let b of barrels) {
            if (b.chopped) continue;
            if (b.hitCooldown > 0) b.hitCooldown--;

            // Бочка стоїть нерухомо (не котиться)
            b.vx = 0;
            b.angle = 0;

            b.vy += GRAVITY;
            b.y += b.vy;
            if (b.y + b.h >= groundY) {
                b.y = groundY - b.h;
                b.vy = 0;
            }

            if (player.vy >= 0 &&
                player.x + player.w > b.x + 4 && player.x < b.x + b.w - 4 &&
                player.y + player.h >= b.y && player.y + player.h - player.vy <= b.y + 16) {
                player.y = b.y - player.h;
                player.vy = 0;
                player.jumpsLeft = 2;
            }
        }

        for (let c of crates) {
            if (c.broken) continue;
            if (c.hitCooldown > 0) c.hitCooldown--;

            c.x += c.vx;
            c.vx *= 0.86;
            c.vy += GRAVITY;
            c.y += c.vy;

            if (c.y + c.h >= groundY) {
                c.y = groundY - c.h;
                c.vy = 0;
            }

            for (let plat of platforms) {
                if (c.vy >= 0 &&
                    c.x + c.w > plat.x && c.x < plat.x + plat.w &&
                    c.y + c.h >= plat.y && c.y + c.h - c.vy <= plat.y + 14) {
                    c.y = plat.y - c.h;
                    c.vy = 0;
                }
            }

            if (player.vy >= 0 &&
                player.x + player.w > c.x + 5 && player.x < c.x + c.w - 5 &&
                player.y + player.h >= c.y && player.y + player.h - player.vy <= c.y + 14) {
                player.y = c.y - player.h;
                player.vy = 0;
                player.jumpsLeft = 2;
            } else if (rectIntersect(player.x, player.y, player.w, player.h, c.x, c.y, c.w, c.h)) {
                if (player.vx > 0 && player.x < c.x) {
                    c.x += player.speed * 0.6;
                    player.x = c.x - player.w;
                } else if (player.vx < 0 && player.x > c.x) {
                    c.x -= player.speed * 0.6;
                    player.x = c.x + c.w;
                }
            }
        }
    }

    for (let item of items) {
        if (item.collected) continue;
        item.x += item.vx || 0;
        item.vx = (item.vx || 0) * 0.92;
        if (!player.flyingCar) {
            item.vy = (item.vy || 0) + 0.35;
            item.y += item.vy;
            if (item.y + 54 >= groundY) {
                item.y = groundY - 54;
                item.vy = 0;
            }
            for (let plat of platforms) {
                if (item.vy >= 0 &&
                    item.x + 48 > plat.x && item.x < plat.x + plat.w &&
                    item.y + 54 >= plat.y && item.y + 54 - item.vy <= plat.y + 18) {
                    item.y = plat.y - 54;
                    item.vy = 0;
                }
            }
        }

        if (rectIntersect(player.x, player.y, player.w, player.h, item.x, item.y, 56, 68)) {
            item.collected = true;
            playSfx('pickup');
            if (item.type === 'heart') {
                if (player.hp < player.maxHp) player.hp++;
                else player.hp = player.maxHp;
            }
            if (item.type === 'coin') player.coins = (player.coins || 0) + 1;
            if (item.type === 'knife') player.knives += 3;
            if (item.type === 'pistol') player.pistolAmmo += 4;
            if (item.type === 'vodka') {
                // Звук випитої горілки + 10 секунд (600 кадрів) інвертованого керування!
                playSfx('vodka');
                player.drunkTimer = 600;
                spawnParticles(item.x + 15, item.y + 15, "#00e5ff", 22);
            } else if (item.type === 'laser') {
                const sec = item.durationSec || (10 + Math.floor(Math.random() * 4));
                laserTimer = Math.max(laserTimer, sec * 60);
                player.pistolAmmo = Math.max(player.pistolAmmo, 12);
                spawnParticles(item.x + 16, item.y + 16, "#00f5d4", 24);
            } else if (item.type === 'diamond') {
                spawnParticles(item.x + 16, item.y + 16, "#00e5ff", 28);
                updateHUD();
                startMiniGameForLevel(currentLevelIdx);
                return;
            } else {
                spawnParticles(item.x, item.y, "#ffd700", 12);
            }
            updateHUD();
        }
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
        let p = projectiles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.type === 'knife' && !player.flyingCar) p.vy += 0.14;

        let hitSomething = false;
        for (let en of enemies) {
            if (!en.defeated && en.hp > 0 && rectIntersect(p.x, p.y, 18, 12, en.x, en.y, en.w, en.h)) {
                en.hp -= p.damage;
                playSfx('enemy_hit');
                spawnParticles(en.x + en.w / 2, en.y + en.h * 0.35, p.type === 'laser' ? "#00f5d4" : "#ff6b00", 18);
                futureExplosions.push({
                    x: en.x + en.w / 2,
                    y: en.y + en.h / 2,
                    r: 12,
                    maxR: (en.hp <= 0 ? 78 : 42),
                    alpha: 1.0,
                    isLaser: p.type === 'laser'
                });
                if (en.hp <= 0 && !en.defeated) {
                    en.defeated = true;
                en.deadAt = performance.now();
                if (typeof playSfx === 'function') playSfx('enemy_die');
                    onEnemyDefeated(en);
                }
                hitSomething = true;
                break;
            }
        }
        if (hitSomething || p.x < 0 || p.x > (player.flyingCar ? ERA3_LEVEL_WIDTH : LEVEL_WIDTH)) projectiles.splice(i, 1);
    }

    if (player.invulnTimer > 0) player.invulnTimer--;
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const b = enemyBullets[i];
        b.x += b.vx;
        b.y += (b.vy || 0);
        b.life = (b.life || 90) - 1;
        let hit = false;
        if (player.invulnTimer === 0 &&
            rectIntersect(player.x + 8, player.y + 8, player.w - 16, player.h - 14, b.x - 6, b.y - 6, 12, 12)) {
            player.hp = Math.max(0, player.hp - (b.damage || 0.5));
            player.invulnTimer = 40;
            if (typeof playSfx === 'function') playSfx('enemy_hit');
            spawnParticles(player.x + player.w * 0.5, player.y + player.h * 0.4, '#ff4d4d', 12);
            updateHUD();
            hit = true;
            if (player.hp <= 0) {
                enemyBullets.splice(i, 1);
                endLevel(false);
                return;
            }
        }
        if (hit || b.life <= 0 || b.x < -60 || b.x > (player.flyingCar ? ERA3_LEVEL_WIDTH : LEVEL_WIDTH) + 60) {
            enemyBullets.splice(i, 1);
        }
    }
    if (player.flyingCar) era3LevelTimer++;
    if (laserTimer > 0) laserTimer--;
    for (let i = futureExplosions.length - 1; i >= 0; i--) {
        const ex = futureExplosions[i];
        ex.r += (ex.maxR - ex.r) * 0.16;
        ex.alpha -= 0.055;
        if (ex.alpha <= 0) futureExplosions.splice(i, 1);
    }
    if (player.flyingCar && futureObstacles.length > 0) {
        const nowObs = performance.now() * 0.0025;
        for (const obs of futureObstacles) {
            if (obs.hitCooldown > 0) obs.hitCooldown--;
            obs.y = obs.baseY + Math.sin(nowObs + obs.phase) * 18;
            if (obs.kind !== 'traffic_light' && obs.hitCooldown === 0 && player.invulnTimer === 0 &&
                rectIntersect(player.x + 8, player.y + 8, player.w - 16, player.h - 14, obs.x, obs.y, obs.w, obs.h)) {
                obs.hitCooldown = 45;
                player.hp--;
                player.invulnTimer = 60;
                playSfx('enemy_hit');
                futureExplosions.push({ x: obs.x + obs.w / 2, y: obs.y + obs.h / 2, r: 10, maxR: 54, alpha: 0.9, isLaser: false });
                updateHUD();
                if (player.hp <= 0) { endLevel(false); return; }
            }
        }
    }
    if (Math.abs(player.vx) > 0.35 && player.jumpsLeft === 2 && !player.onClimbable) {
        player.walkAnimTimer++;
    } else {
        player.walkAnimTimer = 0;
    }

    if (player.attackTimer > 0) player.attackTimer--;

    const nowSec = performance.now() * 0.003;
    for (let en of enemies) {
        if (en.defeated || en.hp <= 0) continue;
        en.animPhase = (en.animPhase || 0) + 0.08;
        const distX = (player.x + player.w / 2) - (en.x + en.w / 2);
        const distY = Math.abs((player.y + player.h / 2) - (en.y + en.h / 2));
        // Фрази ворога при наближенні героя
        if (en.speechTimer > 0) en.speechTimer--;
        if (en.speechCooldown > 0) en.speechCooldown--;
        if (Math.abs(distX) <= 230 && distY <= 130 && !en.speechCooldown) {
            const plist = getEnemyPhraseList(en);
            en.speechText = plist[Math.floor(Math.random() * plist.length)];
            en.speechTimer = 150;
            speakEnemyPhrase(en, en.speechText);
            en.speechCooldown = 360 + Math.floor(Math.random() * 180);
        }
        const isStreltsy = (en.spriteKey === 'enemy_b1_6');
        const isPikeman = (en.spriteKey === 'enemy_b1_5');
        const isNearPlayer = (isStreltsy || isPikeman) && Math.abs(distX) <= 155 && distY <= 105;
        if (en._aiInit === undefined) {
            en._aiInit = true;
            en._homeX = en.startX;
            en._homeY = en.baseY;
            en._baseRange = Math.max(180, en.range || 240);
            en._patrolMin = en._homeX;
            en._patrolMax = en._homeX + en._baseRange;
            en._turnCount = 0;
            en._climbCooldown = 200 + Math.floor(Math.random() * 240);
            en._climbingTargetY = null;
            en._returnHomeTimer = 0;
            en._turnCooldown = 0;
        }
        if (en._climbCooldown > 0) en._climbCooldown--;
        if (en._turnCooldown > 0) en._turnCooldown--;
        if (en._returnHomeTimer > 0) en._returnHomeTimer--;

        // Підйом ворога ТІЛЬКИ по драбині або по канату (ніякого польоту в повітрі!)
        if (!en.flying && en._climbingTargetY === null && en._climbCooldown === 0) {
            const cx = en.x + en.w * 0.5;
            const footY = en.y + en.h;
            let climbObj = null;
            if (typeof ladders !== 'undefined' && Array.isArray(ladders)) {
                climbObj = ladders.find(l => l && cx >= l.x - 8 && cx <= l.x + l.w + 8 && footY >= l.y + 40 && footY <= l.y + l.h + 25);
            }
            if (!climbObj && typeof ropes !== 'undefined' && Array.isArray(ropes)) {
                climbObj = ropes.find(r => r && Math.abs(cx - r.x) <= 26 && footY >= r.y + 40 && footY <= r.y + r.h + 25);
            }
            if (climbObj && Math.random() < 0.03) {
                en._climbingTargetY = climbObj.y - en.h;
                en._climbAnchorX = (climbObj.w ? climbObj.x + climbObj.w * 0.5 : climbObj.x) - en.w * 0.5;
                en.vx = (en.vx === 0 ? 1.8 : en.vx);
            }
        }

        if (en._climbingTargetY !== null) {
            if (en._climbAnchorX !== undefined) en.x += (en._climbAnchorX - en.x) * 0.25;
            en.y -= 2.4;
            en.vy = 0;
            en.walkAnimTimer = (en.walkAnimTimer || 0) + 1;
            if (en.y <= en._climbingTargetY) {
                en.y = en._climbingTargetY;
                en.baseY = en.y;
                en._climbingTargetY = null;
                en._climbAnchorX = undefined;
                en._climbCooldown = 420 + Math.floor(Math.random() * 280);
                // Тимчасово патрулює нову платформу, потім повертається до своєї зони
                en._patrolMin = Math.max(20, en.x - 160);
                en._patrolMax = Math.min(LEVEL_FINISH_X - 180, en.x + 220);
                en._returnHomeTimer = 420;
            }
        } else {
            // Повернення до своєї домашньої зони патрулювання
            if (en._returnHomeTimer === 0 && (en.x < en._homeX - en._baseRange || en.x > en._homeX + en._baseRange * 2)) {
                en._patrolMin = en._homeX;
                en._patrolMax = en._homeX + en._baseRange;
            }

            if (isNearPlayer) {
                en.facingDir = distX >= 0 ? 1 : -1;
                en.axeSwingTimer = (en.axeSwingTimer || 0) + 1;
                en.x += en.vx * 0.35;
            } else {
                en.facingDir = en.vx < 0 ? -1 : 1;
                en.axeSwingTimer = 0;
                en.walkAnimTimer = (en.walkAnimTimer || 0) + 1;
                en.x += en.vx;
            }

            // Яничар (enemy_b1_1 / enemy_b1_2): стрільба при наближенні героя
            const isJanissaryShooter = (en.spriteKey === 'enemy_b1_1' || en.spriteKey === 'enemy_b1_2');
            if (isJanissaryShooter) {
                if ((en.shootCooldown || 0) > 0) en.shootCooldown--;
                const shootRange = 430;
                if ((en.shootTimer || 0) > 0) {
                    en.shootTimer--;
                    en.facingDir = distX >= 0 ? 1 : -1;
                    if (en.shootTimer === 16 && !en._shotFired) {
                        en._shotFired = true;
                        const dir = en.facingDir;
                        enemyBullets.push({
                            x: en.x + en.w * 0.5 + dir * (en.w * 0.65),
                            y: en.y + en.h * 0.34,
                            vx: dir * 9.2,
                            vy: 0,
                            damage: 0.5,
                            life: 95
                        });
                        if (typeof playSfx === 'function') playSfx('pistol');
                    }
                } else if (Math.abs(distX) <= shootRange && distY <= 140 && (en.shootCooldown || 0) <= 0) {
                    en.facingDir = distX >= 0 ? 1 : -1;
                    en.shootTimer = 48; // 6 кадрів по 8 тіків
                    en.shootCooldown = 115;
                    en._shotFired = false;
                }
            }

            // Жорстка межа, щоб вороги не заходили ЗА прапор фінішу
            if (en.x > LEVEL_FINISH_X - 120) {
                en.x = LEVEL_FINISH_X - 120;
                en.vx = -Math.abs(en.vx || 1.8);
                en._turnCooldown = 25;
            }

            if (en._turnCooldown === 0 && en.x >= en._patrolMax) {
                en._turnCount++;
                // Іноді змінює дистанцію патрулювання замість простого розвороту на місці
                if (en._turnCount % 3 === 0) {
                    const ext = Math.round(en._baseRange * (0.45 + Math.random() * 0.65));
                    en._patrolMax = Math.min(LEVEL_FINISH_X - 140, en._patrolMax + ext);
                } else {
                    en.x = en._patrolMax - 2;
                    en.vx = -Math.abs(en.vx || 1.8);
                    en._turnCooldown = 25;
                }
            } else if (en._turnCooldown === 0 && en.x <= en._patrolMin) {
                en._turnCount++;
                if (en._turnCount % 3 === 0) {
                    const ext = Math.round(en._baseRange * (0.45 + Math.random() * 0.65));
                    en._patrolMin = Math.max(20, en._patrolMin - ext);
                } else {
                    en.x = en._patrolMin + 2;
                    en.vx = Math.abs(en.vx || 1.8);
                    en._turnCooldown = 25;
                }
            }
            if (en.flying) {
                en.y = en.baseY + Math.sin(nowSec * 2.1 + en.startX) * 18;
            } else {
                let floorY = groundY;
                for (let plat of platforms) {
                    const footCenterX = en.x + en.w * 0.5;
                    if (footCenterX >= plat.x && footCenterX <= plat.x + plat.w && plat.y >= en.y + en.h * 0.5) {
                        if (plat.y < floorY) floorY = plat.y;
                    }
                }
                en.vy = (en.vy || 0) + GRAVITY;
                en.y += en.vy;
                if (en.y + en.h >= floorY) {
                    en.y = floorY - en.h;
                    en.vy = 0;
                }
            }
        }

        if (player.invulnTimer === 0 &&
            rectIntersect(player.x + 8, player.y + 8, player.w - 16, player.h - 14, en.x + 8, en.y + 8, en.w - 16, en.h - 14)) {
            player.hp--;
            player.invulnTimer = 60;
            playSfx('enemy_hit');
            if (!player.flyingCar) player.vy = -7;
            updateHUD();
            if (player.hp <= 0) {
                endLevel(false);
                return;
            }
        }
    }

    // Анти-хаос: вороги тримають дистанцію і не збиваються в одну купу
    for (let i = 0; i < enemies.length; i++) {
        const a = enemies[i];
        if (!a || a.defeated || a.hp <= 0 || a.flying || a._climbingTargetY !== null) continue;
        for (let j = i + 1; j < enemies.length; j++) {
            const b = enemies[j];
            if (!b || b.defeated || b.hp <= 0 || b.flying || b._climbingTargetY !== null) continue;
            if (Math.abs((a.y + a.h) - (b.y + b.h)) > 65) continue;
            const acx = a.x + a.w * 0.5;
            const bcx = b.x + b.w * 0.5;
            const dx = bcx - acx;
            const minDist = 115;
            if (Math.abs(dx) < minDist) {
                const dir = dx >= 0 ? 1 : -1;
                const push = (minDist - Math.abs(dx)) * 0.14;
                a.x -= dir * push;
                b.x += dir * push;
                if (dir * a.vx > 0) a.vx = -a.vx;
                if (dir * b.vx < 0) b.vx = -b.vx;
            }
        }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].x += particles[i].vx;
        particles[i].y += particles[i].vy;
        particles[i].life--;
        if (particles[i].life <= 0) particles.splice(i, 1);
    }

    // КАМЕРА ПЛАВНО РУХАЄТЬСЯ ЗА ГЕРОЄМ ПО X ТА ПО Y (З ЛЕГКИМ ВІДДАЛЕННЯМ ДЛЯ БІЛЬШОГО ОГЛЯДУ РІВНЯ)
    const CAMERA_ZOOM = 0.86;
    const viewW = canvas.width / CAMERA_ZOOM;
    const viewH = canvas.height / CAMERA_ZOOM;
    const activeWorldW = player.flyingCar ? ERA3_LEVEL_WIDTH : LEVEL_WIDTH;
    const maxCamX = Math.max(0, activeWorldW - viewW);
    const maxCamY = Math.max(0, (groundY + 80) - viewH);

    const camAnchor = player.flyingCar ? (player.flightDir === 1 ? 0.32 : 0.68) : 0.35;
    const targetCamX = Math.max(0, Math.min(maxCamX, player.x + player.w / 2 - viewW * camAnchor));
    const targetCamY = Math.max(0, Math.min(maxCamY, player.y + player.h / 2 - viewH * 0.58));

    cameraX += (targetCamX - cameraX) * 0.18;
    cameraY += (targetCamY - cameraY) * 0.16;

    const reachedFinish = player.flyingCar
        ? ((player.flightDir === 1)
            ? (era3LevelTimer > 60 && player.x >= ERA3_LEVEL_WIDTH - 300)
            : (era3LevelTimer > 60 && player.x <= 220))
        : (player.x >= LEVEL_FINISH_X);
    if (reachedFinish) {
        endLevel(true);
    }
}

function endLevel(victory) {
    gameRunning = false;
    stopBgm();
    if (!victory) {
        playSfx('defeat');
    }
    const lvl = LEVELS[currentLevelIdx];
    document.getElementById('end-title').innerText = victory ? "🏆 Рівень пройдено! Слава Україні!" : "💀 Тебе перемогли! Спробуй ще раз!";
    document.getElementById('end-text').innerText = victory
        ? `Ви успішно пройшли "${lvl.name}"! Шаблі про волю — рабів до раю не пускають!`
        : `Тебе перемогли на рівні "${lvl.name}". Спробуйте ще раз!`;
    if (victory) {
        awardLevelPuzzlePiece(currentLevelIdx);
    }
    const puzzleBtn = document.getElementById('end-puzzle-btn');
    if (puzzleBtn) {
        puzzleBtn.classList.toggle('hidden', !victory);
        puzzleBtn.innerText = `🧩 Вставити пазл на карту (${getPlacedPuzzleCount()}/12)`;
    }
    document.getElementById('next-level-btn').classList.toggle('hidden', !victory);
    document.getElementById('end-modal').classList.remove('hidden');
}

function updateHUD() {
    const lvl = LEVELS[currentLevelIdx];
    const hulkTag = player.scale >= 1.44 ? " (ХАЛК!)" : (player.scale > 1.05 ? ` (${player.scale.toFixed(1)}x)` : "");
    document.getElementById('hp-bar').innerText = "❤️".repeat(Math.max(0, player.hp)) + hulkTag;
    document.getElementById('level-label').innerText = lvl.shortTitle;
    const coinEl = document.getElementById('coin-count');
    if (coinEl) coinEl.innerText = `${player.coins || 0}`;
    document.getElementById('knife-count').innerText = `${player.knives}`;
    document.getElementById('pistol-ammo').innerText = `${player.pistolAmmo}`;
}

function drawPoppy(ctx, x, y, sway) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.strokeStyle = "#2e7d32";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14);
    ctx.stroke();

    ctx.fillStyle = "#e51c23";
    ctx.beginPath();
    ctx.arc(-3, -15, 4.2, 0, Math.PI * 2);
    ctx.arc(3, -15, 4.2, 0, Math.PI * 2);
    ctx.arc(0, -18, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1b1b1b";
    ctx.beginPath();
    ctx.arc(0, -15, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawMirroredParallax(src, bgW, bgH, parallaxFactor) {
    const worldScroll = cameraX * parallaxFactor;
    const firstTile = Math.floor(worldScroll / bgW);
    const scrollOffset = ((worldScroll % bgW) + bgW) % bgW;
    // Кожен непарний тайл віддзеркалюється по горизонталі, щоб не було видно склейки (шва)
    for (let k = 0; k < 2; k++) {
        const tileIdx = firstTile + k;
        const drawX = k * bgW - scrollOffset;
        ctx.save();
        if (Math.abs(tileIdx) % 2 === 1) {
            ctx.translate(drawX + bgW, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(src, 0, 0, bgW + 1, bgH);
        } else {
            ctx.drawImage(src, drawX, 0, bgW + 1, bgH);
        }
        ctx.restore();
    }
}

function drawBackground() {
    const lvl = LEVELS[currentLevelIdx];
    groundY = (typeof getGroundY === 'function') ? getGroundY() : Math.round(canvas.height * 0.78);
    if (currentLevelIdx === 3) {
        const bgW = canvas.width;
        const bgH = canvas.height;
        ensureBgVideosPlaying();
        const kholodnyiSrc = (bgKholodnyiVideo && bgKholodnyiVideo.ready && bgKholodnyiVideo.readyState >= 2)
            ? bgKholodnyiVideo
            : (kholodnyiYarBgImg && kholodnyiYarBgImg.complete && kholodnyiYarBgImg.naturalWidth > 0 ? kholodnyiYarBgImg : null);
        if (kholodnyiSrc) {
            drawMirroredParallax(kholodnyiSrc, bgW, bgH, 0.22);
        } else {
            const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
            grad.addColorStop(0, '#1e3c72');
            grad.addColorStop(1, '#4f7a3e');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        return;
    }

    // На 4-му рівні 2-го блоку (Кримський міст) показуємо завантажений фон Кримського мосту!
    if (lvl.bgKey && sprites[lvl.bgKey] && sprites[lvl.bgKey].loaded) {
        const bgW = canvas.width;
        const bgH = canvas.height;
        const scrollOffset = ((cameraX * 0.22) % bgW + bgW) % bgW;
        ctx.drawImage(sprites[lvl.bgKey], -scrollOffset, 0, bgW, bgH);
        ctx.drawImage(sprites[lvl.bgKey], bgW - scrollOffset, 0, bgW, bgH);
    } else if (lvl.sceneType === 'modern_war' && ((bgSnakeVideo && bgSnakeVideo.ready && bgSnakeVideo.readyState >= 2) || (bgVillageVideo && bgVillageVideo.ready && bgVillageVideo.readyState >= 2) || (sprites.bg_village && sprites.bg_village.loaded))) {
        // Рівень 6: Зміїний острів та крейсер «Москва» — відеофон snake_island_bg.mp4 з віддзеркаленням без шва
        const bgW = canvas.width;
        const bgH = canvas.height;
        ensureBgVideosPlaying();
        const snakeSrc = (bgSnakeVideo && bgSnakeVideo.ready && bgSnakeVideo.readyState >= 2)
            ? bgSnakeVideo
            : ((bgVillageVideo && bgVillageVideo.ready && bgVillageVideo.readyState >= 2) ? bgVillageVideo : sprites.bg_village);
        drawMirroredParallax(snakeSrc, bgW, bgH, 0.25);
        ctx.fillStyle = "rgba(10, 15, 25, 0.14)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (lvl.sceneType === 'modern_bridge' && ((bgBridgeVideo && bgBridgeVideo.ready && bgBridgeVideo.readyState >= 2) || (sprites.bg_bridge && sprites.bg_bridge.loaded))) {
        // Рівень 8: Підрив Кримського мосту — повернено crimean_bridge_bg.mp4 з віддзеркаленням без шва
        const bgW = canvas.width;
        const bgH = canvas.height;
        ensureBgVideosPlaying();
        const bridgeSrc = (bgBridgeVideo && bgBridgeVideo.ready && bgBridgeVideo.readyState >= 2) ? bgBridgeVideo : sprites.bg_bridge;
        drawMirroredParallax(bridgeSrc, bgW, bgH, 0.25);
        ctx.fillStyle = "rgba(10, 15, 25, 0.16)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (lvl.sceneType === 'cossack_sich' && ((bgSichVideo && bgSichVideo.ready && bgSichVideo.readyState >= 2) || (sprites.bg_sich && sprites.bg_sich.loaded))) {
        // Рівень 1: Запорозька Січ — відеофон zaporozhska_sich_bg.mp4 з віддзеркаленням без шва
        const bgW = canvas.width;
        const bgH = canvas.height;
        ensureBgVideosPlaying();
        const sichSrc = (bgSichVideo && bgSichVideo.ready && bgSichVideo.readyState >= 2) ? bgSichVideo : sprites.bg_sich;
        drawMirroredParallax(sichSrc, bgW, bgH, 0.25);
    } else if ((bgVillageVideo && bgVillageVideo.ready && bgVillageVideo.readyState >= 2) || (sprites.bg_village && sprites.bg_village.loaded)) {
        // Інші рівні з відеофоном ukraine_village_bg.mp4 — також із віддзеркаленням без шва
        const bgW = canvas.width;
        const bgH = canvas.height;
        ensureBgVideosPlaying();
        const villageSrc = (bgVillageVideo && bgVillageVideo.ready && bgVillageVideo.readyState >= 2) ? bgVillageVideo : sprites.bg_village;
        drawMirroredParallax(villageSrc, bgW, bgH, 0.25);
    } else {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        skyGrad.addColorStop(0, lvl.sky[0]);
        skyGrad.addColorStop(1, lvl.sky[1]);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Окрема атмосфера та підпис для кожного рівня 3-ї епохи (9–12)
    if (lvl.sceneType && lvl.sceneType.startsWith('future_')) {
        ctx.save();
        const fOverlays = {
            future_1: { tint: "rgba(10, 25, 85, 0.14)", border: "#00e5ff", text: "РІВЕНЬ 9 • НІЧНИЙ НЕОНОВИЙ КИЇВ" },
            future_2: { tint: "rgba(255, 145, 0, 0.16)", border: "#ffd54f", text: "РІВЕНЬ 10 • СВІТАНОК НАД ДНІПРОМ" },
            future_3: { tint: "rgba(123, 31, 162, 0.18)", border: "#ea80fc", text: "РІВЕНЬ 11 • ВЕЧІРНІ ВОГНІ МЕГАПОЛІСУ" },
            future_4: { tint: "rgba(0, 150, 136, 0.16)", border: "#69f0ae", text: "РІВЕНЬ 12 • ЕКО-СТОЛИЦЯ МАЙБУТНЬОГО" }
        };
        const cfg = fOverlays[lvl.sceneType] || fOverlays.future_1;
        ctx.fillStyle = cfg.tint;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "rgba(8, 15, 32, 0.58)";
        ctx.fillRect(24, 58, 390, 38);
        ctx.strokeStyle = cfg.border;
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 58, 390, 38);
        ctx.fillStyle = cfg.border;
        ctx.font = "bold 18px Oswald, Arial";
        ctx.fillText(cfg.text, 38, 83);
        ctx.restore();
    }

    // Тематичний банер на фоні для Чорнобаївки (3-й рівень 3-го блоку) або Кримського мосту
    if (lvl.sceneType === 'chornobaivka') {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.fillRect(24, 58, 360, 42);
        ctx.strokeStyle = "#ffd700";
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 58, 360, 42);
        ctx.fillStyle = "#ffd700";
        ctx.font = "bold 20px Oswald, Arial";
        ctx.fillText("ЧОРНОБАЇВКА • СЕРІЯ 26:0", 42, 86);
        ctx.restore();
    } else if (lvl.sceneType === 'modern_bridge') {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(24, 58, 370, 42);
        ctx.strokeStyle = "#ff7043";
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 58, 370, 42);
        ctx.fillStyle = "#ffcc80";
        ctx.font = "bold 20px Oswald, Arial";
        ctx.fillText("08.10.2022 • КРИМСЬКИЙ МІСТ УРАЖЕНО", 40, 86);
        ctx.restore();
    }
}

function draw() {
    const nowSec = performance.now() / 1000;
    drawBackground();
    const groundY = getGroundY();

    ctx.save();
    ctx.scale(0.86, 0.86);
    ctx.translate(-Math.floor(cameraX), -Math.floor(cameraY));


// Хата / будівля — вища за героя (приблизно 1.75x висоти героя)
function drawHeroScaleHouse(ctx, x, groundY, heroH, era) {
    const houseH = Math.round(heroH * 1.75);
    const houseW = Math.round(houseH * 1.15);
    const wallH = Math.round(houseH * 0.56);
    const roofH = houseH - wallH;
    const left = x;
    const top = groundY - houseH;
    const wallTop = top + roofH;

    ctx.save();
    // Тінь під хатою
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.fillRect(left - 4, groundY - 3, houseW + 8, 6);

    // Стіни
    ctx.fillStyle = era === 0 ? "#f5ebd6" : (era === 1 ? "#e8e4dc" : "#273549");
    ctx.fillRect(left + 8, wallTop, houseW - 16, wallH);
    ctx.strokeStyle = "#4a2c11";
    ctx.lineWidth = 2;
    ctx.strokeRect(left + 8, wallTop, houseW - 16, wallH);

    // Двері
    const doorW = Math.max(16, Math.round(houseW * 0.17));
    const doorH = Math.max(30, Math.round(wallH * 0.62));
    ctx.fillStyle = "#6d3b1e";
    ctx.fillRect(left + Math.round(houseW * 0.24), groundY - doorH, doorW, doorH);

    // Вікно
    const winSize = Math.max(16, Math.round(wallH * 0.28));
    ctx.fillStyle = era === 2 ? "#38bdf8" : "#87ceeb";
    ctx.fillRect(left + Math.round(houseW * 0.56), wallTop + Math.round(wallH * 0.22), winSize, winSize);
    ctx.strokeStyle = "#4a2c11";
    ctx.strokeRect(left + Math.round(houseW * 0.56), wallTop + Math.round(wallH * 0.22), winSize, winSize);

    // Дах
    ctx.fillStyle = era === 0 ? "#8b5a2b" : (era === 1 ? "#7c2d12" : "#0ea5e9");
    ctx.beginPath();
    ctx.moveTo(left - 6, wallTop + 2);
    ctx.lineTo(left + houseW / 2, top);
    ctx.lineTo(left + houseW + 6, wallTop + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#3b1f0e";
    ctx.stroke();
    ctx.restore();
}

// Поле пшениці — приблизно по пояс герою (~0.48 * висоти героя)
function drawWaistHighWheatField(ctx, startX, endX, groundY, heroH, nowSec) {
    const stalkH = Math.round(heroH * 0.48);
    ctx.save();
    for (let wx = startX; wx < endX; wx += 14) {
        const sway = Math.sin(nowSec * 1.4 + wx * 0.04) * 5;
        const tipX = wx + sway;
        const tipY = groundY - stalkH;

        ctx.strokeStyle = "#d9a726";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(wx, groundY);
        ctx.quadraticCurveTo(wx + sway * 0.4, groundY - stalkH * 0.55, tipX, tipY);
        ctx.stroke();

        // Колосся зверху
        ctx.fillStyle = "#f2c94c";
        ctx.beginPath();
        ctx.ellipse(tipX, tipY - 3, 2.8, 6.5, sway * 0.04, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

    if (!player.flyingCar) {
        // Земля вздовж усього рівня (3400px)
        ctx.fillStyle = "#4b8b3b";
        ctx.fillRect(0, groundY, LEVEL_WIDTH, 12);
        ctx.fillStyle = "#6d4423";
        ctx.fillRect(0, groundY + 12, LEVEL_WIDTH, 24);
        ctx.fillStyle = "#2b190c";
        ctx.fillRect(0, groundY + 36, LEVEL_WIDTH, 120);
    }

    const currentHeroH = (player && player.h) ? player.h : BASE_PLAYER_H;

    // ПЛАТФОРМИ 4 ПОВЕРХІВ
    for (let plat of platforms) {
        const platSprKey = plat.cossackSpriteKey || plat.spriteKey;
        const pspr = platSprKey && sprites[platSprKey];
        if (pspr && pspr.loaded) {
            ctx.drawImage(pspr, plat.x, plat.drawTop, plat.w, plat.drawH);
        } else {
            ctx.fillStyle = "#8c583a";
            ctx.fillRect(plat.x, plat.y - 6, plat.w, 6);
            ctx.fillStyle = "#4a2c18";
            ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        }
    }

    // Бочки
    for (let b of barrels) {
        if (b.chopped) continue;
        ctx.save();
        ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
        ctx.rotate(b.angle);
        if (sprites.barrel && sprites.barrel.loaded) {
            ctx.drawImage(sprites.barrel, -b.w * 0.725, -b.h * 0.725, b.w * 1.45, b.h * 1.45);
        } else {
            ctx.fillStyle = "#8d4e2a";
            ctx.beginPath();
            ctx.arc(0, 0, b.w / 2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // Ящики
    for (let c of crates) {
        if (c.broken) continue;
        if (sprites.crate && sprites.crate.loaded) {
            ctx.drawImage(sprites.crate, c.x - c.w * 0.22, c.y - c.h * 0.44, c.w * 1.44, c.h * 1.44);
        } else {
            ctx.fillStyle = c.hits === 1 ? "#b57238" : "#9c6635";
            ctx.fillRect(c.x, c.y, c.w, c.h);
        }
    }

    // Предмети (включно з пляшкою горілки)
    for (let item of items) {
        if (item.collected) continue;
        const sprKey = item.type;
        if (item.type === 'vodka') {
            if (sprites.vodka && sprites.vodka.loaded) {
                ctx.drawImage(sprites.vodka, item.x, item.y - 4, 48, 72);
            } else {
                ctx.fillStyle = "#81d4fa";
                ctx.fillRect(item.x + 8, item.y + 8, 28, 46);
            }
            ctx.font = "bold 15px Oswald, Arial";
            ctx.fillStyle = "#ffeb3b";
            ctx.fillText("Горілка", item.x - 2, item.y - 10);
        } else if (item.type === 'diamond') {
            const pulse = Math.sin(performance.now() * 0.006) * 6;
            ctx.save();
            ctx.translate(item.x + 34, item.y + 34 + pulse * 0.5);
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 18;
            ctx.fillStyle = "#00e5ff";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, -36);
            ctx.lineTo(32, -6);
            ctx.lineTo(0, 36);
            ctx.lineTo(-32, -6);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.stroke();
            ctx.font = "bold 17px Oswald, Arial";
            ctx.textAlign = "center";
            ctx.fillStyle = "#ffd700";
            ctx.fillText("💎 МІНІ-ГРА", 0, -44);
            ctx.restore();
        } else if (item.type === 'laser') {
            const pulse = Math.sin(performance.now() * 0.008) * 3;
            ctx.save();
            ctx.fillStyle = '#00f5d4';
            ctx.shadowColor = '#00f5d4';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(item.x + 24, item.y + 24 + pulse, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#06283d';
            ctx.font = 'bold 18px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('⚡', item.x + 24, item.y + 25 + pulse);
            ctx.restore();
        } else if (item.type === 'coin') {
            const bob = Math.sin(performance.now() * 0.007 + item.x) * 3;
            ctx.save();
            ctx.translate(item.x + 22, item.y + 22 + bob);
            ctx.fillStyle = "#ffd700";
            ctx.strokeStyle = "#b8860b";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 17, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#7a4900";
            ctx.font = "bold 16px Oswald, Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("₴", 0, 1);
            ctx.restore();
        } else if (sprites[sprKey] && sprites[sprKey].loaded) {
            const itemDrawW = item.type === 'pistol' ? 66 : 54;
            const itemDrawH = item.type === 'pistol' ? 42 : 54;
            ctx.drawImage(sprites[sprKey], item.x, item.y, itemDrawW, itemDrawH);
        } else {
            ctx.font = "40px Arial";
            let icon = item.type === 'heart' ? "❤️" : (item.type === 'knife' ? "🗡️" : "🔫");
            ctx.fillText(icon, item.x, item.y + 40);
        }
    }

    // 6 РІЗНИХ ВОРОГІВ НА РІВЕНЬ (підхоплюють enemy_b1_1..6, enemy_b2_1..6, enemy_b3_1..6)
    for (let en of enemies) {
        if (en.defeated || en.hp <= 0) {
            const gSpr = getEnemyGraveSprite(en);
            const baseY = Math.min(groundY, en.y + en.h);
            if (gSpr && gSpr.naturalWidth > 0) {
                const natW = gSpr.naturalWidth;
                const natH = gSpr.naturalHeight;
                const gh = Math.min(144, Math.max(96, Math.round(en.h * 1.38)));
                const gw = Math.round(gh * (natW / natH));
                const gx = en.x + en.w / 2 - gw / 2;
                const gy = baseY - gh + 9;
                ctx.drawImage(gSpr, gx, gy, gw, gh);
            }
            continue;
        }
        let enemySprite = sprites[en.spriteKey];
        if (currentLevelIdx === 3) {
            const unrPool = ['enemy_unr_red', 'enemy_unr_cheka', 'enemy_unr_white', 'enemy_unr_polish'];
            const baseKey = unrPool[(en._unrIdx ?? (en._unrIdx = Math.floor(Math.random() * unrPool.length))) % unrPool.length];
            const frameIdx = Math.floor((en.animPhase || 0) * 1.4) % 6;
            const frameSpr = sprites[`${baseKey}_walk_${frameIdx}`] || sprites[baseKey];
            if (frameSpr && (frameSpr.loaded || (frameSpr.complete && frameSpr.naturalWidth > 0))) {
                enemySprite = frameSpr;
            }
        }
        if (!enemySprite || !enemySprite.loaded) {
            enemySprite = sprites[en.fallbackKey];
        }
        const isStreltsy = (en.spriteKey === 'enemy_b1_6');
        const isHordeRaider = (en.spriteKey === 'enemy_b1_3');
        const isJanissaryFast = (en.spriteKey === 'enemy_b1_1');
        const isJanissarySlow = (en.spriteKey === 'enemy_b1_2');
        const isPikeman = (en.spriteKey === 'enemy_b1_5');
        let usingFrameAnim = false;
        if (isStreltsy) {
            if ((en.axeSwingTimer || 0) > 0) {
                const atkIdx = Math.floor(en.axeSwingTimer / 10) % 6;
                const atkSpr = sprites[`enemy_b1_6_attack_${atkIdx}`];
                if (atkSpr && atkSpr.loaded) {
                    enemySprite = atkSpr;
                    usingFrameAnim = true;
                }
            } else {
                const walkIdx = Math.floor((en.walkAnimTimer || 0) / 12) % 4;
                const walkSpr = sprites[`enemy_b1_6_walk_${walkIdx}`];
                if (walkSpr && walkSpr.loaded) {
                    enemySprite = walkSpr;
                    usingFrameAnim = true;
                }
            }
        } else if (isJanissaryFast || isJanissarySlow) {
            if ((en.shootTimer || 0) > 0) {
                const shootIdx = Math.min(5, Math.floor((48 - en.shootTimer) / 8));
                const shootSpr = sprites[`enemy_b1_1_shoot_${shootIdx}`];
                if (shootSpr && shootSpr.loaded) {
                    enemySprite = shootSpr;
                    usingFrameAnim = true;
                }
            } else {
                const animDiv = isJanissaryFast ? 8 : 15;
                const walkIdx = Math.floor((en.walkAnimTimer || 0) / animDiv) % 6;
                const walkSpr = sprites[`enemy_b1_1_walk_${walkIdx}`];
                if (walkSpr && walkSpr.loaded) {
                    enemySprite = walkSpr;
                    usingFrameAnim = true;
                }
            }
        } else if (isHordeRaider) {
            const walkIdx = Math.floor((en.walkAnimTimer || 0) / 11) % 6;
            const walkSpr = sprites[`enemy_b1_3_walk_${walkIdx}`];
            if (walkSpr && walkSpr.loaded) {
                enemySprite = walkSpr;
                usingFrameAnim = true;
            }
        } else if (isPikeman) {
            if ((en.axeSwingTimer || 0) > 0) {
                const atkIdx = Math.floor(en.axeSwingTimer / 10) % 6;
                const atkSpr = sprites[`enemy_b1_5_attack_${atkIdx}`];
                if (atkSpr && atkSpr.loaded) {
                    enemySprite = atkSpr;
                    usingFrameAnim = true;
                }
            } else {
                const walkIdx = Math.floor((en.walkAnimTimer || 0) / 11) % 6;
                const walkSpr = sprites[`enemy_b1_5_walk_${walkIdx}`];
                if (walkSpr && walkSpr.loaded) {
                    enemySprite = walkSpr;
                    usingFrameAnim = true;
                }
            }
        }

        const phase = en.animPhase || 0;
        const bobY = usingFrameAnim ? 0 : (en.flying ? Math.sin(phase * 1.2) * 5 : Math.abs(Math.sin(phase)) * -6);
        const tilt = usingFrameAnim ? 0 : (en.flying ? Math.sin(phase * 0.9) * 0.12 : Math.sin(phase) * 0.06);
        const scaleX = usingFrameAnim ? 1 : (1 + Math.sin(phase * 2) * 0.035);
        const scaleY = usingFrameAnim ? 1 : (1 - Math.sin(phase * 2) * 0.035);
        const dirSign = (typeof en.facingDir === 'number') ? en.facingDir : (en.vx < 0 ? -1 : 1);

        if (enemySprite && enemySprite.loaded) {
            ctx.save();
            const cx = en.x + en.w / 2;
            const cy = en.y + en.h + bobY;
            ctx.translate(cx, cy);
            ctx.rotate(tilt);
            ctx.scale(dirSign * scaleX, scaleY);
            const drawW = usingFrameAnim ? Math.round(en.w * 1.25) : en.w;
            const drawH = usingFrameAnim ? Math.round(en.h * 1.08) : en.h;
            ctx.drawImage(enemySprite, -drawW / 2, -drawH, drawW, drawH);
            ctx.restore();
        } else {
            ctx.fillStyle = en.era === 1 ? "#3e4e2c" : (en.era === 2 ? "#263238" : "#8b0000");
            ctx.fillRect(en.x, en.y + bobY, en.w, en.h);
        }

        // Підпис типу ворога над головою
        if (en.label) {
            ctx.font = "bold 12px Oswald, Arial";
            ctx.textAlign = "center";
            ctx.fillStyle = "rgba(0, 0, 0, 0.68)";
            ctx.fillRect(en.x + en.w / 2 - 58, en.y - 20, 116, 16);
            ctx.fillStyle = "#ff8a80";
            ctx.fillText(en.label, en.x + en.w / 2, en.y - 8);
            ctx.textAlign = "left";
            // V36: шкала HP ворога під його назвою, з'являється на 1.8 с при зміні HP
            if (typeof en.hp === 'number') {
                if (typeof en._v36MaxHp !== 'number' || en._v36MaxHp <= 0) {
                    en._v36MaxHp = Math.max(en.maxHp || en.hp || 1, en.hp || 1);
                    en._v36LastHp = en.hp;
                    en._v36ShowUntil = 0;
                } else if (en.hp > en._v36MaxHp) {
                    en._v36MaxHp = en.hp;
                }
                if (en.hp !== en._v36LastHp) {
                    en._v36LastHp = en.hp;
                    if (en.hp > 0 && !en.defeated && !en.dead) {
                        en._v36ShowUntil = performance.now() + 1800;
                    } else {
                        en._v36ShowUntil = 0;
                    }
                }
                const nowHp = performance.now();
                if (en.hp > 0 && !en.defeated && !en.dead && en._v36ShowUntil && nowHp <= en._v36ShowUntil) {
                    const rem = en._v36ShowUntil - nowHp;
                    const alpha = rem < 350 ? Math.max(0, rem / 350) : 1;
                    const barW = 84;
                    const barH = 6;
                    const bx = en.x + en.w / 2 - barW / 2;
                    const by = en.y - 2;
                    const pct = Math.max(0, Math.min(1, en.hp / Math.max(1, en._v36MaxHp)));
                    const col = pct > 0.6 ? '#22c55e' : (pct > 0.34 ? '#f59e0b' : '#ef4444');
                    ctx.save();
                    ctx.globalAlpha = alpha;
                    ctx.fillStyle = 'rgba(15, 10, 8, 0.88)';
                    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
                    ctx.fillStyle = col;
                    ctx.fillRect(bx, by, barW * pct, barH);
                    ctx.strokeStyle = 'rgba(255, 244, 196, 0.95)';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(bx - 0.5, by - 0.5, barW + 1, barH + 1);
                    ctx.restore();
                }
            }
        }

        // Хмаринка з фразою ворога при наближенні
        if (en.speechTimer > 0 && en.speechText) {
            ctx.save();
            const alpha = en.speechTimer < 30 ? en.speechTimer / 30 : 1;
            ctx.globalAlpha = alpha;
            ctx.font = "bold 13px Oswald, Arial";
            const textW = ctx.measureText(en.speechText).width;
            const bw = Math.max(64, textW + 18);
            const bh = 24;
            const bx = en.x + en.w / 2 - bw / 2;
            const by = en.y - 50;
            ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
            ctx.strokeStyle = "#1f2937";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(bx, by, bw, bh, 8) : ctx.rect(bx, by, bw, bh);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#111827";
            ctx.textAlign = "center";
            ctx.fillText(en.speechText, en.x + en.w / 2, by + 16);
            ctx.textAlign = "left";
            ctx.restore();
        }
    }

    // Драбини (на передньому плані перед платформами, одним суцільним спрайтом)
    for (let lad of ladders) {
        if (sprites.ladder && sprites.ladder.complete && sprites.ladder.naturalWidth > 0) {
            ctx.drawImage(sprites.ladder, lad.x, lad.y, lad.w, lad.h);
        } else {
            ctx.fillStyle = "#8d6e63";
            ctx.fillRect(lad.x, lad.y, 8, lad.h);
            ctx.fillRect(lad.x + lad.w - 8, lad.y, 8, lad.h);
            for (let ry = lad.y + 20; ry < lad.y + lad.h; ry += 28) {
                ctx.fillRect(lad.x, ry, lad.w, 6);
            }
        }
    }

    // Канати (на передньому плані перед платформами, одним суцільним спрайтом)
    for (let rp of ropes) {
        if (sprites.rope && sprites.rope.complete && sprites.rope.naturalWidth > 0) {
            ctx.drawImage(sprites.rope, rp.x - 10, rp.y, 20, rp.h);
        } else {
            ctx.strokeStyle = "#d7b377";
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(rp.x, rp.y);
            ctx.lineTo(rp.x, rp.y + rp.h);
            ctx.stroke();
        }
    }

    // Кущ коноплі (1 на рівень, збільшений у 2 рази, на передньому плані)
    if (hempBushes && hempBushes.length) {
        for (const hb of hempBushes) {
            if (hb.taken) continue;
            if (hempBushImg && hempBushImg.complete && hempBushImg.naturalWidth > 0) {
                ctx.drawImage(hempBushImg, hb.x, hb.y, hb.w, hb.h);
            } else {
                ctx.fillStyle = "#2e7d32";
                ctx.beginPath();
                ctx.arc(hb.x + hb.w / 2, hb.y + hb.h / 2, hb.w / 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    // Герой (сповільнена анімація удару шаблею 42 кадри)
    ctx.save();
    if (player.invulnTimer % 10 > 5) ctx.globalAlpha = 0.5;

    if (player.flyingCar) {
        const boosting = keys.boost || player.boostTimer > 0;
        const hoverY = Math.sin(nowSec * 3.4) * 5;
        const tiltAngle = (-player.vy * 0.025) + (boosting ? 0.06 : 0);
        const carW = Math.round(player.w * 2.15);
        const carH = Math.round(player.h * 1.1);
        const carCx = player.x + player.w / 2;
        const carCy = player.y + player.h * 0.55 + hoverY;

        ctx.save();
        ctx.translate(carCx, carCy);
        ctx.rotate(tiltAngle);
        if (player.facing === -1) ctx.scale(-1, 1);

        const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, carW * 0.62);
        glow.addColorStop(0, boosting ? "rgba(0, 229, 255, 0.52)" : "rgba(56, 189, 248, 0.32)");
        glow.addColorStop(1, "rgba(0, 229, 255, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, carW * 0.62, 0, Math.PI * 2);
        ctx.fill();

        const jetLen = (boosting ? 68 : 30) + Math.sin(nowSec * 24) * 10;
        ctx.fillStyle = boosting ? "rgba(0, 229, 255, 0.95)" : "rgba(255, 193, 7, 0.9)";
        ctx.beginPath();
        ctx.moveTo(-carW * 0.42, -10);
        ctx.lineTo(-carW * 0.42 - jetLen, 0);
        ctx.lineTo(-carW * 0.42, 10);
        ctx.closePath();
        ctx.fill();

        if (sprites.flying_car && sprites.flying_car.complete && sprites.flying_car.naturalWidth > 0) {
            ctx.drawImage(sprites.flying_car, -carW / 2, -carH / 2, carW, carH);
        } else {
            ctx.fillStyle = "#1565c0";
            ctx.fillRect(-carW * 0.45, -carH * 0.24, carW * 0.9, carH * 0.48);
            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(-carW * 0.15, -carH * 0.36, carW * 0.4, carH * 0.2);
        }

        ctx.restore();
    } else {
        const heroEraIdx = (LEVELS[currentLevelIdx] && typeof LEVELS[currentLevelIdx].era === 'number') ? LEVELS[currentLevelIdx].era : 0;
        const eraBaseSpr = sprites[`hero_era${heroEraIdx}`];
        const hasCustomEraSprite = !!(eraBaseSpr && eraBaseSpr.loaded);
        let activeSprite = hasCustomEraSprite ? eraBaseSpr : sprites.hero;

        if (player.attackTimer > 0) {
            const elapsed = player.attackDuration - player.attackTimer;
            const kickSpeedMult = (heroEraIdx === 1) ? 1.25 : 1.0;
            const frameIdx = Math.min(5, Math.floor(((elapsed * kickSpeedMult) / player.attackDuration) * 6));
            const eraAtkSpr = (heroEraIdx === 1 && sprites[`hero_era1_kick_${frameIdx}`] && sprites[`hero_era1_kick_${frameIdx}`].loaded)
                ? sprites[`hero_era1_kick_${frameIdx}`]
                : sprites[`hero_era${heroEraIdx}_attack_${frameIdx}`];
            const atkSpr = (eraAtkSpr && eraAtkSpr.loaded) ? eraAtkSpr : (!hasCustomEraSprite ? sprites[`hero_attack_${frameIdx}`] : null);
            if (atkSpr && atkSpr.loaded) {
                activeSprite = atkSpr;
            }
        } else if (player.onClimbable) {
            const climbIdx = Math.floor((player.climbAnimTimer || 0) / 6) % 6;
            const clmSpr = sprites[`hero_climb_${climbIdx}`];
            if (clmSpr && clmSpr.loaded) {
                activeSprite = clmSpr;
            }
        } else if (player.jumpsLeft < 2 && !player.onClimbable) {
            let jumpIdx = 2;
            if (player.vy < -10) jumpIdx = 0;
            else if (player.vy < -4) jumpIdx = 1;
            else if (player.vy <= 3) jumpIdx = 2;
            else if (player.vy <= 8) jumpIdx = 3;
            else if (player.vy <= 13) jumpIdx = 4;
            else jumpIdx = 5;
            const eraJmpSpr = sprites[`hero_era${heroEraIdx}_jump_${jumpIdx}`];
            const jmpSpr = (eraJmpSpr && eraJmpSpr.loaded) ? eraJmpSpr : (!hasCustomEraSprite ? sprites[`hero_jump_${jumpIdx}`] : null);
            if (jmpSpr && jmpSpr.loaded) {
                activeSprite = jmpSpr;
            }
        } else if (Math.abs(player.vx) > 0.35 && !player.onClimbable) {
            const walkIdx = Math.floor(player.walkAnimTimer / 6) % 6;
            if (heroEraIdx === 1) {
                const zsuWalkSpr = sprites[`hero_era1_attack_${walkIdx}`] || sprites.hero_era1;
                if (zsuWalkSpr && zsuWalkSpr.loaded) {
                    activeSprite = zsuWalkSpr;
                }
            } else {
                const eraWlkSpr = sprites[`hero_era${heroEraIdx}_walk_${walkIdx}`];
                const wlkSpr = (eraWlkSpr && eraWlkSpr.loaded)
                    ? eraWlkSpr
                    : (!hasCustomEraSprite ? sprites[`hero_walk_${walkIdx}`] : null);
                if (wlkSpr && wlkSpr.loaded) {
                    activeSprite = wlkSpr;
                }
            }
        }

        // Збереження пропорцій спрайта героя (без приплюснутості та витягування)
        let drawW = Math.round(player.w * 1.14);
        let drawH = Math.round(player.h * 0.96);
        if (activeSprite && activeSprite.loaded && activeSprite.img && activeSprite.img.naturalWidth > 0 && activeSprite.img.naturalHeight > 0) {
            const natW = activeSprite.img.naturalWidth;
            const natH = activeSprite.img.naturalHeight;
            const ratio = natH / natW;
            if (heroEraIdx === 1) {
                // 2-га епоха (ЗСУ): квадратні кадри стрибка 256x256 та високий спрайт стояння/ходу
                if (ratio <= 1.15) {
                    // Кадри стрибка hero_era2_jump_0..5 (1:1): робимо вищими, щоб не здавалися меншими
                    drawH = Math.round(player.h * 1.06);
                    drawW = Math.round(drawH * 0.92);
                } else {
                    // Стояння/ходьба (hero_era1.png 439x1002): м'яко обмежуємо витягнутість
                    const targetRatio = Math.min(ratio, 1.82);
                    drawH = Math.round(player.h * 1.04);
                    drawW = Math.max(Math.round(player.w * 0.96), Math.round(drawH / targetRatio));
                }
            } else {
                const targetRatio = Math.max(1.15, Math.min(ratio, 1.85));
                drawH = Math.round(player.h * 0.98);
                drawW = Math.max(Math.round(player.w * 0.85), Math.round(drawH / targetRatio));
            }
        }
        const drawX = player.x + Math.round((player.w - drawW) / 2);
        const drawY = (player.y + player.h) - drawH;

        if (activeSprite && activeSprite.loaded) {
            if (player.facing === -1) {
                ctx.translate(drawX + drawW, drawY);
                ctx.scale(-1, 1);
                ctx.drawImage(activeSprite, 0, 0, drawW, drawH);
            } else {
                ctx.drawImage(activeSprite, drawX, drawY, drawW, drawH);
            }
        } else {
            ctx.fillStyle = "#1e5aa8";
            ctx.fillRect(player.x, player.y, player.w, player.h);
        }
    }
    ctx.restore();

    // Кулі яничарів
    for (const b of enemyBullets) {
        ctx.save();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff5400';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    }

    for (let p of projectiles) {
        if (p.type === 'laser') {
            ctx.save();
            ctx.fillStyle = "#00f5d4";
            ctx.shadowColor = "#00f5d4";
            ctx.shadowBlur = 14;
            ctx.fillRect(p.x - 28, p.y - 4, 56, 10);
            ctx.restore();
        } else {
            ctx.fillStyle = p.type === 'knife' ? "#dcdcdc" : "#00e5ff";
            ctx.fillRect(p.x, p.y, p.type === 'knife' ? 20 : 14, 6);
        }
    }

    if (futureObstacles && futureObstacles.length > 0) {
        for (const obs of futureObstacles) {
            ctx.save();
            if (obs.kind === 'traffic_light') {
                ctx.fillStyle = '#1f2937';
                ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 2;
                ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
                const activeIdx = (trafficRedPauseTimer > 0 && obs.triggeredPause) ? 0 : (trafficLightState === 'red' ? 0 : (trafficLightState === 'yellow' ? 1 : 2));
                const colors = ['#ef4444', '#f59e0b', '#22c55e'];
                colors.forEach((col, idx) => {
                    ctx.fillStyle = (idx === activeIdx) ? col : 'rgba(255,255,255,0.16)';
                    ctx.beginPath();
                    ctx.arc(obs.x + obs.w / 2, obs.y + 16 + idx * 26, 8, 0, Math.PI * 2);
                    ctx.fill();
                });
            } else {
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(obs.x + obs.w / 2 - 3, obs.y + obs.h - 10, 6, 14);
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.arc(obs.x + obs.w / 2, obs.y + obs.h / 2, obs.w / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(obs.x + 8, obs.y + obs.h / 2 - 5, obs.w - 16, 10);
            }
            ctx.restore();
        }
    }

    if (futureExplosions && futureExplosions.length > 0) {
        for (const ex of futureExplosions) {
            ctx.save();
            const grad = ctx.createRadialGradient(ex.x, ex.y, 2, ex.x, ex.y, ex.r);
            if (ex.isLaser) {
                grad.addColorStop(0, `rgba(255,255,255,${ex.alpha})`);
                grad.addColorStop(0.45, `rgba(0,245,212,${ex.alpha * 0.9})`);
                grad.addColorStop(1, 'rgba(0,119,182,0)');
            } else {
                grad.addColorStop(0, `rgba(255,250,190,${ex.alpha})`);
                grad.addColorStop(0.5, `rgba(255,110,0,${ex.alpha * 0.85})`);
                grad.addColorStop(1, 'rgba(200,20,0,0)');
            }
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(ex.x, ex.y, ex.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    if (laserTimer > 0 || trafficRedPauseTimer > 0) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.font = 'bold 16px sans-serif';
        if (laserTimer > 0) {
            ctx.fillStyle = 'rgba(0, 245, 212, 0.95)';
            ctx.fillText(`⚡ ЛАЗЕР: ${(laserTimer / 60).toFixed(1)}с`, 18, 86);
        }
        if (trafficRedPauseTimer > 0) {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.96)';
            ctx.fillText(`🛑 ЧЕРВОНЕ СВІТЛО: ${(trafficRedPauseTimer / 60).toFixed(1)}с`, 18, 112);
        }
        ctx.restore();
    }

    for (let pt of particles) {
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, 4, 4);
    }

    // Прапор фінішу рівня (в 3-й епосі польоту вліво — біля 220px)
    const finishDrawX = (player && player.flyingCar) ? ((player.flightDir === 1) ? ERA3_LEVEL_WIDTH - 300 : 220) : LEVEL_FINISH_X;
    if (sprites.flag && sprites.flag.loaded) {
        ctx.drawImage(sprites.flag, finishDrawX, groundY - 140, 74, 140);
    } else {
        ctx.fillStyle = "#5c3317";
        ctx.fillRect(finishDrawX, groundY - 140, 8, 140);
        ctx.fillStyle = "#0057b7";
        ctx.fillRect(finishDrawX + 8, groundY - 140, 60, 20);
        ctx.fillStyle = "#ffd700";
        ctx.fillRect(finishDrawX + 8, groundY - 120, 60, 20);
    }

    // ПАРАЛАКС-ТРАВА ПУЧКАМИ НА ПЕРЕДНЬОМУ ПЛАНІ (трохи вище стопи козака)
    const __curEra = (typeof currentLevelIndex !== 'undefined' && LEVELS[currentLevelIndex]) ? LEVELS[currentLevelIndex].era : 0;
    if (__curEra !== 2 && !player.flyingCar && sprites.grass_parallax && sprites.grass_parallax.loaded) {
        const grassH = Math.round(currentHeroH * 0.25); // ~33px при зрості козака 132px (трохи вище стопи)
        const grassW = Math.round(grassH * (sprites.grass_parallax.naturalWidth / sprites.grass_parallax.naturalHeight));
        const parallaxShift = Math.floor(cameraX * 0.14);
        const stepX = grassW + 175;
        ctx.save();
        for (let gx = -stepX; gx < LEVEL_WIDTH + stepX; gx += stepX) {
            const drawGx = gx - parallaxShift;
            if (drawGx + grassW < cameraX - 120 || drawGx > cameraX + canvas.width + 120) continue;
            ctx.drawImage(sprites.grass_parallax, drawGx, groundY - grassH + 4, grassW, grassH);
        }
        ctx.restore();
    }

    ctx.restore();
}

function gameLoop() {
    if (!gameRunning) return;
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function bindTouch(id, keyName) {
    const btn = document.getElementById(id);
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); ensureAudioUnlocked(); keys[keyName] = true; });
    btn.addEventListener('touchend', (e) => { e.preventDefault(); keys[keyName] = false; });
    btn.addEventListener('mousedown', () => { ensureAudioUnlocked(); keys[keyName] = true; });
    btn.addEventListener('mouseup', () => keys[keyName] = false);
}

bindTouch('btn-left', 'left');
bindTouch('btn-right', 'right');
bindTouch('btn-up', 'up');
bindTouch('btn-down', 'down');

const btnBoostEl = document.getElementById('btn-boost');
if (btnBoostEl) {
    btnBoostEl.addEventListener('touchstart', (e) => { e.preventDefault(); keys.boost = true; });
    btnBoostEl.addEventListener('touchend', (e) => { e.preventDefault(); keys.boost = false; });
    btnBoostEl.addEventListener('mousedown', () => { keys.boost = true; });
}
const btnJumpEl = document.getElementById('btn-jump');
if (btnJumpEl) {
    btnJumpEl.addEventListener('touchstart', (e) => { e.preventDefault(); keys.jumpHeld = true; jumpOrLift(); });
    btnJumpEl.addEventListener('touchend', (e) => { e.preventDefault(); keys.jumpHeld = false; });
    btnJumpEl.addEventListener('mousedown', () => { keys.jumpHeld = true; jumpOrLift(); });
}
window.addEventListener('mouseup', () => { keys.boost = false; keys.jumpHeld = false; });

document.getElementById('btn-saber').addEventListener('touchstart', (e) => { e.preventDefault(); attackMelee(); });
document.getElementById('btn-saber').addEventListener('mousedown', attackMelee);

document.getElementById('btn-knife').addEventListener('touchstart', (e) => { e.preventDefault(); throwKnife(); });
document.getElementById('btn-knife').addEventListener('mousedown', throwKnife);

document.getElementById('btn-pistol').addEventListener('touchstart', (e) => { e.preventDefault(); shootPistol(); });
document.getElementById('btn-pistol').addEventListener('mousedown', shootPistol);

window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = true;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = true;
    if (e.code === 'Space') jumpOrLift();
    if (e.code === 'KeyJ' || e.code === 'KeyZ') attackMelee();
    if (e.code === 'KeyK' || e.code === 'KeyX') throwKnife();
    if (e.code === 'KeyL' || e.code === 'KeyC') shootPistol();
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyB') keys.boost = true;
    if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyB') keys.boost = false;
});

function enterFullscreen() {
    const docEl = document.documentElement;
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
        if (req) {
            req.call(docEl).catch(() => {});
        }
    }
}

function toggleFullscreen() {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        enterFullscreen();
    } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
        if (exit) {
            exit.call(document).catch(() => {});
        }
    }
}

function autoLandscapeFullscreen() {
    if (window.innerWidth > window.innerHeight && !document.fullscreenElement && !document.webkitFullscreenElement) {
        enterFullscreen();
    }
}

window.addEventListener('orientationchange', () => setTimeout(autoLandscapeFullscreen, 150));

renderLevelsGrid();


// ================= 12 МІНІ-ІГОР (ПО 1 АЛМАЗУ НА РІВЕНЬ) =================
let miniGameState = null;
let miniGameRaf = null;
const mgInput = { left: false, right: false, up: false, down: false, action: false };

const MINI_GAME_META = [
    // 1 епоха (0..3) — 1-ша міні-гра: Козак ловить яйця по центру екрана (чорно-білий гаджет)
    { id: 0, title: "💎 Рівень 1: Козак ловить яйця", hint: "Кнопки ◀/▲/▼/▶ або клавіші — ставай козаком у 4 позиції по центру. За кожне спіймане яйце +1 монетка!" },
    { id: 1, title: "💎 Рівень 2: Похід Маріо-козака", hint: "◀/▶ — рух, ▲ / Пробіл / Дія — стрибок через перешкоди та збір монет!" },
    { id: 2, title: "💎 Рівень 3: Прорив крізь стрій", hint: "◀/▶/▲/▼ — рух у всі боки крізь перешкоди та збір монеток!" },
    { id: 3, title: "💎 Рівень 4: Козацький тетріс", hint: "◀/▶ — зсув фігури, ▲ / Дія — поворот, ▼ — прискорення падіння!" },
    // 2 епоха (4..7)
    { id: 4, title: "💎 Рівень 5: Контра 8-біт", hint: "◀/▶/▲/▼ — рух бійця, Пробіл / Клік / Дія — 8-бітний постріл!" },
    { id: 5, title: "💎 Рівень 6: Перископ — Ракета «Нептун»", hint: "◀/▶ — поворот перископа, Пробіл / Клік / Дія — пуск ракети-торпеди «Нептун» (2.5–3 с до цілі)!" },
    { id: 6, title: "💎 Рівень 7: Снайперський рубіж", hint: "Наводь приціл (◀/▶/▲/▼ або миша) та тисни Пробіл / Клік / Дія!" },
    { id: 7, title: "💎 Рівень 8: Арканоїд — Кримський міст", hint: "2 кнопки ◀ / ▶ — керуй морським дроном, розбивай секції Кримського мосту та збирай монетки!" },
    // 3 епоха (8..11)
    { id: 8, title: "💎 Рівень 9: Крейзі Таксі Майбутнього", hint: "◀/▶/▲/▼ — кермуй таксі, забирай пасажирів і збирай монетки!" },
    { id: 9, title: "💎 Рівень 10: Біткоїн-автомати", hint: "Тисни Пробіл / Клік / «Дія» або будь-яку кнопку, щоб крутити барабани та вибивати монети!" },
    { id: 10, title: "💎 Рівень 11: Ранер на літаючому авто", hint: "Crazy Taxi Кам'янець-Подільський! ▲/▼/◀/▶ — їзда, Дія/V — камера (кабіна/навскіс/зверху), +100 монет за пасажира!" },
    { id: 11, title: "💎 Рівень 12: Пошук артефактів майбутнього", hint: "Клікай, наводь курсор або рухай приціл ◀/▶/▲/▼ до артефактів!" }
];

const TETROMINOES_MG = [
    [[1,1,1,1]],
    [[1,1],[1,1]],
    [[0,1,0],[1,1,1]],
    [[1,0,0],[1,1,1]]
];


const TETRIS_COLS = 10;
const TETRIS_ROWS = 18;
const TETRIS_SHAPES = [
    [[1, 1, 1, 1]],
    [[1, 1], [1, 1]],
    [[0, 1, 0], [1, 1, 1]],
    [[1, 0, 0], [1, 1, 1]],
    [[0, 0, 1], [1, 1, 1]],
    [[0, 1, 1], [1, 1, 0]],
    [[1, 1, 0], [0, 1, 1]]
];

function tetrisCollides(st, shape, px, py) {
    if (!st || !st.grid || !shape) return true;
    for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
            if (!shape[r][c]) continue;
            const nx = px + c;
            const ny = py + r;
            if (nx < 0 || nx >= st.cols || ny >= st.rows) return true;
            if (ny >= 0 && st.grid[ny][nx]) return true;
        }
    }
    return false;
}

function tetrisRotate(shape, dir = 1) {
    const rows = shape.length;
    const cols = shape[0].length;
    if (dir > 0) {
        return Array.from({ length: cols }, (_, c) =>
            Array.from({ length: rows }, (_, r) => shape[rows - 1 - r][c])
        );
    }
    return Array.from({ length: cols }, (_, c) =>
        Array.from({ length: rows }, (_, r) => shape[r][cols - 1 - c])
    );
}

function tetrisTryRotate(st, dir = 1) {
    if (!st || !st.piece) return;
    const rot = tetrisRotate(st.piece, dir);
    const kicks = [0, -1, 1, -2, 2];
    for (const k of kicks) {
        if (!tetrisCollides(st, rot, st.px + k, st.py)) {
            st.piece = rot;
            st.px += k;
            return true;
        }
    }
    return false;
}

function tetrisLockAndClear(st) {
    for (let r = 0; r < st.piece.length; r++) {
        for (let c = 0; c < st.piece[r].length; c++) {
            if (!st.piece[r][c]) continue;
            const ny = st.py + r;
            const nx = st.px + c;
            if (ny >= 0 && ny < st.rows && nx >= 0 && nx < st.cols) {
                st.grid[ny][nx] = st.pieceColor || 2;
            }
        }
    }
    let cleared = 0;
    for (let r = st.rows - 1; r >= 0; r--) {
        if (st.grid[r].every(v => v !== 0)) {
            st.grid.splice(r, 1);
            st.grid.unshift(Array(st.cols).fill(0));
            cleared++;
            r++;
        }
    }
    if (cleared > 0) {
        st.linesCleared = (st.linesCleared || 0) + cleared;
        addMiniCoins(st, cleared * 5);
        playSfx('pickup');
        if (st.linesCleared >= 5 && !st._ending) {
            st._ending = true;
            setTimeout(() => { if (miniGameState === st) showMiniGameEndOverlay(st, 'Зібрано 5 рядків!'); }, 350);
        }
    }
    const nextShape = TETRIS_SHAPES[Math.floor(Math.random() * TETRIS_SHAPES.length)].map(row => row.slice());
    st.piece = nextShape;
    st.pieceColor = 1 + Math.floor(Math.random() * 4);
    st.px = Math.floor((st.cols - nextShape[0].length) / 2);
    st.py = 0;
    st.dropTimer = 0;
    if (tetrisCollides(st, st.piece, st.px, st.py)) {
        // Очистити верхню частину поля, щоб гравець міг продовжити раунд
        for (let r = 0; r < 4; r++) st.grid[r].fill(0);
    }
}


// ================= РІВЕНЬ 12: ПОШУК АРТЕФАКТІВ (РЕАЛЬНА УКРАЇНСЬКА ХАТА) =================
const HO_HATA_SCENES = [
    {
        bg: 'hata_hidden_bg.jpg',
        title: 'УКРАЇНСЬКА ХАТА — СВІТЛИЦЯ',
        // Координати реальних предметів на фото hata_hidden_bg.jpg (у системі 1182x532)
        items: [
            { id: 'bandura',   name: 'Бандура',   x: 418, y: 392, r: 58 },
            { id: 'samovar',   name: 'Самовар',   x: 646, y: 382, r: 56 },
            { id: 'iron',      name: 'Праска',    x: 248, y: 274, r: 42 },
            { id: 'sunflower', name: 'Соняшник',  x: 318, y: 215, r: 50 },
            { id: 'jug',       name: 'Глечик',    x: 842, y: 392, r: 48 },
            { id: 'wheel',     name: 'Веретено',  x: 112, y: 405, r: 62 },
            { id: 'basket',    name: 'Кошик',     x: 356, y: 332, r: 44 },
            { id: 'spoon',     name: 'Ложка',     x: 34,  y: 298, r: 40 },
            { id: 'bread',     name: 'Паляниця',  x: 676, y: 452, r: 46 },
            { id: 'kettle',    name: 'Чайник',    x: 1126, y: 338, r: 46 }
        ]
    },
    {
        bg: 'hata_hidden_bg_2.jpg',
        title: 'УКРАЇНСЬКА ХАТА — БІЛЯ ПЕЧІ',
        // Координати реальних предметів на фото hata_hidden_bg_2.jpg (у системі 1182x532)
        items: [
            { id: 'bandura2',  name: 'Бандура',   x: 902, y: 415, r: 58 },
            { id: 'samovar2',  name: 'Самовар',   x: 395, y: 282, r: 58 },
            { id: 'paska2',    name: 'Паска',     x: 342, y: 385, r: 50 },
            { id: 'jug2',      name: 'Глечик',    x: 325, y: 310, r: 46 },
            { id: 'horseshoe', name: 'Підкова',   x: 245, y: 378, r: 40 },
            { id: 'clock',     name: 'Годинник',  x: 792, y: 120, r: 48 },
            { id: 'basket2',   name: 'Кошик',     x: 635, y: 422, r: 56 },
            { id: 'chest',     name: 'Скриня',    x: 1055, y: 445, r: 62 },
            { id: 'plate',     name: 'Тарілка',   x: 882, y: 48,  r: 44 },
            { id: 'candle',    name: 'Свічка',    x: 92,  y: 415, r: 44 }
        ]
    }
];

const hoBgCache = {};
function getHoBgImg(filename) {
    if (filename === 'hata_hidden_bg.jpg' && sprites.hata_hidden_bg && sprites.hata_hidden_bg.naturalWidth > 0) return sprites.hata_hidden_bg;
    if (filename === 'hata_hidden_bg_2.jpg' && sprites.hata_hidden_bg_2 && sprites.hata_hidden_bg_2.naturalWidth > 0) return sprites.hata_hidden_bg_2;
    if (!hoBgCache[filename]) {
        const img = new Image();
        img.src = filename + '?v=1940';
        hoBgCache[filename] = img;
    }
    return hoBgCache[filename];
}

let hoCurrentSceneIdx = 0;

function createHoRoundObjects(W, H) {
    const scene = HO_HATA_SCENES[hoCurrentSceneIdx % HO_HATA_SCENES.length];
    hoCurrentSceneIdx++;
    // Обираємо 6 випадкових реальних предметів з кімнати для пошуку у цьому раунді
    const shuffled = scene.items.slice().sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, 6).map(item => ({
        ...item,
        isTarget: true,
        found: false,
        hintPulse: 0,
        foundAnim: 0
    }));
    // Зберігаємо назву фону та заголовок на стані
    chosen._sceneBg = scene.bg;
    chosen._sceneTitle = scene.title;
    return { targets: chosen, decoys: [], sceneBg: scene.bg, sceneTitle: scene.title };
}

function updateHoItemsBar(st) {
    const bar = document.getElementById('ho-items-bar');
    if (!bar) return;
    if (!st || st.lvlIdx !== 11 || !st.hiddenObjs) {
        bar.classList.add('hidden');
        return;
    }
    bar.classList.remove('hidden');
    const key = st.hiddenObjs.map(o => `${o.id}:${o.found ? 1 : 0}`).join('|');
    if (bar.dataset.renderKey === key) return;
    bar.dataset.renderKey = key;
    bar.innerHTML = st.hiddenObjs.map(ho =>
        `<span class="ho-item-pill${ho.found ? ' found' : ''}">${ho.name}</span>`
    ).join('');
}

function drawHiddenObjectsLevel12(ctx, W, H, st, L, R, U, D) {
    const sceneBg = st.hoSceneBg || 'hata_hidden_bg.jpg';
    const sceneTitle = st.hoSceneTitle || 'УКРАЇНСЬКА ХАТА';
    const bgImg = getHoBgImg(sceneBg);

    // 1. Повний реалістичний інтер'єр української хати (без нижньої полоси поверх хати!)
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.drawImage(bgImg, 0, 0, W, H);
    } else if (sprites.ukraine_village_bg && sprites.ukraine_village_bg.complete && sprites.ukraine_village_bg.naturalWidth > 0) {
        ctx.drawImage(sprites.ukraine_village_bg, 0, 0, W, H);
    } else {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#5a381e');
        g.addColorStop(1, '#2b180b');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    }

    // 2. Рух з клавіатури (без малювання постійного кружка-лупи, що заважав)
    if (L) st.aimX -= 7;
    if (R) st.aimX += 7;
    if (U) st.aimY -= 7;
    if (D) st.aimY += 7;
    st.aimX = Math.max(25, Math.min(W - 25, st.aimX));
    st.aimY = Math.max(60, Math.min(H - 20, st.aimY));

    // 3. Короткий напис при знаходженні та м'яка підказка лише коли натиснуто «Підказка»
    for (const ho of st.hiddenObjs) {
        if (ho.foundAnim > 0) {
            ho.foundAnim--;
            const prog = 1 - ho.foundAnim / 30;
            ctx.save();
            ctx.fillStyle = `rgba(253, 224, 71, ${0.95 * (1 - prog)})`;
            ctx.font = 'bold 26px Georgia, serif';
            ctx.textAlign = 'center';
            ctx.fillText('✓ ' + ho.name, ho.x, ho.y - prog * 28);
            ctx.restore();
        }
        if (!ho.found && ho.hintPulse > 0) {
            ho.hintPulse--;
            const pulseR = 28 + Math.sin(performance.now() * 0.012) * 7;
            ctx.save();
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
            ctx.lineWidth = 4;
            ctx.shadowColor = '#facc15';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.arc(ho.x, ho.y, pulseR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    }

    // 4. Верхня планка у стилі українського дерева й золота
    const foundCount = st.hiddenObjs.filter(o => o.found).length;
    const totalCount = st.hiddenObjs.length;

    ctx.fillStyle = 'rgba(38, 20, 9, 0.90)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(16, 10, 215, 42, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`ЗНАЙДЕНО: ${foundCount} / ${totalCount}`, 123, 37);

    ctx.fillStyle = 'rgba(38, 20, 9, 0.90)';
    ctx.strokeStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(W / 2 - 220, 10, 440, 42, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(sceneTitle, W / 2, 37);

    const hintsLeft = (typeof st.hoHints === 'number') ? st.hoHints : 3;
    st.hintBtnRect = { x: W - 210, y: 10, w: 194, h: 42 };
    ctx.fillStyle = hintsLeft > 0 ? 'rgba(120, 53, 15, 0.94)' : 'rgba(51, 65, 85, 0.85)';
    ctx.strokeStyle = '#fbbf24';
    ctx.beginPath();
    ctx.roundRect(st.hintBtnRect.x, st.hintBtnRect.y, st.hintBtnRect.w, st.hintBtnRect.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`🔍 ПІДКАЗКА (${hintsLeft})`, st.hintBtnRect.x + st.hintBtnRect.w / 2, 37);

    // 5. Оновлюємо HTML-панель предметів ПІД хатою (поза canvas)
    updateHoItemsBar(st);

    // 6. Коли знайдено всі предмети — НЕ кидаємо нову хату, а завершуємо з кнопками «Спробувати ще» / «Грати далі»
    if (st.hiddenObjs.length > 0 && st.hiddenObjs.every(o => o.found && o.foundAnim <= 0) && !st._ending) {
        st._ending = true;
        addMiniCoins(st, 10);
        playSfx('pickup');
        showMiniGameEndOverlay(st, 'Усі предмети знайдено!');
    }
}

function addMiniCoins(st, amount) {
    if (!st || amount <= 0) return;
    st.coins += amount;
    st.score += amount;
}

function startMiniGameForLevel(lvlIdx) {
    gameRunning = false;
    keys.left = keys.right = keys.up = keys.down = false;
    mgInput.left = mgInput.right = mgInput.up = mgInput.down = mgInput.action = false;

    const modal = document.getElementById('minigame-modal');
    const titleEl = document.getElementById('minigame-title');
    const hintEl = document.getElementById('minigame-hint');
    const cvs = document.getElementById('minigameCanvas');
    const meta = MINI_GAME_META[lvlIdx] || MINI_GAME_META[0];

    modal.classList.toggle('minigame-bw-mode', lvlIdx === 0);
    modal.classList.toggle('tetris-mode', lvlIdx === 3);
    modal.classList.toggle('tank-mode', lvlIdx === 4);
    const tankCtrls = document.getElementById('tank-controls');
    if (tankCtrls) tankCtrls.classList.toggle('hidden', lvlIdx !== 4);
    const tetCtrls = document.getElementById('tetris-controls');
    if (tetCtrls) tetCtrls.classList.toggle('hidden', lvlIdx !== 3);
    const arkLeftBtn = document.getElementById('mg-ark-left');
    const arkRightBtn = document.getElementById('mg-ark-right');
    if (arkLeftBtn) arkLeftBtn.classList.toggle('hidden', lvlIdx !== 7 && lvlIdx !== 5);
    if (arkRightBtn) arkRightBtn.classList.toggle('hidden', lvlIdx !== 7 && lvlIdx !== 5);
    lastMiniGameLvlIdx = lvlIdx;
    const endOvStart = document.getElementById('minigame-end-overlay');
    if (endOvStart) endOvStart.classList.add('hidden');
    const hoBarStart = document.getElementById('ho-items-bar');
    if (hoBarStart) { hoBarStart.classList.toggle('hidden', lvlIdx !== 11); hoBarStart.dataset.renderKey = ''; }
    if (titleEl) titleEl.innerText = meta.title;
    const actBtnEl = document.getElementById('mg-btn-action');
    if (actBtnEl) actBtnEl.innerText = (lvlIdx === 5) ? '🚀 ТОРПЕДУВАННЯ «НЕПТУН»' : '⚡ Дія / Постріл';
    if (hintEl) hintEl.innerText = meta.hint;
    modal.classList.remove('hidden');

    const cols = (lvlIdx === 3) ? TETRIS_COLS : 8;
    const rows = (lvlIdx === 3) ? TETRIS_ROWS : 12;
    const grid = Array.from({ length: rows }, () => Array(cols).fill(0));
    const blocks = [];
    if (lvlIdx === 7) {
        // Секції дорожнього полотна Кримського мосту (відповідають розмірам canvas 1182x532)
        const bridgeCols = 14;
        const marginX = 56;
        const spanW = (1182 - marginX * 2) / bridgeCols;
        for (let r = 0; r < 2; r++) {
            for (let c = 0; c < bridgeCols; c++) {
                // Під центральною судноплавною аркою (c = 5..8) залишаємо просвіт під прольотом, як на референсі
                if (r === 1 && c >= 5 && c <= 8) continue;
                blocks.push({
                    x: marginX + c * spanW + 3,
                    y: 158 + r * 28,
                    w: spanW - 6,
                    h: 22,
                    alive: true,
                    isArch: (c >= 4 && c <= 9),
                    row: r,
                    col: c
                });
            }
        }
    } else {
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 8; c++) {
                blocks.push({ x: 50 + c * 82, y: 36 + r * 30, w: 72, h: 20, alive: true });
            }
        }
    }

    miniGameState = {
        lvlIdx,
        score: 0,
        coins: 0,
        eggsCaught: 0,
        missed: 0,
        timeLeft: 25,
        lastTs: performance.now(),
        actionCooldown: 0,
        moveCooldown: 0,
        // 0: Козак ловить яйця по центру екрана (0=верх-ліво, 1=низ-ліво, 2=верх-право, 3=низ-право)
        cossackSlot: 1,
        eggs: [],
        spawnTimer: 0,
        blocks,
        catcherX: cvs.width / 2,
        bridgeWave: 1,
        bridgeExplosions: [],
        bridgeCoins: [],
        bridgeParticles: [],
        bridgeBallsLeft: 3,
        neptuneTorpedo: null,
        periscopeShips: [],
        periscopeExplosions: [],
        periscopeSunkCount: 0,
        periscopeYaw: 0,
        falling: [],
        mX: 80, mY: cvs.height - 64, mVy: 0, mOnGround: true, mCoins: [], mObstacles: [],
        dX: cvs.width / 2, dY: 60, dObstacles: [],
        grid, cols, rows, cell: 24,
        piece: TETROMINOES_MG[0], px: 2, py: 0, dropTimer: 0,
        aimX: cvs.width * 0.55, aimY: cvs.height * 0.45,
        shipX: cvs.width * 0.65, shipDir: 1,
        targets: [
            { x: 180, y: 120, r: 22, hit: false },
            { x: 390, y: 165, r: 22, hit: false },
            { x: 570, y: 110, r: 22, hit: false }
        ],
        cX: 90, cY: cvs.height - 64, cVy: 0, cBullets: [], cEnemies: [],
        tX: cvs.width / 2, tY: cvs.height - 64, traffic: [], fareActive: true, fareX: 580, fareY: 90,
        reels: ['₿', '🔱', '⚡'], spinning: false, spinFrames: 0,
        fY: cvs.height / 2, fObstacles: [],
        hiddenObjs: [],
        hoDecoys: [],
        hoHints: 3
    };

    if (lvlIdx === 11) { const r12 = createHoRoundObjects(cvs.width, cvs.height); miniGameState.hiddenObjs = r12.targets; miniGameState.hoDecoys = r12.decoys; miniGameState.hoSceneBg = r12.sceneBg; miniGameState.hoSceneTitle = r12.sceneTitle; }
    if (miniGameRaf) cancelAnimationFrame(miniGameRaf);
    miniGameRaf = requestAnimationFrame(stepMiniGame);
}

function setCossackEggSlot(slot) {
    if (!miniGameState || miniGameState.lvlIdx !== 0) return;
    miniGameState.cossackSlot = Math.max(0, Math.min(3, slot));
}

function handleMiniDirPress(dir) {
    if (!miniGameState) return;
    const st = miniGameState;
    if (st.lvlIdx === 0) {
        // 4 позиції козака по центру екрана:
        // left (◀) = 0 (верх-ліво), down (▼) = 1 (низ-ліво), up (▲) = 2 (верх-право), right (▶) = 3 (низ-право)
        const dirToSlot = { left: 0, down: 1, up: 2, right: 3 };
        if (dir in dirToSlot) {
            setCossackEggSlot(dirToSlot[dir]);
            playSfx('pickup');
        }
    } else if (st.lvlIdx === 1 && dir === 'up' && st.mOnGround) {
        st.mVy = -11.5;
        st.mOnGround = false;
        playSfx('jump');
    } else if (st.lvlIdx === 3 && st.moveCooldown <= 0) {
        if (dir === 'left' && st.px > 0) { st.px--; st.moveCooldown = 6; }
        else if (dir === 'right' && st.px + st.piece[0].length < st.cols) { st.px++; st.moveCooldown = 6; }
        else if (dir === 'up') {
            st.piece = st.piece[0].map((_, idx) => st.piece.map(row => row[idx]).reverse());
            st.moveCooldown = 7;
        }
    } else if (st.lvlIdx === 9 && !st.spinning) {
        triggerMiniAction();
    }
}

function triggerMiniAction() {
    if (!miniGameState) return;
    const st = miniGameState;
    if (st.actionCooldown > 0) return;
    st.actionCooldown = 8;

    if (st.lvlIdx === 0) {
        st.cossackSlot = (st.cossackSlot + 1) % 4;
        playSfx('pickup');
    } else if (st.lvlIdx === 1 && st.mOnGround) {
        st.mVy = -11.5;
        st.mOnGround = false;
        playSfx('jump');
    } else if (st.lvlIdx === 2) {
        addMiniCoins(st, 1);
        playSfx('pickup');
    } else if (st.lvlIdx === 3) {
        const rotated = st.piece[0].map((_, idx) => st.piece.map(row => row[idx]).reverse());
        st.piece = rotated;
    } else if (st.lvlIdx === 4) {
        st.tankFireQueued = true;
        if (typeof playSfx === 'function') playSfx('pistol');
    } else if (st.lvlIdx === 5) {
        if (!st.neptuneTorpedo) {
            const cvs = document.getElementById('minigameCanvas');
            const W = cvs ? cvs.width : 1182;
            const H = cvs ? cvs.height : 532;
            const targetX = st.aimX || (W * 0.5);
            st.neptuneTorpedo = {
                startX: W * 0.5,
                startY: H - 55,
                x: W * 0.5,
                y: H - 55,
                targetX: targetX,
                targetY: H * 0.47,
                elapsed: 0,
                duration: 2.75
            };
            playSfx('pistol');
        }
    } else if (st.lvlIdx === 7) {
        // Рух платформи (морського дрона ЗСУ) 2 кнопками Вліво / Вправо або стрілками
        const boatSpeed = 10.5;
        if (L) st.catcherX -= boatSpeed;
        if (R) st.catcherX += boatSpeed;
        st.catcherX = Math.max(95, Math.min(W - 95, st.catcherX));

        // Перехід на наступну хвилю (зміна дня на вечірній захід, як на референсі), якщо всі секції мосту зруйновано
        if (!st.blocks.some(b => b.alive)) {
            st.bridgeWave = (st.bridgeWave || 1) + 1;
            const bridgeCols = 14;
            const marginX = 56;
            const spanW = (W - marginX * 2) / bridgeCols;
            st.blocks = [];
            for (let r = 0; r < 2; r++) {
                for (let c = 0; c < bridgeCols; c++) {
                    if (r === 1 && c >= 5 && c <= 8) continue;
                    st.blocks.push({
                        x: marginX + c * spanW + 3,
                        y: 158 + r * 28,
                        w: spanW - 6,
                        h: 22,
                        alive: true,
                        isArch: (c >= 4 && c <= 9),
                        row: r,
                        col: c
                    });
                }
            }
        }

        const isSunset = (st.bridgeWave % 2 === 0);
        const nowT = performance.now() * 0.001;

        // 1. НЕБО ТА ГОРИЗОНТ (День / Захід сонця)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.56);
        if (!isSunset) {
            skyGrad.addColorStop(0, '#0b5ed7');
            skyGrad.addColorStop(0.55, '#3b9eff');
            skyGrad.addColorStop(1, '#bce3ff');
        } else {
            skyGrad.addColorStop(0, '#1e1b4b');
            skyGrad.addColorStop(0.45, '#be185d');
            skyGrad.addColorStop(0.8, '#f97316');
            skyGrad.addColorStop(1, '#fde047');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H * 0.56);

        // Сонце або хмаринки + чайки
        if (isSunset) {
            ctx.fillStyle = '#fffbeb';
            ctx.beginPath();
            ctx.arc(W * 0.72, H * 0.49, 34, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = 'rgba(255,255,255,0.75)';
            const drawCloud = (cx, cy, s) => {
                ctx.beginPath();
                ctx.arc(cx, cy, 22 * s, 0, Math.PI * 2);
                ctx.arc(cx + 22 * s, cy - 8 * s, 26 * s, 0, Math.PI * 2);
                ctx.arc(cx + 46 * s, cy, 20 * s, 0, Math.PI * 2);
                ctx.fill();
            };
            drawCloud(190, 95, 1.1);
            drawCloud(880, 88, 1.0);
        }

        // Далекі береги
        ctx.fillStyle = isSunset ? '#27172a' : '#1b5e20';
        ctx.beginPath();
        ctx.moveTo(0, H * 0.55);
        ctx.quadraticCurveTo(95, H * 0.45, 225, H * 0.55);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(W - 210, H * 0.55);
        ctx.quadraticCurveTo(W - 90, H * 0.47, W, H * 0.55);
        ctx.fill();

        // 2. МОРЕ ТА БЛІКИ НА ВОДІ
        const seaY = H * 0.54;
        const seaGrad = ctx.createLinearGradient(0, seaY, 0, H);
        if (!isSunset) {
            seaGrad.addColorStop(0, '#0284c7');
            seaGrad.addColorStop(0.5, '#0369a1');
            seaGrad.addColorStop(1, '#082f49');
        } else {
            seaGrad.addColorStop(0, '#9a3412');
            seaGrad.addColorStop(0.4, '#1e3a8a');
            seaGrad.addColorStop(1, '#090d16');
        }
        ctx.fillStyle = seaGrad;
        ctx.fillRect(0, seaY, W, H - seaY);

        // Брижі на воді
        ctx.strokeStyle = isSunset ? 'rgba(253, 186, 116, 0.32)' : 'rgba(186, 230, 253, 0.28)';
        ctx.lineWidth = 2;
        for (let wy = seaY + 14; wy < H - 10; wy += 18) {
            const shift = Math.sin(nowT * 2.2 + wy * 0.1) * 18;
            ctx.beginPath();
            ctx.moveTo(40 + shift, wy);
            ctx.lineTo(W - 40 - shift, wy);
            ctx.stroke();
        }

        // 3. КОНСТРУКЦІЯ КРИМСЬКОГО МОСТУ (Бетонні опори + біла центральна арка + каркас)
        const pillarXs = [105, 345, 835, 1075];
        for (const px of pillarXs) {
            // Стовп опори
            const pGrad = ctx.createLinearGradient(px - 18, 0, px + 18, 0);
            pGrad.addColorStop(0, '#475569');
            pGrad.addColorStop(0.5, '#cbd5e1');
            pGrad.addColorStop(1, '#334155');
            ctx.fillStyle = pGrad;
            ctx.fillRect(px - 16, 178, 32, seaY - 172);
            // Основа опори у воді
            ctx.fillStyle = '#334155';
            ctx.fillRect(px - 24, seaY - 10, 48, 16);
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.fillRect(px - 28, seaY + 5, 56, 3);
        }

        // Біла судноплавна арка по центру мосту
        const archLeft = 365, archRight = 815, archMid = (archLeft + archRight) / 2;
        ctx.save();
        ctx.strokeStyle = isSunset ? '#fed7aa' : '#f8fafc';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(archLeft, 162);
        ctx.quadraticCurveTo(archMid, 68, archRight, 162);
        ctx.stroke();

        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(archLeft + 18, 162);
        ctx.quadraticCurveTo(archMid, 92, archRight - 18, 162);
        ctx.stroke();

        // Вертикальні ванти арки
        ctx.lineWidth = 2;
        for (let vx = archLeft + 34; vx <= archRight - 34; vx += 26) {
            const t = (vx - archLeft) / (archRight - archLeft);
            const topY = (1 - t) * (1 - t) * 162 + 2 * (1 - t) * t * 68 + t * t * 162;
            ctx.beginPath();
            ctx.moveTo(vx, topY);
            ctx.lineTo(vx, 162);
            ctx.stroke();
        }
        ctx.restore();

        // 4. ЯДРО / РАКЕТА ЗІ ШЛЕЙФОМ
        if (!st.ball) {
            st.ball = { x: st.catcherX, y: H - 108, vx: 5.2, vy: -5.6, trail: [] };
        }
        const bl = st.ball;
        if (!bl.trail) bl.trail = [];
        bl.trail.push({ x: bl.x, y: bl.y });
        if (bl.trail.length > 14) bl.trail.shift();

        bl.x += bl.vx;
        bl.y += bl.vy;
        if (bl.x < 18) { bl.x = 18; bl.vx = Math.abs(bl.vx); }
        if (bl.x > W - 18) { bl.x = W - 18; bl.vx = -Math.abs(bl.vx); }
        if (bl.y < 52) { bl.y = 52; bl.vy = Math.abs(bl.vy); }

        // Падіння у воду / пропущена бомбочка — лічильник з 5 спроб
        if (bl.y > H - 12) {
            st.bombsMissed = (st.bombsMissed || 0) + 1;
            st.bridgeBallsLeft = Math.max(0, 5 - st.bombsMissed);
            playSfx('enemy_hit');
            if (st.bombsMissed >= 5 && !st._ending) {
                st._ending = true;
                showMiniGameEndOverlay(st, 'Пропущено 5 бомбочок!');
                return;
            }
            bl.x = st.catcherX;
            bl.y = H - 108;
            bl.vx = (Math.random() < 0.5 ? -1 : 1) * 5.0;
            bl.vy = -5.6;
            bl.trail = [];
        }

        // Відбиття від катера-дрона ЗСУ
        const boatY = H - 72;
        if (bl.vy > 0 && bl.y + 11 >= boatY - 14 && bl.y - 11 <= boatY + 18 && Math.abs(bl.x - st.catcherX) <= 92) {
            const hitOffset = (bl.x - st.catcherX) / 92; // -1..1
            const speed = Math.hypot(bl.vx, bl.vy) || 7.6;
            const angle = hitOffset * 1.05;
            bl.vx = Math.sin(angle) * speed;
            bl.vy = -Math.cos(angle) * speed;
            bl.y = boatY - 26;
            playSfx('jump');
        }

        // 5. СЕКЦІЇ КРИМСЬКОГО МОСТУ (Блоки) + МІНІ-ВИБУХИ ПРИ ВЛУЧАННІ
        for (const blk of st.blocks) {
            if (blk.alive && rectIntersect(bl.x - 10, bl.y - 10, 20, 20, blk.x, blk.y, blk.w, blk.h)) {
                blk.alive = false;
                bl.vy *= -1;
                addMiniCoins(st, 2);
                playSfx('crate_break');

                const cx = blk.x + blk.w / 2;
                const cy = blk.y + blk.h / 2;
                // Міні-вибух (вогняна куля + дим)
                st.bridgeExplosions.push({ x: cx, y: cy, timer: 0, maxTimer: 26, r: 34 });
                // Уламки бетону та арматури
                for (let p = 0; p < 12; p++) {
                    const ang = (Math.PI * 2 * p) / 12 + Math.random() * 0.4;
                    const spd = 1.8 + Math.random() * 4.2;
                    st.bridgeParticles.push({
                        x: cx,
                        y: cy,
                        vx: Math.cos(ang) * spd,
                        vy: Math.sin(ang) * spd - 1.5,
                        size: 4 + Math.random() * 6,
                        color: p % 3 === 0 ? '#ff6d00' : (p % 3 === 1 ? '#ffd600' : '#475569'),
                        life: 28 + Math.floor(Math.random() * 14)
                    });
                }
                // З вибитої секції іноді падає золота монетка у воду
                if (Math.random() < 0.45) {
                    st.bridgeCoins.push({ x: cx, y: cy, vy: 2.6, phase: Math.random() * 6 });
                }
            }

            if (blk.alive) {
                // Бетонна секція мосту з асфальтом та відбійником
                ctx.fillStyle = '#334155';
                ctx.fillRect(blk.x, blk.y, blk.w, blk.h);
                // Верхній металевий відбійник
                ctx.fillStyle = '#cbd5e1';
                ctx.fillRect(blk.x + 1, blk.y + 1, blk.w - 2, 4);
                // Дорожнє полотно з білою розміткою
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(blk.x + 2, blk.y + 6, blk.w - 4, 8);
                ctx.fillStyle = '#f8fafc';
                ctx.fillRect(blk.x + blk.w * 0.25, blk.y + 9, blk.w * 0.5, 2);
                // Нижня бетонна балка
                ctx.fillStyle = '#64748b';
                ctx.fillRect(blk.x + 1, blk.y + 15, blk.w - 2, 6);
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(blk.x, blk.y, blk.w, blk.h);
            }
        }

        // 6. ПАДАЮЧІ ЗОЛОТІ МОНЕТКИ (можна ловити катером)
        for (let i = st.bridgeCoins.length - 1; i >= 0; i--) {
            const cn = st.bridgeCoins[i];
            cn.y += cn.vy;
            cn.phase += 0.15;
            if (Math.abs(cn.x - st.catcherX) < 88 && Math.abs(cn.y - boatY) < 28) {
                addMiniCoins(st, 3);
                playSfx('pickup');
                st.bridgeCoins.splice(i, 1);
                continue;
            }
            if (cn.y > H + 20) {
                st.bridgeCoins.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.translate(cn.x, cn.y);
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#78350f';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('₴', 0, 1);
            ctx.restore();
        }

        // 7. МАЛЮВАННЯ МІНІ-ВИБУХІВ ТА УЛАМКІВ
        for (let i = st.bridgeParticles.length - 1; i >= 0; i--) {
            const pt = st.bridgeParticles[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.vy += 0.18;
            pt.life--;
            if (pt.life <= 0) {
                st.bridgeParticles.splice(i, 1);
                continue;
            }
            ctx.fillStyle = pt.color;
            ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        }

        for (let i = st.bridgeExplosions.length - 1; i >= 0; i--) {
            const ex = st.bridgeExplosions[i];
            ex.timer++;
            if (ex.timer >= ex.maxTimer) {
                st.bridgeExplosions.splice(i, 1);
                continue;
            }
            const prog = ex.timer / ex.maxTimer;
            const curR = ex.r * (0.45 + prog * 1.15);
            const alpha = 1 - prog;
            ctx.save();
            // Клуби диму
            ctx.fillStyle = `rgba(30, 41, 59, ${alpha * 0.7})`;
            ctx.beginPath();
            ctx.arc(ex.x - 10, ex.y - 12 * prog, curR * 0.9, 0, Math.PI * 2);
            ctx.arc(ex.x + 12, ex.y - 16 * prog, curR * 0.75, 0, Math.PI * 2);
            ctx.fill();
            // Вогняне ядро вибуху
            const expGrad = ctx.createRadialGradient(ex.x, ex.y, 2, ex.x, ex.y, curR);
            expGrad.addColorStop(0, `rgba(255, 255, 224, ${alpha})`);
            expGrad.addColorStop(0.45, `rgba(255, 140, 0, ${alpha})`);
            expGrad.addColorStop(1, `rgba(220, 38, 38, 0)`);
            ctx.fillStyle = expGrad;
            ctx.beginPath();
            ctx.arc(ex.x, ex.y, curR, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 8. ПЛАТФОРМА-КАТЕР ЗСУ З ЖОВТО-ЧОРНИМ БОРТОМ ТА ПРАПОРОМ УКРАЇНИ
        ctx.save();
        ctx.translate(st.catcherX, boatY);
        // Білий бурун хвиль під катером
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.ellipse(0, 18, 96, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Корпус катера
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(-84, 14);
        ctx.lineTo(-72, -4);
        ctx.lineTo(72, -4);
        ctx.lineTo(84, 14);
        ctx.closePath();
        ctx.fill();
        // Жовто-чорний захисний пояс (як на референсі)
        for (let sx = -68; sx < 64; sx += 18) {
            ctx.fillStyle = (Math.abs(sx) % 36 === 0) ? '#facc15' : '#0f172a';
            ctx.fillRect(sx, 0, 14, 10);
        }
        // Башта-рубка та турель
        ctx.fillStyle = '#475569';
        ctx.fillRect(-20, -20, 36, 16);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-42, -14, 24, 5);
        // Прапор України на кормі
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(18, -38, 3, 34);
        const wave = Math.sin(nowT * 7) * 2.5;
        ctx.fillStyle = '#0057b7';
        ctx.fillRect(21, -37, 34, 10 + wave * 0.2);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(21, -27, 34, 10 - wave * 0.2);
        ctx.restore();

        // 9. ШЛЕЙФ ТА ЧОРНЕ ЯДРО / БОМБА
        for (let i = 0; i < bl.trail.length; i++) {
            const tr = bl.trail[i];
            const ratio = (i + 1) / bl.trail.length;
            ctx.fillStyle = `rgba(255, 255, 255, ${ratio * 0.45})`;
            ctx.beginPath();
            ctx.arc(tr.x, tr.y, 10 * ratio, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(bl.x, bl.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(bl.x - 3, bl.y - 3, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // 10. ВЕРХНІЙ HUD У СТИЛІ РЕФЕРЕНСУ (РАХУНОК, ХВИЛЯ, БОМБИ)
        ctx.save();
        ctx.font = 'bold 20px sans-serif';
        ctx.textBaseline = 'top';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(18, 12, 235, 34);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.fillText('РАХУНОК: ', 28, 19);
        ctx.fillStyle = '#facc15';
        ctx.fillText(String(st.coins).padStart(5, '0'), 138, 19);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(W / 2 - 85, 12, 170, 34);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`ХВИЛЯ: ${st.bridgeWave || 1}`, W / 2, 19);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(W - 150, 12, 132, 34);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#facc15';
        ctx.fillText(`💣 x${st.bridgeBallsLeft || 3}`, W - 28, 19);
        ctx.restore();
    } else if (st.lvlIdx === 8) {
        addMiniCoins(st, 1);
        playSfx('pickup');
    } else if (st.lvlIdx === 9) {
        if (!st.spinning) {
            st.spinning = true;
            st.spinFrames = 95;
            st.leverActive = true;
            const totalS = (window._slotAssets && window._slotAssets.syms ? window._slotAssets.syms.length : 16) || 16;
            const _roll = Math.random();
            if (_roll < 0.15) {
                const _s = Math.floor(Math.random() * totalS);
                st.reelStops = [_s, _s, _s];
            } else if (_roll < 0.60) {
                const _s = Math.floor(Math.random() * totalS);
                const _o = Math.floor(Math.random() * totalS);
                const _p = Math.floor(Math.random() * 3);
                st.reelStops = _p === 0 ? [_s, _s, _o] : (_p === 1 ? [_s, _o, _s] : [_o, _s, _s]);
            } else {
                st.reelStops = [
                    Math.floor(Math.random() * totalS),
                    Math.floor(Math.random() * totalS),
                    Math.floor(Math.random() * totalS)
                ];
            }
            playSfx('pickup');
        }
    } else if (st.lvlIdx === 10) {
        const cvs = document.getElementById('miniGameCanvas') || document.querySelector('canvas');
        if (!cvs) return;
        const ctx = cvs.getContext('2d');
        const W = cvs.width || 960;
        const H = cvs.height || 540;
        // === V40.0 (виправлено ReferenceError: cvs/W/H/ctx + збільшена карта Кам'янця-Подільського): 5-поверхівки по боках (вид зверху з антенами і тінями), реальні знаки ПДР України, гарантовані питання, спрайт людини вид зверху ===
        if (!st.taxiInit) {
            st.taxiInit = true;
            st.lane = 2; // 0,1 = зустрічні; 2,3 = попутні (правосторонній рух України)
            st.laneX = 0;
            st.roadOffset = 0;
            st.baseSpeed = 6.0;
            st.speedBoost = 0;
            st.turboTimer = 0;
            st.shieldTimer = 0;
            st.magnetTimer = 0;
            st.steerCooldown = 0;
            st.hornCooldown = 0;
            st.engineTick = 0;
            st.score = 0;
            st.nearMisses = 0;
            st.passengersDelivered = 0;
            st.currentStreet = 'вул. Степана Бандери';
            st.streetTimer = 0;
            st.streets = [
                'вул. Степана Бандери',
                'вул. Князів Коріатовичів',
                'вул. Лесі Українки',
                'вул. Симона Петлюри',
                'вул. Грушевського',
                'вул. Привокзальна'
            ];
            st.taxiMsg = 'Правосторонній рух! ◀ ▶ смуги • ↑ газ • H сигнал • збирай монети й пасажирів';
            st.taxiMsgTimer = 220;
            st.traffic = [];
            st.pickups = [];
            st.pedestrians = [];
            st.signs = [];
            st.spawnTimer = 18;
            st.pickupTimer = 45;
            st.pedTimer = 35;
            st.signTimer = 25; // Перший знак з'являється швидко!
            st.flashTimer = 0;
            st.vxKick = 0;
            st.vyKick = 0;
            st.quizActive = false;
            st.quizData = null;
            st.askedSigns = {};
            st.signIdx = 0;
            st.signDefs = [
                {
                    id: 'stop',
                    shape: 'octagon',
                    label: 'STOP',
                    title: 'Знак 2.2 «Проїзд без зупинки заборонено» (STOP)',
                    options: [
                        { text: 'Обов’язково зупинитися перед стоп-лінією', ok: true },
                        { text: 'Газуй швидше, поки не помітили', ok: false },
                        { text: 'Це реклама помідорів біля магазину', ok: false }
                    ]
                },
                {
                    id: 'speed50',
                    shape: 'circle_red',
                    label: '50',
                    title: 'Знак 3.29 «Обмеження максимальної швидкості 50»',
                    options: [
                        { text: 'Їхати не швидше 50 км/год', ok: true },
                        { text: 'Мінімальна швидкість для бабусь на мопедах', ok: false },
                        { text: 'Стільки пиріжків можна з’їсти за кермом', ok: false }
                    ]
                },
                {
                    id: 'pedestrian',
                    shape: 'triangle_red',
                    label: 'ПІШ',
                    title: 'Знак 1.32 «Пішохідний перехід»',
                    options: [
                        { text: 'Зменшити швидкість і пропустити пішоходів', ok: true },
                        { text: 'Місце для змагань з бігу на швидкість', ok: false },
                        { text: 'Дозвіл сигналити всім підряд', ok: false }
                    ]
                },
                {
                    id: 'main_road',
                    shape: 'diamond_yellow',
                    label: '◆',
                    title: 'Знак 2.3 «Головна дорога»',
                    options: [
                        { text: 'Ти маєш перевагу на перехресті', ok: true },
                        { text: 'Дорога, де ростуть найголовніші кавуни', ok: false },
                        { text: 'Можна їхати заднім ходом по зустрічній', ok: false }
                    ]
                },
                {
                    id: 'no_entry',
                    shape: 'brick',
                    label: '—',
                    title: 'Знак 3.21 «В’їзд заборонено» (Цегла)',
                    options: [
                        { text: 'В’їзд у цьому напрямку заборонено', ok: true },
                        { text: 'Попереду безкоштовна роздача цегли', ok: false },
                        { text: 'Вхід тільки для червоних машин', ok: false }
                    ]
                }
            ];
            // 5-поверхівки по обидва боки дороги (вид зверху з антенами, тарілками, тінями)
            st.buildings = [];
            for (let i = 0; i < 12; i++) {
                const side = i % 2 === 0 ? -1 : 1;
                st.buildings.push({
                    side,
                    y: Math.floor(i / 2) * 185 - 120,
                    h: 132 + (i % 3) * 20,
                    w: 112 + (i % 2) * 18,
                    color: ['#cbd5e1', '#d6d3d1', '#e2e8f0', '#bfdbfe'][i % 4],
                    hasAntenna: i % 2 === 0,
                    hasDish: i % 3 === 0
                });
            }
            // Початкові знаки одразу в кадрі (для миттєвої видимості)
            st.signs.push({ def: st.signDefs[0], y: H * 0.16, triggered: false });
            st.signIdx = 1;
        }

        const playHorn = (vol = 0.28) => {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                if (!st._audioCtx) st._audioCtx = new AudioCtx();
                const ac = st._audioCtx;
                if (ac.state === 'suspended') ac.resume();
                const now = ac.currentTime;
                const g = ac.createGain();
                g.gain.setValueAtTime(0.001, now);
                g.gain.exponentialRampToValueAtTime(Math.max(0.003, Math.min(0.45, vol)), now + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0008, now + 0.24);
                const o1 = ac.createOscillator(), o2 = ac.createOscillator();
                o1.type = 'sawtooth'; o2.type = 'triangle';
                o1.frequency.setValueAtTime(420, now); o2.frequency.setValueAtTime(525, now);
                o1.connect(g); o2.connect(g); g.connect(ac.destination);
                o1.start(now); o2.start(now); o1.stop(now + 0.26); o2.stop(now + 0.26);
            } catch (e) {}
        };

        const playEngineHum = (dist, speedRatio) => {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                if (!st._audioCtx) st._audioCtx = new AudioCtx();
                const ac = st._audioCtx;
                if (ac.state === 'suspended') ac.resume();
                const att = Math.max(0, Math.min(1, 1 - dist / 520));
                if (att <= 0.04) return;
                const now = ac.currentTime;
                const g = ac.createGain();
                g.gain.setValueAtTime(0.0005, now);
                g.gain.exponentialRampToValueAtTime(0.012 + att * 0.05, now + 0.012);
                g.gain.exponentialRampToValueAtTime(0.0004, now + 0.09);
                const osc = ac.createOscillator();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(72 + speedRatio * 90 + att * 24, now);
                osc.connect(g); g.connect(ac.destination);
                osc.start(now); osc.stop(now + 0.1);
            } catch (e) {}
        };

        // Спрайт людини (пішохода) вид зверху — голова, плечі, руки, крок
        const drawPersonTopDown = (px, py, angle, shirtColor, phase) => {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(angle);
            const swing = Math.sin(phase) * 4;
            // Тінь людини
            ctx.fillStyle = 'rgba(0,0,0,0.32)';
            ctx.beginPath();
            ctx.ellipse(3, 4, 11, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            // Ноги (крок)
            ctx.fillStyle = '#1e293b';
            ctx.beginPath(); ctx.ellipse(-4, 5 + swing * 0.7, 3.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(4, 5 - swing * 0.7, 3.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
            // Плечі / куртка
            ctx.fillStyle = shirtColor;
            ctx.beginPath();
            ctx.ellipse(0, 0, 10.5, 5.8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.35)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
            // Руки
            ctx.fillStyle = '#f1c27d';
            ctx.beginPath(); ctx.arc(-9.5, -swing * 0.6, 2.7, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(9.5, swing * 0.6, 2.7, 0, Math.PI * 2); ctx.fill();
            // Голова
            ctx.fillStyle = '#3b2414';
            ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        };

        // Малювання правильних дорожніх знаків України
        const drawRoadSign = (sx, sy, def, scale = 1) => {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.scale(scale, scale);
            // Стійка
            ctx.fillStyle = '#475569';
            ctx.fillRect(-3, 0, 6, 38);
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.beginPath(); ctx.ellipse(4, 38, 12, 4, 0, 0, Math.PI * 2); ctx.fill();

            if (def.shape === 'octagon') {
                // STOP (восьмикутник)
                ctx.fillStyle = '#dc2626';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 3;
                ctx.beginPath();
                for (let k = 0; k < 8; k++) {
                    const a = (Math.PI / 4) * k + Math.PI / 8;
                    const rx = Math.cos(a) * 22, ry = Math.sin(a) * 22;
                    if (k === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
                }
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
                ctx.fillText('STOP', 0, 4);
            } else if (def.shape === 'circle_red') {
                // Обмеження швидкості 50
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = '#dc2626';
                ctx.lineWidth = 5;
                ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#0f172a'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center';
                ctx.fillText(def.label, 0, 6);
            } else if (def.shape === 'triangle_red') {
                // Пішохідний перехід (трикутник з червоною рамкою)
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = '#dc2626';
                ctx.lineWidth = 4.5;
                ctx.beginPath();
                ctx.moveTo(0, -22); ctx.lineTo(22, 18); ctx.lineTo(-22, 18);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                // Чоловічок на знаку
                ctx.fillStyle = '#0f172a';
                ctx.beginPath(); ctx.arc(0, -4, 3, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2;
                ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, 8);
                ctx.moveTo(-5, 3); ctx.lineTo(5, 3);
                ctx.moveTo(0, 8); ctx.lineTo(-4, 14);
                ctx.moveTo(0, 8); ctx.lineTo(4, 14);
                ctx.stroke();
            } else if (def.shape === 'diamond_yellow') {
                // Головна дорога (жовтий ромб з білою рамкою)
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, -23); ctx.lineTo(23, 0); ctx.lineTo(0, 23); ctx.lineTo(-23, 0);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.moveTo(0, -15); ctx.lineTo(15, 0); ctx.lineTo(0, 15); ctx.lineTo(-15, 0);
                ctx.closePath();
                ctx.fill();
            } else if (def.shape === 'brick') {
                // В’їзд заборонено («цегла»)
                ctx.fillStyle = '#dc2626';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(-13, -4.5, 26, 9);
            }
            ctx.restore();
        };

        // Обробка клавіатури та кліків (квіз по знаках і сигнал)
        if (!st._v399Bound) {
            st._v399Bound = true;
            window.addEventListener('keydown', function(ev) {
                if (miniGameState !== st || st.lvlIdx !== 10) return;
                if (st.quizActive) {
                    if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
                        const idx = parseInt(ev.key, 10) - 1;
                        if (st.quizData && st.quizData.options[idx]) {
                            const chosen = st.quizData.options[idx];
                            st.quizActive = false;
                            if (chosen.ok) {
                                addMiniCoins(st, 50);
                                st.taxiMsg = '✅ Правильно! Знаєш ПДР! +50 🪙';
                                playSfx('pickup');
                            } else {
                                st.taxiMsg = '😂 Неправильно, але смішно! Тримайся ПДР!';
                                playHorn(0.22);
                            }
                            st.taxiMsgTimer = 130;
                            st.quizData = null;
                        }
                    }
                    return;
                }
                if ((ev.code === 'KeyH' || ev.key === 'h' || ev.key === 'H') && st.hornCooldown <= 0) {
                    st.hornCooldown = 20;
                    playHorn(0.32);
                    st.taxiMsg = '📣 Бі-біп! Водії поступаються!';
                    st.taxiMsgTimer = 60;
                    for (const c of st.traffic) {
                        if (c.y < H * 0.72 && c.y > -80 && c.lane === st.lane && c.lane >= 2) {
                            c.nudge = c.lane === 2 ? 0.55 : -0.55;
                        }
                    }
                }
            });
            cvs.addEventListener('pointerdown', function(ev) {
                if (miniGameState !== st || st.lvlIdx !== 10) return;
                const r = cvs.getBoundingClientRect();
                const mx = (ev.clientX - r.left) * (cvs.width / Math.max(1, r.width));
                const my = (ev.clientY - r.top) * (cvs.height / Math.max(1, r.height));
                if (st.quizActive && st._quizRects) {
                    for (let i = 0; i < st._quizRects.length; i++) {
                        const b = st._quizRects[i];
                        if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
                            st.quizActive = false;
                            if (b.ok) {
                                addMiniCoins(st, 50);
                                st.taxiMsg = '✅ Правильно! Знаєш ПДР! +50 🪙';
                                playSfx('pickup');
                            } else {
                                st.taxiMsg = '😂 Не зовсім, але весело! Слідкуй за знаками!';
                                playHorn(0.22);
                            }
                            st.taxiMsgTimer = 130;
                            st.quizData = null;
                            return;
                        }
                    }
                    return;
                }
                const h = st._hornBtnRect;
                if (h && mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h && st.hornCooldown <= 0) {
                    st.hornCooldown = 20;
                    playHorn(0.32);
                }
            });
        }

        const paused = !!st.quizActive;
        const roadW = Math.min(W * 0.64, 580);
        const roadLeft = (W - roadW) / 2;
        const laneW = roadW / 4;

        const roadSpeed = paused ? 0 : Math.max(3.2, st.baseSpeed + st.speedBoost + (st.turboTimer > 0 ? 4.5 : 0));

        if (!paused) {
            if (st.steerCooldown > 0) st.steerCooldown--;
            if (st.hornCooldown > 0) st.hornCooldown--;
            if (st.turboTimer > 0) st.turboTimer--;
            if (st.shieldTimer > 0) st.shieldTimer--;
            if (st.magnetTimer > 0) st.magnetTimer--;
            if (st.taxiMsgTimer > 0) st.taxiMsgTimer--;
            if (st.flashTimer > 0) st.flashTimer--;

            if ((L || R) && st.steerCooldown === 0) {
                if (L && st.lane > 0) { st.lane--; st.steerCooldown = 11; }
                if (R && st.lane < 3) { st.lane++; st.steerCooldown = 11; }
            }
            if (U) st.speedBoost = Math.min(4.4, st.speedBoost + 0.14);
            else if (D) st.speedBoost = Math.max(-2.2, st.speedBoost - 0.16);
            else st.speedBoost *= 0.94;

            if (!L && !R && st.lane < 2 && st.steerCooldown === 0 && Math.random() < 0.012) {
                st.lane = 2;
            }

            st.baseSpeed = Math.min(15.2, st.baseSpeed + 0.0022);
            st.roadOffset = (st.roadOffset + roadSpeed * 2.2) % 96;
            st.streetTimer++;
            if (st.streetTimer % 460 === 0) {
                st.currentStreet = st.streets[Math.floor(st.streetTimer / 460) % st.streets.length];
            }

            // Рух 5-поверхівок і дерев
            for (const b of st.buildings) {
                b.y += roadSpeed * 1.45;
                if (b.y > H + 120) b.y -= 6 * 185;
            }

            // Спавн знаків ПДР (по черзі, щоб усі були показані!)
            st.signTimer--;
            if (st.signTimer <= 0) {
                const def = st.signDefs[st.signIdx % st.signDefs.length];
                st.signIdx++;
                st.signs.push({ def, y: -50, triggered: false });
                st.signTimer = 175 + Math.floor(Math.random() * 90);
            }

            // Спавн пішоходів (людина вид зверху) на тротуарі
            st.pedTimer--;
            if (st.pedTimer <= 0) {
                const side = Math.random() < 0.5 ? -1 : 1;
                const colors = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0284c7'];
                st.pedestrians.push({
                    side,
                    y: -30,
                    xOff: (Math.random() - 0.5) * 14,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    phase: Math.random() * Math.PI * 2,
                    dir: Math.random() < 0.5 ? 1 : -1
                });
                st.pedTimer = 38 + Math.floor(Math.random() * 42);
            }

            // Спавн трафіку (правосторонній рух України)
            st.spawnTimer--;
            if (st.spawnTimer <= 0) {
                const lane = Math.floor(Math.random() * 4);
                const oncoming = lane < 2;
                const clear = st.traffic.every(c => c.lane !== lane || c.y > 220);
                if (clear) {
                    const roll = Math.random();
                    let sprite = 'car_gold_sedan.png', w = 58, h = 114, mass = 1.0, spd = oncoming ? (roadSpeed + 4.2) : (roadSpeed - 1.5);
                    if (roll < 0.17) {
                        sprite = Math.random() < 0.5 ? 'car_bus_yellow.png' : 'car_van_white.png';
                        w = 78; h = 192; mass = 2.6; spd = oncoming ? (roadSpeed + 2.8) : (roadSpeed - 2.3);
                    } else if (roll < 0.35) {
                        sprite = 'car_wagon_blue_red.png';
                        w = 62; h = 128; mass = 1.2; spd = oncoming ? (roadSpeed + 3.6) : (roadSpeed - 1.8);
                    } else if (roll < 0.54) {
                        sprite = 'car_retro_cream.png';
                        w = 60; h = 122; mass = 1.1; spd = oncoming ? (roadSpeed + 3.9) : (roadSpeed - 1.3);
                    }
                    const willTurn = !oncoming && Math.random() < 0.24;
                    const turnDir = willTurn ? (lane === 2 ? 1 : -1) : 0;
                    st.traffic.push({
                        lane, oncoming, xOffset: (lane - 1.5) * laneW, y: -h - 20, w, h, mass, sprite, spd, turnDir, turned: false, nearScored: false, nudge: 0
                    });
                }
                st.spawnTimer = Math.max(20, 44 - st.baseSpeed * 1.4) + Math.floor(Math.random() * 20);
            }

            // Бонуси
            st.pickupTimer--;
            if (st.pickupTimer <= 0) {
                const lane = Math.random() < 0.72 ? (2 + Math.floor(Math.random() * 2)) : Math.floor(Math.random() * 4);
                const r = Math.random();
                const type = r < 0.55 ? 'coin' : (r < 0.72 ? 'passenger' : (r < 0.85 ? 'turbo' : (r < 0.94 ? 'shield' : 'magnet')));
                st.pickups.push({ lane, y: -40, type });
                st.pickupTimer = 60 + Math.floor(Math.random() * 45);
            }
        }

        const targetOffset = (st.lane - 1.5) * laneW + (st.lane === 3 ? 4 : 0);
        st.laneX += (targetOffset - st.laneX) * 0.24 + st.vxKick;
        st.vxKick *= 0.82;
        st.vyKick *= 0.82;
        const heroW = 60, heroH = 124;
        const heroX = W / 2 + st.laneX;
        const heroY = H * 0.77 + st.vyKick;

        const blinkOn = Math.floor(performance.now() / 190) % 2 === 0;
        let closestDist = 9999;

        if (!paused) {
            // Знаки ПДР: гарантоване питання при першій появі
            for (let i = st.signs.length - 1; i >= 0; i--) {
                const sg = st.signs[i];
                sg.y += roadSpeed * 1.35;
                if (!sg.triggered && sg.y > H * 0.28 && !st.askedSigns[sg.def.id]) {
                    sg.triggered = true;
                    st.askedSigns[sg.def.id] = true;
                    const shuffled = [...sg.def.options].sort(() => Math.random() - 0.5);
                    st.quizData = { def: sg.def, options: shuffled };
                    st.quizActive = true;
                }
                if (sg.y > H + 90) st.signs.splice(i, 1);
            }

            // Пішоходи
            for (let i = st.pedestrians.length - 1; i >= 0; i--) {
                const ped = st.pedestrians[i];
                ped.y += roadSpeed * 1.45 + ped.dir * 0.45;
                ped.phase += 0.16;
                if (ped.y > H + 50) st.pedestrians.splice(i, 1);
            }

            // Трафік + фізичні колайдери
            for (let i = st.traffic.length - 1; i >= 0; i--) {
                const c = st.traffic[i];
                c.y += c.spd;
                if (c.nudge) { c.xOffset += c.nudge * 3.4; c.nudge *= 0.84; }
                if (c.turnDir !== 0 && !c.turned && c.y > 260 && c.y < 360) {
                    const nextLane = c.lane + c.turnDir;
                    if (nextLane >= 2 && nextLane <= 3) {
                        const blocked = st.traffic.some(o => o !== c && o.lane === nextLane && Math.abs(o.y - c.y) < 185);
                        if (!blocked) { c.lane = nextLane; c.turned = true; }
                    }
                }
                const tx = (c.lane - 1.5) * laneW;
                c.xOffset += (tx - c.xOffset) * 0.16;
                const cx = W / 2 + c.xOffset;

                const dist = Math.hypot(cx - heroX, c.y - heroY);
                if (dist < closestDist) closestDist = dist;

                if (!c.nearScored && c.y > heroY + c.h * 0.45 && Math.abs(cx - heroX) < laneW * 1.12) {
                    c.nearScored = true;
                    st.nearMisses++;
                    addMiniCoins(st, 15);
                    st.taxiMsg = '⚡ Розходження! +15 🪙';
                    st.taxiMsgTimer = 50;
                }

                const dx = Math.abs(cx - heroX);
                const dy = Math.abs(c.y - heroY);
                if (dx < (c.w * 0.46 + heroW * 0.46) && dy < (c.h * 0.46 + heroH * 0.46)) {
                    if (st.shieldTimer > 0) {
                        st.shieldTimer = 0; st.flashTimer = 14;
                        st.taxiMsg = '🛡️ Щит відбив удар!'; st.taxiMsgTimer = 85;
                        playHorn(0.25); st.traffic.splice(i, 1); continue;
                    } else {
                        const pushDir = heroX < cx ? -1 : 1;
                        st.vxKick = pushDir * (7.5 * c.mass);
                        st.vyKick = 12 * Math.min(2, c.mass);
                        st.baseSpeed = Math.max(5.2, st.baseSpeed * (c.mass > 1.8 ? 0.55 : 0.74));
                        const penalty = c.mass > 1.8 ? 60 : 35;
                        st.coins = Math.max(0, st.coins - penalty);
                        st.flashTimer = 18;
                        st.taxiMsg = c.mass > 1.8 ? `🚛 Потужний удар вантажівки! -${penalty} 🪙` : `💥 Зіткнення! -${penalty} 🪙`;
                        st.taxiMsgTimer = 95;
                        playHorn(0.38); st.traffic.splice(i, 1); continue;
                    }
                }
                if (c.y > H + 260) st.traffic.splice(i, 1);
            }

            // Бонуси
            for (let i = st.pickups.length - 1; i >= 0; i--) {
                const p = st.pickups[i];
                p.y += roadSpeed * 0.92;
                let px = roadLeft + (p.lane + 0.5) * laneW;
                if (st.magnetTimer > 0 && p.type === 'coin') {
                    px += (heroX - px) * 0.24; p.y += (heroY - p.y) * 0.14;
                }
                if (Math.abs(px - heroX) < 48 && Math.abs(p.y - heroY) < 66) {
                    playSfx('pickup');
                    if (p.type === 'coin') addMiniCoins(st, 25);
                    else if (p.type === 'passenger') {
                        st.passengersDelivered++; addMiniCoins(st, 100);
                        st.taxiMsg = '🚕 Пасажира доставлено! +100 🪙'; st.taxiMsgTimer = 100;
                    } else if (p.type === 'turbo') {
                        st.turboTimer = 180; st.taxiMsg = '🚀 ТУРБО!'; st.taxiMsgTimer = 85;
                    } else if (p.type === 'shield') {
                        st.shieldTimer = 420; st.taxiMsg = '🛡️ ЩИТ!'; st.taxiMsgTimer = 85;
                    } else if (p.type === 'magnet') {
                        st.magnetTimer = 360; st.taxiMsg = '🧲 МАГНІТ!'; st.taxiMsgTimer = 85;
                    }
                    st.pickups.splice(i, 1); continue;
                }
                if (p.y > H + 80) st.pickups.splice(i, 1);
            }

            st.engineTick++;
            if (st.engineTick % 7 === 0) {
                playEngineHum(0, Math.min(1, roadSpeed / 15.2));
                if (closestDist < 520) playEngineHum(closestDist, 0.65);
            }
        }

        // === МАЛЮВАННЯ ===
        ctx.fillStyle = '#1b4332';
        ctx.fillRect(0, 0, W, H);

        // Тротуари вздовж дороги
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(roadLeft - 42, 0, 42, H);
        ctx.fillRect(roadLeft + roadW, 0, 42, H);

        // 5-поверхівки (вид зверху з тінями та антенами) гарантовано у кадрі по боках
        for (const b of st.buildings) {
            const bx = b.side < 0 ? Math.max(8, roadLeft - b.w - 48) : Math.min(W - b.w - 8, roadLeft + roadW + 48);
            ctx.fillStyle = 'rgba(0,0,0,0.36)';
            ctx.fillRect(bx + 12, b.y + 12, b.w, b.h);
            ctx.fillStyle = b.color;
            ctx.fillRect(bx, b.y, b.w, b.h);
            ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
            ctx.strokeRect(bx, b.y, b.w, b.h);
            ctx.fillStyle = '#64748b';
            ctx.fillRect(bx + 10, b.y + 12, b.w - 20, 14);
            ctx.fillRect(bx + 10, b.y + b.h - 26, b.w - 20, 14);
            if (b.hasAntenna) {
                ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(bx + b.w * 0.35, b.y + b.h * 0.5);
                ctx.lineTo(bx + b.w * 0.35 + 18, b.y + b.h * 0.5 - 18);
                ctx.moveTo(bx + b.w * 0.35 + 4, b.y + b.h * 0.5 - 14);
                ctx.lineTo(bx + b.w * 0.35 + 18, b.y + b.h * 0.5 - 4);
                ctx.stroke();
            }
            if (b.hasDish) {
                ctx.fillStyle = '#f8fafc';
                ctx.beginPath(); ctx.arc(bx + b.w * 0.74, b.y + b.h * 0.52, 8, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5; ctx.stroke();
            }
            // Дерева біля тротуару з тінню
            const tx = b.side < 0 ? (roadLeft - 52) : (roadLeft + roadW + 52);
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.beginPath(); ctx.arc(tx + 5, b.y + 52, 16, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#2d6a4f';
            ctx.beginPath(); ctx.arc(tx, b.y + 47, 16, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#40916c';
            ctx.beginPath(); ctx.arc(tx - 4, b.y + 43, 9, 0, Math.PI * 2); ctx.fill();
        }

        // Полотно дороги (4 смуги)
        ctx.fillStyle = '#252f3c';
        ctx.fillRect(roadLeft, 0, roadW, H);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(roadLeft - 5, 0, 5, H);
        ctx.fillRect(roadLeft + roadW, 0, 5, H);

        // Подвійна суцільна по центру
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(roadLeft + 2 * laneW - 4, 0, 3, H);
        ctx.fillRect(roadLeft + 2 * laneW + 1, 0, 3, H);

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.setLineDash([30, 30]);
        for (const l of [1, 3]) {
            const lx = roadLeft + l * laneW;
            ctx.beginPath(); ctx.moveTo(lx, -96 + st.roadOffset); ctx.lineTo(lx, H + 96); ctx.stroke();
        }
        ctx.setLineDash([]);

        // Пішоходи (людина вид зверху замість кружочків)
        for (const ped of st.pedestrians) {
            const px = ped.side < 0 ? (roadLeft - 21 + ped.xOff) : (roadLeft + roadW + 21 + ped.xOff);
            drawPersonTopDown(px, ped.y, ped.dir > 0 ? 0 : Math.PI, ped.color, ped.phase);
        }

        // Дорожні знаки на правому узбіччі (добре видимі)
        for (const sg of st.signs) {
            const sx = roadLeft + roadW + 24;
            drawRoadSign(sx, sg.y, sg.def, 1.0);
        }

        // Бонуси
        for (const p of st.pickups) {
            const px = roadLeft + (p.lane + 0.5) * laneW;
            ctx.save();
            ctx.translate(px, p.y);
            ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center';
            const icon = p.type === 'coin' ? '🪙' : (p.type === 'passenger' ? '🧍' : (p.type === 'turbo' ? '🚀' : (p.type === 'shield' ? '🛡️' : '🧲')));
            if (p.type === 'passenger') {
                drawPersonTopDown(0, 0, Math.PI / 2, '#facc15', performance.now() / 160);
            } else {
                ctx.fillText(icon, 0, 9);
            }
            ctx.restore();
        }

        // Трафік з тінями
        for (const c of st.traffic) {
            const cx = W / 2 + c.xOffset;
            const sp = V394_CAR_SPRITES[c.sprite];
            ctx.save();
            ctx.translate(cx, c.y);
            if (c.oncoming) ctx.rotate(Math.PI);
            ctx.fillStyle = 'rgba(0,0,0,0.38)';
            ctx.beginPath(); ctx.ellipse(6, 7, c.w * 0.48, c.h * 0.47, 0, 0, Math.PI * 2); ctx.fill();
            if (sp && sp.complete && sp.naturalWidth > 0) ctx.drawImage(sp, -c.w / 2, -c.h / 2, c.w, c.h);
            else { ctx.fillStyle = '#eab308'; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); }
            if (c.turnDir !== 0 && !c.turned && blinkOn) {
                ctx.fillStyle = '#fb923c';
                const bx = c.turnDir < 0 ? -c.w * 0.45 : c.w * 0.25;
                ctx.fillRect(bx, -c.h * 0.36, c.w * 0.2, 11);
                ctx.fillRect(bx, c.h * 0.26, c.w * 0.2, 11);
            }
            ctx.restore();
        }

        // Герой — синє Пежо з тінню
        const heroCar = V394_CAR_SPRITES['car_peugeot_blue.png'];
        ctx.save();
        ctx.translate(heroX, heroY);
        ctx.rotate((targetOffset - st.laneX) * 0.0022);
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath(); ctx.ellipse(7, 8, heroW * 0.5, heroH * 0.48, 0, 0, Math.PI * 2); ctx.fill();
        if (heroCar && heroCar.complete && heroCar.naturalWidth > 0) ctx.drawImage(heroCar, -heroW / 2, -heroH / 2, heroW, heroH);
        else { ctx.fillStyle = '#2563eb'; ctx.fillRect(-heroW / 2, -heroH / 2, heroW, heroH); }
        if (st.shieldTimer > 0) {
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(0, 0, heroW * 0.72, heroH * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
        }
        if (Math.abs(targetOffset - st.laneX) > 9 && blinkOn) {
            ctx.fillStyle = '#fb923c';
            const bx = targetOffset < st.laneX ? -heroW * 0.46 : heroW * 0.26;
            ctx.fillRect(bx, -heroH * 0.34, heroW * 0.2, 10);
        }
        ctx.restore();

        if (st.flashTimer > 0) {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
            ctx.fillRect(0, 0, W, H);
        }

        // HUD
        ctx.fillStyle = 'rgba(10, 15, 28, 0.78)';
        ctx.fillRect(14, 14, 510, 68);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.strokeRect(14, 14, 510, 68);
        ctx.fillStyle = '#93c5fd'; ctx.font = 'bold 16px Arial';
        ctx.fillText(`🚙 ${st.currentStreet} • ${(roadSpeed * 12).toFixed(0)} км/год`, 26, 39);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Arial';
        ctx.fillText(`Пасажирів: ${st.passengersDelivered} | Розходжень: ${st.nearMisses} | 🪙 ${st.coins}`, 26, 66);

        const hornBtnW = 152, hornBtnH = 46, hornBtnX = W - hornBtnW - 18, hornBtnY = 18;
        st._hornBtnRect = { x: hornBtnX, y: hornBtnY, w: hornBtnW, h: hornBtnH };
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'; ctx.fillRect(hornBtnX, hornBtnY, hornBtnW, hornBtnH);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.strokeRect(hornBtnX, hornBtnY, hornBtnW, hornBtnH);
        ctx.fillStyle = '#fde047'; ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center';
        ctx.fillText('📣 СИГНАЛ (H)', hornBtnX + hornBtnW / 2, hornBtnY + 30);
        ctx.textAlign = 'left';

        // Квіз по дорожньому знаку (показує сам знак + 3 варіанти відповіді)
        if (st.quizActive && st.quizData) {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.76)';
            ctx.fillRect(0, 0, W, H);
            const bw = Math.min(560, W - 36), bh = 320;
            const bx = (W - bw) / 2, by = (H - bh) / 2;
            ctx.fillStyle = '#fbf1d6';
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeStyle = '#b45309'; ctx.lineWidth = 4; ctx.strokeRect(bx, by, bw, bh);
            drawRoadSign(bx + bw / 2, by + 42, st.quizData.def, 1.35);
            ctx.fillStyle = '#1e293b'; ctx.font = 'bold 17px Arial'; ctx.textAlign = 'center';
            ctx.fillText('Чи знаєш ти цей знак?', W / 2, by + 98);
            ctx.fillStyle = '#b91c1c'; ctx.font = 'bold 14px Arial';
            ctx.fillText(st.quizData.def.title, W / 2, by + 120);
            st._quizRects = [];
            for (let i = 0; i < st.quizData.options.length; i++) {
                const opt = st.quizData.options[i];
                const ox = bx + 26, oy = by + 136 + i * 56, ow = bw - 52, oh = 44;
                st._quizRects.push({ x: ox, y: oy, w: ow, h: oh, ok: opt.ok });
                ctx.fillStyle = '#1e293b'; ctx.fillRect(ox, oy, ow, oh);
                ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.strokeRect(ox, oy, ow, oh);
                ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Arial'; ctx.textAlign = 'left';
                ctx.fillText(`${i + 1}. ${opt.text}`, ox + 14, oy + 27);
            }
            ctx.textAlign = 'left';
        }

        if (st.taxiMsgTimer > 0 && st.taxiMsg) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
            ctx.fillRect(W / 2 - 260, H - 64, 520, 36);
            ctx.fillStyle = '#fde047'; ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center';
            ctx.fillText(st.taxiMsg, W / 2, H - 40);
            ctx.textAlign = 'left';
        }
    } else if (st.lvlIdx === 11) {
        for (const ho of st.hiddenObjs) {
            if (!ho.found && Math.hypot(st.aimX - ho.x, st.aimY - ho.y) < (ho.r || 50)) {
                ho.found = true; ho.foundAnim = 36;
                    if (st.hiddenObjs && st.hiddenObjs.length > 0 && st.hiddenObjs.every(o => o.found) && !st._ending) {
                        st._ending = true;
                        setTimeout(() => { if (miniGameState === st) showMiniGameEndOverlay(st, 'Усі предмети знайдено!'); }, 450);
                    }
                addMiniCoins(st, 4);
                playSfx('pickup');
                break;
            }
        }
    }
}

function drawCossackEggCatcher(ctx, W, H, st) {
    if (typeof elektronikaGadgetImg === 'undefined') {
        window.elektronikaGadgetImg = new Image();
        window.elektronikaGadgetImg.src = 'gadget_cossack_egg.png';
    }
    if (typeof kozakSlotImgs === 'undefined') {
        window.kozakSlotImgs = [
            'kozak_slot0_up_left.png',
            'kozak_slot1_down_left.png',
            'kozak_slot2_up_right.png',
            'kozak_slot3_down_right.png'
        ].map(src => {
            const im = new Image();
            im.src = src;
            return im;
        });
    }

    const bgImg = window.elektronikaGadgetImg;
    const slotImgs = window.kozakSlotImgs;

    // 1. Спрайт гаджета у точних пропорціях на весь екран без зайвих написів
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.drawImage(bgImg, 0, 0, W, H);
    } else {
        ctx.fillStyle = '#ececec';
        ctx.fillRect(0, 0, W, H);
    }

    // 2. 4 жолоби точно по червоних схилах усередині екрана гаджета (591x266):
    // slot 0 = верх-ліво (↖), slot 1 = низ-ліво (↙ червоний схил), slot 2 = верх-право (↗), slot 3 = низ-право (↘ червоний схил)
    const chutes = [
        { slot: 0, x1: W * 0.295, y1: H * 0.415, x2: W * 0.372, y2: H * 0.495, catchX: W * 0.382, catchY: H * 0.505 },
        { slot: 1, x1: W * 0.296, y1: H * 0.555, x2: W * 0.374, y2: H * 0.642, catchX: W * 0.382, catchY: H * 0.645 },
        { slot: 2, x1: W * 0.745, y1: H * 0.415, x2: W * 0.668, y2: H * 0.495, catchX: W * 0.658, catchY: H * 0.505 },
        { slot: 3, x1: W * 0.744, y1: H * 0.555, x2: W * 0.666, y2: H * 0.642, catchX: W * 0.658, catchY: H * 0.645 }
    ];

    // 3. Цільний спрайт козака без розрізання тіла у кожній з 4 позицій
    const slotPlacements = [
        { x: W * 0.355, y: H * 0.455, w: W * 0.145, h: H * 0.285 },
        { x: W * 0.360, y: H * 0.545, w: W * 0.135, h: H * 0.255 },
        { x: W * 0.500, y: H * 0.455, w: W * 0.145, h: H * 0.285 },
        { x: W * 0.505, y: H * 0.545, w: W * 0.135, h: H * 0.255 }
    ];

    if (typeof st.catchBounce === 'undefined') st.catchBounce = 0;
    if (st.catchBounce > 0) st.catchBounce = Math.max(0, st.catchBounce - 0.15);

    const activeSlot = Math.max(0, Math.min(3, st.cossackSlot || 0));
    const activeImg = slotImgs[activeSlot];
    const pos = slotPlacements[activeSlot];
    const bounceY = -Math.sin(st.catchBounce * Math.PI) * (H * 0.016);

    if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
        ctx.drawImage(activeImg, pos.x, pos.y + bounceY, pos.w, pos.h);
    }

    // 4. Кочення яєць точно по червоному схилу жолоба (без просідання нижче лінії)
    st.spawnTimer++;
    const spawnInterval = Math.max(28, 54 - Math.floor(st.eggsCaught / 5));
    if (st.spawnTimer % spawnInterval === 0) {
        const slot = Math.floor(Math.random() * 4);
        st.eggs.push({ slot, t: 0, speed: 0.015 + Math.min(0.015, st.eggsCaught * 0.0005) });
    }

    for (let i = st.eggs.length - 1; i >= 0; i--) {
        const eg = st.eggs[i];
        const ch = chutes[eg.slot];
        eg.t += eg.speed;
        const clampedT = Math.min(1, eg.t);
        const eggRy = H * 0.022;
        const ex = ch.x1 + (ch.x2 - ch.x1) * clampedT;
        const ey = (ch.y1 + (ch.y2 - ch.y1) * clampedT) - eggRy * 0.78;

        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(eg.t * 6 * (eg.slot < 2 ? 1 : -1));
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, W * 0.011, eggRy, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        if (eg.t >= 1) {
            if (activeSlot === eg.slot) {
                st.eggsCaught += 1;
                st.catchBounce = 1.0;
                addMiniCoins(st, 1);
                playSfx('pickup');
            } else {
                st.missed += 1;
                st.coins = Math.max(0, st.coins - 1);
                st.score = Math.max(0, st.score - 1);
                playSfx('enemy_hit');
                ctx.fillStyle = '#141414';
                ctx.beginPath();
                ctx.ellipse(ch.catchX, H * 0.815, W * 0.022, H * 0.011, 0, 0, Math.PI * 2);
                ctx.fill();
                if (st.missed >= 3 && !st._ending) {
                    st._ending = true;
                    st.eggs.splice(i, 1);
                    showMiniGameEndOverlay(st, 'Розбито 3 яйця!');
                    return;
                }
            }
            st.eggs.splice(i, 1);
        }
    }
}

function stepMiniGame(ts) {
    if (!miniGameState) return;
    const st = miniGameState;
    const dt = Math.min(0.05, (ts - st.lastTs) / 1000);
    st.lastTs = ts;
    st.timeLeft -= dt;
    if (st.actionCooldown > 0) st.actionCooldown--;
    if (st.moveCooldown > 0) st.moveCooldown--;

    const cvs = document.getElementById('minigameCanvas');
    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;

    const L = keys.left || mgInput.left;
    const R = keys.right || mgInput.right;
    const U = keys.up || mgInput.up;
    const D = keys.down || mgInput.down;
    if (mgInput.action) triggerMiniAction();

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    if (st.lvlIdx === 0) {
        drawCossackEggCatcher(ctx, W, H, st);
    } else if (st.lvlIdx === 1) {
        ctx.fillStyle = '#2e5927';
        ctx.fillRect(0, H - 36, W, 36);
        if (L) st.mX -= 5.5;
        if (R) st.mX += 5.5;
        if (U || D) triggerMiniAction();
        st.mX = Math.max(20, Math.min(W - 40, st.mX));
        st.mVy += 0.55;
        st.mY += st.mVy;
        if (st.mY >= H - 64) { st.mY = H - 64; st.mVy = 0; st.mOnGround = true; }

        if (st.spawnTimer % 70 === 0) {
            st.mObstacles.push({ x: W, y: H - 62, w: 28, h: 26 });
            st.mCoins.push({ x: W + 90, y: H - 125, taken: false });
        }
        st.spawnTimer++;
        for (const c of st.mCoins) {
            c.x -= 4;
            if (!c.taken) {
                ctx.font = '22px Arial';
                ctx.fillText('🪙', c.x, c.y);
                if (Math.hypot(st.mX - c.x, st.mY - c.y) < 34) { c.taken = true; addMiniCoins(st, 2); playSfx('pickup'); }
            }
        }
        for (const ob of st.mObstacles) {
            ob.x -= 4.5;
            ctx.fillStyle = '#c62828';
            ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
            if (rectIntersect(st.mX - 14, st.mY - 24, 28, 36, ob.x, ob.y, ob.w, ob.h)) {
                st.coins = Math.max(0, st.coins - 1);
                st.score = Math.max(0, st.score - 1);
                ob.x = -50;
                playSfx('enemy_hit');
            }
        }
        ctx.font = '32px Arial';
        ctx.fillText('🥷', st.mX - 16, st.mY + 6);
    } else if (st.lvlIdx === 2) {
        if (L) st.dX -= 5.5;
        if (R) st.dX += 5.5;
        if (D) st.dY += 5.5;
        if (U) st.dY -= 4.5;
        st.dX = Math.max(24, Math.min(W - 24, st.dX));
        st.dY = Math.max(36, Math.min(H - 24, st.dY));
        st.spawnTimer++;
        if (st.spawnTimer % 32 === 0) {
            st.dObstacles.push({ x: 30 + Math.random() * (W - 60), y: 20, r: 16 });
        }
        for (let i = st.dObstacles.length - 1; i >= 0; i--) {
            const o = st.dObstacles[i];
            o.y += 4.2;
            ctx.fillStyle = '#ff7043';
            ctx.beginPath();
            ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
            ctx.fill();
            if (Math.hypot(st.dX - o.x, st.dY - o.y) < o.r + 16) {
                st.coins = Math.max(0, st.coins - 1);
                st.score = Math.max(0, st.score - 1);
                st.dObstacles.splice(i, 1);
                playSfx('enemy_hit');
            } else if (o.y > H) {
                addMiniCoins(st, 1);
                st.dObstacles.splice(i, 1);
            }
        }
        ctx.font = '30px Arial';
        ctx.fillText('⚔️', st.dX - 15, st.dY + 10);
    } else if (st.lvlIdx === 3) {
        const ox = Math.floor((W - st.cols * st.cell) / 2);
        const oy = 32;
        ctx.strokeStyle = '#ffd700';
        ctx.strokeRect(ox, oy, st.cols * st.cell, st.rows * st.cell);
        if (L && st.px > 0 && st.moveCooldown <= 0) { st.px--; st.moveCooldown = 6; }
        if (R && st.px + st.piece[0].length < st.cols && st.moveCooldown <= 0) { st.px++; st.moveCooldown = 6; }
        st.dropTimer += D ? 4 : 1;
        if (st.dropTimer >= 22) {
            st.dropTimer = 0;
            st.py++;
            if (st.py + st.piece.length >= st.rows || tetrisCollides(st, st.piece, st.px, st.py + 1)) {
                tetrisLockAndClear(st);
            }
        }
        for (let r = 0; r < st.rows; r++) {
            for (let c = 0; c < st.cols; c++) {
                if (st.grid[r][c]) {
                    ctx.fillStyle = '#d4af37';
                    ctx.fillRect(ox + c * st.cell + 1, oy + r * st.cell + 1, st.cell - 2, st.cell - 2);
                }
            }
        }
        ctx.fillStyle = '#00e5ff';
        for (let r = 0; r < st.piece.length; r++) {
            for (let c = 0; c < st.piece[r].length; c++) {
                if (st.piece[r][c]) {
                    ctx.fillRect(ox + (st.px + c) * st.cell + 1, oy + (st.py + r) * st.cell + 1, st.cell - 2, st.cell - 2);
                }
            }
        }
    } else if (st.lvlIdx === 4) {
        // === 5-Й РІВЕНЬ: ТАНКИ (Battle City / Javelin Defense) ===
        if (!st.tankInit) {
            st.tankInit = true;
            st.tankCols = 13;
            st.tankRows = 13;
            const pad = 12;
            const ts = Math.max(18, Math.floor(Math.min((W - pad * 2) / st.tankCols, (H - pad * 2) / st.tankRows)));
            st.tankTile = ts;
            st.tankOx = Math.floor((W - ts * st.tankCols) / 2);
            st.tankOy = Math.floor((H - ts * st.tankRows) / 2);
            // 0=empty, 1=brick, 2=steel, 3=bush, 4=water, 9=base
            st.tankGrid = [
                [0,0,0,0,0,0,0,0,0,0,0,0,0],
                [0,1,0,1,0,1,0,1,0,1,0,1,0],
                [0,1,0,1,0,3,3,3,0,1,0,1,0],
                [0,1,0,2,0,1,0,1,0,2,0,1,0],
                [0,0,0,0,0,0,0,0,0,0,0,0,0],
                [1,1,0,4,4,0,2,0,4,4,0,1,1],
                [0,0,0,0,0,3,3,3,0,0,0,0,0],
                [0,1,0,1,0,1,0,1,0,1,0,1,0],
                [0,1,0,2,0,0,0,0,0,2,0,1,0],
                [0,0,0,1,0,1,1,1,0,1,0,0,0],
                [0,1,0,0,0,0,0,0,0,0,0,1,0],
                [0,0,0,0,0,1,1,1,0,0,0,0,0],
                [0,0,0,0,0,1,9,1,0,0,0,0,0],
            ];
            st.tankPlayer = { x: 4 * ts + ts / 2, y: 12 * ts + ts / 2, dir: 0, speed: ts * 3.1, cd: 0, shield: 4.0, invuln: 2.0, size: ts * 1.05 };
            st.tankLives = 3;
            st.tankBaseAlive = true;
            st.tankEnemies = [];
            st.tankBullets = [];
            st.tankPickups = [];
            st.tankParticles = [];
            st.tankSpawnTimer = 0.8;
            st.tankWave = 1;
            st.tankTanksDestroyed = 0;
            st.tankTarget = 12;
            st.tankCombo = 0;
            st.tankComboTimer = 0;
            st.tankFreezeTimer = 0;
            st.tankShovelTimer = 0;
            st.tankPowerLevel = 1;
            st.tankShake = 0;
            st.tankFireQueued = false;
            st.tankBanner = { text: 'ХВИЛЯ 1: ТРИМАЙ ОБОРОНУ!', timer: 2.0 };
            st.tankRumbleTimer = 0;
        }

        const ts = st.tankTile;
        const ox = st.tankOx;
        const oy = st.tankOy;
        const gw = st.tankCols * ts;
        const gh = st.tankRows * ts;
        const p = st.tankPlayer;

        const isBlockedTile = (col, row, isBullet) => {
            if (col < 0 || col >= st.tankCols || row < 0 || row >= st.tankRows) return true;
            const v = st.tankGrid[row][col];
            if (v === 1 || v === 2 || v === 9) return true;
            if (!isBullet && v === 4) return true;
            return false;
        };

        const addParticles = (x, y, color, count, spd) => {
            for (let i = 0; i < count; i++) {
                const a = Math.random() * Math.PI * 2;
                const s = (0.3 + Math.random() * 0.9) * spd;
                st.tankParticles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.25 + Math.random() * 0.35, maxLife: 0.6, color, r: 2 + Math.random() * 3 });
            }
        };

        const setBaseFort = (steel) => {
            const tile = steel ? 2 : 1;
            [[5,11],[6,11],[7,11],[5,12],[7,12]].forEach(([c, r]) => {
                if (st.tankGrid[r][c] !== 9) st.tankGrid[r][c] = tile;
            });
        };

        // Timers
        if (st.tankComboTimer > 0) { st.tankComboTimer -= dt; if (st.tankComboTimer <= 0) st.tankCombo = 0; }
        if (st.tankFreezeTimer > 0) st.tankFreezeTimer -= dt;
        if (st.tankShovelTimer > 0) { st.tankShovelTimer -= dt; if (st.tankShovelTimer <= 0) setBaseFort(false); }
        if (st.tankShake > 0) st.tankShake = Math.max(0, st.tankShake - dt * 18);
        if (st.tankBanner && st.tankBanner.timer > 0) st.tankBanner.timer -= dt;
        if (p.shield > 0) p.shield -= dt;
        if (p.invuln > 0) p.invuln -= dt;
        if (p.cd > 0) p.cd -= dt;

        // Player movement
        let dx = 0, dy = 0;
        if (mgInput.up) { dy = -1; p.dir = 0; }
        else if (mgInput.right) { dx = 1; p.dir = 1; }
        else if (mgInput.down) { dy = 1; p.dir = 2; }
        else if (mgInput.left) { dx = -1; p.dir = 3; }

        if (dx !== 0 || dy !== 0) {
            const nx = p.x + dx * p.speed * dt;
            const ny = p.y + dy * p.speed * dt;
            const half = p.size * 0.44;
            const canMove = (cx, cy) => {
                return !isBlockedTile(Math.floor((cx - half) / ts), Math.floor((cy - half) / ts), false) &&
                       !isBlockedTile(Math.floor((cx + half) / ts), Math.floor((cy - half) / ts), false) &&
                       !isBlockedTile(Math.floor((cx - half) / ts), Math.floor((cy + half) / ts), false) &&
                       !isBlockedTile(Math.floor((cx + half) / ts), Math.floor((cy + half) / ts), false);
            };
            if (canMove(nx, ny)) { p.x = nx; p.y = ny; }
            else if (dx !== 0 && canMove(nx, p.y)) { p.x = nx; }
            else if (dy !== 0 && canMove(p.x, ny)) { p.y = ny; }
        }

        // Player firing (Javelin rocket)
        if ((mgInput.action || st.tankFireQueued) && p.cd <= 0) {
            st.tankFireQueued = false;
            p.cd = st.tankPowerLevel >= 2 ? 0.34 : 0.48;
            const dirs = [[0,-1],[1,0],[0,1],[-1,0]];
            const dv = dirs[p.dir];
            const spd = ts * (st.tankPowerLevel >= 2 ? 9.5 : 7.8);
            st.tankBullets.push({
                x: p.x + dv[0] * ts * 0.42,
                y: p.y + dv[1] * ts * 0.42,
                vx: dv[0] * spd, vy: dv[1] * spd,
                fromPlayer: true, power: st.tankPowerLevel,
                dir: p.dir, life: 2.2
            });
            addParticles(p.x - dv[0] * ts * 0.2, p.y - dv[1] * ts * 0.2, '#fde047', 6, 45);
            if (typeof playSfx === 'function') playSfx('pistol');
        } else {
            st.tankFireQueued = false;
        }

        // Wave & enemy spawning
        const wantWave = st.tankTanksDestroyed >= 8 ? 3 : (st.tankTanksDestroyed >= 4 ? 2 : 1);
        if (wantWave > st.tankWave) {
            st.tankWave = wantWave;
            st.tankBanner = { text: `ХВИЛЯ ${st.tankWave}: ПІДКРІПЛЕННЯ!`, timer: 2.2 };
        }
        const maxOnField = Math.min(5, 2 + st.tankWave);
        st.tankSpawnTimer -= dt;
        if (st.tankSpawnTimer <= 0 && st.tankEnemies.length < maxOnField && (st.tankTanksDestroyed + st.tankEnemies.length) < st.tankTarget) {
            const spawns = [0, 6, 12];
            const sc = spawns[Math.floor(Math.random() * spawns.length)];
            const variant = st.tankWave === 1 ? (Math.random() < 0.7 ? 0 : 1) : (Math.random() < 0.4 ? 2 : (Math.random() < 0.7 ? 3 : 1));
            const hpTable = [1, 1, 2, 2];
            const spdTable = [1.55, 2.25, 1.35, 1.75];
            st.tankEnemies.push({
                x: sc * ts + ts / 2, y: ts / 2,
                dir: 2, variant, hp: hpTable[variant], maxHp: hpTable[variant],
                speed: ts * spdTable[variant],
                moveTimer: 0.6 + Math.random() * 1.2,
                fireTimer: 1.0 + Math.random() * 1.4,
                size: ts * 0.82
            });
            st.tankSpawnTimer = Math.max(1.2, 2.6 - st.tankWave * 0.4);
        }

        // Enemy update
        const dirs4 = [[0,-1],[1,0],[0,1],[-1,0]];
        for (const e of st.tankEnemies) {
            if (st.tankFreezeTimer > 0) continue;
            e.moveTimer -= dt;
            if (e.moveTimer <= 0) {
                e.moveTimer = 0.8 + Math.random() * 1.4;
                if (Math.random() < 0.45) {
                    const bdx = 6 * ts - e.x, bdy = 12 * ts - e.y;
                    e.dir = Math.abs(bdx) > Math.abs(bdy) ? (bdx > 0 ? 1 : 3) : (bdy > 0 ? 2 : 0);
                } else {
                    e.dir = Math.floor(Math.random() * 4);
                }
            }
            const dv = dirs4[e.dir];
            const nx = e.x + dv[0] * e.speed * dt;
            const ny = e.y + dv[1] * e.speed * dt;
            const half = e.size * 0.42;
            const blocked = isBlockedTile(Math.floor((nx - half) / ts), Math.floor((ny - half) / ts), false) ||
                            isBlockedTile(Math.floor((nx + half) / ts), Math.floor((ny - half) / ts), false) ||
                            isBlockedTile(Math.floor((nx - half) / ts), Math.floor((ny + half) / ts), false) ||
                            isBlockedTile(Math.floor((nx + half) / ts), Math.floor((ny + half) / ts), false);
            if (!blocked) {
                e.x = nx; e.y = ny;
                st.tankRumbleTimer = (st.tankRumbleTimer || 0) - dt;
                if (st.tankRumbleTimer <= 0) {
                    st.tankRumbleTimer = 0.14;
                    playTankMoveSound(true);
                }
            } else { e.dir = Math.floor(Math.random() * 4); e.moveTimer = 0.4; }

            e.fireTimer -= dt;
            if (e.fireTimer <= 0) {
                e.fireTimer = Math.max(0.9, 2.2 - st.tankWave * 0.25) + Math.random() * 0.8;
                const bspd = ts * (4.6 + st.tankWave * 0.35);
                st.tankBullets.push({
                    x: e.x + dv[0] * ts * 0.42, y: e.y + dv[1] * ts * 0.42,
                    vx: dv[0] * bspd, vy: dv[1] * bspd,
                    fromPlayer: false, power: 1, dir: e.dir, life: 2.6
                });
            }
        }

        // Bullets update & collisions
        for (let i = st.tankBullets.length - 1; i >= 0; i--) {
            const b = st.tankBullets[i];
            b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
            if (b.fromPlayer) addParticles(b.x, b.y, '#fb923c', 1, 18);
            if (b.life <= 0 || b.x < 0 || b.x > gw || b.y < 0 || b.y > gh) {
                st.tankBullets.splice(i, 1); continue;
            }
            const col = Math.floor(b.x / ts), row = Math.floor(b.y / ts);
            if (col >= 0 && col < st.tankCols && row >= 0 && row < st.tankRows) {
                const tile = st.tankGrid[row][col];
                if (tile === 1) {
                    st.tankGrid[row][col] = 0;
                    addParticles(b.x, b.y, '#d97706', 8, 70);
                    st.tankBullets.splice(i, 1); continue;
                } else if (tile === 2) {
                    if (b.fromPlayer && b.power >= 3) {
                        st.tankGrid[row][col] = 0;
                        addParticles(b.x, b.y, '#94a3b8', 10, 80);
                    } else {
                        addParticles(b.x, b.y, '#e2e8f0', 5, 50);
                    }
                    st.tankBullets.splice(i, 1); continue;
                } else if (tile === 9) {
                    st.tankBaseAlive = false;
                    addParticles(b.x, b.y, '#ef4444', 24, 120);
                    st.tankShake = 8;
                    st.tankBullets.splice(i, 1);
                    showMiniGameEndOverlay(st, 'Штаб зруйновано! 💥');
                    return;
                }
            }

            if (b.fromPlayer) {
                let hit = false;
                for (let j = st.tankEnemies.length - 1; j >= 0; j--) {
                    const e = st.tankEnemies[j];
                    if (Math.hypot(b.x - e.x, b.y - e.y) < ts * 0.5) {
                        hit = true;
                        e.hp -= (b.power >= 2 ? 2 : 1);
                        addParticles(b.x, b.y, '#f97316', 10, 90);
                        if (e.hp <= 0) {
                            st.tankEnemies.splice(j, 1);
                            st.tankTanksDestroyed++;
                            st.tankCombo++;
                            st.tankComboTimer = 4.0;
                            st.coins += 10 + (st.tankCombo >= 2 ? 5 : 0);
                            st.tankShake = 4.5;
                            addParticles(e.x, e.y, '#ef4444', 18, 120);
                            if (typeof playSfx === 'function') playSfx('enemy_die');
                            if (Math.random() < 0.42) {
                                const types = ['shield', 'freeze', 'shovel', 'star', 'bomb'];
                                st.tankPickups.push({ x: e.x, y: e.y, type: types[Math.floor(Math.random() * types.length)], life: 12 });
                            }
                            if (st.tankTanksDestroyed >= st.tankTarget) {
                                showMiniGameEndOverlay(st, 'Перемога! Усі танки знищено! 🇺🇦');
                                return;
                            }
                        } else if (typeof playSfx === 'function') {
                            playSfx('enemy_hit');
                        }
                        break;
                    }
                }
                if (hit) { st.tankBullets.splice(i, 1); continue; }
            } else {
                if (p.shield <= 0 && p.invuln <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < ts * 0.44) {
                    st.tankBullets.splice(i, 1);
                    st.tankLives--;
                    p.invuln = 2.5;
                    st.tankShake = 7;
                    addParticles(p.x, p.y, '#ef4444', 16, 100);
                    if (st.tankLives <= 0) {
                        showMiniGameEndOverlay(st, 'Бійця уражено! Спробуй ще.');
                        return;
                    }
                    p.x = 4 * ts + ts / 2; p.y = 12 * ts + ts / 2; p.dir = 0;
                    continue;
                }
            }
        }

        // Pickups update
        for (let i = st.tankPickups.length - 1; i >= 0; i--) {
            const pk = st.tankPickups[i];
            pk.life -= dt;
            if (pk.life <= 0) { st.tankPickups.splice(i, 1); continue; }
            if (Math.hypot(pk.x - p.x, pk.y - p.y) < ts * 0.6) {
                st.tankPickups.splice(i, 1);
                if (typeof playSfx === 'function') playSfx('pickup');
                if (pk.type === 'shield') { p.shield = 6.0; st.tankBanner = { text: '🛡️ БРОНЯ АКТИВНА', timer: 1.5 }; }
                else if (pk.type === 'freeze') { st.tankFreezeTimer = 5.0; st.tankBanner = { text: '❄️ ВОРОГІВ ЗАМОРОЖЕНО', timer: 1.5 }; }
                else if (pk.type === 'shovel') { st.tankShovelTimer = 8.0; setBaseFort(true); st.tankBanner = { text: '🧱 БЕТОННИЙ ШТАБ', timer: 1.5 }; }
                else if (pk.type === 'star') { st.tankPowerLevel = Math.min(3, st.tankPowerLevel + 1); st.tankBanner = { text: '⭐ ПОСИЛЕНИЙ JAVELIN', timer: 1.5 }; }
                else if (pk.type === 'bomb') {
                    st.tankEnemies.forEach(e => { addParticles(e.x, e.y, '#f97316', 14, 110); st.tankTanksDestroyed++; st.coins += 10; });
                    st.tankEnemies = [];
                    st.tankShake = 7;
                    st.tankBanner = { text: '💣 БАВОВНА!', timer: 1.5 };
                    if (st.tankTanksDestroyed >= st.tankTarget) {
                        showMiniGameEndOverlay(st, 'Перемога! Усі танки знищено! 🇺🇦');
                        return;
                    }
                }
            }
        }

        // Particles update
        for (let i = st.tankParticles.length - 1; i >= 0; i--) {
            const pt = st.tankParticles[i];
            pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
            if (pt.life <= 0) st.tankParticles.splice(i, 1);
        }

        // === RENDER ===
        const sx = st.tankShake > 0 ? (Math.random() - 0.5) * st.tankShake : 0;
        const sy = st.tankShake > 0 ? (Math.random() - 0.5) * st.tankShake : 0;
        ctx.save();
        ctx.translate(ox + sx, oy + sy);

        // Battlefield background
        ctx.fillStyle = '#0b1220';
        ctx.fillRect(0, 0, gw, gh);
        ctx.strokeStyle = 'rgba(148,163,184,0.12)';
        ctx.lineWidth = 1;
        for (let r = 0; r <= st.tankRows; r++) { ctx.beginPath(); ctx.moveTo(0, r * ts); ctx.lineTo(gw, r * ts); ctx.stroke(); }
        for (let c = 0; c <= st.tankCols; c++) { ctx.beginPath(); ctx.moveTo(c * ts, 0); ctx.lineTo(c * ts, gh); ctx.stroke(); }

        // Ground tiles (water, brick, steel, base)
        for (let r = 0; r < st.tankRows; r++) {
            for (let c = 0; c < st.tankCols; c++) {
                const v = st.tankGrid[r][c];
                const tx = c * ts, ty = r * ts;
                if (v === 1) {
                    if (tankTileImgs.brick.complete && tankTileImgs.brick.naturalWidth > 0) {
                        ctx.drawImage(tankTileImgs.brick, tx, ty, ts, ts);
                    } else {
                        ctx.fillStyle = '#b45309'; ctx.fillRect(tx + 1, ty + 1, ts - 2, ts - 2);
                    }
                } else if (v === 2) {
                    if (tankTileImgs.concrete.complete && tankTileImgs.concrete.naturalWidth > 0) {
                        ctx.drawImage(tankTileImgs.concrete, tx, ty, ts, ts);
                    } else {
                        ctx.fillStyle = '#64748b'; ctx.fillRect(tx + 1, ty + 1, ts - 2, ts - 2);
                    }
                } else if (v === 4) {
                    if (tankTileImgs.water.complete && tankTileImgs.water.naturalWidth > 0) {
                        ctx.drawImage(tankTileImgs.water, tx, ty, ts, ts);
                    } else {
                        ctx.fillStyle = '#0284c7'; ctx.fillRect(tx, ty, ts, ts);
                    }
                } else if (v === 9) {
                    ctx.fillStyle = st.tankBaseAlive ? '#1d4ed8' : '#7f1d1d';
                    ctx.fillRect(tx + 1, ty + 1, ts - 2, ts - 2);
                    ctx.fillStyle = '#facc15';
                    ctx.font = `bold ${Math.floor(ts * 0.62)}px sans-serif`;
                    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillText(st.tankBaseAlive ? '🔱' : '💥', tx + ts / 2, ty + ts / 2 + 1);
                }
            }
        }

        // Pickups
        const pkIcons = { shield: '🛡️', freeze: '❄️', shovel: '🧱', star: '⭐', bomb: '💣' };
        for (const pk of st.tankPickups) {
            const pulse = 0.85 + Math.sin(performance.now() / 120) * 0.15;
            ctx.save(); ctx.translate(pk.x, pk.y); ctx.scale(pulse, pulse);
            ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.beginPath(); ctx.arc(0, 0, ts * 0.42, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.stroke();
            ctx.font = `${Math.floor(ts * 0.5)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(pkIcons[pk.type] || '★', 0, 1);
            ctx.restore();
        }

        // Enemy tanks
        for (const e of st.tankEnemies) {
            ctx.save(); ctx.translate(e.x, e.y);
            ctx.rotate(e.dir * Math.PI / 2);
            const tImg = (typeof enemyTankImgs !== 'undefined' && enemyTankImgs[e.variant]) ? enemyTankImgs[e.variant] : null;
            if (tImg && tImg.complete && tImg.naturalWidth > 0) {
                ctx.drawImage(tImg, -e.size / 2, -e.size / 2, e.size, e.size);
            } else {
                ctx.fillStyle = '#4d7c0f'; ctx.fillRect(-e.size / 2, -e.size / 2, e.size, e.size);
            }
            ctx.restore();
            if (e.maxHp > 1) {
                ctx.fillStyle = '#0f172a'; ctx.fillRect(e.x - ts * 0.35, e.y - ts * 0.55, ts * 0.7, 4);
                ctx.fillStyle = '#ef4444'; ctx.fillRect(e.x - ts * 0.35, e.y - ts * 0.55, ts * 0.7 * (e.hp / e.maxHp), 4);
            }
        }

        // Player (Javelin soldier)
        if (p.invuln <= 0 || Math.floor(performance.now() / 100) % 2 === 0) {
            ctx.save(); ctx.translate(p.x, p.y);
            ctx.rotate(p.dir * Math.PI / 2);
            if (typeof javelinSoldierImg !== 'undefined' && javelinSoldierImg.complete && javelinSoldierImg.naturalWidth > 0) {
                ctx.drawImage(javelinSoldierImg, -p.size / 2, -p.size / 2, p.size, p.size);
            } else {
                ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
            if (p.shield > 0) {
                ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.62, 0, Math.PI * 2); ctx.stroke();
            }
        }

        // Bushes drawn on top of units
        for (let r = 0; r < st.tankRows; r++) {
            for (let c = 0; c < st.tankCols; c++) {
                if (st.tankGrid[r][c] === 3) {
                    if (tankTileImgs.grass.complete && tankTileImgs.grass.naturalWidth > 0) {
                        ctx.globalAlpha = 0.92;
                        ctx.drawImage(tankTileImgs.grass, c * ts, r * ts, ts, ts);
                        ctx.globalAlpha = 1;
                    } else {
                        ctx.fillStyle = 'rgba(21,128,61,0.82)';
                        ctx.fillRect(c * ts + 2, r * ts + 2, ts - 4, ts - 4);
                    }
                }
            }
        }

        // Bullets
        for (const b of st.tankBullets) {
            ctx.save(); ctx.translate(b.x, b.y);
            ctx.fillStyle = b.fromPlayer ? '#fde047' : '#fb7185';
            ctx.beginPath(); ctx.arc(0, 0, b.fromPlayer ? 4.5 : 3.5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        }

        // Particles
        for (const pt of st.tankParticles) {
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Border
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
        ctx.strokeRect(0, 0, gw, gh);

        // Banner overlay
        if (st.tankBanner && st.tankBanner.timer > 0) {
            ctx.fillStyle = 'rgba(15,23,42,0.82)';
            ctx.fillRect(gw * 0.12, gh * 0.42, gw * 0.76, 36);
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
            ctx.strokeRect(gw * 0.12, gh * 0.42, gw * 0.76, 36);
            ctx.fillStyle = '#fef08a'; ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(st.tankBanner.text, gw / 2, gh * 0.42 + 18);
        }

        ctx.restore();
    } else if (st.lvlIdx === 5) {
        // Перископ: вид з перископу, крейсер «Москва» (борт 121) та кораблі, ракета-торпеда «Нептун» (2.75 с), бали — бійці зі Зміїного
        if (L) st.periscopeYaw = Math.max(-1, (st.periscopeYaw || 0) - 0.032);
        if (R) st.periscopeYaw = Math.min(1, (st.periscopeYaw || 0) + 0.032);
        if (!L && !R) st.periscopeYaw = (st.periscopeYaw || 0) * 0.92;
        st.aimX = W * 0.5 + (st.periscopeYaw || 0) * (W * 0.36);

        if (!st.periscopeShips || st.periscopeShips.length === 0) {
            st.periscopeShips = [
                { id: 1, name: 'Москва', isMoskva: true, spriteKey: 'ship', x: W * 0.32, y: H * 0.48, baseY: H * 0.48, w: 215, h: 74, vx: 0.72, sinking: 0, sunk: false, smokeTimer: 0 },
                { id: 2, name: 'Корвет 304', isMoskva: false, spriteKey: 'boat304', x: W * 0.76, y: H * 0.52, baseY: H * 0.52, w: 142, h: 48, vx: -0.92, sinking: 0, sunk: false, smokeTimer: 0 },
                { id: 3, name: 'Катер П-176', isMoskva: false, spriteKey: 'boatP176', x: W * 0.16, y: H * 0.60, baseY: H * 0.60, w: 112, h: 38, vx: 1.05, sinking: 0, sunk: false, smokeTimer: 0 }
            ];
        }

        // Небо та море в об'єктиві перископу
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
        skyGrad.addColorStop(0, '#14324d');
        skyGrad.addColorStop(0.49, '#6ca4cc');
        skyGrad.addColorStop(0.50, '#0c4366');
        skyGrad.addColorStop(1, '#041929');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H);

        // Морські хвилі
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 2;
        for (let wy = H * 0.53; wy < H; wy += 22) {
            ctx.beginPath();
            for (let wx = 0; wx <= W; wx += 40) {
                const oy = Math.sin(wx * 0.02 + performance.now() * 0.003 + wy) * 4;
                if (wx === 0) ctx.moveTo(wx, wy + oy);
                else ctx.lineTo(wx, wy + oy);
            }
            ctx.stroke();
        }

        if (!st.moskvaFx) st.moskvaFx = [];
        // Малювання кораблів та деталізованого крейсера «Москва» (борт 121)
        for (const sh of st.periscopeShips) {
            if (!sh.sunk) {
                sh.x += sh.vx - (st.periscopeYaw || 0) * 1.65;
                if (sh.x < -sh.w * 0.6) sh.x = W + sh.w * 0.4;
                if (sh.x > W + sh.w * 0.6) sh.x = -sh.w * 0.4;
            } else if (sh.sinking < 1) {
                const sinkRate = sh.isMoskva ? 0.22 : 0.45;
                const sinkDrop = sh.isMoskva ? 18 : 30;
                sh.sinking += dt * sinkRate;
                sh.y += dt * sinkDrop;
                if (sh.isMoskva) {
                    sh.smokeTimer = (sh.smokeTimer || 0) + dt;
                    if (sh.smokeTimer >= 0.09) {
                        sh.smokeTimer = 0;
                        // Анімований дим
                        st.moskvaFx.push({
                            kind: 'smoke',
                            x: sh.x + (Math.random() - 0.5) * sh.w * 0.42,
                            y: sh.y - sh.h * 0.35,
                            vx: (sh.vx >= 0 ? -0.45 : 0.45) + (Math.random() - 0.5) * 0.4,
                            vy: -0.9 - Math.random() * 0.8,
                            r: 10 + Math.random() * 10,
                            maxR: 36 + Math.random() * 18,
                            alpha: 0.72
                        });
                        // Анімований вогонь
                        for (let f = 0; f < 2; f++) {
                            st.moskvaFx.push({
                                kind: 'fire',
                                x: sh.x + (Math.random() - 0.5) * sh.w * 0.38,
                                y: sh.y - sh.h * 0.15 + (Math.random() - 0.5) * 12,
                                vx: (Math.random() - 0.5) * 0.8,
                                vy: -1.4 - Math.random() * 1.4,
                                r: 7 + Math.random() * 8,
                                maxR: 22 + Math.random() * 10,
                                alpha: 0.95
                            });
                        }
                    }
                }
            }
            if (sh.sunk && sh.sinking >= 1) {
                sh.sunk = false;
                sh.sinking = 0;
                sh.smokeTimer = 0;
                sh.y = sh.baseY || (sh.isMoskva ? H * 0.48 : H * 0.56);
                sh.x = (sh.vx > 0) ? -sh.w * 0.45 : W + sh.w * 0.45;
            }

            ctx.save();
            ctx.translate(sh.x, sh.y);
            if (sh.sunk) {
                ctx.rotate(sh.sinking * 0.35 * (sh.vx >= 0 ? 1 : -1));
                ctx.globalAlpha = Math.max(0, 1 - sh.sinking);
            }
            if (sh.vx < 0) ctx.scale(-1, 1);

            const hw = sh.w / 2;
            const hh = sh.h / 2;

            if (sh.isMoskva && periscopeImgs.ship && periscopeImgs.ship.complete && periscopeImgs.ship.naturalWidth > 0) {
                const useDamaged = sh.sunk && periscopeImgs.shipDamaged && periscopeImgs.shipDamaged.complete && periscopeImgs.shipDamaged.naturalWidth > 0;
                const imgToDraw = useDamaged ? periscopeImgs.shipDamaged : periscopeImgs.ship;
                const drawW = sh.w * 1.08;
                const drawH = drawW * (imgToDraw.naturalHeight / imgToDraw.naturalWidth);
                ctx.drawImage(imgToDraw, -drawW / 2, -drawH * 0.72, drawW, drawH);
                if (sh.vx < 0) ctx.scale(-1, 1);
                ctx.fillStyle = 'rgba(255,215,0,0.96)';
                ctx.font = 'bold 12px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('КРЕЙСЕР «МОСКВА»', 0, -drawH * 0.76);
            } else if (!sh.isMoskva && sh.spriteKey && periscopeImgs[sh.spriteKey] && periscopeImgs[sh.spriteKey].complete && periscopeImgs[sh.spriteKey].naturalWidth > 0) {
                const imgToDraw = periscopeImgs[sh.spriteKey];
                const drawW = sh.w * 1.15;
                const drawH = drawW * (imgToDraw.naturalHeight / imgToDraw.naturalWidth);
                ctx.drawImage(imgToDraw, -drawW / 2, -drawH * 0.78, drawW, drawH);
            } else {
                // Корпус корабля (сірий військовий силует з похилим носом)
                ctx.fillStyle = sh.isMoskva ? '#8c9ba5' : '#6c7c87';
                ctx.beginPath();
                ctx.moveTo(-hw, hh * 0.25);
                ctx.lineTo(hw * 0.82, hh * 0.25);
                ctx.lineTo(hw, -hh * 0.15);
                ctx.lineTo(-hw * 0.94, -hh * 0.10);
                ctx.closePath();
                ctx.fill();

                // Ватерлінія
                ctx.fillStyle = '#8b1e1e';
                ctx.fillRect(-hw * 0.96, hh * 0.22, sh.w * 0.89, 4);

                // Надбудови
                ctx.fillStyle = sh.isMoskva ? '#a6b5bf' : '#8595a0';
                ctx.fillRect(-hw * 0.55, -hh * 0.38, sh.w * 0.48, hh * 0.28);
                ctx.fillRect(-hw * 0.22, -hh * 0.65, sh.w * 0.22, hh * 0.30);

                if (sh.isMoskva) {
                    if (sh.vx < 0) ctx.scale(-1, 1);
                    ctx.fillStyle = '#ffffff';
                    ctx.font = 'bold 13px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText('121', hw * 0.22, hh * 0.14);
                    ctx.fillStyle = 'rgba(255,215,0,0.96)';
                    ctx.fillText('КРЕЙСЕР «МОСКВА»', 0, -hh * 1.18);
                }
            }
            ctx.restore();
        }

        // Ракета-торпеда «Нептун» (йде по морю 2.75 секунди до влучання)
        if (st.neptuneTorpedo) {
            const torp = st.neptuneTorpedo;
            torp.elapsed += dt;
            const t = Math.min(1, torp.elapsed / torp.duration);
            torp.x = torp.startX + (torp.targetX - torp.startX) * t;
            torp.y = torp.startY + (torp.targetY - torp.startY) * t;

            // Пінний слід торпеди на воді
            ctx.strokeStyle = 'rgba(255,255,255,0.82)';
            ctx.lineWidth = 4;
            ctx.setLineDash([10, 6]);
            ctx.beginPath();
            ctx.moveTo(torp.startX, torp.startY);
            ctx.lineTo(torp.x, torp.y);
            ctx.stroke();
            ctx.setLineDash([]);

            // Ракета-торпеда «Нептун» + анімація водяної турбіни ззаду
            ctx.save();
            ctx.translate(torp.x, torp.y);
            const torpAngle = Math.atan2(torp.targetY - torp.startY, torp.targetX - torp.startX) + Math.PI / 2;
            ctx.rotate(torpAngle);
            const scaleT = 1.15 - t * 0.45;
            ctx.scale(scaleT, scaleT);
            if (periscopeImgs.torpedo && periscopeImgs.torpedo.complete && periscopeImgs.torpedo.naturalWidth > 0) {
                const tw = 34;
                const th = tw * (periscopeImgs.torpedo.naturalHeight / periscopeImgs.torpedo.naturalWidth);
                const tailY = th * 0.52;
                const spinPhase = performance.now() * 0.045;
                const bladeW = 4 + Math.abs(Math.sin(spinPhase)) * 16;
                // Водяна турбіна / гвинт
                ctx.save();
                ctx.translate(0, tailY + 2);
                ctx.fillStyle = '#bae6fd';
                ctx.fillRect(-bladeW / 2, -3, bladeW, 6);
                // Струмінь та бульбашки від турбіни
                for (let b = 0; b < 5; b++) {
                    const phase = ((performance.now() * 0.008 + b * 0.2) % 1);
                    const by = 5 + phase * 34;
                    const bx = Math.sin(spinPhase + b * 1.7) * (4 + phase * 7);
                    const br = (1 - phase) * 5.5 + 1.2;
                    ctx.fillStyle = `rgba(224, 242, 254, ${(1 - phase) * 0.85})`;
                    ctx.beginPath();
                    ctx.arc(bx, by, br, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
                ctx.drawImage(periscopeImgs.torpedo, -tw / 2, -th / 2, tw, th);
            } else {
                ctx.fillStyle = '#0057b7';
                ctx.fillRect(-8, -16, 16, 18);
                ctx.fillStyle = '#ffd700';
                ctx.fillRect(-8, -4, 16, 12);
                ctx.fillStyle = '#ff3d00';
                ctx.beginPath();
                ctx.moveTo(-8, -16);
                ctx.lineTo(0, -28);
                ctx.lineTo(8, -16);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();

            // Точна перевірка колайдера БОЄГОЛОВКИ торпеди на кожному кадрі
            const tipOffset = 48 * scaleT;
            const tipX = torp.x + Math.sin(torpAngle) * tipOffset;
            const tipY = torp.y - Math.cos(torpAngle) * tipOffset;
            let hitShip = null;
            for (const sh of st.periscopeShips) {
                if (sh.sunk) continue;
                const hitHalfW = sh.w * 0.52;
                const hitTop = sh.y - sh.h * 0.55;
                const hitBot = sh.y + sh.h * 0.35;
                if (tipX >= sh.x - hitHalfW && tipX <= sh.x + hitHalfW && tipY >= hitTop && tipY <= hitBot) {
                    hitShip = sh;
                    break;
                }
            }
            if (hitShip || t >= 1) {
                const exX = hitShip ? tipX : torp.targetX;
                const exY = hitShip ? tipY : torp.targetY;
                st.periscopeExplosions.push({ x: exX, y: exY, r: 16, maxR: hitShip ? 115 : 55, alpha: 1 });
                if (hitShip) {
                    hitShip.sunk = true;
                    hitShip.sinking = 0.05;
                    playPeriscopeExplosionSfx();
                    if (hitShip.isMoskva) {
                        st.moskvaSunk = (st.moskvaSunk || 0) + 1;
                        speakRussianShipLine();
                    }
                    const pts = hitShip.isMoskva ? 3 : 1;
                    st.periscopeSunkCount = (st.periscopeSunkCount || 0) + pts;
                    st.score += pts * 100;
                    addMiniCoins(st, hitShip.isMoskva ? 10 : 4);
                    if ((st.moskvaSunk || 0) >= 5 && !st._ending) {
                        st._ending = true;
                        setTimeout(() => { if (miniGameState === st) showMiniGameEndOverlay(st, 'Знищено 5 крейсерів «Москва»!'); }, 1100);
                    }
                } else {
                    playSfx('enemy_hit');
                }
                st.neptuneTorpedo = null;
            }
        }

        // Анімація вогню та диму при влучанні в крейсер «Москва»
        if (st.moskvaFx && st.moskvaFx.length > 0) {
            for (let i = st.moskvaFx.length - 1; i >= 0; i--) {
                const fx = st.moskvaFx[i];
                fx.x += fx.vx;
                fx.y += fx.vy;
                fx.r += (fx.maxR - fx.r) * 0.06;
                fx.alpha -= fx.kind === 'smoke' ? 0.012 : 0.028;
                if (fx.alpha <= 0) { st.moskvaFx.splice(i, 1); continue; }
                ctx.save();
                if (fx.kind === 'smoke') {
                    ctx.fillStyle = `rgba(45, 50, 56, ${fx.alpha * 0.85})`;
                    ctx.beginPath();
                    ctx.arc(fx.x, fx.y, fx.r, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    const fg = ctx.createRadialGradient(fx.x, fx.y, 1, fx.x, fx.y, fx.r);
                    fg.addColorStop(0, `rgba(255, 250, 180, ${fx.alpha})`);
                    fg.addColorStop(0.5, `rgba(255, 110, 0, ${fx.alpha * 0.9})`);
                    fg.addColorStop(1, `rgba(200, 20, 0, 0)`);
                    ctx.fillStyle = fg;
                    ctx.beginPath();
                    ctx.arc(fx.x, fx.y, fx.r, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }
        }

        // Вибухи при влучанні
        for (let i = st.periscopeExplosions.length - 1; i >= 0; i--) {
            const ex = st.periscopeExplosions[i];
            ex.r += 3.6;
            ex.alpha -= 0.032;
            if (ex.alpha <= 0) { st.periscopeExplosions.splice(i, 1); continue; }
            const g = ctx.createRadialGradient(ex.x, ex.y, 2, ex.x, ex.y, ex.r);
            g.addColorStop(0, `rgba(255,255,220,${ex.alpha})`);
            g.addColorStop(0.45, `rgba(255,95,0,${ex.alpha * 0.9})`);
            g.addColorStop(1, `rgba(30,30,30,0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(ex.x, ex.y, ex.r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Бінокль / Перископна маска + дальномірна шкала + перехрестя
        ctx.save();
        ctx.strokeStyle = 'rgba(0,0,0,0.88)';
        ctx.lineWidth = 46;
        ctx.strokeRect(0, 0, W, H);
        ctx.restore();

        ctx.strokeStyle = 'rgba(20, 20, 20, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st.aimX, 24);
        ctx.lineTo(st.aimX, H - 24);
        ctx.moveTo(24, H * 0.5);
        ctx.lineTo(W - 24, H * 0.5);
        ctx.stroke();

        // Шкала поділок перископу зліва
        for (let ty = 60; ty <= H - 60; ty += 16) {
            const tickW = (ty % 48 === 0) ? 26 : 14;
            ctx.beginPath();
            ctx.moveTo(42, ty);
            ctx.lineTo(42 + tickW, ty);
            ctx.stroke();
        }

        // Прицільний маркер
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(st.aimX, H * 0.47, 22, 0, Math.PI * 2);
        ctx.stroke();

        // Табло балів за збитий крейсер — чоловічки з марки (острів Зміїний)
        const soldiersCount = Math.min(12, st.periscopeSunkCount || 0);
        ctx.fillStyle = 'rgba(10, 22, 34, 0.82)';
        ctx.fillRect(82, 26, 285, 62);
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.strokeRect(82, 26, 285, 62);

        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 13px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`НЕПТУН • БАЛИ (ЗМІЇНИЙ): ${st.periscopeSunkCount || 0}`, 92, 43);

        for (let i = 0; i < soldiersCount; i++) {
            const sx = 92 + i * 21;
            // Силует українського захисника зі Зміїного (каска, бронежилет, жовта пов'язка, автомат)
            ctx.fillStyle = '#6b705c'; // каска
            ctx.beginPath();
            ctx.arc(sx + 8, 52, 4.5, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#4a5738'; // форма / бронежилет
            ctx.fillRect(sx + 3, 53, 10, 14);
            ctx.fillStyle = '#ffd700'; // жовта пов'язка на руці
            ctx.fillRect(sx + 1, 56, 3, 3);
            ctx.fillStyle = '#1b1b1b'; // автомат
            ctx.fillRect(sx + 1, 58, 2, 14);
            ctx.fillStyle = '#3a442c'; // ноги
            ctx.fillRect(sx + 4, 67, 3.5, 13);
            ctx.fillRect(sx + 8.5, 67, 3.5, 13);
        }

        if (st.neptuneTorpedo) {
            ctx.fillStyle = '#00e5ff';
            ctx.font = 'bold 15px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🚀 РАКЕТА-ТОРПЕДА «НЕПТУН» В ПОЛЬОТІ...', W / 2, H - 34);
        }
} else if (st.lvlIdx === 6) {
        if (L) st.aimX -= 6;
        if (R) st.aimX += 6;
        if (U) st.aimY -= 6;
        if (D) st.aimY += 6;
        st.aimX = Math.max(25, Math.min(W - 25, st.aimX));
        st.aimY = Math.max(25, Math.min(H - 25, st.aimY));

        for (const tg of st.targets) {
            if (!tg.hit) {
                tg.x += Math.sin(ts * 0.003 + tg.y) * 1.8;
                ctx.fillStyle = '#ff5252';
                ctx.beginPath();
                ctx.arc(tg.x, tg.y, tg.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        if (st.targets.every(t => t.hit)) {
            st.targets.forEach(t => { t.hit = false; t.x = 120 + Math.random() * (W - 240); });
        }
        ctx.strokeStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(st.aimX, st.aimY, 20, 0, Math.PI * 2);
        ctx.stroke();
    } else if (st.lvlIdx === 7) {
        // Рух платформи (морського дрона ЗСУ) 2 кнопками Вліво / Вправо або стрілками
        const boatSpeed = 10.5;
        if (L) st.catcherX -= boatSpeed;
        if (R) st.catcherX += boatSpeed;
        st.catcherX = Math.max(95, Math.min(W - 95, st.catcherX));

        // Перехід на наступну хвилю (зміна дня на вечірній захід, як на референсі), якщо всі секції мосту зруйновано
        if (!st.blocks.some(b => b.alive)) {
            st.bridgeWave = (st.bridgeWave || 1) + 1;
            const bridgeCols = 14;
            const marginX = 56;
            const spanW = (W - marginX * 2) / bridgeCols;
            st.blocks = [];
            for (let r = 0; r < 2; r++) {
                for (let c = 0; c < bridgeCols; c++) {
                    if (r === 1 && c >= 5 && c <= 8) continue;
                    st.blocks.push({
                        x: marginX + c * spanW + 3,
                        y: 158 + r * 28,
                        w: spanW - 6,
                        h: 22,
                        alive: true,
                        isArch: (c >= 4 && c <= 9),
                        row: r,
                        col: c
                    });
                }
            }
        }

        const isSunset = (st.bridgeWave % 2 === 0);
        const nowT = performance.now() * 0.001;

        // 1. НЕБО ТА ГОРИЗОНТ (День / Захід сонця)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.56);
        if (!isSunset) {
            skyGrad.addColorStop(0, '#0b5ed7');
            skyGrad.addColorStop(0.55, '#3b9eff');
            skyGrad.addColorStop(1, '#bce3ff');
        } else {
            skyGrad.addColorStop(0, '#1e1b4b');
            skyGrad.addColorStop(0.45, '#be185d');
            skyGrad.addColorStop(0.8, '#f97316');
            skyGrad.addColorStop(1, '#fde047');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H * 0.56);

        // Сонце або хмаринки + чайки
        if (isSunset) {
            ctx.fillStyle = '#fffbeb';
            ctx.beginPath();
            ctx.arc(W * 0.72, H * 0.49, 34, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = 'rgba(255,255,255,0.75)';
            const drawCloud = (cx, cy, s) => {
                ctx.beginPath();
                ctx.arc(cx, cy, 22 * s, 0, Math.PI * 2);
                ctx.arc(cx + 22 * s, cy - 8 * s, 26 * s, 0, Math.PI * 2);
                ctx.arc(cx + 46 * s, cy, 20 * s, 0, Math.PI * 2);
                ctx.fill();
            };
            drawCloud(190, 95, 1.1);
            drawCloud(880, 88, 1.0);
        }

        // Далекі береги
        ctx.fillStyle = isSunset ? '#27172a' : '#1b5e20';
        ctx.beginPath();
        ctx.moveTo(0, H * 0.55);
        ctx.quadraticCurveTo(95, H * 0.45, 225, H * 0.55);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(W - 210, H * 0.55);
        ctx.quadraticCurveTo(W - 90, H * 0.47, W, H * 0.55);
        ctx.fill();

        // 2. МОРЕ ТА БЛІКИ НА ВОДІ
        const seaY = H * 0.54;
        const seaGrad = ctx.createLinearGradient(0, seaY, 0, H);
        if (!isSunset) {
            seaGrad.addColorStop(0, '#0284c7');
            seaGrad.addColorStop(0.5, '#0369a1');
            seaGrad.addColorStop(1, '#082f49');
        } else {
            seaGrad.addColorStop(0, '#9a3412');
            seaGrad.addColorStop(0.4, '#1e3a8a');
            seaGrad.addColorStop(1, '#090d16');
        }
        ctx.fillStyle = seaGrad;
        ctx.fillRect(0, seaY, W, H - seaY);

        // Брижі на воді
        ctx.strokeStyle = isSunset ? 'rgba(253, 186, 116, 0.32)' : 'rgba(186, 230, 253, 0.28)';
        ctx.lineWidth = 2;
        for (let wy = seaY + 14; wy < H - 10; wy += 18) {
            const shift = Math.sin(nowT * 2.2 + wy * 0.1) * 18;
            ctx.beginPath();
            ctx.moveTo(40 + shift, wy);
            ctx.lineTo(W - 40 - shift, wy);
            ctx.stroke();
        }

        // 3. КОНСТРУКЦІЯ КРИМСЬКОГО МОСТУ (Бетонні опори + біла центральна арка + каркас)
        const pillarXs = [105, 345, 835, 1075];
        for (const px of pillarXs) {
            // Стовп опори
            const pGrad = ctx.createLinearGradient(px - 18, 0, px + 18, 0);
            pGrad.addColorStop(0, '#475569');
            pGrad.addColorStop(0.5, '#cbd5e1');
            pGrad.addColorStop(1, '#334155');
            ctx.fillStyle = pGrad;
            ctx.fillRect(px - 16, 178, 32, seaY - 172);
            // Основа опори у воді
            ctx.fillStyle = '#334155';
            ctx.fillRect(px - 24, seaY - 10, 48, 16);
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.fillRect(px - 28, seaY + 5, 56, 3);
        }

        // Біла судноплавна арка по центру мосту
        const archLeft = 365, archRight = 815, archMid = (archLeft + archRight) / 2;
        ctx.save();
        ctx.strokeStyle = isSunset ? '#fed7aa' : '#f8fafc';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(archLeft, 162);
        ctx.quadraticCurveTo(archMid, 68, archRight, 162);
        ctx.stroke();

        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(archLeft + 18, 162);
        ctx.quadraticCurveTo(archMid, 92, archRight - 18, 162);
        ctx.stroke();

        // Вертикальні ванти арки
        ctx.lineWidth = 2;
        for (let vx = archLeft + 34; vx <= archRight - 34; vx += 26) {
            const t = (vx - archLeft) / (archRight - archLeft);
            const topY = (1 - t) * (1 - t) * 162 + 2 * (1 - t) * t * 68 + t * t * 162;
            ctx.beginPath();
            ctx.moveTo(vx, topY);
            ctx.lineTo(vx, 162);
            ctx.stroke();
        }
        ctx.restore();

        // 4. ЯДРО / РАКЕТА ЗІ ШЛЕЙФОМ
        if (!st.ball) {
            st.ball = { x: st.catcherX, y: H - 108, vx: 5.2, vy: -5.6, trail: [] };
        }
        const bl = st.ball;
        if (!bl.trail) bl.trail = [];
        bl.trail.push({ x: bl.x, y: bl.y });
        if (bl.trail.length > 14) bl.trail.shift();

        bl.x += bl.vx;
        bl.y += bl.vy;
        if (bl.x < 18) { bl.x = 18; bl.vx = Math.abs(bl.vx); }
        if (bl.x > W - 18) { bl.x = W - 18; bl.vx = -Math.abs(bl.vx); }
        if (bl.y < 52) { bl.y = 52; bl.vy = Math.abs(bl.vy); }

        // Падіння у воду — повернення на катер
        if (bl.y > H - 12) {
            st.bridgeBallsLeft = Math.max(1, (st.bridgeBallsLeft || 3) - 1);
            bl.x = st.catcherX;
            bl.y = H - 108;
            bl.vx = (Math.random() < 0.5 ? -1 : 1) * 5.0;
            bl.vy = -5.6;
            bl.trail = [];
        }

        // Відбиття від катера-дрона ЗСУ
        const boatY = H - 72;
        if (bl.vy > 0 && bl.y + 11 >= boatY - 14 && bl.y - 11 <= boatY + 18 && Math.abs(bl.x - st.catcherX) <= 92) {
            const hitOffset = (bl.x - st.catcherX) / 92; // -1..1
            const speed = Math.hypot(bl.vx, bl.vy) || 7.6;
            const angle = hitOffset * 1.05;
            bl.vx = Math.sin(angle) * speed;
            bl.vy = -Math.cos(angle) * speed;
            bl.y = boatY - 26;
            playSfx('jump');
        }

        // 5. СЕКЦІЇ КРИМСЬКОГО МОСТУ (Блоки) + МІНІ-ВИБУХИ ПРИ ВЛУЧАННІ
        for (const blk of st.blocks) {
            if (blk.alive && rectIntersect(bl.x - 10, bl.y - 10, 20, 20, blk.x, blk.y, blk.w, blk.h)) {
                blk.alive = false;
                bl.vy *= -1;
                addMiniCoins(st, 2);
                playSfx('crate_break');

                const cx = blk.x + blk.w / 2;
                const cy = blk.y + blk.h / 2;
                // Міні-вибух (вогняна куля + дим)
                st.bridgeExplosions.push({ x: cx, y: cy, timer: 0, maxTimer: 26, r: 34 });
                // Уламки бетону та арматури
                for (let p = 0; p < 12; p++) {
                    const ang = (Math.PI * 2 * p) / 12 + Math.random() * 0.4;
                    const spd = 1.8 + Math.random() * 4.2;
                    st.bridgeParticles.push({
                        x: cx,
                        y: cy,
                        vx: Math.cos(ang) * spd,
                        vy: Math.sin(ang) * spd - 1.5,
                        size: 4 + Math.random() * 6,
                        color: p % 3 === 0 ? '#ff6d00' : (p % 3 === 1 ? '#ffd600' : '#475569'),
                        life: 28 + Math.floor(Math.random() * 14)
                    });
                }
                // З вибитої секції іноді падає золота монетка у воду
                if (Math.random() < 0.45) {
                    st.bridgeCoins.push({ x: cx, y: cy, vy: 2.6, phase: Math.random() * 6 });
                }
            }

            if (blk.alive) {
                // Бетонна секція мосту з асфальтом та відбійником
                ctx.fillStyle = '#334155';
                ctx.fillRect(blk.x, blk.y, blk.w, blk.h);
                // Верхній металевий відбійник
                ctx.fillStyle = '#cbd5e1';
                ctx.fillRect(blk.x + 1, blk.y + 1, blk.w - 2, 4);
                // Дорожнє полотно з білою розміткою
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(blk.x + 2, blk.y + 6, blk.w - 4, 8);
                ctx.fillStyle = '#f8fafc';
                ctx.fillRect(blk.x + blk.w * 0.25, blk.y + 9, blk.w * 0.5, 2);
                // Нижня бетонна балка
                ctx.fillStyle = '#64748b';
                ctx.fillRect(blk.x + 1, blk.y + 15, blk.w - 2, 6);
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(blk.x, blk.y, blk.w, blk.h);
            }
        }

        // 6. ПАДАЮЧІ ЗОЛОТІ МОНЕТКИ (можна ловити катером)
        for (let i = st.bridgeCoins.length - 1; i >= 0; i--) {
            const cn = st.bridgeCoins[i];
            cn.y += cn.vy;
            cn.phase += 0.15;
            if (Math.abs(cn.x - st.catcherX) < 88 && Math.abs(cn.y - boatY) < 28) {
                addMiniCoins(st, 3);
                playSfx('pickup');
                st.bridgeCoins.splice(i, 1);
                continue;
            }
            if (cn.y > H + 20) {
                st.bridgeCoins.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.translate(cn.x, cn.y);
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#78350f';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('₴', 0, 1);
            ctx.restore();
        }

        // 7. МАЛЮВАННЯ МІНІ-ВИБУХІВ ТА УЛАМКІВ
        for (let i = st.bridgeParticles.length - 1; i >= 0; i--) {
            const pt = st.bridgeParticles[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.vy += 0.18;
            pt.life--;
            if (pt.life <= 0) {
                st.bridgeParticles.splice(i, 1);
                continue;
            }
            ctx.fillStyle = pt.color;
            ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        }

        for (let i = st.bridgeExplosions.length - 1; i >= 0; i--) {
            const ex = st.bridgeExplosions[i];
            ex.timer++;
            if (ex.timer >= ex.maxTimer) {
                st.bridgeExplosions.splice(i, 1);
                continue;
            }
            const prog = ex.timer / ex.maxTimer;
            const curR = ex.r * (0.45 + prog * 1.15);
            const alpha = 1 - prog;
            ctx.save();
            // Клуби диму
            ctx.fillStyle = `rgba(30, 41, 59, ${alpha * 0.7})`;
            ctx.beginPath();
            ctx.arc(ex.x - 10, ex.y - 12 * prog, curR * 0.9, 0, Math.PI * 2);
            ctx.arc(ex.x + 12, ex.y - 16 * prog, curR * 0.75, 0, Math.PI * 2);
            ctx.fill();
            // Вогняне ядро вибуху
            const expGrad = ctx.createRadialGradient(ex.x, ex.y, 2, ex.x, ex.y, curR);
            expGrad.addColorStop(0, `rgba(255, 255, 224, ${alpha})`);
            expGrad.addColorStop(0.45, `rgba(255, 140, 0, ${alpha})`);
            expGrad.addColorStop(1, `rgba(220, 38, 38, 0)`);
            ctx.fillStyle = expGrad;
            ctx.beginPath();
            ctx.arc(ex.x, ex.y, curR, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 8. ПЛАТФОРМА-КАТЕР ЗСУ З ЖОВТО-ЧОРНИМ БОРТОМ ТА ПРАПОРОМ УКРАЇНИ
        ctx.save();
        ctx.translate(st.catcherX, boatY);
        // Білий бурун хвиль під катером
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.ellipse(0, 18, 96, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        // Корпус катера
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(-84, 14);
        ctx.lineTo(-72, -4);
        ctx.lineTo(72, -4);
        ctx.lineTo(84, 14);
        ctx.closePath();
        ctx.fill();
        // Жовто-чорний захисний пояс (як на референсі)
        for (let sx = -68; sx < 64; sx += 18) {
            ctx.fillStyle = (Math.abs(sx) % 36 === 0) ? '#facc15' : '#0f172a';
            ctx.fillRect(sx, 0, 14, 10);
        }
        // Башта-рубка та турель
        ctx.fillStyle = '#475569';
        ctx.fillRect(-20, -20, 36, 16);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-42, -14, 24, 5);
        // Прапор України на кормі
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(18, -38, 3, 34);
        const wave = Math.sin(nowT * 7) * 2.5;
        ctx.fillStyle = '#0057b7';
        ctx.fillRect(21, -37, 34, 10 + wave * 0.2);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(21, -27, 34, 10 - wave * 0.2);
        ctx.restore();

        // 9. ШЛЕЙФ ТА ЧОРНЕ ЯДРО / БОМБА
        for (let i = 0; i < bl.trail.length; i++) {
            const tr = bl.trail[i];
            const ratio = (i + 1) / bl.trail.length;
            ctx.fillStyle = `rgba(255, 255, 255, ${ratio * 0.45})`;
            ctx.beginPath();
            ctx.arc(tr.x, tr.y, 10 * ratio, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(bl.x, bl.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(bl.x - 3, bl.y - 3, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // 10. ВЕРХНІЙ HUD У СТИЛІ РЕФЕРЕНСУ (РАХУНОК, ХВИЛЯ, БОМБИ)
        ctx.save();
        ctx.font = 'bold 20px sans-serif';
        ctx.textBaseline = 'top';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(18, 12, 235, 34);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.fillText('РАХУНОК: ', 28, 19);
        ctx.fillStyle = '#facc15';
        ctx.fillText(String(st.coins).padStart(5, '0'), 138, 19);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(W / 2 - 85, 12, 170, 34);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`ХВИЛЯ: ${st.bridgeWave || 1}`, W / 2, 19);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(W - 150, 12, 132, 34);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#facc15';
        ctx.fillText(`💣 x${st.bridgeBallsLeft || 3}`, W - 28, 19);
        ctx.restore();
    } else if (st.lvlIdx === 8) {
        if (L) st.tX -= 6;
        if (R) st.tX += 6;
        if (U) st.tY -= 5;
        if (D) st.tY += 5;
        st.tX = Math.max(30, Math.min(W - 30, st.tX));
        st.tY = Math.max(40, Math.min(H - 30, st.tY));
        ctx.font = '26px Arial';
        ctx.fillText('🙋', st.fareX, st.fareY);
        if (Math.hypot(st.tX - st.fareX, st.tY - st.fareY) < 36) {
            addMiniCoins(st, 4);
            st.fareX = 80 + Math.random() * (W - 160);
            st.fareY = 60 + Math.random() * (H - 120);
            playSfx('pickup');
        }
        ctx.font = '30px Arial';
        ctx.fillText('🚕', st.tX - 15, st.tY + 10);
    } else if (st.lvlIdx === 9) {
        if (!window._slotAssets) {
            const refNames = ['slot_ref_0.png', 'slot_ref_1.png', 'slot_ref_2.png', 'slot_ref_3.png'];
            const symNames = Array.from({ length: 16 }, (_, i) => `slot_sym_${i}.png`);
            window._slotAssets = {
                refs: refNames.map(src => { const im = new Image(); im.src = src; return im; }),
                syms: symNames.map(src => { const im = new Image(); im.src = src; return im; })
            };
        }
        if (typeof st.slotSkinIdx !== 'number') st.slotSkinIdx = 0;
        if (typeof st.leverPull !== 'number') st.leverPull = 0;
        if (typeof st.leverActive !== 'boolean') st.leverActive = false;
        if (!Array.isArray(st.reelIndices)) st.reelIndices = [0, 1, 2];
        if (!Array.isArray(st.reelOffsets)) st.reelOffsets = [0, 0, 0];
        if (!Array.isArray(st.reelStops)) st.reelStops = [0, 0, 0];
        if (typeof st.lastSlotMsg !== 'string') st.lastSlotMsg = 'ТЯГНИ ВАЖІЛЬ (ПРОБІЛ / КЛІК)';

        const totalSyms = window._slotAssets.syms.length;

        if (st.leverActive) {
            st.leverPull = Math.min(1, st.leverPull + 0.16);
            if (st.leverPull >= 1) st.leverActive = false;
        } else if (st.leverPull > 0) {
            st.leverPull = Math.max(0, st.leverPull - 0.06);
        }

        if (st.spinning) {
            st.spinFrames--;
            const stopAt = [65, 42, 18];
            for (let r = 0; r < 3; r++) {
                if (st.spinFrames > stopAt[r]) {
                    st.reelOffsets[r] += 28 + r * 4;
                    if (st.reelOffsets[r] >= 84) {
                        st.reelOffsets[r] -= 84;
                        st.reelIndices[r] = (st.reelIndices[r] + 1) % totalSyms;
                    }
                } else {
                    st.reelIndices[r] = st.reelStops[r];
                    st.reelOffsets[r] *= 0.72;
                }
            }
            if (st.spinFrames <= 0) {
                st.spinning = false;
                st.reelOffsets = [0, 0, 0];
                const [a, b, c] = st.reelStops;
                if (a === b && b === c) {
                    st.lastSlotMsg = '🔥 ДЖЕКПОТ! 3 ОДНАКОВІ ЗНАКИ (+15)';
                    addMiniCoins(st, 15);
                    playSfx('pickup');
                } else if (a === b || b === c || a === c) {
                    st.lastSlotMsg = '✨ ПАРА ЗНАКІВ (+5)';
                    addMiniCoins(st, 5);
                    playSfx('pickup');
                } else {
                    st.lastSlotMsg = 'Спробуй ще раз (+1)';
                    addMiniCoins(st, 1);
                }
            }
        }

        const panelW = Math.min(660, W * 0.72);
        const panelH = Math.min(350, H * 0.70);
        const tabW = 104, tabH = 44, tabGap = 10;
        const panelX = W / 2 - panelW / 2 + 34;
        const panelY = H / 2 - panelH / 2 + 4;

        const skinLabels = ['Козацький', 'Воля', 'ЗСУ', 'Перемога'];
        const tabsX = panelX - tabW - 14;
        const tabsTotalH = 4 * tabH + 3 * tabGap;
        const tabsStartY = panelY + (panelH - tabsTotalH) / 2;
        st.slotTabs = [];
        for (let i = 0; i < 4; i++) {
            const ty = tabsStartY + i * (tabH + tabGap);
            const active = (st.slotSkinIdx % 4) === i;
            ctx.fillStyle = active ? '#d97706' : '#1e293b';
            ctx.fillRect(tabsX, ty, tabW, tabH);
            ctx.strokeStyle = active ? '#fde047' : '#64748b';
            ctx.lineWidth = 2;
            ctx.strokeRect(tabsX, ty, tabW, tabH);
            ctx.font = 'bold 13px Arial';
            ctx.textAlign = 'center';
            ctx.fillStyle = active ? '#fffbeb' : '#cbd5e1';
            ctx.fillText(skinLabels[i], tabsX + tabW / 2, ty + tabH / 2 + 5);
            st.slotTabs.push({ idx: i, x: tabsX, y: ty, w: tabW, h: tabH });
        }

        const refImg = window._slotAssets.refs[st.slotSkinIdx % 4];
        const refW = panelW * 0.44;
        if (refImg && refImg.complete && refImg.naturalWidth > 0) {
            ctx.drawImage(refImg, panelX, panelY, refW, panelH);
        } else {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(panelX, panelY, refW, panelH);
        }

        const winX = panelX + refW + 14;
        const winW = panelW - refW - 14;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(winX, panelY, winW, panelH);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 4;
        ctx.strokeRect(winX, panelY, winW, panelH);

        const padX = 16;
        const gap = 12;
        const reelW = (winW - padX * 2 - gap * 2) / 3;
        const reelH = panelH * 0.66;
        const reelY = panelY + panelH * 0.17;

        for (let r = 0; r < 3; r++) {
            const rx = winX + padX + r * (reelW + gap);
            ctx.save();
            ctx.beginPath();
            ctx.rect(rx, reelY, reelW, reelH);
            ctx.clip();
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(rx, reelY, reelW, reelH);

            const symIdx = st.reelIndices[r] % totalSyms;
            const prevIdx = (symIdx + totalSyms - 1) % totalSyms;
            const nextIdx = (symIdx + 1) % totalSyms;
            const off = st.reelOffsets[r];
            const drawSym = (idx, cy) => {
                const im = window._slotAssets.syms[idx];
                const m = 8;
                if (im && im.complete && im.naturalWidth > 0 && im.naturalHeight > 0) {
                    const maxW = reelW - m * 2;
                    const maxH = reelH * 0.82;
                    const scale = Math.min(maxW / im.naturalWidth, maxH / im.naturalHeight);
                    const dw = im.naturalWidth * scale;
                    const dh = im.naturalHeight * scale;
                    ctx.drawImage(im, rx + (reelW - dw) / 2, cy - dh / 2, dw, dh);
                }
            };
            drawSym(prevIdx, reelY + reelH / 2 - reelH + off);
            drawSym(symIdx, reelY + reelH / 2 + off);
            drawSym(nextIdx, reelY + reelH / 2 + reelH + off);
            ctx.restore();

            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(rx, reelY, reelW, reelH);
        }

        const pivotX = panelX + panelW + 24;
        const pivotY = panelY + panelH * 0.56;
        const armLen = panelH * 0.34;
        const knobX = pivotX + st.leverPull * 18;
        const knobY = pivotY - armLen + st.leverPull * armLen * 1.65;

        ctx.save();
        ctx.fillStyle = '#334155';
        ctx.fillRect(pivotX - 10, pivotY - 18, 22, 48)} else if (st.lvlIdx === 10) {
        if (!st.taxiInit) {
            st.taxiInit = true;
            st.camMode = 0; // 0 = кабіна з кермом, 1 = навскіс, 2 = зверху
            st.camCooldown = 0;
            st.taxiX = 1480;
            st.taxiY = 1020;
            st.taxiAngle = -Math.PI / 2;
            st.taxiSpeed = 0;
            st.taxiSteer = 0;
            st.passengersDelivered = 0;
            st.activePassenger = null;
            st.dropoffZone = null;
            st.hornCooldown = 0;
            st.engineTick = 0;
            st.taxiMsg = 'Синє Пежо • Кабіна з кермом! [H] сигнал, [V] камера';
            st.taxiMsgTimer = 240;
            st.streets = [
                { name: 'вул. Степана Бандери', x1: 1480, y1: 140, x2: 1480, y2: 1860, w: 124, horiz: false },
                { name: 'вул. Князів Коріатовичів', x1: 220, y1: 1020, x2: 2680, y2: 1020, w: 136, horiz: true },
                { name: 'вул. Лесі Українки', x1: 860, y1: 300, x2: 860, y2: 1720, w: 108, horiz: false },
                { name: 'вул. Симона Петлюри', x1: 420, y1: 1360, x2: 2380, y2: 1360, w: 100, horiz: true },
                { name: 'вул. Грушевського', x1: 520, y1: 1680, x2: 2260, y2: 1680, w: 96, horiz: true },
                { name: 'вул. Привокзальна', x1: 2320, y1: 260, x2: 2320, y2: 1780, w: 116, horiz: false }
            ];
            st.landmarks = [
                { name: 'Майдан Відродження', x: 1160, y: 840, w: 220, h: 110, color: '#3b4d3b' },
                { name: 'Стадіон ім. Тонкочеєва', x: 1860, y: 1140, w: 340, h: 170, color: '#2f6b3c' },
                { name: 'Сквер Героїв', x: 960, y: 1140, w: 210, h: 130, color: '#2b5e38' },
                { name: 'К-ПНУ ім. І. Огієнка', x: 980, y: 1470, w: 240, h: 120, color: '#5c4b3b' },
                { name: 'Автовокзал', x: 2420, y: 820, w: 180, h: 110, color: '#475569' }
            ];
            st.trees = [];
            for (let i = 0; i < 65; i++) {
                const tx = 280 + ((i * 197) % 2360);
                const ty = 220 + ((i * 131) % 1580);
                const onRoad = st.streets.some(s => (s.horiz && Math.abs(ty - s.y1) < s.w * 0.72) || (!s.horiz && Math.abs(tx - s.x1) < s.w * 0.72));
                if (!onRoad) st.trees.push({ x: tx, y: ty, r: 16 + (i % 3) * 6 });
            }
            st.pickupSpots = [
                { street: 'вул. Степана Бандери, 57', x: 1480, y: 760 },
                { street: 'вул. Князів Коріатовичів, 52', x: 1920, y: 1020 },
                { street: 'вул. Лесі Українки', x: 860, y: 680 },
                { street: 'вул. Симона Петлюри', x: 1180, y: 1360 },
                { street: 'вул. Грушевського', x: 1620, y: 1680 },
                { street: 'вул. Привокзальна', x: 2320, y: 620 }
            ];
            st.trafficLights = [
                { x: 1480, y: 1020, phase: 0 },
                { x: 860, y: 1020, phase: 1.8 },
                { x: 1480, y: 1360, phase: 3.1 },
                { x: 2320, y: 1020, phase: 4.5 }
            ];
            const carPool = ['car_gold_sedan.png','car_bus_yellow.png','car_van_white.png','car_wagon_blue_red.png','car_retro_cream.png'];
            st.trafficCars = [];
            for (let i = 0; i < 16; i++) {
                const s = st.streets[i % st.streets.length];
                const dir = i % 2 === 0 ? 1 : -1;
                st.trafficCars.push({
                    horiz: s.horiz,
                    x: s.horiz ? (s.x1 + 200 + i * 140) : (s.x1 + dir * 24),
                    y: s.horiz ? (s.y1 + dir * 24) : (s.y1 + 220 + i * 100),
                    dir,
                    turnDir: 0,
                    speed: 2.0 + (i % 3) * 0.65,
                    sprite: carPool[i % carPool.length]
                });
            }
            st.pedestrians = [];
            for (let i = 0; i < 14; i++) {
                const s = st.streets[i % st.streets.length];
                st.pedestrians.push({
                    horiz: s.horiz,
                    x: s.horiz ? (s.x1 + 260 + i * 155) : (s.x1 - s.w * 0.55),
                    y: s.horiz ? (s.y1 - s.w * 0.55) : (s.y1 + 260 + i * 120),
                    dir: 1,
                    span: s.w * 1.15,
                    offset: (i * 19) % 80,
                    speed: 1.15 + (i % 2) * 0.45,
                    coat: ['#fde047','#f97316','#38bdf8','#f472b6','#a3e635'][i % 5]
                });
            }
            const pIdx = Math.floor(Math.random() * st.pickupSpots.length);
            const dIdx = (pIdx + 2 + Math.floor(Math.random() * 3)) % st.pickupSpots.length;
            st.activePassenger = st.pickupSpots[pIdx];
            st.dropoffZone = st.pickupSpots[dIdx];
        }

        const playHorn = (vol = 0.25) => {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                if (!st._audioCtx) st._audioCtx = new AudioCtx();
                const ac = st._audioCtx;
                if (ac.state === 'suspended') ac.resume();
                const now = ac.currentTime;
                const g = ac.createGain();
                g.gain.setValueAtTime(0.001, now);
                g.gain.exponentialRampToValueAtTime(Math.max(0.002, Math.min(0.45, vol)), now + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
                const o1 = ac.createOscillator(), o2 = ac.createOscillator();
                o1.type = 'sawtooth'; o2.type = 'triangle';
                o1.frequency.setValueAtTime(415, now); o2.frequency.setValueAtTime(520, now);
                o1.connect(g); o2.connect(g); g.connect(ac.destination);
                o1.start(now); o2.start(now); o1.stop(now + 0.28); o2.stop(now + 0.28);
            } catch (e) {}
        };

        const playEngineHum = (dist, speedRatio) => {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                if (!st._audioCtx) st._audioCtx = new AudioCtx();
                const ac = st._audioCtx;
                if (ac.state === 'suspended') ac.resume();
                const att = Math.max(0, Math.min(1, 1 - dist / 650));
                if (att <= 0.03) return;
                const now = ac.currentTime;
                const g = ac.createGain();
                g.gain.setValueAtTime(0.0005, now);
                g.gain.exponentialRampToValueAtTime(0.015 + att * 0.055, now + 0.015);
                g.gain.exponentialRampToValueAtTime(0.0004, now + 0.11);
                const osc = ac.createOscillator();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(68 + speedRatio * 95 + (att * 22), now);
                osc.connect(g); g.connect(ac.destination);
                osc.start(now); osc.stop(now + 0.12);
            } catch (e) {}
        };

        const cycleCam = () => {
            st.camMode = (st.camMode + 1) % 3;
            st.camCooldown = 16;
            const camNames = ['КАБІНА (З КЕРМОМ)', 'НАВСЬКІС', 'ЗВЕРХУ (КАРТА)'];
            st.taxiMsg = 'Камера: ' + camNames[st.camMode];
            st.taxiMsgTimer = 110;
        };
        if (!st._v395Bound) {
            st._v395Bound = true;
            window.addEventListener('keydown', function(ev) {
                if (miniGameState !== st || st.lvlIdx !== 10) return;
                if (ev.code === 'KeyV' || ev.key === 'v' || ev.key === 'V') cycleCam();
                if ((ev.code === 'KeyH' || ev.key === 'h' || ev.key === 'H') && st.hornCooldown <= 0) {
                    st.hornCooldown = 22;
                    playHorn(0.32);
                    st.taxiMsg = '📣 Бі-біп! Сигнал Пежо';
                    st.taxiMsgTimer = 60;
                }
            });
            cvs.addEventListener('pointerdown', function(ev) {
                if (miniGameState !== st || st.lvlIdx !== 10) return;
                const r = cvs.getBoundingClientRect();
                const mx = (ev.clientX - r.left) * (cvs.width / Math.max(1, r.width));
                const my = (ev.clientY - r.top) * (cvs.height / Math.max(1, r.height));
                const b = st._camBtnRect;
                if (b && mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { cycleCam(); return; }
                const h = st._hornBtnRect;
                if (h && mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h && st.hornCooldown <= 0) {
                    st.hornCooldown = 22;
                    playHorn(0.32);
                }
            });
        }

        if (st.camCooldown > 0) st.camCooldown--;
        if (st.hornCooldown > 0) st.hornCooldown--;
        if (mgInput.action && st.camCooldown === 0) cycleCam();

        const turnRate = 0.055;
        st.taxiSteer *= 0.8;
        if (L) { st.taxiAngle -= turnRate; st.taxiSteer = -1; }
        if (R) { st.taxiAngle += turnRate; st.taxiSteer = 1; }
        if (U) st.taxiSpeed = Math.min(9.2, st.taxiSpeed + 0.36);
        else if (D) st.taxiSpeed = Math.max(-3.0, st.taxiSpeed - 0.32);
        else st.taxiSpeed *= 0.94;
        st.taxiX = Math.max(200, Math.min(2700, st.taxiX + Math.cos(st.taxiAngle) * st.taxiSpeed));
        st.taxiY = Math.max(140, Math.min(1880, st.taxiY + Math.sin(st.taxiAngle) * st.taxiSpeed));
        if (st.taxiMsgTimer > 0) st.taxiMsgTimer--;

        const tSec = performance.now() * 0.001;
        for (const tl of st.trafficLights) tl.green = Math.sin(tSec * 0.9 + tl.phase) > 0;
        let closestDist = 9999;
        for (const tc of st.trafficCars) {
            const nearIntersection = st.trafficLights.some(tl => Math.hypot(tc.x - tl.x, tc.y - tl.y) < 185);
            const nearRed = st.trafficLights.some(tl => !tl.green && Math.hypot(tc.x - tl.x, tc.y - tl.y) < 120);
            tc.turnDir = nearIntersection ? (tc.dir > 0 ? 1 : -1) : 0;
            if (!nearRed) {
                if (tc.horiz) {
                    tc.x += tc.dir * tc.speed;
                    if (tc.x > 2660) tc.x = 240;
                    if (tc.x < 240) tc.x = 2660;
                } else {
                    tc.y += tc.dir * tc.speed;
                    if (tc.y > 1840) tc.y = 180;
                    if (tc.y < 180) tc.y = 1840;
                }
            }
            const dist = Math.hypot(st.taxiX - tc.x, st.taxiY - tc.y);
            if (dist < closestDist) closestDist = dist;
            if (dist < 42) {
                st.taxiSpeed *= -0.45;
                if (st.hornCooldown <= 0) { st.hornCooldown = 28; playHorn(Math.max(0.08, 1 - dist / 220) * 0.35); }
                st.taxiMsg = 'Зіткнення з авто! Обережніше на перехресті!';
                st.taxiMsgTimer = 90;
            }
        }
        st.engineTick++;
        if (st.engineTick % 7 === 0) {
            const ownAtt = Math.min(1, Math.abs(st.taxiSpeed) / 9.2);
            playEngineHum(0, ownAtt);
            if (closestDist < 620) playEngineHum(closestDist, 0.55);
        }
        for (const ped of st.pedestrians) {
            ped.offset += ped.dir * ped.speed;
            if (ped.offset > ped.span || ped.offset < 0) ped.dir *= -1;
            const px = ped.horiz ? ped.x : ped.x - ped.span * 0.5 + ped.offset;
            const py = ped.horiz ? ped.y - ped.span * 0.5 + ped.offset : ped.y;
            if (Math.hypot(st.taxiX - px, st.taxiY - py) < 34) {
                st.taxiSpeed *= 0.65;
                st.taxiMsg = 'Пішохід на переході! Гальмуй!';
                st.taxiMsgTimer = 75;
            }
        }

        if (st.activePassenger && Math.hypot(st.taxiX - st.activePassenger.x, st.taxiY - st.activePassenger.y) < 95) {
            st.taxiMsg = 'Пасажира забрано! Вези на ' + st.dropoffZone.street;
            st.taxiMsgTimer = 180;
            st.activePassenger = null;
            playSfx('pickup');
        } else if (!st.activePassenger && st.dropoffZone && Math.hypot(st.taxiX - st.dropoffZone.x, st.taxiY - st.dropoffZone.y) < 105) {
            st.passengersDelivered++;
            addMiniCoins(st, 100);
            st.taxiMsg = 'Доставлено! +100 монет 🪙 (' + st.dropoffZone.street + ')';
            st.taxiMsgTimer = 200;
            playSfx('pickup');
            const nextP = st.dropoffZone;
            let nextD = st.pickupSpots[Math.floor(Math.random() * st.pickupSpots.length)];
            if (nextD === nextP) nextD = st.pickupSpots[(st.pickupSpots.indexOf(nextP) + 2) % st.pickupSpots.length];
            st.activePassenger = nextP;
            st.dropoffZone = nextD;
        }

        let currentStreet = 'Кам\'янець-Подільський';
        for (const s of st.streets) {
            if (s.horiz && Math.abs(st.taxiY - s.y1) < s.w * 0.75 && st.taxiX >= s.x1 && st.taxiX <= s.x2) currentStreet = s.name;
            if (!s.horiz && Math.abs(st.taxiX - s.x1) < s.w * 0.75 && st.taxiY >= s.y1 && st.taxiY <= s.y2) currentStreet = s.name;
        }

        const blinkOn = Math.floor(performance.now() / 240) % 2 === 0;
        const drawSpriteAspect = (sp, targetH, offsetY = 0) => {
            if (!sp || !sp.complete || sp.naturalWidth <= 0) return { w: targetH * 0.45, h: targetH };
            const aspect = sp.naturalWidth / Math.max(1, sp.naturalHeight);
            const drawH = targetH;
            const drawW = drawH * aspect;
            ctx.drawImage(sp, -drawW / 2, -drawH / 2 + offsetY, drawW, drawH);
            return { w: drawW, h: drawH };
        };

        const drawCityWorld = (includeHero) => {
            ctx.fillStyle = '#1b2b22';
            ctx.fillRect(-W, -H, W * 3, H * 3);
            for (const lm of st.landmarks) {
                ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(lm.x + 8, lm.y + 10, lm.w, lm.h);
                ctx.fillStyle = lm.color; ctx.fillRect(lm.x, lm.y, lm.w, lm.h);
                ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 2; ctx.strokeRect(lm.x, lm.y, lm.w, lm.h);
                ctx.fillStyle = '#fff4c4'; ctx.font = 'bold 14px Arial'; ctx.textAlign = 'center';
                ctx.fillText(lm.name, lm.x + lm.w / 2, lm.y + lm.h / 2 + 5);
            }
            for (const tr of st.trees) {
                ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(tr.x + 4, tr.y + 6, tr.r, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#1f6f3b'; ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#38a169'; ctx.beginPath(); ctx.arc(tr.x - 4, tr.y - 4, tr.r * 0.55, 0, Math.PI * 2); ctx.fill();
            }
            for (const s of st.streets) {
                ctx.save();
                ctx.strokeStyle = '#334155'; ctx.lineWidth = s.w; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
                ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.setLineDash([18, 16]);
                ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
                ctx.setLineDash([]);
                ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 15px Arial';
                ctx.fillText(s.name, (s.x1 + s.x2) / 2, (s.y1 + s.y2) / 2 - 12);
                ctx.restore();
            }
            for (const tl of st.trafficLights) {
                ctx.fillStyle = '#0f172a'; ctx.fillRect(tl.x + 38, tl.y - 48, 20, 38);
                ctx.fillStyle = tl.green ? '#22c55e' : '#ef4444';
                ctx.beginPath(); ctx.arc(tl.x + 48, tl.y - 29, 7, 0, Math.PI * 2); ctx.fill();
            }
            for (const tc of st.trafficCars) {
                ctx.save();
                ctx.translate(tc.x, tc.y);
                ctx.rotate(tc.horiz ? (tc.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (tc.dir > 0 ? Math.PI : 0));
                const sp = V394_CAR_SPRITES[tc.sprite];
                const isBus = tc.sprite.includes('bus');
                const dims = drawSpriteAspect(sp, isBus ? 104 : 74);
                if (tc.turnDir !== 0 && blinkOn) {
                    ctx.fillStyle = '#fb923c';
                    const bx = tc.turnDir < 0 ? -dims.w * 0.42 : dims.w * 0.25;
                    ctx.fillRect(bx, -dims.h * 0.44, dims.w * 0.2, 8);
                    ctx.fillRect(bx, dims.h * 0.36, dims.w * 0.2, 8);
                }
                ctx.restore();
            }
            for (const ped of st.pedestrians) {
                const px = ped.horiz ? ped.x : ped.x - ped.span * 0.5 + ped.offset;
                const py = ped.horiz ? ped.y - ped.span * 0.5 + ped.offset : ped.y;
                ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(px + 2, py + 4, 8, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = ped.coat; ctx.beginPath(); ctx.arc(px, py, 7.5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(px, py - 2, 4, 0, Math.PI * 2); ctx.fill();
            }
            if (st.activePassenger) {
                const pulse = 36 + Math.sin(performance.now() * 0.01) * 8;
                ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
                ctx.beginPath(); ctx.arc(st.activePassenger.x, st.activePassenger.y, pulse, 0, Math.PI * 2); ctx.stroke();
                ctx.fillStyle = '#fef08a'; ctx.font = 'bold 14px Arial'; ctx.textAlign = 'center';
                ctx.fillText('🚕 ПАСАЖИР (+100)', st.activePassenger.x, st.activePassenger.y - 46);
            }
            if (st.dropoffZone) {
                ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 4;
                ctx.beginPath(); ctx.arc(st.dropoffZone.x, st.dropoffZone.y, 44, 0, Math.PI * 2); ctx.stroke();
                ctx.fillStyle = '#86efac'; ctx.font = 'bold 14px Arial'; ctx.textAlign = 'center';
                ctx.fillText('🏁 ВИСАДКА', st.dropoffZone.x, st.dropoffZone.y - 52);
            }
            if (includeHero) {
                ctx.save();
                ctx.translate(st.taxiX, st.taxiY);
                ctx.rotate(st.taxiAngle + Math.PI / 2);
                const heroCar = V394_CAR_SPRITES['car_peugeot_blue.png'];
                const dims = drawSpriteAspect(heroCar, 80);
                if (Math.abs(st.taxiSteer) > 0.15 && blinkOn) {
                    ctx.fillStyle = '#fb923c';
                    const bx = st.taxiSteer < 0 ? -dims.w * 0.44 : dims.w * 0.25;
                    ctx.fillRect(bx, -dims.h * 0.45, dims.w * 0.22, 9);
                    ctx.fillRect(bx, dims.h * 0.36, dims.w * 0.22, 9);
                }
                ctx.restore();
            }
            ctx.textAlign = 'left';
        };

        ctx.save();
        if (st.camMode === 0) {
            const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.56);
            skyGrad.addColorStop(0, '#0f172a'); skyGrad.addColorStop(0.65, '#1d4ed8'); skyGrad.addColorStop(1, '#93c5fd');
            ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, W, H * 0.56);
            const horizonY = H * 0.48, steerShift = st.taxiSteer * 55;
            ctx.fillStyle = '#14532d'; ctx.fillRect(0, horizonY, W, H - horizonY);
            for (let i = -3; i <= 3; i++) {
                const bx = W * 0.5 + i * 170 - steerShift * 0.6;
                const bh = 70 + Math.abs(i % 2) * 35;
                ctx.fillStyle = '#334155'; ctx.fillRect(bx - 55, horizonY - bh + 18, 110, bh);
                ctx.fillStyle = '#fde68a'; ctx.fillRect(bx - 38, horizonY - bh + 32, 18, 14); ctx.fillRect(bx + 18, horizonY - bh + 32, 18, 14);
                ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.arc(bx + 76, horizonY - 12, 24, 0, Math.PI * 2); ctx.fill();
            }
            const activeTl = st.trafficLights[0];
            ctx.fillStyle = '#0f172a'; ctx.fillRect(W * 0.76 - steerShift * 0.4, horizonY - 110, 26, 68);
            ctx.fillStyle = activeTl && activeTl.green ? '#22c55e' : '#ef4444';
            ctx.beginPath(); ctx.arc(W * 0.76 - steerShift * 0.4 + 13, horizonY - 76, 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.moveTo(W * 0.34 - steerShift * 0.35, horizonY); ctx.lineTo(W * 0.66 - steerShift * 0.35, horizonY);
            ctx.lineTo(W * 1.15 - steerShift, H); ctx.lineTo(-W * 0.15 - steerShift, H);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(W * 0.5 - steerShift * 0.35, horizonY); ctx.lineTo(W * 0.5 - steerShift, H); ctx.stroke();
            for (const tc of st.trafficCars) {
                const dx = tc.x - st.taxiX, dy = tc.y - st.taxiY, dist = Math.hypot(dx, dy);
                if (dist < 460) {
                    const depth = Math.max(0.18, 1 - dist / 460);
                    const sx = W * 0.5 + (dx * 0.35 - steerShift * 0.4) * depth;
                    const sy = horizonY + depth * (H * 0.34);
                    const ch = 24 + depth * 40;
                    const sp = V394_CAR_SPRITES[tc.sprite];
                    const aspect = sp && sp.complete && sp.naturalWidth > 0 ? (sp.naturalWidth / Math.max(1, sp.naturalHeight)) : 0.42;
                    const cw = Math.max(18, Math.min(ch * 1.6, ch * aspect * 2.4));
                    if (sp && sp.complete && sp.naturalWidth > 0) ctx.drawImage(sp, sx - cw / 2, sy - ch / 2, cw, ch);
                }
            }
            for (const ped of st.pedestrians) {
                const px = ped.horiz ? ped.x : ped.x - ped.span * 0.5 + ped.offset;
                const py = ped.horiz ? ped.y - ped.span * 0.5 + ped.offset : ped.y;
                const dist = Math.hypot(px - st.taxiX, py - st.taxiY);
                if (dist < 380) {
                    const depth = Math.max(0.25, 1 - dist / 380);
                    const sx = W * 0.5 + (px - st.taxiX) * 0.45 * depth;
                    const sy = horizonY + depth * (H * 0.32);
                    ctx.fillStyle = ped.coat; ctx.beginPath(); ctx.arc(sx, sy, 6 + depth * 10, 0, Math.PI * 2); ctx.fill();
                }
            }
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.moveTo(0, H); ctx.lineTo(0, H * 0.78);
            ctx.quadraticCurveTo(W * 0.5, H * 0.72, W, H * 0.78);
            ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
            ctx.save();
            ctx.translate(W * 0.52 + st.taxiSteer * 18, H * 0.85);
            ctx.rotate(st.taxiSteer * 0.55);
            ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 14;
            ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(-68, 0); ctx.lineTo(68, 0); ctx.moveTo(0, 0); ctx.lineTo(0, 68); ctx.stroke();
            ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            if (Math.abs(st.taxiSteer) > 0.15 && blinkOn) {
                ctx.fillStyle = '#fb923c'; ctx.font = 'bold 20px Arial';
                ctx.fillText(st.taxiSteer < 0 ? '◀ ПОВОРОТНИК' : 'ПОВОРОТНИК ▶', W * 0.5 - 80, H * 0.72);
            }
            ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 16px Arial';
            ctx.fillText(`КАБІНА ПЕЖО • ${currentStreet} • ${Math.abs(st.taxiSpeed * 18).toFixed(0)} км/год`, 26, H - 24);
        } else {
            ctx.translate(W / 2, H / 2);
            if (st.camMode === 1) ctx.scale(1.05, 0.76);
            else ctx.scale(0.62, 0.62);
            ctx.rotate(-st.taxiAngle - Math.PI / 2);
            ctx.translate(-st.taxiX, -st.taxiY);
            drawCityWorld(true);
        }
        ctx.restore();

        ctx.fillStyle = 'rgba(10, 15, 28, 0.74)';
        ctx.fillRect(14, 14, 510, 66);
        ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; ctx.strokeRect(14, 14, 510, 66);
        ctx.fillStyle = '#93c5fd'; ctx.font = 'bold 16px Arial';
        ctx.fillText(`🚙 Пежо • ${currentStreet}`, 26, 39);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Arial';
        ctx.fillText(`Пасажирів: ${st.passengersDelivered} | Монети: ${st.coins} 🪙 | Камера: ${st.camMode === 0 ? 'Кабіна' : (st.camMode === 1 ? 'Навскіс' : 'Зверху')}`, 26, 66);

        const camBtnW = 180, camBtnH = 46, camBtnX = W - camBtnW - 18, camBtnY = 18;
        st._camBtnRect = { x: camBtnX, y: camBtnY, w: camBtnW, h: camBtnH };
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'; ctx.fillRect(camBtnX, camBtnY, camBtnW, camBtnH);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.strokeRect(camBtnX, camBtnY, camBtnW, camBtnH);
        ctx.fillStyle = '#7dd3fc'; ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center';
        ctx.fillText('📷 КАМЕРА (V)', camBtnX + camBtnW / 2, camBtnY + 30);

        const hornBtnW = 150, hornBtnH = 46, hornBtnX = camBtnX - hornBtnW - 12, hornBtnY = 18;
        st._hornBtnRect = { x: hornBtnX, y: hornBtnY, w: hornBtnW, h: hornBtnH };
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'; ctx.fillRect(hornBtnX, hornBtnY, hornBtnW, hornBtnH);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.strokeRect(hornBtnX, hornBtnY, hornBtnW, hornBtnH);
        ctx.fillStyle = '#fde047'; ctx.font = 'bold 15px Arial';
        ctx.fillText('📣 СИГНАЛ (H)', hornBtnX + hornBtnW / 2, hornBtnY + 30);
        ctx.textAlign = 'left';

        if (st.taxiMsgTimer > 0 && st.taxiMsg) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
            ctx.fillRect(W / 2 - 290, H - 188, 580, 34);
            ctx.fillStyle = '#fde047'; ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center';
            ctx.fillText(st.taxiMsg, W / 2, H - 166);
            ctx.textAlign = 'left';
        }
    }

    const statsEl = document.getElementById('minigame-hud-stats');
    const noTimerMiniGames = [0, 3, 5, 7, 11];
    const hasTimer = !noTimerMiniGames.includes(st.lvlIdx);
    if (statsEl) {
        if (st.lvlIdx === 0) {
            statsEl.innerText = `🪙 Монеток: ${st.coins} | Яєць: ${st.eggsCaught} | Розбито: ${st.missed || 0}/3`;
        } else if (st.lvlIdx === 11) {
            const fCnt = (st.hiddenObjs || []).filter(o => o.found).length;
            const tCnt = (st.hiddenObjs || []).length;
            statsEl.innerText = `🪙 Монеток: ${st.coins} | Знайдено: ${fCnt}/${tCnt}`;
        } else if (st.lvlIdx === 7) {
            statsEl.innerText = `🪙 Монеток: ${st.coins} | Пропущено бомбочок: ${st.bombsMissed || 0}/5`;
        } else if (st.lvlIdx === 3) {
            statsEl.innerText = `🪙 Монеток: ${st.coins} | Рядків: ${st.linesCleared || 0}/5`;
        } else if (st.lvlIdx === 4) {
            statsEl.innerText = `🪙 Монеток: ${st.coins} | ❤️ ${st.tankLives || 3} | 💥 Танків: ${st.tankTanksDestroyed || 0}`;
        } else if (st.lvlIdx === 5) {
            statsEl.innerText = `🪙 Монеток: ${st.coins} | Крейсерів «Москва»: ${st.moskvaSunk || 0}/5`;
        } else {
            statsEl.innerText = `🪙 Монеток: ${st.coins} | Час: ${Math.max(0, Math.ceil(st.timeLeft))}с`;
        }
    }

    if (hasTimer && st.timeLeft <= 0) {
        showMiniGameEndOverlay(st, 'Час вичерпано!');
        return;
    }
    miniGameRaf = requestAnimationFrame(stepMiniGame);
}


let lastMiniGameLvlIdx = 0;

function showMiniGameEndOverlay(st, customTitle) {
    if (miniGameRaf) {
        cancelAnimationFrame(miniGameRaf);
        miniGameRaf = null;
    }
    const targetSt = st || miniGameState;
    if (targetSt) lastMiniGameLvlIdx = targetSt.lvlIdx;
    const ov = document.getElementById('minigame-end-overlay');
    const titleEl = document.getElementById('minigame-end-title');
    const statsEl = document.getElementById('minigame-end-stats');
    if (titleEl) titleEl.innerText = customTitle || 'Міні-гру завершено!';
    if (statsEl && targetSt) {
        const coins = targetSt.coins || 0;
        statsEl.innerText = `Зібрано монет: ${coins} 🪙`;
    }
    if (ov) ov.classList.remove('hidden');
}

function replayMiniGame() {
    const ov = document.getElementById('minigame-end-overlay');
    if (ov) ov.classList.add('hidden');
    const lvlToPlay = (miniGameState && typeof miniGameState.lvlIdx === 'number') ? miniGameState.lvlIdx : lastMiniGameLvlIdx;
    startMiniGameForLevel(lvlToPlay);
}

function finishMiniGame(claimReward) {
    if (miniGameRaf) {
        cancelAnimationFrame(miniGameRaf);
        miniGameRaf = null;
    }
    const modal = document.getElementById('minigame-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('minigame-bw-mode');
    }
    const arkLeftBtn = document.getElementById('mg-ark-left');
    const arkRightBtn = document.getElementById('mg-ark-right');
    if (arkLeftBtn) arkLeftBtn.classList.add('hidden');
    if (arkRightBtn) arkRightBtn.classList.add('hidden');
    const hoBar = document.getElementById('ho-items-bar');
    if (hoBar) { hoBar.classList.add('hidden'); hoBar.dataset.renderKey = ''; }
    const endOv = document.getElementById('minigame-end-overlay');
    if (endOv) endOv.classList.add('hidden');

    if (claimReward && miniGameState) {
        player.coins = (player.coins || 0) + (miniGameState.coins || 0);
        player.hp = Math.min(player.maxHp, player.hp + 1);
        player.knives += 3;
        player.pistolAmmo += 3;
        playSfx('pickup');
        updateHUD();
    }
    miniGameState = null;
    gameRunning = true;
    requestAnimationFrame(gameLoop);
}

(function bindMiniGameControls() {
    const cvs = document.getElementById('minigameCanvas');
    if (cvs) {
        cvs.addEventListener('pointermove', (e) => {
            if (!miniGameState) return;
            const rect = cvs.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width) * cvs.width;
            const my = ((e.clientY - rect.top) / rect.height) * cvs.height;
            miniGameState.aimX = mx;
            miniGameState.aimY = my;
            if (miniGameState.lvlIdx === 7) miniGameState.catcherX = mx;

        });
        cvs.addEventListener('pointerdown', (e) => {
            if (!miniGameState) return;
            const rect = cvs.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width) * cvs.width;
            const my = ((e.clientY - rect.top) / rect.height) * cvs.height;
            miniGameState.aimX = mx;
            miniGameState.aimY = my;
            if (miniGameState.lvlIdx === 0) {
                const topHalf = my < cvs.height * 0.48;
                const rightHalf = mx >= cvs.width * 0.5;
                if (topHalf && !rightHalf) setCossackEggSlot(0);
                else if (!topHalf && !rightHalf) setCossackEggSlot(1);
                else if (topHalf && rightHalf) setCossackEggSlot(2);
                else setCossackEggSlot(3);
                playSfx('pickup');
                return;
            }
            if (miniGameState.lvlIdx === 9) {
                if (Array.isArray(miniGameState.slotTabs)) {
                    for (const t of miniGameState.slotTabs) {
                        if (mx >= t.x && mx <= t.x + t.w && my >= t.y && my <= t.y + t.h) {
                            miniGameState.slotSkinIdx = t.idx;
                            playSfx('pickup');
                            return;
                        }
                    }
                }
                if (miniGameState.leverRect) {
                    const lr = miniGameState.leverRect;
                    if (mx >= lr.x && mx <= lr.x + lr.w && my >= lr.y && my <= lr.y + lr.h) {
                        triggerMiniAction();
                        return;
                    }
                }
            }
            if (miniGameState.lvlIdx === 11) {
                const hb = miniGameState.hintBtnRect;
                if (hb && mx >= hb.x && mx <= hb.x + hb.w && my >= hb.y && my <= hb.y + hb.h) {
                    if ((miniGameState.hoHints || 0) > 0) {
                        const rem = miniGameState.hiddenObjs.filter(o => !o.found);
                        if (rem.length > 0) {
                            miniGameState.hoHints--;
                            rem[0].hintPulse = 140;
                            playSfx('pickup');
                        }
                    }
                    return;
                }
                for (const ho of miniGameState.hiddenObjs) {
                    if (!ho.found && Math.hypot(mx - ho.x, my - ho.y) < (ho.r || 48)) {
                        ho.found = true; ho.foundAnim = 36;
                        addMiniCoins(miniGameState, 4);
                        playSfx('pickup');
                        break;
                    }
                }
                return;
            }
            triggerMiniAction();
        });
    }

    const bindMgBtn = (id, prop) => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            mgInput[prop] = true;
            if (prop === 'action') {
                triggerMiniAction();
            } else {
                btn.classList.add('is-pressed');
                handleMiniDirPress(prop);
            }
        });
        const release = (e) => {
            if (e) e.preventDefault();
            btn.classList.remove('is-pressed');
            mgInput[prop] = false;
        };
        btn.addEventListener('pointerup', release);
        btn.addEventListener('pointercancel', release);
        btn.addEventListener('pointerleave', release);
    };

    bindMgBtn('mg-btn-left', 'left');
    bindMgBtn('mg-btn-up', 'up');
    bindMgBtn('mg-btn-down', 'down');
    bindMgBtn('mg-btn-right', 'right');
    bindMgBtn('mg-btn-action', 'action');
    bindMgBtn('mg-ark-left', 'left');
    bindMgBtn('mg-ark-right', 'right');
    const bindTankBtn = (id, fnDown, fnUp) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            el.classList.add('is-pressed');
            fnDown();
        });
        const release = (e) => {
            if (e) e.preventDefault();
            el.classList.remove('is-pressed');
            if (fnUp) fnUp();
        };
        el.addEventListener('pointerup', release);
        el.addEventListener('pointercancel', release);
        el.addEventListener('pointerleave', release);
    };
    bindTankBtn('tank-btn-left', () => { mgInput.left = true; }, () => { mgInput.left = false; });
    bindTankBtn('tank-btn-right', () => { mgInput.right = true; }, () => { mgInput.right = false; });
    bindTankBtn('tank-btn-up', () => { mgInput.up = true; }, () => { mgInput.up = false; });
    bindTankBtn('tank-btn-down', () => { mgInput.down = true; }, () => { mgInput.down = false; });
    bindTankBtn('tank-btn-fire', () => {
        mgInput.action = true;
        if (miniGameState) miniGameState.tankFireQueued = true;
        triggerMiniAction();
    }, () => { mgInput.action = false; });

    window.addEventListener('keydown', (e) => {
        if (!miniGameState) return;
        if (miniGameState.lvlIdx === 0) {
            if (e.code === 'ArrowLeft' || e.code === 'KeyQ' || e.code === 'Digit1') { e.preventDefault(); setCossackEggSlot(0); }
            else if (e.code === 'ArrowDown' || e.code === 'KeyA' || e.code === 'Digit2') { e.preventDefault(); setCossackEggSlot(1); }
            else if (e.code === 'ArrowUp' || e.code === 'KeyE' || e.code === 'Digit3') { e.preventDefault(); setCossackEggSlot(2); }
            else if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Digit4') { e.preventDefault(); setCossackEggSlot(3); }
        }
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyJ') {
            e.preventDefault();
            triggerMiniAction();
        }
    });
})();

function dismissRotateWarning() {
    const el = document.getElementById('rotate-warning');
    if (el) el.style.display = 'none';
    try { ensureAudioUnlocked(); } catch (e) {}
    try { enterFullscreen(); } catch (e) {}
}

(function bindTetrisButtons() {
    const bind = (id, fn) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!miniGameState || miniGameState.lvlIdx !== 3) return;
            fn(miniGameState);
        });
    };
    bind('tet-btn-left', (st) => { if (!tetrisCollides(st, st.piece, st.px - 1, st.py)) st.px--; });
    bind('tet-btn-right', (st) => { if (!tetrisCollides(st, st.piece, st.px + 1, st.py)) st.px++; });
    bind('tet-btn-down', (st) => {
        if (!tetrisCollides(st, st.piece, st.px, st.py + 1)) st.py++;
        else tetrisLockAndClear(st);
    });
    bind('tet-btn-rot-cw', (st) => tetrisTryRotate(st, 1));
    bind('tet-btn-rot-ccw', (st) => tetrisTryRotate(st, -1));
})();


// ================= КАРТА УКРАЇНИ ПО ОБЛАСТЯХ (24 ПАЗЛИ / 12 РІВНІВ) =================
const ukraineMapBwImg = new Image();
ukraineMapBwImg.src = 'ukraine_map_bw.png';
ukraineMapBwImg.loaded = false;
ukraineMapBwImg.onload = () => { ukraineMapBwImg.loaded = true; if (typeof renderMapPuzzleUI === 'function') renderMapPuzzleUI(); };

const ukraineMapColorImg = new Image();
ukraineMapColorImg.src = 'ukraine_map_color.png';
ukraineMapColorImg.loaded = false;
ukraineMapColorImg.onload = () => { ukraineMapColorImg.loaded = true; if (typeof renderMapPuzzleUI === 'function') renderMapPuzzleUI(); };

const ukraineOblastsSheetImg = new Image();
ukraineOblastsSheetImg.src = 'ukraine_oblasts_sheet.jpg';
ukraineOblastsSheetImg.loaded = false;
ukraineOblastsSheetImg.onload = () => { ukraineOblastsSheetImg.loaded = true; if (typeof renderMapPuzzleUI === 'function') renderMapPuzzleUI(); };

const UKRAINE_MAP_PIECES = [
    {
        "id": 0,
        "level": 0,
        "name": "Херсонська обл.",
        "poly": [
            [
                0.52,
                0.66
            ],
            [
                0.71,
                0.63
            ],
            [
                0.74,
                0.77
            ],
            [
                0.54,
                0.77
            ],
            [
                0.49,
                0.71
            ]
        ],
        "cx": 0.62,
        "cy": 0.71
    },
    {
        "id": 1,
        "level": 0,
        "name": "Запорізька обл.",
        "poly": [
            [
                0.67,
                0.53
            ],
            [
                0.84,
                0.54
            ],
            [
                0.83,
                0.71
            ],
            [
                0.72,
                0.75
            ],
            [
                0.66,
                0.64
            ]
        ],
        "cx": 0.75,
        "cy": 0.63
    },
    {
        "id": 2,
        "level": 1,
        "name": "Хмельницька обл.",
        "poly": [
            [
                0.23,
                0.24
            ],
            [
                0.32,
                0.23
            ],
            [
                0.33,
                0.47
            ],
            [
                0.25,
                0.47
            ]
        ],
        "cx": 0.28,
        "cy": 0.35
    },
    {
        "id": 3,
        "level": 1,
        "name": "Тернопільська обл.",
        "poly": [
            [
                0.17,
                0.26
            ],
            [
                0.24,
                0.25
            ],
            [
                0.25,
                0.47
            ],
            [
                0.19,
                0.47
            ]
        ],
        "cx": 0.21,
        "cy": 0.36
    },
    {
        "id": 4,
        "level": 2,
        "name": "Волинська обл.",
        "poly": [
            [
                0.1,
                0.07
            ],
            [
                0.22,
                0.07
            ],
            [
                0.23,
                0.25
            ],
            [
                0.11,
                0.24
            ]
        ],
        "cx": 0.16,
        "cy": 0.16
    },
    {
        "id": 5,
        "level": 2,
        "name": "Рівненська обл.",
        "poly": [
            [
                0.21,
                0.08
            ],
            [
                0.32,
                0.11
            ],
            [
                0.3,
                0.25
            ],
            [
                0.22,
                0.25
            ]
        ],
        "cx": 0.26,
        "cy": 0.18
    },
    {
        "id": 6,
        "level": 3,
        "name": "Черкаська обл.",
        "poly": [
            [
                0.43,
                0.34
            ],
            [
                0.6,
                0.34
            ],
            [
                0.59,
                0.45
            ],
            [
                0.43,
                0.44
            ]
        ],
        "cx": 0.51,
        "cy": 0.39
    },
    {
        "id": 7,
        "level": 3,
        "name": "Кіровоградська обл.",
        "poly": [
            [
                0.42,
                0.43
            ],
            [
                0.61,
                0.44
            ],
            [
                0.6,
                0.56
            ],
            [
                0.44,
                0.54
            ]
        ],
        "cx": 0.52,
        "cy": 0.49
    },
    {
        "id": 8,
        "level": 4,
        "name": "Київська обл.",
        "poly": [
            [
                0.41,
                0.13
            ],
            [
                0.54,
                0.14
            ],
            [
                0.54,
                0.35
            ],
            [
                0.43,
                0.35
            ]
        ],
        "cx": 0.48,
        "cy": 0.25
    },
    {
        "id": 9,
        "level": 4,
        "name": "Житомирська обл.",
        "poly": [
            [
                0.29,
                0.12
            ],
            [
                0.43,
                0.14
            ],
            [
                0.43,
                0.34
            ],
            [
                0.31,
                0.32
            ]
        ],
        "cx": 0.36,
        "cy": 0.23
    },
    {
        "id": 10,
        "level": 5,
        "name": "Одеська обл.",
        "poly": [
            [
                0.38,
                0.52
            ],
            [
                0.51,
                0.56
            ],
            [
                0.52,
                0.75
            ],
            [
                0.43,
                0.88
            ],
            [
                0.35,
                0.78
            ]
        ],
        "cx": 0.44,
        "cy": 0.68
    },
    {
        "id": 11,
        "level": 5,
        "name": "Миколаївська обл.",
        "poly": [
            [
                0.48,
                0.53
            ],
            [
                0.63,
                0.54
            ],
            [
                0.62,
                0.68
            ],
            [
                0.51,
                0.68
            ]
        ],
        "cx": 0.56,
        "cy": 0.61
    },
    {
        "id": 12,
        "level": 6,
        "name": "Дніпропетровська обл.",
        "poly": [
            [
                0.59,
                0.4
            ],
            [
                0.77,
                0.41
            ],
            [
                0.76,
                0.56
            ],
            [
                0.6,
                0.55
            ]
        ],
        "cx": 0.68,
        "cy": 0.48
    },
    {
        "id": 13,
        "level": 6,
        "name": "Донецька обл.",
        "poly": [
            [
                0.77,
                0.45
            ],
            [
                0.91,
                0.45
            ],
            [
                0.88,
                0.69
            ],
            [
                0.76,
                0.66
            ]
        ],
        "cx": 0.83,
        "cy": 0.57
    },
    {
        "id": 14,
        "level": 7,
        "name": "АР Крим",
        "poly": [
            [
                0.61,
                0.78
            ],
            [
                0.84,
                0.77
            ],
            [
                0.87,
                0.97
            ],
            [
                0.67,
                0.96
            ],
            [
                0.6,
                0.86
            ]
        ],
        "cx": 0.74,
        "cy": 0.87
    },
    {
        "id": 15,
        "level": 7,
        "name": "Луганська обл.",
        "poly": [
            [
                0.86,
                0.34
            ],
            [
                0.99,
                0.36
            ],
            [
                0.98,
                0.6
            ],
            [
                0.86,
                0.57
            ]
        ],
        "cx": 0.92,
        "cy": 0.47
    },
    {
        "id": 16,
        "level": 8,
        "name": "Харківська обл.",
        "poly": [
            [
                0.71,
                0.25
            ],
            [
                0.9,
                0.28
            ],
            [
                0.88,
                0.47
            ],
            [
                0.72,
                0.44
            ]
        ],
        "cx": 0.8,
        "cy": 0.36
    },
    {
        "id": 17,
        "level": 8,
        "name": "Полтавська обл.",
        "poly": [
            [
                0.55,
                0.25
            ],
            [
                0.74,
                0.26
            ],
            [
                0.72,
                0.43
            ],
            [
                0.55,
                0.41
            ]
        ],
        "cx": 0.64,
        "cy": 0.34
    },
    {
        "id": 18,
        "level": 9,
        "name": "Сумська обл.",
        "poly": [
            [
                0.61,
                0.03
            ],
            [
                0.74,
                0.11
            ],
            [
                0.73,
                0.29
            ],
            [
                0.61,
                0.27
            ]
        ],
        "cx": 0.67,
        "cy": 0.18
    },
    {
        "id": 19,
        "level": 9,
        "name": "Чернігівська обл.",
        "poly": [
            [
                0.47,
                0.02
            ],
            [
                0.63,
                0.05
            ],
            [
                0.61,
                0.28
            ],
            [
                0.49,
                0.26
            ]
        ],
        "cx": 0.55,
        "cy": 0.15
    },
    {
        "id": 20,
        "level": 10,
        "name": "Вінницька обл.",
        "poly": [
            [
                0.29,
                0.36
            ],
            [
                0.44,
                0.37
            ],
            [
                0.44,
                0.55
            ],
            [
                0.3,
                0.53
            ]
        ],
        "cx": 0.37,
        "cy": 0.45
    },
    {
        "id": 21,
        "level": 10,
        "name": "Чернівецька обл.",
        "poly": [
            [
                0.16,
                0.45
            ],
            [
                0.3,
                0.45
            ],
            [
                0.28,
                0.55
            ],
            [
                0.18,
                0.53
            ]
        ],
        "cx": 0.23,
        "cy": 0.5
    },
    {
        "id": 22,
        "level": 11,
        "name": "Львівська обл.",
        "poly": [
            [
                0.04,
                0.26
            ],
            [
                0.18,
                0.26
            ],
            [
                0.19,
                0.46
            ],
            [
                0.06,
                0.43
            ]
        ],
        "cx": 0.12,
        "cy": 0.36
    },
    {
        "id": 23,
        "level": 11,
        "name": "Закарпатська обл.",
        "poly": [
            [
                0.01,
                0.4
            ],
            [
                0.14,
                0.42
            ],
            [
                0.15,
                0.58
            ],
            [
                0.03,
                0.54
            ]
        ],
        "cx": 0.08,
        "cy": 0.49
    }
];

const MAP_STORAGE_KEY = 'getman_ukraine_map_v2';
let mapPuzzleState = loadMapPuzzleState();
let pendingPuzzlePieceId = null;
let selectedPuzzlePieceId = null;
let mapSlotsRects = [];

function loadMapPuzzleState() {
    try {
        const raw = localStorage.getItem(MAP_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.placed) && parsed.placed.length === 24) {
                return {
                    placed: parsed.placed.map(Boolean),
                    inventory: Array.isArray(parsed.inventory) ? parsed.inventory.filter(id => typeof id === 'number' && id >= 0 && id < 24) : [],
                    unlockedBonus: !!parsed.unlockedBonus
                };
            }
        }
    } catch (e) {}
    return { placed: Array(24).fill(false), inventory: [], unlockedBonus: false };
}

function saveMapPuzzleState() {
    try {
        localStorage.setItem(MAP_STORAGE_KEY, JSON.stringify(mapPuzzleState));
    } catch (e) {}
}

function getPlacedPuzzleCount() {
    return mapPuzzleState.placed.filter(Boolean).length;
}

const COMPLETED_LEVELS_KEY = 'getman_completed_levels_v1';
function loadCompletedLevels() {
    try {
        const raw = localStorage.getItem(COMPLETED_LEVELS_KEY);
        if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) return arr.filter(i => typeof i === 'number');
        }
    } catch (e) {}
    return [];
}
function markLevelCompleted(idx) {
    if (idx < 0 || idx >= 12) return;
    const list = loadCompletedLevels();
    if (!list.includes(idx)) {
        list.push(idx);
        try { localStorage.setItem(COMPLETED_LEVELS_KEY, JSON.stringify(list)); } catch (e) {}
    }
}
function areAll12LevelsCompleted() {
    const list = loadCompletedLevels();
    for (let i = 0; i < 12; i++) {
        if (!list.includes(i)) return false;
    }
    return true;
}
function isBonusEraUnlocked() {
    return areAll12LevelsCompleted() && getPlacedPuzzleCount() >= 24;
}

function awardLevelPuzzlePiece(levelIdx) {
    markLevelCompleted(levelIdx);
    const pair = [levelIdx * 2, levelIdx * 2 + 1].filter(id => id >= 0 && id < 24);
    let added = null;
    for (const pieceId of pair) {
        if (!mapPuzzleState.placed[pieceId] && !mapPuzzleState.inventory.includes(pieceId)) {
            mapPuzzleState.inventory.push(pieceId);
            if (added === null) added = pieceId;
        }
    }
    saveMapPuzzleState();
    pendingPuzzlePieceId = added !== null ? added : (pair[0] ?? null);
    selectedPuzzlePieceId = mapPuzzleState.inventory.length > 0 ? mapPuzzleState.inventory[0] : pendingPuzzlePieceId;
    updateMapHudBadge();
}

function updateMapHudBadge() {
    const el = document.getElementById('map-puzzle-badge');
    if (!el) return;
    const cnt = getPlacedPuzzleCount();
    const inv = mapPuzzleState.inventory.length;
    el.innerText = `🗺️ ${cnt}/24` + (inv > 0 ? ` (+${inv})` : '');
}

function openMapPuzzleModal(focusPieceId = null) {
    const modal = document.getElementById('map-puzzle-modal');
    if (!modal) return;
    if (typeof focusPieceId === 'number') {
        selectedPuzzlePieceId = focusPieceId;
    } else if (mapPuzzleState.inventory.length > 0) {
        selectedPuzzlePieceId = mapPuzzleState.inventory[0];
    } else {
        selectedPuzzlePieceId = null;
    }
    modal.classList.remove('hidden');
    if (typeof initMapPuzzleCanvasEvents === 'function') initMapPuzzleCanvasEvents();
    renderMapPuzzleUI();
}

function showPostPuzzleNavPrompt() {
    const modal = document.getElementById('map-puzzle-modal');
    if (modal) modal.classList.add('hidden');
    const endModal = document.getElementById('end-modal');
    const titleEl = document.getElementById('end-title');
    const textEl = document.getElementById('end-text');
    const puzBtn = document.getElementById('end-puzzle-btn');
    if (puzBtn) puzBtn.classList.add('hidden');
    if (titleEl) titleEl.innerText = '🧩 Пазли вставлено на карту України!';
    if (textEl) textEl.innerText = 'Оберіть дію: перейти до наступного рівня або повернутися до меню рівнів.';
    if (endModal) endModal.classList.remove('hidden');
}

function closeMapPuzzleModal() {
    const modal = document.getElementById('map-puzzle-modal');
    if (modal) modal.classList.add('hidden');
    if (typeof renderLevelsGrid === 'function') renderLevelsGrid();
}

function traceRegionPoly(ctx, poly, mapX, mapY, mapW, mapH) {
    ctx.beginPath();
    ctx.moveTo(mapX + poly[0][0] * mapW, mapY + poly[0][1] * mapH);
    for (let i = 1; i < poly.length; i++) {
        ctx.lineTo(mapX + poly[i][0] * mapW, mapY + poly[i][1] * mapH);
    }
    ctx.closePath();
}

function renderMapPuzzleUI() {
    const cvs = document.getElementById('mapPuzzleCanvas');
    const tray = document.getElementById('map-puzzle-tray');
    const statusEl = document.getElementById('map-puzzle-status');
    const bonusBanner = document.getElementById('map-bonus-banner');
    if (!cvs || !tray) return;

    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0b192c';
    ctx.fillRect(0, 0, W, H);

    const mapX = 36, mapY = 16, mapW = W - 72, mapH = H - 32;
    mapSlotsRects = [];

    // 1. Чиста чорно-біла карта-основа
    ctx.save();
    if (ukraineMapBwImg && ukraineMapBwImg.complete && ukraineMapBwImg.naturalWidth > 0) {
        ctx.drawImage(ukraineMapBwImg, mapX, mapY, mapW, mapH);
    }
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(mapX, mapY, mapW, mapH);
    ctx.restore();

    // 2. Кольорові області відкриваються по одній через clip()
    for (const p of UKRAINE_MAP_PIECES) {
        const isPlaced = !!mapPuzzleState.placed[p.id];
        const isTargetHint = (selectedPuzzlePieceId === p.id && !isPlaced);
        const cx = mapX + p.cx * mapW;
        const cy = mapY + p.cy * mapH;
        mapSlotsRects.push({ id: p.id, x: cx - 26, y: cy - 18, w: 52, h: 36, name: p.name });

        ctx.save();
        traceRegionPoly(ctx, p.poly, mapX, mapY, mapW, mapH);
        if (isPlaced && ukraineMapColorImg && ukraineMapColorImg.complete && ukraineMapColorImg.naturalWidth > 0) {
            ctx.save();
            ctx.clip();
            ctx.drawImage(ukraineMapColorImg, mapX, mapY, mapW, mapH);
            ctx.restore();
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
        } else {
            ctx.fillStyle = isTargetHint ? 'rgba(250, 204, 21, 0.30)' : 'rgba(15, 23, 42, 0.14)';
            ctx.fill();
            ctx.setLineDash([4, 3]);
            ctx.strokeStyle = isTargetHint ? '#fde047' : 'rgba(30, 41, 59, 0.45)';
            ctx.lineWidth = isTargetHint ? 2.4 : 1.0;
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.restore();
    }

    const placedCnt = getPlacedPuzzleCount();
    if (statusEl) {
        statusEl.innerText = `Зібрано областей: ${placedCnt} / 24. Оберіть область внизу та натисніть на її місце на карті.`;
    }

    if (placedCnt === 24 && !mapPuzzleState.unlockedBonus) {
        mapPuzzleState.unlockedBonus = true;
        saveMapPuzzleState();
        if (typeof playSfx === 'function') playSfx('pickup');
    }
    if (bonusBanner) {
        bonusBanner.classList.toggle('hidden', !mapPuzzleState.unlockedBonus);
    }

    tray.innerHTML = '';
    if (mapPuzzleState.inventory.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'puzzle-empty-note';
        empty.innerText = placedCnt === 24
            ? 'Усі 24 області зібрано! Відкрито бонусні рівні 13–16.'
            : 'Немає нерозміщених областей. Проходьте рівні — за кожен дається 2 області!';
        tray.appendChild(empty);
    } else {
        for (const pid of mapPuzzleState.inventory) {
            const p = UKRAINE_MAP_PIECES[pid];
            const btn = document.createElement('button');
            btn.className = 'puzzle-piece-btn' + (selectedPuzzlePieceId === pid ? ' active' : '');
            btn.innerText = `🧩 ${p.name} (Рівень ${p.level + 1})`;
            btn.onclick = () => {
                selectedPuzzlePieceId = pid;
                renderMapPuzzleUI();
            };
            tray.appendChild(btn);
        }
    }
    updateMapHudBadge();
}

function initMapPuzzleCanvasEvents() {
    const cvs = document.getElementById('mapPuzzleCanvas');
    if (!cvs || cvs._bound) return;
    cvs._bound = true;
    cvs.addEventListener('click', (e) => {
        if (selectedPuzzlePieceId === null) return;
        const rect = cvs.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / rect.width) * cvs.width;
        const my = ((e.clientY - rect.top) / rect.height) * cvs.height;

        const hit = mapSlotsRects.find(s => mx >= s.x - 12 && mx <= s.x + s.w + 12 && my >= s.y - 12 && my <= s.y + s.h + 12);
        if (!hit) return;

        if (hit.id === selectedPuzzlePieceId) {
            mapPuzzleState.placed[hit.id] = true;
            mapPuzzleState.inventory = mapPuzzleState.inventory.filter(id => id !== hit.id);
            selectedPuzzlePieceId = mapPuzzleState.inventory.length > 0 ? mapPuzzleState.inventory[0] : null;
            saveMapPuzzleState();
            if (typeof playSfx === 'function') playSfx('pickup');
            renderMapPuzzleUI();
            if (mapPuzzleState.inventory.length === 0) {
                setTimeout(() => showPostPuzzleNavPrompt(), 550);
            }
        } else {
            const statusEl = document.getElementById('map-puzzle-status');
            if (statusEl) {
                statusEl.innerText = `❌ Це "${hit.name}". Шукайте місце для: ${UKRAINE_MAP_PIECES[selectedPuzzlePieceId].name}!`;
            }
        }
    });
}


// ================= ЗБЕРЕЖЕННЯ / ВИХІД / ПРОДОВЖИТИ АБО СПОЧАТКУ (V17) =================
const GAME_SESSION_KEY = 'getman_saved_session_v1';

function getSavedGameSession() {
    try {
        const raw = localStorage.getItem(GAME_SESSION_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (e) {
        return null;
    }
}

function hasSavedGameProgress() {
    const sess = getSavedGameSession();
    const mapCnt = (typeof getPlacedPuzzleCount === 'function') ? getPlacedPuzzleCount() : 0;
    const lvlCnt = (typeof loadCompletedLevels === 'function') ? loadCompletedLevels().length : 0;
    return !!(sess || mapCnt > 0 || lvlCnt > 0);
}

function saveGameSessionSnapshot() {
    const snap = {
        currentLevelIdx: (typeof currentLevelIdx === 'number') ? currentLevelIdx : 0,
        hp: (typeof player !== 'undefined' && player) ? player.hp : 5,
        maxHp: (typeof player !== 'undefined' && player) ? player.maxHp : 5,
        coins: (typeof player !== 'undefined' && player) ? (player.coins || 0) : 0,
        knives: (typeof player !== 'undefined' && player) ? (player.knives || 0) : 3,
        pistolAmmo: (typeof player !== 'undefined' && player) ? (player.pistolAmmo || 0) : 2,
        savedAt: Date.now()
    };
    try {
        localStorage.setItem(GAME_SESSION_KEY, JSON.stringify(snap));
        if (typeof saveMapPuzzleState === 'function') saveMapPuzzleState();
    } catch (e) {}
}

function saveAndExitGame() {
    saveGameSessionSnapshot();
    if (typeof gameRunning !== 'undefined') gameRunning = false;
    if (typeof isPaused !== 'undefined') isPaused = false;
    const pauseModal = document.getElementById('pause-modal');
    if (pauseModal) pauseModal.classList.add('hidden');
    const hud = document.getElementById('hud');
    if (hud) hud.classList.add('hidden');
    const tc = document.getElementById('touch-controls');
    if (tc) tc.classList.add('hidden');
    const mainMenu = document.getElementById('main-menu');
    if (mainMenu) mainMenu.classList.remove('hidden');
    showStartupSaveModalIfNeeded();
}

function showStartupSaveModalIfNeeded() {
    const modal = document.getElementById('startup-save-modal');
    const info = document.getElementById('startup-save-info');
    if (!modal) return;
    if (hasSavedGameProgress()) {
        const mapCnt = (typeof getPlacedPuzzleCount === 'function') ? getPlacedPuzzleCount() : 0;
        const lvlCnt = (typeof loadCompletedLevels === 'function') ? loadCompletedLevels().length : 0;
        if (info) {
            info.innerText = `Зібрано областей карти: ${mapCnt} / 24 • Пройдено рівнів: ${lvlCnt} / 12. Якщо почати спочатку, пазли карти будуть скинуті.`;
        }
        modal.classList.remove('hidden');
    } else {
        modal.classList.add('hidden');
    }
}

function continueSavedGame() {
    const modal = document.getElementById('startup-save-modal');
    if (modal) modal.classList.add('hidden');
    const sess = getSavedGameSession();
    if (typeof updateMapHudBadge === 'function') updateMapHudBadge();
    if (typeof renderLevelsGrid === 'function') renderLevelsGrid();
    if (sess && typeof sess.currentLevelIdx === 'number' && typeof startLevel === 'function') {
        startLevel(sess.currentLevelIdx);
        if (typeof player !== 'undefined' && player) {
            if (typeof sess.hp === 'number') player.hp = Math.max(1, sess.hp);
            if (typeof sess.coins === 'number') player.coins = sess.coins;
            if (typeof sess.knives === 'number') player.knives = sess.knives;
            if (typeof sess.pistolAmmo === 'number') player.pistolAmmo = sess.pistolAmmo;
        }
        if (typeof updateHUD === 'function') updateHUD();
    }
}

function startFreshGame() {
    if (!confirm('Почати гру спочатку? Усі зібрані пазли карти України (24 області) та пройдені рівні будуть скинуті!')) {
        return;
    }
    try {
        localStorage.removeItem(GAME_SESSION_KEY);
        if (typeof COMPLETED_LEVELS_KEY !== 'undefined') localStorage.removeItem(COMPLETED_LEVELS_KEY);
        if (typeof MAP_STORAGE_KEY !== 'undefined') localStorage.removeItem(MAP_STORAGE_KEY);
    } catch (e) {}
    if (typeof mapPuzzleState !== 'undefined') {
        mapPuzzleState = { placed: Array(24).fill(false), inventory: [], unlockedBonus: false };
    }
    if (typeof pendingPuzzlePieceId !== 'undefined') pendingPuzzlePieceId = null;
    if (typeof selectedPuzzlePieceId !== 'undefined') selectedPuzzlePieceId = null;
    if (typeof updateMapHudBadge === 'function') updateMapHudBadge();
    if (typeof renderMapPuzzleUI === 'function') renderMapPuzzleUI();
    if (typeof renderLevelsGrid === 'function') renderLevelsGrid();
    const modal = document.getElementById('startup-save-modal');
    if (modal) modal.classList.add('hidden');
}

window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => showStartupSaveModalIfNeeded(), 120);
});


// ================= МІНІ-ГРА «ВДАР ВОРОГА» (ЗА МОНЕТИ) =================
const WHACK_BOSSES = [
    { id: 0, name: 'Бос #1', imgSrc: 'boss_whack_1.png', accent: '#ef4444' },
    { id: 1, name: 'Бос #2', imgSrc: 'boss_whack_2.png', accent: '#f97316' }
];

const WHACK_MOVES_1_TO_5 = [
    { id: 'slap',     num: 1,  label: 'Ляпас',           emoji: '✋', cost: 30,  shake: 14, color: '#fde047', freq: 490, noise: 0.4,  bruise: 0.22, nose: 0.05, ear: 0.05 },
    { id: 'repan',    num: 2,  label: 'Репан',           emoji: '👊', cost: 40,  shake: 19, color: '#fb923c', freq: 220, noise: 0.55, bruise: 0.30, nose: 0.12, ear: 0.10 },
    { id: 'nape',     num: 3,  label: 'Підзатильник',    emoji: '🤜', cost: 80,  shake: 22, color: '#f43f5e', freq: 175, noise: 0.65, bruise: 0.20, nose: 0.08, ear: 0.32 },
    { id: 'flick',    num: 4,  label: 'Щиглян по лобі',  emoji: '🤌', cost: 150, shake: 17, color: '#facc15', freq: 640, noise: 0.35, bruise: 0.25, nose: 0.10, ear: 0.08 },
    { id: 'jab',      num: 5,  label: 'Прямий у щелепу', emoji: '🥊', cost: 300, shake: 28, color: '#ef4444', freq: 150, noise: 0.78, bruise: 0.42, nose: 0.28, ear: 0.18 }
];

const WHACK_MOVES_6_TO_10 = [
    { id: 'clothespin', num: 6,  label: 'Прищепка на ніс', emoji: '📎', cost: 500,  shake: 20, color: '#38bdf8', freq: 560, noise: 0.45, bruise: 0.12, nose: 0.65, ear: 0.05 },
    { id: 'earpull',    num: 7,  label: 'Кручення вуха',   emoji: '👂', cost: 600,  shake: 26, color: '#c084fc', freq: 260, noise: 0.60, bruise: 0.15, nose: 0.10, ear: 0.75 },
    { id: 'boot',       num: 8,  label: 'Чобіт під дих',   emoji: '👞', cost: 800,  shake: 32, color: '#a855f7', freq: 130, noise: 0.85, bruise: 0.38, nose: 0.35, ear: 0.25 },
    { id: 'bottle',     num: 9,  label: 'Пляшка об маківку',emoji: '🍾', cost: 1500, shake: 38, color: '#22d3ee', freq: 940, noise: 0.92, bruise: 0.55, nose: 0.45, ear: 0.40 },
    { id: 'mace',       num: 10, label: 'Булава гетьмана', emoji: '🔱', cost: 3000, shake: 46, color: '#facc15', freq: 105, noise: 1.00, bruise: 0.80, nose: 0.75, ear: 0.70 }
];

const WHACK_ALL_MOVES = [...WHACK_MOVES_1_TO_5, ...WHACK_MOVES_6_TO_10];

const whackBossImgs = WHACK_BOSSES.map(b => {
    const im = new Image();
    im.src = b.imgSrc;
    im.loaded = false;
    im.onload = () => { im.loaded = true; renderWhackBossCanvas(); };
    return im;
});

let whackState = {
    bossIdx: 0,
    combo: 0,
    hits: 0,
    bruises: [],        // масив синяків {x, y, r, alpha}
    noseCrook: 0,       // 0..1 кривий ніс
    earBig: 0,          // 0..1 велике пом'яте вухо
    clothespinOn: false,
    shake: 0,
    flash: 0,
    recoilX: 0,
    recoilRot: 0,
    lastMove: null,
    animId: null
};

function getPlayerCoins() {
    if (typeof player !== 'undefined' && player && typeof player.coins === 'number') return player.coins;
    try {
        const raw = localStorage.getItem('getman_saved_session_v1');
        if (raw) {
            const s = JSON.parse(raw);
            if (typeof s.coins === 'number') return s.coins;
        }
    } catch (e) {}
    return 0;
}

function setPlayerCoins(val) {
    const clean = Math.max(0, Math.floor(val));
    if (typeof player !== 'undefined' && player) player.coins = clean;
    try {
        const raw = localStorage.getItem('getman_saved_session_v1');
        const snap = raw ? JSON.parse(raw) : { currentLevelIdx: 0, hp: 5, maxHp: 5, knives: 3, pistolAmmo: 2 };
        snap.coins = clean;
        snap.savedAt = Date.now();
        localStorage.setItem('getman_saved_session_v1', JSON.stringify(snap));
    } catch (e) {}
    if (typeof updateHUD === 'function') updateHUD();
}

function renderWhackMoveButtons() {
    const left = document.getElementById('whack-moves-left');
    const right = document.getElementById('whack-moves-right');
    if (left) {
        left.innerHTML = WHACK_MOVES_1_TO_5.map(m => `
            <button class="whack-move-btn" onclick="buyAndExecuteWhack('${m.id}', ${m.cost})">
                <span>${m.num}. ${m.emoji} ${m.label}</span>
                <span class="whack-move-cost">${m.cost} 🪙</span>
            </button>
        `).join('');
    }
    if (right) {
        right.innerHTML = WHACK_MOVES_6_TO_10.map(m => `
            <button class="whack-move-btn" onclick="buyAndExecuteWhack('${m.id}', ${m.cost})">
                <span>${m.num}. ${m.emoji} ${m.label}</span>
                <span class="whack-move-cost">${m.cost} 🪙</span>
            </button>
        `).join('');
    }
}

function resetWhackDamage() {
    whackState.bruises = [];
    whackState.noseCrook = 0;
    whackState.earBig = 0;
    whackState.clothespinOn = false;
    whackState.combo = 0;
    updateWhackHud();
    renderWhackBossCanvas();
}

function playRealisticHitAndPainSfx(move, hitsCount) {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        const bufSize = Math.floor(ctx.sampleRate * 0.16);
        const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.04));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuf;
        const filter = ctx.createBiquadFilter();
        filter.type = move.id === 'bottle' ? 'bandpass' : 'lowpass';
        filter.frequency.setValueAtTime(move.id === 'bottle' ? 2500 : 1000, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.6 * move.noise, now);
        nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        noise.start(now);

        const osc = ctx.createOscillator();
        const oGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(move.freq, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.14);
        oGain.gain.setValueAtTime(0.45, now);
        oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(oGain);
        oGain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);

        if (typeof window.speechSynthesis !== 'undefined') {
            window.speechSynthesis.cancel();
            const phrases = ['Ой, як мені боляче!', 'Ай-яй, ніс!', 'Ой, вухо! Боляче!'];
            const utter = new SpeechSynthesisUtterance(phrases[hitsCount % phrases.length]);
            utter.lang = 'uk-UA';
            utter.pitch = 1.45;
            utter.rate = 1.18;
            utter.volume = 0.95;
            window.speechSynthesis.speak(utter);
        }
    } catch (e) {}
}

function selectWhackEnemy(idx) {
    whackState.bossIdx = (idx === 1) ? 1 : 0;
    resetWhackDamage();
    const b0 = document.getElementById('whack-boss-0');
    const b1 = document.getElementById('whack-boss-1');
    if (b0) b0.classList.toggle('active', whackState.bossIdx === 0);
    if (b1) b1.classList.toggle('active', whackState.bossIdx === 1);
    renderWhackBossCanvas();
}

function openWhackEnemyModal() {
    const endModal = document.getElementById('end-modal');
    if (endModal) endModal.classList.add('hidden');
    const modal = document.getElementById('whack-boss-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    renderWhackMoveButtons();
    updateWhackHud();
    startWhackLoop();
    const cvs = document.getElementById('whackBossCanvas');
    if (cvs && !cvs._whackBound) {
        cvs._whackBound = true;
        cvs.addEventListener('click', () => buyAndExecuteWhack('slap', 30));
    }
}

function closeWhackEnemyModal() {
    const modal = document.getElementById('whack-boss-modal');
    if (modal) modal.classList.add('hidden');
    if (whackState.animId) {
        cancelAnimationFrame(whackState.animId);
        whackState.animId = null;
    }
}

function updateWhackHud() {
    const cEl = document.getElementById('whack-coins');
    const cbEl = document.getElementById('whack-combo');
    const hEl = document.getElementById('whack-hits');
    if (cEl) cEl.innerText = String(getPlayerCoins());
    if (cbEl) cbEl.innerText = String(whackState.combo);
    if (hEl) hEl.innerText = String(whackState.hits);
}

function buyAndExecuteWhack(kind, cost) {
    const move = WHACK_ALL_MOVES.find(m => m.id === kind) || WHACK_MOVES_1_TO_5[0];
    const coins = getPlayerCoins();
    const st = document.getElementById('whack-status');
    if (coins < cost) {
        if (st) st.innerText = `❌ Недостатньо монет! Потрібно ${cost} 🪙, є ${coins} 🪙.`;
        return;
    }
    setPlayerCoins(coins - cost);
    whackState.combo += 1;
    whackState.hits += 1;

    // Додаємо синяки у випадкових зонах обличчя
    const spots = [
        { x: -0.18, y: -0.16 },
        { x: 0.18,  y: -0.15 },
        { x: -0.05, y: 0.06  },
        { x: 0.22,  y: 0.05  },
        { x: -0.24, y: 0.02  }
    ];
    const spot = spots[whackState.hits % spots.length];
    whackState.bruises.push({
        x: spot.x + (Math.random() - 0.5) * 0.06,
        y: spot.y + (Math.random() - 0.5) * 0.05,
        r: 22 + move.bruise * 24,
        alpha: Math.min(0.92, 0.45 + move.bruise * 0.5)
    });
    if (whackState.bruises.length > 10) whackState.bruises.shift();

    whackState.noseCrook = Math.min(1, whackState.noseCrook + move.nose);
    if (whackState.hits >= 2) {
        whackState.earBig = Math.min(1, whackState.earBig + move.ear);
    }
    if (move.id === 'clothespin') whackState.clothespinOn = true;

    whackState.shake = move.shake;
    whackState.flash = 1.0;
    whackState.recoilX = 36;
    whackState.recoilRot = 0.24;
    whackState.lastMove = move;
    playRealisticHitAndPainSfx(move, whackState.hits);
    if (st) st.innerText = `${move.num}. ${move.emoji} ${move.label}! Комбо x${whackState.combo} — «Ой, як мені боляче!» (-${cost} 🪙)`;
    updateWhackHud();
}

function renderWhackBossCanvas() {
    const cvs = document.getElementById('whackBossCanvas');
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    if (whackState.shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * whackState.shake, (Math.random() - 0.5) * whackState.shake);
    }
    ctx.fillStyle = '#091328';
    ctx.fillRect(0, 0, W, H);

    const boss = WHACK_BOSSES[whackState.bossIdx] || WHACK_BOSSES[0];
    const img = whackBossImgs[whackState.bossIdx];

    ctx.save();
    ctx.translate(W * 0.5 + whackState.recoilX, H * 0.53);
    ctx.rotate(whackState.recoilRot);

    // Великий ворог на весь кадр
    const targetH = Math.min(H * 0.88, 390);
    const targetW = (img && img.complete && img.naturalWidth > 0)
        ? (img.naturalWidth / img.naturalHeight) * targetH
        : 270;

    if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -targetW * 0.5, -targetH * 0.5, targetW, targetH);
    } else {
        ctx.fillStyle = boss.accent;
        ctx.beginPath();
        ctx.arc(0, 0, 120, 0, Math.PI * 2);
        ctx.fill();
    }

    // Синяки
    for (const b of whackState.bruises) {
        const bx = b.x * targetW;
        const by = b.y * targetH;
        const grad = ctx.createRadialGradient(bx, by, 2, bx, by, b.r);
        grad.addColorStop(0, `rgba(67, 20, 122, ${b.alpha})`);
        grad.addColorStop(0.65, `rgba(126, 34, 206, ${b.alpha * 0.65})`);
        grad.addColorStop(1, 'rgba(67, 20, 122, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(bx, by, b.r * 1.15, b.r * 0.78, -0.25, 0, Math.PI * 2);
        ctx.fill();
    }

    // Кривий ніс (зміщений та вигнутий комічний силует)
    if (whackState.noseCrook > 0.04) {
        ctx.save();
        const nx = targetW * 0.02;
        const ny = -targetH * 0.04;
        const bend = whackState.noseCrook * 26;
        ctx.strokeStyle = '#7f1d1d';
        ctx.fillStyle = `rgba(220, 38, 38, ${0.45 + 0.45 * whackState.noseCrook})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(nx, ny - 22);
        ctx.quadraticCurveTo(nx + bend, ny + 4, nx - bend * 0.6, ny + 26);
        ctx.quadraticCurveTo(nx + bend * 0.5, ny + 32, nx + 18, ny + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    // Прищепка на носі
    if (whackState.clothespinOn) {
        ctx.save();
        ctx.translate(targetW * 0.05, -targetH * 0.04);
        ctx.rotate(-0.35);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-10, -26, 20, 32);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-12, -6, 24, 6);
        ctx.restore();
    }

    // Велике пом'яте вухо (з 2-го удару)
    if (whackState.earBig > 0.04) {
        ctx.save();
        const ex = targetW * 0.44;
        const ey = -targetH * 0.07;
        const rx = 28 + 30 * whackState.earBig;
        const ry = 42 + 38 * whackState.earBig;
        ctx.fillStyle = `rgba(239, 68, 68, ${0.88 * whackState.earBig})`;
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(ex, ey, rx, ry, 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fecaca';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ex, ey, rx * 0.5, 0.35, Math.PI * 1.45);
        ctx.stroke();
        ctx.restore();
    }

    ctx.restore();

    if (whackState.flash > 0.05 && whackState.lastMove) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.95, whackState.flash);
        ctx.font = 'bold 58px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(whackState.lastMove.emoji, W * 0.66, H * 0.38);
        ctx.font = 'bold 24px Oswald, Arial';
        ctx.fillStyle = whackState.lastMove.color;
        ctx.fillText(`${whackState.lastMove.num}. ${whackState.lastMove.label.toUpperCase()}!`, W * 0.5, 38);
        ctx.restore();
    }

    ctx.restore();
}

function startWhackLoop() {
    if (whackState.animId) cancelAnimationFrame(whackState.animId);
    const step = () => {
        whackState.shake *= 0.84;
        whackState.flash *= 0.88;
        whackState.recoilX *= 0.78;
        whackState.recoilRot *= 0.78;
        renderWhackBossCanvas();
        const modal = document.getElementById('whack-boss-modal');
        if (modal && !modal.classList.contains('hidden')) {
            whackState.animId = requestAnimationFrame(step);
        }
    };
    whackState.animId = requestAnimationFrame(step);
}


// === V22: Оновлення блимання кнопки «На весь екран» ===
function updateFullscreenBtnPulse() {
    const btn = document.getElementById('menu-fs-btn');
    if (!btn) return;
    const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
    if (isFs) {
        btn.classList.remove('fs-pulse');
        btn.innerText = '⛶ Згорнути екран';
    } else {
        btn.classList.add('fs-pulse');
        btn.innerText = '⛶ На весь екран';
    }
}
document.addEventListener('fullscreenchange', updateFullscreenBtnPulse);
document.addEventListener('webkitfullscreenchange', updateFullscreenBtnPulse);
document.addEventListener('DOMContentLoaded', updateFullscreenBtnPulse);
window.addEventListener('load', updateFullscreenBtnPulse);


// === V24: Підсвітка кнопки повного екрана та анімація активної епохи ===
(function() {
    const origSelectEra = window.selectEraTab;
    if (typeof origSelectEra === 'function') {
        window.selectEraTab = function(eraIdx) {
            const res = origSelectEra.apply(this, arguments);
            document.querySelectorAll('.era-tab').forEach(btn => {
                const isAct = String(btn.dataset.era) === String(eraIdx);
                btn.classList.toggle('active', isAct);
                btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
            });
            return res;
        };
    }
    const origUpdateFs = window.updateFullscreenBtnPulse;
    window.updateFullscreenBtnPulse = function() {
        if (typeof origUpdateFs === 'function') origUpdateFs();
        const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
        document.querySelectorAll('#menu-fs-btn, .fs-btn-main').forEach(btn => {
            btn.classList.toggle('fs-pulse', !isFs);
            btn.innerText = isFs ? '⛶ Згорнути екран' : '⛶ На весь екран';
        });
    };
    document.addEventListener('fullscreenchange', window.updateFullscreenBtnPulse);
    document.addEventListener('webkitfullscreenchange', window.updateFullscreenBtnPulse);
    window.addEventListener('load', window.updateFullscreenBtnPulse);
})();


// === V26: Налаштування гри (вороги, карта, складність, слабкі пристрої/інтернет) ===
const DEFAULT_GAME_SETTINGS = {
    enemyCount: 'normal',
    mapSize: 'normal',
    difficulty: 'normal',
    perfMode: 'auto'
};
window.getmanSettings = Object.assign({}, DEFAULT_GAME_SETTINGS);

function loadGameSettings() {
    try {
        const raw = localStorage.getItem('getman_settings_v26');
        if (raw) {
            window.getmanSettings = Object.assign({}, DEFAULT_GAME_SETTINGS, JSON.parse(raw));
        }
    } catch (e) {}
    applyGameSettingsToDOM();
}

function applyGameSettingsToDOM() {
    const s = window.getmanSettings || DEFAULT_GAME_SETTINGS;
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setVal('cfg-enemy-count', s.enemyCount);
    setVal('cfg-map-size', s.mapSize);
    setVal('cfg-difficulty', s.difficulty);
    setVal('cfg-perf-mode', s.perfMode);

    const lowPerf = (s.perfMode === 'low') ||
        (s.perfMode === 'auto' && navigator.connection && (navigator.connection.saveData || /2g|slow-2g/.test(navigator.connection.effectiveType || '')));
    document.body.classList.toggle('low-perf-mode', !!lowPerf);
}

function saveGameSettingsFromUI() {
    const getVal = (id, fb) => { const el = document.getElementById(id); return el ? el.value : fb; };
    window.getmanSettings = {
        enemyCount: getVal('cfg-enemy-count', 'normal'),
        mapSize: getVal('cfg-map-size', 'normal'),
        difficulty: getVal('cfg-difficulty', 'normal'),
        perfMode: getVal('cfg-perf-mode', 'auto')
    };
    try { localStorage.setItem('getman_settings_v26', JSON.stringify(window.getmanSettings)); } catch (e) {}
    applyGameSettingsToDOM();
}

function resetGameSettings() {
    window.getmanSettings = Object.assign({}, DEFAULT_GAME_SETTINGS);
    try { localStorage.removeItem('getman_settings_v26'); } catch (e) {}
    applyGameSettingsToDOM();
}

function openGameSettingsModal() {
    loadGameSettings();
    const m = document.getElementById('game-settings-modal');
    if (m) m.classList.remove('hidden');
}

function closeGameSettingsModal() {
    saveGameSettingsFromUI();
    const m = document.getElementById('game-settings-modal');
    if (m) m.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', loadGameSettings);
window.addEventListener('load', loadGameSettings);


// === V28: Режим БОГА (безкінечні життя, всі рівні + бонусні, безліміт монет, нескінченні удари в міні-грі) ===
window.isGodMode = function() {
    return !!(window.getmanSettings && window.getmanSettings.godMode);
};

// Перехоплюємо налаштування, щоб додати godMode
(function() {
    const origLoad = window.loadGameSettings;
    window.loadGameSettings = function() {
        try {
            const raw = localStorage.getItem('getman_settings_v26');
            if (raw) {
                window.getmanSettings = Object.assign({
                    enemyCount: 'normal',
                    mapSize: 'normal',
                    difficulty: 'normal',
                    perfMode: 'auto',
                    godMode: false
                }, JSON.parse(raw));
            }
        } catch (e) {}
        if (typeof origLoad === 'function') {
            const gEl = document.getElementById('cfg-god-mode');
            if (gEl) gEl.checked = !!window.getmanSettings.godMode;
        }
        const gEl = document.getElementById('cfg-god-mode');
        if (gEl && window.getmanSettings) gEl.checked = !!window.getmanSettings.godMode;
        if (typeof renderLevelsGrid === 'function') renderLevelsGrid();
    };

    const origSave = window.saveGameSettingsFromUI;
    window.saveGameSettingsFromUI = function() {
        if (typeof origSave === 'function') origSave();
        const gEl = document.getElementById('cfg-god-mode');
        if (!window.getmanSettings) window.getmanSettings = {};
        window.getmanSettings.godMode = !!(gEl && gEl.checked);
        try { localStorage.setItem('getman_settings_v26', JSON.stringify(window.getmanSettings)); } catch (e) {}
        if (window.isGodMode() && typeof player !== 'undefined' && player) {
            player.hp = player.maxHp || 100;
        }
        if (typeof renderLevelsGrid === 'function') renderLevelsGrid();
        if (typeof updateWhackHud === 'function') updateWhackHud();
    };

    // Розблокування всіх рівнів і бонусної епохи (13-16)
    const origIsBonus = window.isBonusEraUnlocked;
    window.isBonusEraUnlocked = function() {
        if (window.isGodMode()) return true;
        return (typeof origIsBonus === 'function') ? origIsBonus() : false;
    };

    // Безліміт монет у режимі БОГА
    const origGetCoins = window.getPlayerCoins;
    window.getPlayerCoins = function() {
        if (window.isGodMode()) return 999999;
        return (typeof origGetCoins === 'function') ? origGetCoins() : 0;
    };
    const origSetCoins = window.setPlayerCoins;
    window.setPlayerCoins = function(val) {
        if (window.isGodMode()) {
            if (typeof updateWhackHud === 'function') updateWhackHud();
            return;
        }
        if (typeof origSetCoins === 'function') origSetCoins(val);
    };

    // Безсмертя (безкінечні життя) у режимі БОГА
    setInterval(function() {
        if (window.isGodMode() && typeof player !== 'undefined' && player) {
            if (player.hp < (player.maxHp || 100)) {
                player.hp = player.maxHp || 100;
            }
        }
    }, 100);
})();


// === V29: Анімація ляпаса долонею у міні-грі "Вдар ворога" ===
(function() {
    if (typeof whackState === 'undefined') return;
    whackState.slapAnim = whackState.slapAnim || { active: 0, side: 1, t: 0 };

    const origBuy = window.buyAndExecuteWhack;
    if (typeof origBuy === 'function') {
        window.buyAndExecuteWhack = function(kind, cost) {
            const isSlap = (kind === 'slap' || !kind);
            const res = origBuy.apply(this, arguments);
            if (isSlap) {
                whackState.slapAnim = {
                    active: 1.0,
                    side: (whackState.hits % 2 === 0) ? 1 : -1,
                    t: performance.now()
                };
            }
            return res;
        };
    }

    const origDraw = window.drawWhackBoss;
    if (typeof origDraw === 'function') {
        window.drawWhackBoss = function() {
            origDraw.apply(this, arguments);
            const cvs = document.getElementById('whackBossCanvas');
            if (!cvs || !whackState.slapAnim || whackState.slapAnim.active <= 0) return;
            const ctx = cvs.getContext('2d');
            if (!ctx) return;

            const p = whackState.slapAnim.active; // 1.0 -> 0.0
            const side = whackState.slapAnim.side;
            const w = cvs.width, h = cvs.height;
            const cx = w * 0.5, cy = h * 0.5;

            ctx.save();
            // Смуги руху (motion lines)
            if (p > 0.35) {
                ctx.strokeStyle = `rgba(255, 245, 190, ${Math.min(0.9, p)})`;
                ctx.lineWidth = 4;
                for (let i = -2; i <= 2; i++) {
                    ctx.beginPath();
                    ctx.moveTo(cx + side * (160 + p * 90), cy + i * 24);
                    ctx.lineTo(cx + side * (45 * p), cy + i * 18);
                    ctx.stroke();
                }
            }

            // Відкрита долоня ляпаса
            const travel = (1 - p) * 140;
            const hx = cx + side * (210 - travel);
            const hy = cy - 15 + Math.sin(p * Math.PI) * 18;
            ctx.translate(hx, hy);
            ctx.scale(side * 1.15, 1.15);
            ctx.rotate(-0.28 * p);

            // Долоня + пальці
            ctx.fillStyle = '#f3c69f';
            ctx.strokeStyle = '#4a2511';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(-38, -28, 76, 72, 22);
            ctx.fill();
            ctx.stroke();

            for (let f = 0; f < 4; f++) {
                ctx.beginPath();
                ctx.roundRect(-32 + f * 18, -68 - (f === 1 || f === 2 ? 8 : 0), 15, 46, 7);
                ctx.fill();
                ctx.stroke();
            }

            // Спалах удару
            if (p > 0.55) {
                ctx.fillStyle = `rgba(255, 215, 64, ${(p - 0.55) * 1.8})`;
                ctx.beginPath();
                ctx.arc(-side * 20, 0, 52 * p, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            whackState.slapAnim.active = Math.max(0, whackState.slapAnim.active - 0.085);
        };
    }
})();








// === V35: Шкала HP ворога під його назвою (1.8 с при зміні HP) + Тест міні-ігор у Режимі БОГА ===
(function() {
    const SHOW_MS = 1800;
    const FADE_MS = 350;

    function snapItemsToPlatforms() {
        try {
            const plats = (typeof platforms !== 'undefined' && Array.isArray(platforms)) ? platforms : [];
            const gY = (typeof groundY === 'number') ? groundY : null;
            const list = (typeof items !== 'undefined' && Array.isArray(items)) ? items : [];
            for (let i = 0; i < list.length; i++) {
                const it = list[i];
                if (!it || typeof it.y !== 'number') continue;
                const ih = it.h || 32;
                let targetY = null;
                let bestDy = 140;
                for (let p = 0; p < plats.length; p++) {
                    const pl = plats[p];
                    if (!pl) continue;
                    const cx = (it.x || 0) + (it.w || 24) * 0.5;
                    if (cx >= (pl.x || 0) - 10 && cx <= (pl.x || 0) + (pl.w || 0) + 10) {
                        const dy = (pl.y || 0) - (it.y + ih);
                        if (dy > 0 && dy < bestDy) {
                            bestDy = dy;
                            targetY = pl.y - ih;
                        }
                    }
                }
                if (targetY === null && gY !== null) {
                    const dy = gY - (it.y + ih);
                    if (dy > 0 && dy < 120) targetY = gY - ih;
                }
                if (targetY !== null) it.y = targetY;
            }
        } catch (e) {}
    }

    function getEnemyList() {
        if (typeof enemies !== 'undefined' && Array.isArray(enemies) && enemies.length) return enemies;
        if (Array.isArray(window.enemies) && window.enemies.length) return window.enemies;
        return [];
    }

    function trackEnemyHp(e, idx) {
        if (!e) return null;
        const now = performance.now();
        const rawHp = (typeof e.hp === 'number') ? e.hp : null;
        if (typeof e._v35MaxHp !== 'number' || e._v35MaxHp <= 0) {
            const base = (typeof e.maxHp === 'number' && e.maxHp > 0)
                ? e.maxHp
                : (rawHp !== null && rawHp > 0 ? rawHp : (e.isBoss ? 6 : 3));
            e._v35MaxHp = Math.max(base, rawHp || base);
            e._v35LastHp = (rawHp !== null) ? rawHp : e._v35MaxHp;
            e._v35ShowUntil = 0;
        } else if (rawHp !== null && rawHp > e._v35MaxHp) {
            e._v35MaxHp = rawHp;
        }
        if (rawHp !== null && rawHp !== e._v35LastHp) {
            e._v35LastHp = rawHp;
            if (rawHp > 0 && !e.dead && !e.defeated) {
                e._v35ShowUntil = now + SHOW_MS;
            } else {
                e._v35ShowUntil = 0;
            }
        }
        return e;
    }

    function drawEnemyHpBarsCanvas() {
        const cvs = document.getElementById('gameCanvas');
        const menu = document.getElementById('main-menu');
        if (!cvs || (menu && !menu.classList.contains('hidden'))) return;
        const list = getEnemyList();
        if (!list.length) return;
        const ctx = cvs.getContext('2d');
        if (!ctx) return;

        const camX = (typeof camera === 'object' && camera && typeof camera.x === 'number') ? camera.x : 0;
        const camY = (typeof camera === 'object' && camera && typeof camera.y === 'number') ? camera.y : 0;
        const now = performance.now();

        ctx.save();
        for (let i = 0; i < list.length; i++) {
            const e = trackEnemyHp(list[i], i);
            if (!e || e.dead || e.defeated) continue;
            if (typeof e.hp === 'number' && e.hp <= 0) continue;
            if (!e._v35ShowUntil || now > e._v35ShowUntil) continue;

            const rem = e._v35ShowUntil - now;
            const alpha = rem < FADE_MS ? Math.max(0, rem / FADE_MS) : 1;

            const ex = (e.x || 0) - camX;
            const ey = (e.y || 0) - camY;
            const ew = e.w || 60;
            const bw = Math.max(46, Math.min(96, ew * 0.85));
            const bx = ex + (ew - bw) * 0.5;
            // Малюється над ворогом, під його назвою (label малюється біля ey - 8)
            const by = ey + 2;

            const maxH = Math.max(1, e._v35MaxHp || e.maxHp || 1);
            const curH = Math.max(0, Math.min(maxH, (typeof e.hp === 'number') ? e.hp : maxH));
            const pct = curH / maxH;
            const color = pct > 0.6 ? '#22c55e' : (pct > 0.34 ? '#f59e0b' : '#ef4444');

            ctx.globalAlpha = alpha;
            ctx.fillStyle = 'rgba(15, 10, 8, 0.88)';
            ctx.fillRect(bx - 1, by - 1, bw + 2, 8);
            ctx.fillStyle = color;
            ctx.fillRect(bx, by, bw * pct, 6);
            ctx.strokeStyle = 'rgba(255, 244, 196, 0.95)';
            ctx.lineWidth = 1;
            ctx.strokeRect(bx - 0.5, by - 0.5, bw + 1, 7);
        }
        ctx.restore();
        window.__getmanV35LastDraw = performance.now();
    }

    // Приховуємо старий постійний DOM-оверлей V32/V33
    const oldHost = document.getElementById('v32-enemy-bars');
    if (oldHost) {
        oldHost.style.display = 'none';
        oldHost.innerHTML = '';
    }

    // Перехоплюємо drawGame, якщо існує, щоб шкала малювалась у головному кадрі
    if (typeof drawGame === 'function') {
        const origDrawGame = drawGame;
        drawGame = function() {
            const r = origDrawGame.apply(this, arguments);
            drawEnemyHpBarsCanvas();
            return r;
        };
    }

    let prevHeroHp = null;
    setInterval(function() {
        snapItemsToPlatforms();
        const list = getEnemyList();
        for (let i = 0; i < list.length; i++) trackEnemyHp(list[i], i);

        // Резервний рендер, якщо гра не викликає drawGame
        if (!window.__getmanV35LastDraw || (performance.now() - window.__getmanV35LastDraw) > 120) {
            const anyActive = list.some(e => e && !e.dead && !e.defeated && e._v35ShowUntil && performance.now() <= e._v35ShowUntil);
            if (anyActive) drawEnemyHpBarsCanvas();
        }

        if (typeof player === 'object' && player && typeof player.hp === 'number') {
            const maxHp = player.maxHp || 100;
            if (prevHeroHp !== null && player.hp !== prevHeroHp) {
                const box = document.getElementById('v30-hero-hp-flash');
                const fill = document.getElementById('v30-hero-hp-flash-fill');
                if (box && fill) {
                    fill.style.width = Math.max(0, Math.min(100, (player.hp / Math.max(1, maxHp)) * 100)) + '%';
                    box.classList.add('active');
                    clearTimeout(window._v35HeroTimer);
                    window._v35HeroTimer = setTimeout(() => box.classList.remove('active'), 1600);
                }
            }
            prevHeroHp = player.hp;
        }
    }, 60);

    // Тестовий лаунчер міні-ігор для режиму БОГА
    window.openGodMiniGamesModal = function() {
        if (typeof window.isGodMode === 'function' && !window.isGodMode()) {
            alert('Спочатку увімкніть «Режим БОГА» у налаштуваннях.');
            return;
        }
        let modal = document.getElementById('god-minigames-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'god-minigames-modal';
            modal.className = 'overlay';
            modal.style.zIndex = '99999';
            modal.innerHTML = `
                <div class="modal-card" style="max-width:620px;width:94%;padding:20px;background:#1a120b;color:#fff4c4;border:2px solid #eab308;border-radius:12px;">
                    <h3 style="margin:0 0 12px 0;">🎮 Міні-ігри з рівнів (тест у Режимі БОГА)</h3>
                    <div id="god-minigames-list" style="display:flex;flex-direction:column;gap:8px;max-height:62vh;overflow:auto;"></div>
                    <div style="margin-top:14px;display:flex;justify-content:flex-end;">
                        <button type="button" class="fs-btn" onclick="closeGodMiniGamesModal()">Закрити</button>
                    </div>
                </div>`;
            document.body.appendChild(modal);
        }

        const metaMap = (typeof MINI_GAME_META !== 'undefined' && MINI_GAME_META) ? MINI_GAME_META : {};
        const levelsArr = (typeof LEVELS !== 'undefined' && Array.isArray(LEVELS)) ? LEVELS : [];
        const total = Math.max(Object.keys(metaMap).length, levelsArr.length, 12);
        const listEl = document.getElementById('god-minigames-list');

        const rows = [];
        for (let i = 0; i < total; i++) {
            const m = metaMap[i];
            const lvl = levelsArr[i];
            const lvlName = (lvl && (lvl.name || lvl.title)) ? (lvl.name || lvl.title) : ('Рівень ' + (i + 1));
            const mgTitle = (m && m.title) ? m.title : ('Міні-гра рівня ' + (i + 1));
            rows.push(
                '<button type="button" class="fs-btn" style="text-align:left;padding:10px 12px;" onclick="launchGodMiniGame(' + i + ')">' +
                '▶ <b>Рівень ' + (i + 1) + '</b> — ' + mgTitle +
                ' <span style="opacity:0.75;font-size:0.88em;">(' + lvlName + ')</span>' +
                '</button>'
            );
        }
        listEl.innerHTML = rows.join('');
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
    };

    window.closeGodMiniGamesModal = function() {
        const modal = document.getElementById('god-minigames-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
        }
    };

    window.launchGodMiniGame = function(lvlIdx) {
        closeGodMiniGamesModal();
        if (typeof closeGameSettingsModal === 'function') closeGameSettingsModal();
        if (typeof startMiniGameForLevel === 'function') {
            startMiniGameForLevel(lvlIdx);
        }
    };
})();

// === V36: Накопичувальні спрайти пошкоджень + покращена анімація кожного удару у "Вдар ворога" ===
(function() {
    if (typeof whackState === 'undefined') return;
    const dmgImgs = [];
    for (let i = 1; i <= 6; i++) {
        const img = new Image();
        img.src = (i % 2 === 1 ? 'boss_whack_1.png' : 'boss_whack_2.png');
        dmgImgs.push(img);
    }
    whackState.dmgTier = whackState.dmgTier || 0;
    whackState.hitAnim = whackState.hitAnim || { active: 0, kind: 'slap', side: 1, particles: [] };

    const origBuy = window.buyAndExecuteWhack;
    if (typeof origBuy === 'function') {
        window.buyAndExecuteWhack = function(kind, cost) {
            const res = origBuy.apply(this, arguments);
            // Накопичення стадії пошкоджень з кожним ударом (1..6)
            const hits = whackState.hits || 1;
            whackState.dmgTier = Math.min(6, Math.max(whackState.dmgTier || 0, Math.ceil(hits / 2)));
            const side = (hits % 2 === 0) ? 1 : -1;
            const particles = [];
            for (let k = 0; k < 10; k++) {
                const ang = (Math.PI * 2 * k) / 10 + (Math.random() - 0.5) * 0.3;
                const spd = 2.5 + Math.random() * 4.5;
                particles.push({
                    x: 0, y: -15,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd - 1.5,
                    r: 3 + Math.random() * 4,
                    life: 1.0
                });
            }
            whackState.hitAnim = { active: 1.0, kind: kind || 'slap', side, particles };
            return res;
        };
    }

    const origDraw = window.drawWhackBoss;
    if (typeof origDraw === 'function') {
        window.drawWhackBoss = function() {
            origDraw.apply(this, arguments);
            const cvs = document.getElementById('whackBossCanvas');
            if (!cvs) return;
            const ctx = cvs.getContext('2d');
            if (!ctx) return;

            const w = cvs.width, h = cvs.height;
            const cx = w * 0.5, cy = h * 0.52;

            // Малюємо накопичувальний спрайт пошкоджень поверх портрета боса
            const tier = whackState.dmgTier || 0;
            if (tier > 0) {
                const dImg = dmgImgs[Math.min(dmgImgs.length - 1, tier - 1)];
                if (dImg && dImg.complete && dImg.naturalWidth > 0) {
                    ctx.save();
                    const shakeX = (whackState.shake > 0.5) ? (Math.random() - 0.5) * whackState.shake * 0.5 : 0;
                    const recX = (whackState.recoilX || 0) * 0.65;
                    const recRot = (whackState.recoilRot || 0) * 0.6;
                    ctx.translate(cx + recX + shakeX, cy);
                    ctx.rotate(recRot);
                    const drawH = h * 0.68;
                    const drawW = drawH * (dImg.naturalWidth / dImg.naturalHeight);
                    ctx.globalAlpha = 0.92;
                    ctx.drawImage(dImg, -drawW * 0.5, -drawH * 0.48, drawW, drawH);
                    ctx.restore();
                }
            }

            // Анімація поточного удару + іскри/зірки
            const ha = whackState.hitAnim;
            if (ha && ha.active > 0) {
                ctx.save();
                const p = ha.active;
                const s = ha.side;
                for (const pt of ha.particles) {
                    pt.x += pt.vx;
                    pt.y += pt.vy;
                    pt.life *= 0.88;
                    if (pt.life > 0.05) {
                        ctx.globalAlpha = pt.life;
                        ctx.fillStyle = (ha.kind === 'slap') ? '#fde047' : '#fb7185';
                        ctx.beginPath();
                        ctx.arc(cx + pt.x, cy + pt.y, pt.r, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
                // Ударна хвиля
                ctx.globalAlpha = p * 0.7;
                ctx.strokeStyle = '#fef08a';
                ctx.lineWidth = 4 * p;
                ctx.beginPath();
                ctx.arc(cx + s * 10, cy - 10, (1 - p) * 95 + 18, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
                ha.active = Math.max(0, ha.active - 0.075);
            }
        };
    }
})();


// === V39.3: Анімація лазіння лише на драбині/канаті + максимум 1 ворог на драбині/канаті ===
(function() {
    const climbImgs = [];
    for (let i = 0; i < 6; i++) {
        const img = new Image();
        img.src = `enemy_b1_1_climb_${i}.png`;
        climbImgs.push(img);
    }

    let climbFrameIdx = 0;
    let lastFrameTick = 0;

    function isClimbingStrict(en) {
        if (!en || en.defeated || en.dead) return false;
        if (en.climbing || en.onLadder || en.onRope) return true;
        if (typeof en._climbingTargetY === 'number' && Math.abs((en.y || 0) - en._climbingTargetY) > 6) return true;
        return false;
    }

    setInterval(function() {
        const list = (typeof enemies !== 'undefined' && Array.isArray(enemies)) ? enemies : [];
        // Обмежуємо до 1 ворога на одній драбині/канаті
        const occupied = [];
        let anyClimbing = false;
        for (let i = 0; i < list.length; i++) {
            const en = list[i];
            if (!en || en.defeated || en.dead) continue;
            if (!isClimbingStrict(en)) {
                en._v393Climbing = false;
                continue;
            }
            const ex = (en.x || 0) + (en.w || 48) * 0.5;
            const conflict = occupied.some(ox => Math.abs(ox - ex) < 42);
            if (conflict) {
                en.climbing = false;
                en.onLadder = false;
                en.onRope = false;
                en._climbingTargetY = null;
                en._v393Climbing = false;
                if (typeof en._v393SafeY === 'number') en.y = en._v393SafeY;
                en.x += (i % 2 === 0 ? 46 : -46);
            } else {
                occupied.push(ex);
                en._v393Climbing = true;
                en._v393SafeY = en.y;
                anyClimbing = true;
            }
        }
        if (anyClimbing && performance.now() - lastFrameTick > 115) {
            climbFrameIdx = (climbFrameIdx + 1) % climbImgs.length;
            lastFrameTick = performance.now();
        }
    }, 45);

    const origDrawImage = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function(img) {
        try {
            if (img && img.src && (img.src.includes('enemy_b1_1') || img.src.includes('enemy_b1_2')) && !img.src.includes('climb_')) {
                const list = (typeof enemies !== 'undefined' && Array.isArray(enemies)) ? enemies : [];
                const hasActiveClimber = list.some(en => en && !en.defeated && !en.dead && en._v393Climbing);
                if (hasActiveClimber) {
                    const frame = climbImgs[climbFrameIdx];
                    if (frame && frame.complete && frame.naturalWidth > 0) {
                        arguments[0] = frame;
                    }
                }
            }
        } catch (_) {}
        return origDrawImage.apply(this, arguments);
    };
})();
// === V38: Анти-телепортація ворогів, контактні тіні (об'єм) та прокрутка списку міні-ігор на телефоні ===
(function() {
    // 1. Анти-телепортація: не дозволяємо різких стрибків координат ворогів без явного удару/відкидання
    const MAX_JUMP_X = 240;
    const MAX_JUMP_Y = 220;
    setInterval(function() {
        const list = (typeof enemies !== 'undefined' && Array.isArray(enemies)) ? enemies : [];
        for (let i = 0; i < list.length; i++) {
            const en = list[i];
            if (!en || en.defeated || en.dead) continue;
            if (typeof en._v38LastX === 'number' && typeof en._v38LastY === 'number') {
                const dx = Math.abs((en.x || 0) - en._v38LastX);
                const dy = Math.abs((en.y || 0) - en._v38LastY);
                if (dx > MAX_JUMP_X && !en.flying && !en._knockbackActive) {
                    en.x = en._v38LastX + Math.sign((en.x || 0) - en._v38LastX) * 28;
                }
                if (dy > MAX_JUMP_Y && !en.flying && !en._climbingTargetY) {
                    en.y = en._v38LastY;
                }
            }
            en._v38LastX = en.x;
            en._v38LastY = en.y;
        }
    }, 50);

    // 2. Об'єм і контактні тіні на Canvas (під ворогами та гравцем)
    function drawContactShadows() {
        const cvs = document.getElementById('gameCanvas');
        const menu = document.getElementById('main-menu');
        if (!cvs || (menu && !menu.classList.contains('hidden'))) return;
        const ctx = cvs.getContext('2d');
        if (!ctx) return;
        const camX = (typeof camera === 'object' && camera && typeof camera.x === 'number') ? camera.x : 0;
        const camY = (typeof camera === 'object' && camera && typeof camera.y === 'number') ? camera.y : 0;

        ctx.save();
        // Тінь гравця
        if (typeof player === 'object' && player && typeof player.x === 'number') {
            const px = player.x - camX + (player.w || 48) * 0.5;
            const py = player.y - camY + (player.h || 72);
            const gY = (typeof groundY === 'number') ? (groundY - camY) : py;
            const sy = Math.max(py, Math.min(gY, py + 24));
            const grad = ctx.createRadialGradient(px, sy, 2, px, sy, (player.w || 48) * 0.65);
            grad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(px, sy + 2, (player.w || 48) * 0.62, 8, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        // Тіні ворогів
        const list = (typeof enemies !== 'undefined' && Array.isArray(enemies)) ? enemies : [];
        for (let i = 0; i < list.length; i++) {
            const en = list[i];
            if (!en || en.defeated || en.dead || (typeof en.hp === 'number' && en.hp <= 0)) continue;
            const ex = (en.x || 0) - camX + (en.w || 52) * 0.5;
            const ey = (en.y || 0) - camY + (en.h || 68);
            const rx = Math.max(18, (en.w || 52) * 0.58);
            const grad = ctx.createRadialGradient(ex, ey, 2, ex, ey, rx);
            grad.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(ex, ey + 2, rx, 7.5, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    if (typeof drawGame === 'function') {
        const origDraw = drawGame;
        drawGame = function() {
            drawContactShadows();
            return origDraw.apply(this, arguments);
        };
    }

    // 3. Фікс прокрутки вікна міні-ігор у Режимі БОГА на мобільних пристроях
    const origOpenGod = window.openGodMiniGamesModal;
    if (typeof origOpenGod === 'function') {
        window.openGodMiniGamesModal = function() {
            const r = origOpenGod.apply(this, arguments);
            const modal = document.getElementById('god-minigames-modal');
            const listEl = document.getElementById('god-minigames-list');
            if (modal) {
                modal.style.overflowY = 'auto';
                modal.style.webkitOverflowScrolling = 'touch';
                modal.style.alignItems = 'flex-start';
                modal.style.padding = '14px 8px';
            }
            if (listEl) {
                listEl.style.maxHeight = '65vh';
                listEl.style.overflowY = 'auto';
                listEl.style.webkitOverflowScrolling = 'touch';
                listEl.style.touchAction = 'pan-y';
            }
            return r;
        };
    }
})();

// === V40.7: Підключення спрайтів із синяками та відео ляпаса ===
(function() {
    if (typeof whackState === 'undefined') return;

    const BRUISE_SPRITES = [
        'путін синяк1 _2.png',
        'путін синяк2 _2.png'
    ];
    const SLAP_VIDEOS = [
        'WhatsApp Video 2027-01-01 at 22.55.41.mp4',
        'WhatsApp Video 2027-01-01 at 22.55.41 (1).mp4'
    ];

    const bruiseImgs = BRUISE_SPRITES.map(src => {
        const im = new Image();
        im.src = encodeURI(src);
        return im;
    });

    function playSlapVideo(idx) {
        const cvs = document.getElementById('whackBossCanvas');
        if (!cvs || !cvs.parentElement) return;
        const parent = cvs.parentElement;
        if (getComputedStyle(parent).position === 'static') {
            parent.style.position = 'relative';
        }

        let vid = document.getElementById('whackSlapVideoOverlay');
        if (!vid) {
            vid = document.createElement('video');
            vid.id = 'whackSlapVideoOverlay';
            vid.playsInline = true;
            vid.style.position = 'absolute';
            vid.style.inset = '0';
            vid.style.width = '100%';
            vid.style.height = '100%';
            vid.style.objectFit = 'contain';
            vid.style.pointerEvents = 'none';
            vid.style.zIndex = '5';
            vid.style.borderRadius = 'inherit';
            parent.appendChild(vid);
        }

        vid.src = encodeURI(SLAP_VIDEOS[idx % SLAP_VIDEOS.length]);
        vid.style.display = 'block';
        vid.currentTime = 0;
        vid.play().catch(() => {
            vid.muted = true;
            vid.play().catch(() => {});
        });
        vid.onended = () => {
            vid.style.display = 'none';
            if (typeof renderWhackBossCanvas === 'function') renderWhackBossCanvas();
        };
    }

    // Перемикаємо спрайт боса на версію з синяками після ударів
    const origRender = window.renderWhackBossCanvas;
    if (typeof origRender === 'function') {
        window.renderWhackBossCanvas = function() {
            const origImg = whackBossImgs[whackState.bossIdx];
            let swapped = false;
            if (whackState.hits >= 2 && bruiseImgs[1] && bruiseImgs[1].complete && bruiseImgs[1].naturalWidth > 0) {
                whackBossImgs[whackState.bossIdx] = bruiseImgs[1];
                swapped = true;
            } else if (whackState.hits >= 1 && bruiseImgs[0] && bruiseImgs[0].complete && bruiseImgs[0].naturalWidth > 0) {
                whackBossImgs[whackState.bossIdx] = bruiseImgs[0];
                swapped = true;
            }
            origRender.apply(this, arguments);
            if (swapped) whackBossImgs[whackState.bossIdx] = origImg;
        };
    }

    // Запускаємо відео ляпаса при виборі "Ляпас" або кліку по босу
    const origBuy = window.buyAndExecuteWhack;
    if (typeof origBuy === 'function') {
        window.buyAndExecuteWhack = function(kind, cost) {
            const prevHits = whackState.hits;
            const res = origBuy.apply(this, arguments);
            const isSlap = (kind === 'slap' || !kind);
            if (isSlap && whackState.hits > prevHits) {
                playSlapVideo(whackState.hits - 1);
            }
            return res;
        };
    }
})();


// === V40.8: Яничар на драбині/канаті (анімація, швидкості, Z-порядок перед драбиною) та анти-телепорт ворогів ===
(function() {
    if (window.__getmanV408Applied) return;
    window.__getmanV408Applied = true;

    const climbFrames = [];
    for (let i = 0; i < 6; i++) {
        const im = new Image();
        im.src = `enemy_b1_1_climb_${i}.png`;
        climbFrames.push(im);
    }

    function isJanissary(en) {
        if (!en) return false;
        const t = String(en.type || en.kind || en.enemyType || en.id || '').toLowerCase();
        const n = String(en.name || '').toLowerCase();
        return t.includes('b1_1') || t.includes('janissary') || t.includes('yanychar') || n.includes('яничар');
    }

    function findClimbableAt(en) {
        if (!en) return null;
        const ex = (en.x || 0) + (en.w || 48) * 0.5;
        const ey = (en.y || 0) + (en.h || 72) * 0.5;
        const lads = (typeof ladders !== 'undefined' && Array.isArray(ladders)) ? ladders : [];
        for (const lad of lads) {
            if (!lad) continue;
            if (ex >= lad.x - 16 && ex <= lad.x + (lad.w || 48) + 16 &&
                ey >= lad.y - 24 && ey <= lad.y + (lad.h || 180) + 24) {
                return { kind: 'ladder', obj: lad };
            }
        }
        const rps = (typeof ropes !== 'undefined' && Array.isArray(ropes)) ? ropes : [];
        for (const rp of rps) {
            if (!rp) continue;
            if (Math.abs(ex - rp.x) <= 28 &&
                ey >= rp.y - 24 && ey <= rp.y + (rp.h || 180) + 24) {
                return { kind: 'rope', obj: rp };
            }
        }
        return null;
    }

    // Контроль стану, швидкостей і анти-телепорту ворогів (без зайвих зміщень)
    setInterval(function() {
        const list = (typeof enemies !== 'undefined' && Array.isArray(enemies)) ? enemies : [];
        const now = performance.now();

        for (let i = 0; i < list.length; i++) {
            const en = list[i];
            if (!en || en.defeated || en.dead) continue;

            // Анти-телепорт: фіксуємо різкі стрибки координат поза лазінням
            if (typeof en._v408LastX === 'number' && typeof en._v408LastY === 'number') {
                const dx = Math.abs(en.x - en._v408LastX);
                const dy = Math.abs(en.y - en._v408LastY);
                const maxStepX = 85;
                const maxStepY = 85;
                if (dx > maxStepX && !en._v408Climbing) {
                    en.x = en._v408LastX + Math.sign(en.x - en._v408LastX) * 12;
                }
                if (dy > maxStepY && !en._v408Climbing) {
                    en.y = en._v408LastY;
                }
            }

            const hit = findClimbableAt(en);
            const movingVert = Math.abs(en.vy || 0) > 0.15 || Boolean(en._climbingDir);
            const activeClimb = Boolean(hit && (en.climbing || en.onLadder || en.onRope || movingVert));

            if (!activeClimb) {
                en.climbing = false;
                en.onLadder = false;
                en.onRope = false;
                en._v408Climbing = false;
                en._v408ClimbKind = null;
            } else {
                en._v408Climbing = true;
                en._v408ClimbKind = hit.kind;
                en.onLadder = (hit.kind === 'ladder');
                en.onRope = (hit.kind === 'rope');
                en.climbing = true;

                // Швидкості підйому:
                // драбина -> 88-90% базової швидкості
                // канат -> 75-80% базової швидкості
                const baseSpd = (typeof en.speed === 'number' && en.speed > 0) ? en.speed : 2.1;
                const targetSpd = (hit.kind === 'rope') ? baseSpd * 0.78 : baseSpd * 0.89;
                if (en._climbingDir) {
                    const step = Math.sign(en._climbingDir) * targetSpd;
                    en.y = en._v408LastY + step;
                }

                // Анімація кадрів лазіння (трохи повільніше: ~135 мс)
                if (!en._v408FrameTick || now - en._v408FrameTick > 135) {
                    en._v408ClimbFrame = ((en._v408ClimbFrame || 0) + 1) % climbFrames.length;
                    en._v408FrameTick = now;
                }
            }

            en._v408LastX = en.x;
            en._v408LastY = en.y;
        }
    }, 33);

    // Малюємо яничара на лазінні ПОВЕРХ драбини/канату (ближчий шар до камери)
    const origDrawImage = CanvasRenderingContext2D.prototype.drawImage;
    const queuedClimbers = [];
    let flushing = false;

    CanvasRenderingContext2D.prototype.drawImage = function(img) {
        try {
            const src = img && img.src ? String(img.src) : '';
            const isLadOrRope = src.includes('ladder_sprite') || src.includes('rope_sprite');
            if (isLadOrRope && !flushing) {
                const args = Array.prototype.slice.call(arguments);
                const res = origDrawImage.apply(this, args);

                const list = (typeof enemies !== 'undefined' && Array.isArray(enemies)) ? enemies : [];
                for (const en of list) {
                    if (!en || en.defeated || en.dead || !en._v408Climbing || !isJanissary(en)) continue;
                    const frame = climbFrames[(en._v408ClimbFrame || 0) % climbFrames.length];
                    if (frame && frame.complete && frame.naturalWidth > 0) {
                        flushing = true;
                        origDrawImage.call(this, frame, en.x, en.y, en.w || 52, en.h || 78);
                        flushing = false;
                    }
                }
                return res;
            }
        } catch (e) {
            flushing = false;
        }
        return origDrawImage.apply(this, arguments);
    };
})();


// === V40.9: Крилатий лицар (enemy_b1_5) — 4 HP (4 удари шаблею / 2 постріли з пістоля), анімація смерті, звук стогону та плавна заміна на надгробок (~1с) ===
(function() {
    if (window.__getmanV409Applied) return;
    window.__getmanV409Applied = true;

    const knightDieImgs = [];
    for (let i = 0; i < 6; i++) {
        const im = new Image();
        im.src = `enemy_b1_5_die_${i}.png`;
        knightDieImgs.push(im);
    }

    const knightGroanAudio = new Audio('knight_death_groan.wav');
    knightGroanAudio.volume = 0.85;

    function isWingedKnight(en) {
        if (!en) return false;
        const t = String(en.type || en.kind || en.enemyType || en.spriteName || en.id || '').toLowerCase();
        const s = (en.sprite && en.sprite.src) ? String(en.sprite.src).toLowerCase() : '';
        return t.includes('b1_5') || t.includes('knight') || t.includes('hussar') || s.includes('enemy_b1_5');
    }

    // Призначаємо 4 HP всім крилатим лицарям (4 удари шаблею або 2 постріли з пістоля по 2 урону)
    function initKnightHP(en) {
        if (en && isWingedKnight(en) && !en._v409HpInit) {
            en.hp = 4;
            en.maxHp = 4;
            en._v409HpInit = true;
        }
    }

    function playKnightGroan() {
        try {
            knightGroanAudio.currentTime = 0;
            knightGroanAudio.play().catch(() => {});
        } catch (e) {}
    }

    // Стан анімації смерті: ~0.9s на 6 кадрів (150ms на кадр), потім ~1.0s плавний crossfade в надгробок
    setInterval(function() {
        const list = (typeof enemies !== 'undefined' && Array.isArray(enemies)) ? enemies : [];
        const now = performance.now();

        for (let i = 0; i < list.length; i++) {
            const en = list[i];
            if (!en) continue;
            initKnightHP(en);

            // Якщо HP <= 0 або ворог щойно став dead/defeated, запускаємо анімацію смерті
            if (isWingedKnight(en) && (en.dead || en.defeated || (typeof en.hp === 'number' && en.hp <= 0))) {
                if (!en._v409Dying && !en._v409DeathDone) {
                    en._v409Dying = true;
                    en._v409DeathStart = now;
                    en._v409DeathFrame = 0;
                    en._v409GraveAlpha = 0;
                    playKnightGroan();
                }
            }

            if (en._v409Dying) {
                const elapsed = now - en._v409DeathStart;
                // 0..900 мс: програємо 6 кадрів смерті
                if (elapsed < 900) {
                    en._v409DeathFrame = Math.min(5, Math.floor(elapsed / 150));
                    en._v409GraveAlpha = 0;
                }
                // 900..1900 мс (~1 секунда): останній кадр плавно змінюється надгробком
                else if (elapsed < 1900) {
                    en._v409DeathFrame = 5;
                    en._v409GraveAlpha = (elapsed - 900) / 1000;
                } else {
                    en._v409DeathFrame = 5;
                    en._v409GraveAlpha = 1;
                    en._v409Dying = false;
                    en._v409DeathDone = true;
                }
            }
        }
    }, 30);

    // Перехоплюємо малювання enemy_b1_5 для показу кадрів смерті та плавного переходу в надгробок
    const origDrawImage = CanvasRenderingContext2D.prototype.drawImage;
    let inV409Draw = false;

    CanvasRenderingContext2D.prototype.drawImage = function(img) {
        try {
            const src = img && img.src ? String(img.src) : '';
            if (!inV409Draw && src.includes('enemy_b1_5') && !src.includes('enemy_b1_5_die_')) {
                const list = (typeof enemies !== 'undefined' && Array.isArray(enemies)) ? enemies : [];
                const dx = arguments[1], dy = arguments[2], dw = arguments[3], dh = arguments[4];
                if (typeof dx === 'number' && typeof dy === 'number') {
                    const match = list.find(en => en && en._v409Dying && isWingedKnight(en) &&
                        Math.abs((en.x || 0) - dx) < 80 && Math.abs((en.y || 0) - dy) < 80);
                    if (match) {
                        const frameImg = knightDieImgs[match._v409DeathFrame || 0];
                        if (frameImg && frameImg.complete && frameImg.naturalWidth > 0) {
                            inV409Draw = true;
                            const fade = match._v409GraveAlpha || 0;
                            if (fade > 0) {
                                this.save();
                                this.globalAlpha = Math.max(0, 1 - fade);
                                origDrawImage.call(this, frameImg, dx, dy, dw || match.w || 64, dh || match.h || 80);
                                this.restore();
                            } else {
                                origDrawImage.call(this, frameImg, dx, dy, dw || match.w || 64, dh || match.h || 80);
                            }
                            inV409Draw = false;
                            return;
                        }
                    }
                }
            }
        } catch (e) {
            inV409Draw = false;
        }
        return origDrawImage.apply(this, arguments);
    };
})();
