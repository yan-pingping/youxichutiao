// 场景管理器
class SceneManager {
    constructor() {
        this.scenes = {};
        this.currentScene = null;
    }
    
    // 添加场景
    addScene(name, scene) {
        this.scenes[name] = scene;
    }
    
    // 切换场景
    switchScene(name) {
        if (this.scenes[name]) {
            if (this.currentScene) {
                this.currentScene.onExit();
            }
            this.currentScene = this.scenes[name];
            this.currentScene.onEnter();
        }
    }
    
    // 更新场景
    update(dt) {
        if (this.currentScene) {
            this.currentScene.update(dt);
        }
    }
    
    // 渲染场景
    render(ctx) {
        if (this.currentScene) {
            this.currentScene.render(ctx);
        }
    }
    
    // 获取当前场景
    getCurrentScene() {
        return this.currentScene;
    }
}

// 场景基类
class Scene {
    constructor(game) {
        this.game = game;
    }
    
    onEnter() {}
    
    onExit() {}
    
    update(dt) {}
    
    render(ctx) {}
    
    handleInput(key) {}
}

// 菜单场景
class MenuScene extends Scene {
    constructor(game) {
        super(game);
        this.menu = new Menu(game);
    }
    
    onEnter() {
        this.menu.showMainMenu();
    }
    
    update(dt) {
        // 菜单场景不需要更新游戏逻辑
    }
    
    render(ctx) {
        this.menu.render(ctx);
    }
    
    handleInput(key) {
        this.menu.handleInput(key);
    }
    
    getMenu() {
        return this.menu;
    }
}

// 游戏场景 - 支持多人模式
class GameScene extends Scene {
    constructor(game) {
        super(game);
        this.spawnTimer = 0;
        this.bossTimer = 0;
        this.difficulty = 1;
        this.waveNumber = 1;
        this.gameMode = 'classic';
        this.bossSpawned = false;
        
        // 闯关模式关卡数据
        this.levelData = [
            { waveCount: 5, bossType: 'mini' },
            { waveCount: 8, bossType: 'mid' },
            { waveCount: 10, bossType: 'final' }
        ];
        this.currentLevelIndex = 0;
    }
    
    onEnter() {
        const playerCount = this.game.playerCount;
        const centerY = this.game.height - 100;
        
        // 根据玩家数量创建玩家
        this.game.players = [];
        for (let i = 0; i < playerCount; i++) {
            let x, y;
            if (playerCount === 1) {
                x = this.game.width / 2;
                y = centerY;
            } else if (playerCount === 2) {
                // 双人模式：左右分布
                x = this.game.width / 2 + (i - 0.5) * 180;
                y = centerY;
            } else { // 3人
                // 三人模式：三等分分布
                x = this.game.width / 2 + (i - 1) * 200;
                y = centerY;
            }
            
            // 边界检查
            x = Math.max(60, Math.min(this.game.width - 60, x));
            
            this.game.players.push(new Player(x, y, i));
        }
        
        // 将玩家添加到实体列表
        this.game.entities = [...this.game.players];
        this.game.bullets = [];
        this.game.powerUps = [];
        this.game.particles = [];
        this.game.explosions = [];
        this.game.score = 0;
        this.game.level = 1;
        
        // 重置计时器
        this.spawnTimer = 0;
        this.bossTimer = 0;
        this.difficulty = 1;
        this.waveNumber = 1;
        this.bossSpawned = false;
        
        // 播放游戏开始音效
        audio.play('gameStart');
    }
    
    onExit() {
        // 清理游戏资源
        this.game.entities = [];
        this.game.bullets = [];
        this.game.powerUps = [];
        this.game.particles = [];
        this.game.explosions = [];
        this.game.players = [];
    }
    
