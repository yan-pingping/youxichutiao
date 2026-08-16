// 游戏核心类 - 支持多人模式
class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.running = false;
        this.paused = false;
        this.score = 0;
        this.level = 1;
        this.state = GAME_STATE.MENU;
        
        // 游戏对象列表
        this.entities = [];
        this.bullets = [];
        this.powerUps = [];
        this.explosions = [];
        this.enemies = [];
        this.players = []; // 多人模式：玩家数组
        
        // 当前玩家数量（1人默认）
        this.playerCount = 1;
        
        // 最后游戏模式（用于重新开始）
        this.lastGameMode = 'classic';
        
        // 场景管理
        this.sceneManager = new SceneManager();
        this.menuScene = new MenuScene(this);
        this.gameScene = new GameScene(this);
        
        this.sceneManager.addScene('menu', this.menuScene);
        this.sceneManager.addScene('game', this.gameScene);
        
        // HUD
        this.hud = new HUD(this);
        
        // 星星背景
        this.starField = new StarField(this.width, this.height);
        
        // 输入状态
        this.keys = {};
        this.mouseX = 0;
        this.mouseY = 0;
        this.mouseDown = false;
        
        // 计时器
        this.lastTime = 0;
        this.deltaTime = 0;
        
        // 绑定事件
        this.bindEvents();

        // 武器系统
        this.playerPoints = this.loadWeaponData().points || 0;
        this.unlockedWeapons = this.loadWeaponData().unlocked || [0, 1, 2, 3, 4]; // 前5个免费解锁
        this.equippedWeaponId = this.loadWeaponData().equipped || 0;
    }
    
    // 获取主玩家（兼容旧代码）
    get player() {
        return this.players[0] || null;
    }
    
    // 设置玩家数量
    setPlayerCount(count) {
        this.playerCount = Math.max(1, Math.min(3, count));
    }
    
    // 开始游戏
    start() {
        this.running = true;
        this.lastTime = performance.now();
        this.sceneManager.switchScene('menu');
        this.loop();
    }
    
    // 游戏主循环
    loop(currentTime = performance.now()) {
        if (!this.running) return;
        
        this.deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        this.update(this.deltaTime);
        this.render();
        
        requestAnimationFrame(this.loop.bind(this));
    }
    
    // 更新游戏
    update(dt) {
        // 限制deltaTime避免长时间暂停后的跳跃
        dt = Math.min(dt, 0.1);
        
        // 更新星星背景
        this.starField.update(dt);
        
        // 更新场景
        this.sceneManager.update(dt);
        
        // 更新HUD
        this.hud.update();
    }
    
    // 渲染游戏
    render() {
        // 清空画布
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // 绘制星星背景
        this.starField.render(this.ctx);
        
        // 渲染场景
        this.sceneManager.render(this.ctx);
        
        // 根据游戏状态渲染额外内容
        switch(this.state) {
            case GAME_STATE.PLAYING:
            case GAME_STATE.MULTI_PLAYING:
                this.renderGameEntities();
                break;
            case GAME_STATE.PAUSED:
            case GAME_STATE.MULTI_PAUSED:
                this.renderGameEntities();
                this.hud.renderPause(this.ctx);
                break;
            case GAME_STATE.GAME_OVER:
                this.renderGameEntities();
                this.hud.renderGameOver(this.ctx);
                break;
            case GAME_STATE.BOSS_WARNING:
                this.renderGameEntities();
                this.hud.renderBossWarning(this.ctx);
                break;
        }
    }
    
    // 渲染游戏实体
    renderGameEntities() {
        // 渲染道具
        this.powerUps.forEach(powerUp => powerUp.render(this.ctx));
        
        // 渲染子弹
        this.bullets.forEach(bullet => bullet.render(this.ctx));
        
        // 渲染实体（玩家和敌机）
        this.entities.forEach(entity => entity.render(this.ctx));
        
        // 渲染爆炸
        this.explosions.forEach(explosion => explosion.render(this.ctx));
        
        // 渲染HUD
        this.hud.render(this.ctx);
    }
    
    // 开始游戏（指定模式）
    startGame(mode) {
        this.gameScene.setGameMode(mode);
        
        // 根据模式设置玩家数量
        if (mode === 'twoPlayer') {
            this.playerCount = 2;
        } else if (mode === 'threePlayer') {
            this.playerCount = 3;
        } else {
            this.playerCount = 1;
        }
        
        this.sceneManager.switchScene('game');
        
        // 设置游戏状态
        if (this.playerCount > 1) {
            this.state = GAME_STATE.MULTI_PLAYING;
        } else {
            this.state = GAME_STATE.PLAYING;
        }
    }
    
    // 暂停游戏
    // 替换为以下代码
