// 游戏配置常量
const GAME_CONFIG = {
    WIDTH: 1000,
    HEIGHT: 750,

    PLAYER: {
        INITIAL_HEALTH: 3,
        MAX_HEALTH: 5,
        MAX_ENERGY: 100,
        INVINCIBLE_TIME: 2,
        SHIELD_TIME: 3,
        WEAPON_UPGRADE_TIME: 30,
        ATTACK_BOOST_TIME: 15,
        MOVE_SPEED: 300
    },

    BULLET: {
        PLAYER_SPEED: 500,
        ENEMY_SPEED: 200,
        MAX_COUNT: 200
    },

    SPAWN: {
        INITIAL_INTERVAL: 2,
        MIN_INTERVAL: 0.3,
        DIFFICULTY_INCREMENT: 0.01,
        BOSS_INTERVAL: 120,
        MIN_BOSS_INTERVAL: 30
    },

    SCORE: {
        SMALL_ENEMY: 100,
        MEDIUM_ENEMY: 300,
        LARGE_ENEMY: 500,
        ELITE_ENEMY: 1000,
        MINI_BOSS: 2000,
        MID_BOSS: 5000,
        FINAL_BOSS: 15000,
        COIN_POWERUP: 500
    },

    ENERGY: {
        PER_KILL: 10,
        BOSS_KILL: 50,
        ENERGY_POWERUP: 50
    },

    POWERUP: {
        DROP_CHANCE: 0.2,
        BOSS_DROP_COUNT: 3,
        SPEED: 50
    },

    PARTICLE: {
        EXPLOSION_COUNT: 20,
        MAX_COUNT: 500
    },

    INPUT: {
        KEYBOARD: {
            UP: ['ArrowUp', 'KeyW'],
            DOWN: ['ArrowDown', 'KeyS'],
            LEFT: ['ArrowLeft', 'KeyA'],
            RIGHT: ['ArrowRight', 'KeyD'],
            SHOOT: ['Space'],
            ULTIMATE: ['KeyQ'],
            PAUSE: ['KeyP', 'Escape']
        }
    },

    // 每击落一架敌机获得5积分
    POINTS_PER_KILL: 5
};

// 武器库 - 20种武器
const WEAPONS = [
    { id: 0,  name: '回旋镖',   icon: '◈', desc: '旋转弹射，自动返回',    color: '#ff8800', cost: 0,    bullet: 'boomerang',  damage: 1,   fireRate: 0.15 },
    { id: 1,  name: '炸弹',     icon: '●', desc: '慢速高伤，范围爆炸',    color: '#ff4400', cost: 0,    bullet: 'bomb',       damage: 8,   fireRate: 0.30 },
    { id: 2,  name: '散射弹',   icon: '✦', desc: '扇形散射，覆盖广',      color: '#ffff00', cost: 0,    bullet: 'scatter',    damage: 2,   fireRate: 0.10 },
    { id: 3,  name: '书山',     icon: '▣', desc: '重型弹丸，穿透敌人',    color: '#ffaa00', cost: 0,    bullet: 'bookMountain',damage: 15,  fireRate: 0.40 },
    { id: 4,  name: '针管',     icon: '†', desc: '快速穿透，直线射击',    color: '#44ffaa', cost: 0,    bullet: 'syringe',    damage: 3,   fireRate: 0.12 },
    { id: 5,  name: '激光炮',   icon: '━', desc: '高能激光束，持续伤害',  color: '#00ff00', cost: 50,   bullet: 'laser',      damage: 5,   fireRate: 0.08 },
    { id: 6,  name: '追踪导弹', icon: '►', desc: '自动追踪敌人，高伤害',  color: '#ffdd00', cost: 80,   bullet: 'missile',    damage: 10,  fireRate: 0.35 },
    { id: 7,  name: '等离子炮', icon: '◎', desc: '能量球，穿透后爆炸',    color: '#00ccff', cost: 100,  bullet: 'plasma',     damage: 6,   fireRate: 0.25 },
    { id: 8,  name: '分裂弹',   icon: '❖', desc: '击中后分裂为多个弹丸',  color: '#ff66ff', cost: 120,  bullet: 'split',      damage: 4,   fireRate: 0.20 },
    { id: 9,  name: '雷电链',   icon: '⚡', desc: '连锁闪电，弹跳攻击',    color: '#88ccff', cost: 150,  bullet: 'chain',      damage: 3,   fireRate: 0.18 },
    { id: 10, name: '黑洞弹',   icon: '◉', desc: '吸引敌人，持续伤害',    color: '#8800ff', cost: 200,  bullet: 'blackHole',  damage: 2,   fireRate: 0.50 },
    { id: 11, name: '冰霜弹',   icon: '❄', desc: '减速敌人，冻结效果',    color: '#aaddff', cost: 180,  bullet: 'ice',        damage: 3,   fireRate: 0.22 },
    { id: 12, name: '火焰弹',   icon: '★', desc: '持续灼烧，范围火焰',    color: '#ff6600', cost: 160,  bullet: 'fire',       damage: 4,   fireRate: 0.20 },
    { id: 13, name: '音波炮',   icon: '≋', desc: '扇形冲击波，击退敌人',  color: '#ccff00', cost: 220,  bullet: 'sonic',      damage: 3,   fireRate: 0.28 },
    { id: 14, name: '量子弹',   icon: '⊕', desc: '量子态，随机闪现弹道',  color: '#00ffdd', cost: 250,  bullet: 'quantum',    damage: 7,   fireRate: 0.15 },
    { id: 15, name: '毒液弹',   icon: '☠', desc: '中毒效果，持续扣血',    color: '#88ff00', cost: 200,  bullet: 'venom',      damage: 2,   fireRate: 0.13 },
    { id: 16, name: '电磁炮',   icon: '≫', desc: '超高速穿透，无视防御',  color: '#4488ff', cost: 300,  bullet: 'railgun',    damage: 12,  fireRate: 0.45 },
    { id: 17, name: '反物质弹', icon: '◑', desc: '湮灭效果，概率秒杀',    color: '#ff4488', cost: 350,  bullet: 'antimatter', damage: 20,  fireRate: 0.55 },
    { id: 18, name: '星辰炮',   icon: '✧', desc: '多弹道齐射，弹幕覆盖',  color: '#ffcc00', cost: 400,  bullet: 'star',       damage: 5,   fireRate: 0.30 },
    { id: 19, name: '末日审判', icon: '✶', desc: '全屏清场，终极武器',    color: '#ff0000', cost: 500,  bullet: 'doomsday',   damage: 50,  fireRate: 1.0  }
];

// 游戏状态机
const GAME_STATE = {
    MENU: 'menu',
    PLAYING: 'playing',
    MULTI_PLAYING: 'multi_playing',
    PAUSED: 'paused',
    MULTI_PAUSED: 'multi_paused',
    GAME_OVER: 'game_over',
    VICTORY: 'victory',
    BOSS_WARNING: 'boss_warning'
};

// 游戏模式
const GAME_MODE = {
    CLASSIC: 'classic',
    LEVEL: 'level',
    ENDLESS: 'endless',
    TWO_PLAYER: 'twoPlayer',
    THREE_PLAYER: 'threePlayer'
};