    update(dt) {
        // 在 PLAYING、MULTI_PLAYING 和 BOSS_WARNING 状态下都更新游戏逻辑
        const validStates = [
            GAME_STATE.PLAYING, 
            GAME_STATE.MULTI_PLAYING, 
            GAME_STATE.BOSS_WARNING
        ];
        if (!validStates.includes(this.game.state)) return;
        
        // 更新所有玩家
        this.game.players.forEach(player => {
            player.update(dt);
        });
        
        // 更新实体（敌机等，排除玩家）
        this.game.entities.forEach(entity => {
            if (!(entity instanceof Player)) {
                entity.update(dt);
            }
        });
        
        // 更新子弹
        this.game.bullets.forEach(bullet => bullet.update(dt));
        
        // 更新道具
        this.game.powerUps.forEach(powerUp => powerUp.update(dt));
        
        // 更新爆炸
        this.game.explosions.forEach(explosion => explosion.update(dt));
        
        // 碰撞检测
        this.checkCollisions();
        
        // 清理过期对象
        this.cleanup();
        
        // 检查游戏结束条件（所有玩家都死亡）
        if (this.game.isAllPlayersDead()) {
            this.game.gameOver();
            return;
        }
        
        // 生成敌机
        this.spawnEnemy(dt);
        
        // 生成BOSS
        this.spawnBoss(dt);
        
        // 更新波次
        this.updateWave(dt);
    }
    
    render(ctx) {
        // 渲染由Game类负责
    }
    
    // 生成敌机
    spawnEnemy(dt) {
        this.spawnTimer += dt;
        
        // 根据游戏模式调整生成间隔
        let spawnInterval = Math.max(0.3, 2 - this.difficulty * 0.15);
        
        if (this.gameMode === 'endless' || this.gameMode === 'twoPlayer' || this.gameMode === 'threePlayer') {
            spawnInterval = Math.max(0.2, 1.5 - this.difficulty * 0.2);
        }
        
        if (this.spawnTimer >= spawnInterval) {
            this.spawnTimer = 0;
            
            // 检查是否有BOSS存在（BOSS战时不生成普通敌机）
            const hasBoss = this.game.entities.some(e => e instanceof Boss);
            if (hasBoss) return;
            
            this.createEnemy();
        }
    }
    
    // 创建敌机
    createEnemy() {
        const types = ['small', 'small', 'small', 'medium', 'medium', 'large', 'elite'];
        const weights = [0.5, 0.5, 0.5, 0.3, 0.3, 0.15, 0.05];
        
        // 根据难度调整权重
        const adjustedWeights = weights.map((w, i) => w * (1 + this.difficulty * 0.1 * i));
        
        // 随机选择类型
        const random = Math.random();
        let cumulative = 0;
        let selectedType = 'small';
        
        for (let i = 0; i < types.length; i++) {
            cumulative += adjustedWeights[i];
            if (random < cumulative) {
                selectedType = types[i];
                break;
            }
        }
        
        const x = Math.random() * (this.game.width - 60) + 30;
        this.game.addEnemy(new Enemy(x, -50, selectedType));
    }
    
    // 生成BOSS
    spawnBoss(dt) {
        this.bossTimer += dt;
        
        let bossInterval = 60; // 默认60秒
        
        switch(this.gameMode) {
            case 'classic':
                // 经典模式：难度越高，间隔越短
                bossInterval = Math.max(30, 90 - this.difficulty * 5);
                break;
            case 'level':
                // 闯关模式：根据关卡配置
                const level = this.levelData[this.currentLevelIndex];
                if (this.waveNumber >= level.waveCount && !this.bossSpawned) {
                    this.spawnBossByType(level.bossType);
                    this.bossSpawned = true;
                }
                return; // 提前返回，不使用计时器
            case 'endless':
            case 'twoPlayer':
            case 'threePlayer':
                // 无尽/多人模式：间隔递减
                bossInterval = Math.max(20, 45 - this.difficulty * 3);
                break;
        }
        
        if (this.bossTimer >= bossInterval) {
            this.bossTimer = 0;
            
            // 检查是否已有BOSS
            const hasBoss = this.game.entities.some(e => e instanceof Boss);
            if (!hasBoss) {
                // 根据难度选择BOSS类型
                let bossType = 'mini';
                if (this.difficulty > 5) bossType = 'mid';
                if (this.difficulty > 10) bossType = 'final';
                
                this.spawnBossByType(bossType);
            }
        }
    }
    