pause() {
    const canPause = this.state === GAME_STATE.PLAYING ||
                     this.state === GAME_STATE.MULTI_PLAYING ||
                     this.state === GAME_STATE.BOSS_WARNING;
    if (canPause) {
        this.state = this.playerCount > 1 ? GAME_STATE.MULTI_PAUSED : GAME_STATE.PAUSED;
        this.paused = true;
    }
}

resume() {
    const canResume = this.state === GAME_STATE.PAUSED || this.state === GAME_STATE.MULTI_PAUSED;
    if (canResume) {
        this.state = this.playerCount > 1 ? GAME_STATE.MULTI_PLAYING : GAME_STATE.PLAYING;
        this.paused = false;
    }
}
    
    // 游戏结束
    gameOver() {
        this.state = GAME_STATE.GAME_OVER;
        
        // 保存分数
        this.menuScene.getMenu().saveScore(this.score);
        
        // 保存当前游戏模式以便重新开始
        this.lastGameMode = this.gameScene.gameMode || 'classic';
        
        audio.play('gameOver');
    }
    
    // 检查所有玩家是否都死亡
    isAllPlayersDead() {
        return this.players.length > 0 && this.players.every(p => !p.alive);
    }
    
    // 检查是否有存活玩家
    hasAlivePlayer() {
        return this.players.some(p => p.alive);
    }
    
    // 返回主菜单
    returnToMenu() {
        this.state = GAME_STATE.MENU;
        this.sceneManager.switchScene('menu');
        this.running = true;
        this.lastTime = performance.now();
        this.loop();
    }
    
    // 添加敌机
    addEnemy(enemy) {
        this.entities.push(enemy);
        this.enemies.push(enemy);
    }
    
    // 添加BOSS
    addBoss(boss) {
        this.entities.push(boss);
        this.showBossWarning();
    }
    
    // 添加子弹
    addBullet(bullet) {
        if (this.bullets.length < GAME_CONFIG.BULLET.MAX_COUNT) {
            this.bullets.push(bullet);
        }
    }
    
    // 添加道具
    addPowerUp(powerUp) {
        this.powerUps.push(powerUp);
    }
    
    // 添加爆炸
    addExplosion(x, y, size = 'small') {
        this.explosions.push(new Explosion(x, y, size));
    }
    
    // 加分（游戏分数）
    addScore(amount) {
        this.score += amount;
    }

    // 增加武器积分
    addPoints(amount) {
        this.playerPoints = (this.playerPoints || 0) + amount;
        this.saveWeaponData();
    }

    // 检查武器是否解锁
    isWeaponUnlocked(weaponId) {
        return this.unlockedWeapons.includes(weaponId);
    }

    // 解锁武器
    unlockWeapon(weaponId) {
        if (!this.unlockedWeapons.includes(weaponId)) {
            this.unlockedWeapons.push(weaponId);
        }
    }

    // 装备武器
    equipWeapon(weaponId) {
        this.equippedWeaponId = weaponId;
        this.saveWeaponData();
    }

    // 保存武器数据
    saveWeaponData() {
        try {
            const data = {
                points: this.playerPoints,
                unlocked: this.unlockedWeapons,
                equipped: this.equippedWeaponId
            };
            localStorage.setItem('starFighterWeapons', JSON.stringify(data));
        } catch (e) {
            console.warn('无法保存武器数据');
        }
    }

    // 加载武器数据
    loadWeaponData() {
        try {
            const data = localStorage.getItem('starFighterWeapons');
            return data ? JSON.parse(data) : {};
        } catch (e) {
            return {};
        }
    }

    // 触发必杀技
    triggerUltimate() {
        // 全屏清屏效果
        this.bullets = this.bullets.filter(b => b.owner === 'player');
        
        // 对所有敌人造成伤害
        this.entities.forEach(entity => {
            if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive) {
                entity.takeDamage(20);
            }
        });
        
        // 生成全屏粒子效果
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * this.width;
            const y = Math.random() * this.height;
            const particle = new Particle(x, y, '#00ffff', 4, 100, 0.5);
            this.explosions.push(new Explosion(x, y, 'small'));
        }
        
        // 闪烁屏幕
        this.flashScreen();
    }
    
    // 屏幕闪烁效果
    flashScreen() {
        let flashCount = 0;
        const flashInterval = setInterval(() => {
            flashCount++;
            if (flashCount > 5) {
                clearInterval(flashInterval);
            }
        }, 100);
    }
    
    // 显示BOSS警告
    showBossWarning() {
        this.state = GAME_STATE.BOSS_WARNING;
    }
    
    // 隐藏BOSS警告
    hideBossWarning() {
        if (this.state === GAME_STATE.BOSS_WARNING) {
            this.state = this.playerCount > 1 ? GAME_STATE.MULTI_PLAYING : GAME_STATE.PLAYING;
        }
    }
    
    // BOSS击败处理
    onBossDefeated() {
        this.gameScene.onBossDefeated();
    }
    
    // 绑定事件
    bindEvents() {
        // 键盘事件
        window.addEventListener('keydown', this.handleKeyDown.bind(this));
        window.addEventListener('keyup', this.handleKeyUp.bind(this));
        
        // 鼠标事件
        this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
        this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
        this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
        
        // 触摸事件
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
        this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
    }
    
    // 处理键盘按下
    handleKeyDown(e) {
        this.keys[e.code] = true;
        
        // 游戏中的输入
        const isPlaying = this.state === GAME_STATE.PLAYING || 
                         this.state === GAME_STATE.MULTI_PLAYING ||
                         this.state === GAME_STATE.BOSS_WARNING;
        
        if (isPlaying) {
            // 遍历所有玩家处理输入
            this.players.forEach(player => {
                if (!player.alive) return;
                
                player.setKey(e.code, true);
                
                // 切换款式
                if (player.isSwitchKey(e.code)) {
                    const direction = player.getSwitchDirection(e.code);
                    if (direction) {
                        player.switchStyle(direction);
                    }
                }
                
                // 必杀技
                if (player.isUltimateKey(e.code)) {
                    player.useUltimate();
                }
            });
            
            // 暂停
            if (e.code === 'KeyP' || e.code === 'Escape') {
                this.pause();
            }
        }
        
        // 暂停时的输入
        if (this.state === GAME_STATE.PAUSED || this.state === GAME_STATE.MULTI_PAUSED) {
            if (e.code === 'KeyP' || e.code === 'Escape') {
                this.resume();
            }
            
            if (e.code === 'KeyQ') {
                this.returnToMenu();
            }
        }
        
        // 游戏结束时的输入
        if (this.state === GAME_STATE.GAME_OVER) {
            if (e.code === 'Enter') {
                // 重新开始当前模式
                const mode = this.lastGameMode || 'classic';
                this.startGame(mode);
            }
            
            if (e.code === 'KeyQ') {
                this.returnToMenu();
            }
        }
        
        // 菜单输入
        if (this.state === GAME_STATE.MENU) {
            this.menuScene.handleInput(e.code);
        }
        
        // 阻止空格键滚动页面
        if (e.code === 'Space') {
            e.preventDefault();
        }
    }
    
    // 处理键盘释放
    handleKeyUp(e) {
        this.keys[e.code] = false;
        
        // 遍历所有玩家
        this.players.forEach(player => {
            player.setKey(e.code, false);
        });
    }
    
    // 处理鼠标移动
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = e.clientX - rect.left;
        this.mouseY = e.clientY - rect.top;
        
        // 鼠标控制玩家位置（仅在单人模式下）
        if ((this.state === GAME_STATE.PLAYING || this.state === GAME_STATE.BOSS_WARNING) && this.players.length > 0) {
            const p1 = this.players[0];
            if (p1 && p1.alive) {
                p1.setPosition(this.mouseX, this.mouseY);
            }
        }
    }
    
    // 处理鼠标按下
    handleMouseDown(e) {
        this.mouseDown = true;
        
        // 右键使用必杀技（仅单人模式）
        if (e.button === 2 && this.state === GAME_STATE.PLAYING && this.players.length > 0) {
            const p1 = this.players[0];
            if (p1) {
                p1.useUltimate();
            }
        }
    }
    
    // 处理鼠标释放
    handleMouseUp(e) {
        this.mouseDown = false;
    }
    
    // 处理触摸移动
    handleTouchMove(e) {
        e.preventDefault();
        
        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        this.mouseX = touch.clientX - rect.left;
        this.mouseY = touch.clientY - rect.top;
        
        // 触摸控制玩家位置（仅在单人模式下）
        if ((this.state === GAME_STATE.PLAYING || this.state === GAME_STATE.BOSS_WARNING) && this.players.length > 0) {
            const p1 = this.players[0];
            if (p1 && p1.alive) {
                p1.setPosition(this.mouseX, this.mouseY);
            }
        }
    }
    
    // 处理触摸开始
    handleTouchStart(e) {
        e.preventDefault();
        this.mouseDown = true;
    }
    
    // 处理触摸结束
    handleTouchEnd(e) {
        e.preventDefault();
        this.mouseDown = false;
    }
    
    // 销毁游戏
    destroy() {
        this.running = false;
        window.removeEventListener('keydown', this.handleKeyDown);
        window.removeEventListener('keyup', this.handleKeyUp);
    }
}