    // 根据类型生成BOSS
    spawnBossByType(type) {
        // 根据 BOSS 类型设置合适的初始位置
        const bossConfigs = {
            mini: { y: -100 },
            mid: { y: -120 },
            final: { y: -140 }
        };
        const config = bossConfigs[type] || { y: -100 };
        this.game.addBoss(new Boss(this.game.width / 2, config.y, type));
        this.bossSpawned = true;
    }
    
    // 更新波次
    updateWave(dt) {
        // 根据游戏模式更新波次
        if (this.gameMode === 'classic' || this.gameMode === 'endless' || 
            this.gameMode === 'twoPlayer' || this.gameMode === 'threePlayer') {
            // 每30秒增加一个波次
            if (Math.floor(this.bossTimer) % 30 === 0 && this.bossTimer > 0) {
                this.waveNumber++;
                this.game.level = this.waveNumber;
            }
            
            // 难度递增
            this.difficulty += dt * 0.1;
        }
    }
    
    // 碰撞检测
    checkCollisions() {
        // 玩家子弹与敌机碰撞
        this.game.bullets.forEach(bullet => {
            if (bullet.owner === 'player' && bullet.alive) {
                this.game.entities.forEach(entity => {
                    if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive) {
                        if (Collision.check(bullet, entity)) {
                            bullet.alive = false;
                            entity.takeDamage(bullet.damage);
                        }
                    }
                });
            }
        });
        
        // 敌机子弹与所有玩家碰撞
        this.game.bullets.forEach(bullet => {
            if (bullet.owner === 'enemy' && bullet.alive) {
                this.game.players.forEach(player => {
                    if (player.alive && Collision.check(bullet, player)) {
                        bullet.alive = false;
                        player.takeDamage(bullet.damage);
                    }
                });
            }
        });
        
        // 敌机与所有玩家碰撞
        this.game.entities.forEach(entity => {
            if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive) {
                this.game.players.forEach(player => {
                    if (player.alive && Collision.check(entity, player)) {
                        player.takeDamage(1);
                        // 敌机碰撞后也受到伤害
                        entity.takeDamage(1);
                    }
                });
            }
        });
        
        // 道具与所有玩家碰撞
        this.game.powerUps.forEach(powerUp => {
            if (powerUp.alive) {
                this.game.players.forEach(player => {
                    if (player.alive && Collision.check(powerUp, player)) {
                        powerUp.applyEffect(player);
                    }
                });
            }
        });
    }
    
    // 清理过期对象
    cleanup() {
        this.game.entities = this.game.entities.filter(e => {
            // 玩家不清理（由 players 数组单独管理）
            if (e instanceof Player) return true;
            return e.alive;
        });
        this.game.bullets = this.game.bullets.filter(b => b.alive);
        this.game.powerUps = this.game.powerUps.filter(p => p.alive);
        this.game.explosions = this.game.explosions.filter(e => e.alive);
        
        // 同步玩家到实体列表（确保玩家在实体列表中）
        this.game.players.forEach(p => {
            if (!this.game.entities.includes(p)) {
                this.game.entities.push(p);
            }
        });
        
        // 更新敌机列表
        this.game.enemies = this.game.entities.filter(e => e instanceof Enemy);
    }
    
    // 设置游戏模式
    setGameMode(mode) {
        this.gameMode = mode;
        this.currentLevelIndex = 0;
    }
    
    // 关卡完成处理
    onLevelComplete() {
        this.currentLevelIndex++;
        
        if (this.currentLevelIndex >= this.levelData.length) {
            // 所有关卡完成
            this.game.showVictory();
        } else {
            // 进入下一关
            this.waveNumber = 1;
            this.bossSpawned = false;
            this.difficulty += 2;
        }
    }
    
    // BOSS击败处理
    onBossDefeated() {
        if (this.gameMode === 'level') {
            this.onLevelComplete();
        } else {
            this.bossSpawned = false;
        }
    }
    
    handleInput(key) {
        // 游戏中的输入由Game类处理
    }
}