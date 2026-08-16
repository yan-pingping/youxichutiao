// 玩家类 - 支持多人模式
class Player extends Entity {
    constructor(x, y, playerIndex = 0) {
        super(x, y, 50, 50);
        this.playerIndex = playerIndex;
        this.maxHealth = GAME_CONFIG.PLAYER.INITIAL_HEALTH;
        this.health = this.maxHealth;
        this.energy = 0;
        this.maxEnergy = GAME_CONFIG.PLAYER.MAX_ENERGY;
        this.shieldActive = false;
        this.shieldTime = 0;
        this.fireRate = 0.15;
        this.lastFireTime = 0;
        this.invincible = false;
        this.invincibleTime = 0;
        this.damageMultiplier = 1;
        this.attackBoostTime = 0;
        
        // 移动速度
        this.moveSpeed = GAME_CONFIG.PLAYER.MOVE_SPEED;
        
        // 飞机款式（5种）
        this.shipStyles = ['fighter', 'bomber', 'scout', 'heavy', 'stealth'];
        this.currentStyleIndex = 0;
        this.currentStyle = this.shipStyles[this.currentStyleIndex];
        
        // 玩家颜色标识（用于区分多人）
        this.playerColors = ['#00ffff', '#ff8800', '#ff00ff']; // P1青, P2橙, P3紫
        this.color = this.playerColors[playerIndex] || '#00ffff';
        
        // 按键配置（P1: 方向键+WASD, P2: IJKL+U/O, P3: 8456+7/9）
        this.keyMappings = this.getKeyMappings();
        
        // 输入状态
        this.keys = {
            up: false,
            down: false,
            left: false,
            right: false
        };
        
        // 切换冷却
        this.styleSwitchCooldown = 0;
        
        // 玩家名称
        this.playerNames = ['P1', 'P2', 'P3'];
        this.name = this.playerNames[playerIndex] || 'P1';
    }
    
    // 获取按键映射
    getKeyMappings() {
        const mappings = {
            0: { // P1 - WASD移动, Q/E切换款式, Space必杀
                up: ['ArrowUp', 'KeyW'],
                down: ['ArrowDown', 'KeyS'],
                left: ['ArrowLeft', 'KeyA'],
                right: ['ArrowRight', 'KeyD'],
                switchLeft: ['KeyZ'],
                switchRight: ['KeyX'],
                ultimate: ['Space']
            },
            1: { // P2 - IJKL移动, U/O切换款式, H必杀
                up: ['KeyI'],
                down: ['KeyK'],
                left: ['KeyJ'],
                right: ['KeyL'],
                switchLeft: ['KeyU'],
                switchRight: ['KeyO'],
                ultimate: ['KeyH']
            },
            2: { // P3 - 数字键盘8456移动, 7/9切换款式, 0必杀
                up: ['Numpad8'],
                down: ['Numpad5'],
                left: ['Numpad4'],
                right: ['Numpad6'],
                switchLeft: ['Numpad7'],
                switchRight: ['Numpad9'],
                ultimate: ['Numpad0']
            }
        };
        return mappings[this.playerIndex] || mappings[0];
    }
    
    // 更新玩家
    update(dt) {
        // 处理移动输入
        this.handleMovement(dt);
        
        // 更新位置
        super.update(dt);
        
        // 边界限制
        this.x = Math.max(this.width/2, Math.min(game.width - this.width/2, this.x));
        this.y = Math.max(this.height/2, Math.min(game.height - this.height/2, this.y));
        
        // 无敌时间更新
        if (this.invincible) {
            this.invincibleTime -= dt;
            if (this.invincibleTime <= 0) {
                this.invincible = false;
            }
        }
        
        // 护盾时间更新
        if (this.shieldActive) {
            this.shieldTime -= dt;
            if (this.shieldTime <= 0) {
                this.shieldActive = false;
            }
        }
        
        // 攻击加成时间更新
        if (this.attackBoostTime > 0) {
            this.attackBoostTime -= dt;
            if (this.attackBoostTime <= 0) {
                this.damageMultiplier = 1;
            }
        }
        
        // 切换冷却更新
        if (this.styleSwitchCooldown > 0) {
            this.styleSwitchCooldown -= dt;
        }
        
        // 自动射击
        this.autoFire(dt);
    }
    
    // 处理移动
    handleMovement(dt) {
        this.vx = 0;
        this.vy = 0;
        
        const speed = this.getStyleSpeed();
        
        if (this.keys.up) this.vy -= speed;
        if (this.keys.down) this.vy += speed;
        if (this.keys.left) this.vx -= speed;
        if (this.keys.right) this.vx += speed;
        
        // 归一化对角移动速度
        if (this.vx !== 0 && this.vy !== 0) {
            const factor = 1 / Math.sqrt(2);
            this.vx *= factor;
            this.vy *= factor;
        }
    }
    
    // 获取当前款式的速度
    getStyleSpeed() {
        const speeds = {
            fighter: this.moveSpeed,
            bomber: this.moveSpeed * 0.7,
            scout: this.moveSpeed * 1.3,
            heavy: this.moveSpeed * 0.6,
            stealth: this.moveSpeed * 1.1
        };
        return speeds[this.currentStyle] || this.moveSpeed;
    }
    
    // 自动射击
    autoFire(dt) {
        this.lastFireTime += dt;
        const rate = this.getStyleFireRate();
        if (this.lastFireTime >= rate) {
            this.fire();
            this.lastFireTime = 0;
        }
    }
    
    // 获取当前款式的射速
    getStyleFireRate() {
        // 如果装备了武器库武器，使用武器射速
        const equippedId = game.equippedWeaponId;
        if (equippedId !== undefined && equippedId !== null) {
            const weapon = WEAPONS.find(w => w.id === equippedId);
            if (weapon) return weapon.fireRate;
        }

        const rates = {
            fighter: 0.15,
            bomber: 0.3,
            scout: 0.1,
            heavy: 0.4,
            stealth: 0.12
        };
        return rates[this.currentStyle] || 0.15;
    }
    
    // 发射子弹
    fire() {
        const bulletSpeed = GAME_CONFIG.BULLET.PLAYER_SPEED;
        const damage = this.damageMultiplier;

        // 检查是否装备了武器库中的武器
        const equippedId = game.equippedWeaponId;
        if (equippedId !== undefined && equippedId !== null) {
            const weapon = WEAPONS.find(w => w.id === equippedId);
            if (weapon) {
                this.fireWeaponBullet(weapon, bulletSpeed, damage);
                audio.play('shoot');
                return;
            }
        }
        
        switch(this.currentStyle) {
            case 'fighter': // 回旋镖子弹
                game.addBullet(new BoomerangBullet(this.x, this.y - this.height/2, 0, -bulletSpeed, 'player', damage));
                break;
            case 'bomber': // 炸弹子弹
                game.addBullet(new BombBullet(this.x, this.y - this.height/2, 0, -bulletSpeed * 0.8, 'player', damage));
                break;
            case 'scout': // 53子弹（散射弹）
                game.addBullet(new Bullet53(this.x - 10, this.y - this.height/2, -50, -bulletSpeed, 'player', damage));
                game.addBullet(new Bullet53(this.x + 10, this.y - this.height/2, 50, -bulletSpeed, 'player', damage));
                break;
            case 'heavy': // 书山子弹（大弹丸）
                game.addBullet(new BookMountainBullet(this.x, this.y - this.height/2, 0, -bulletSpeed * 0.6, 'player', damage));
                break;
            case 'stealth': // 针管子弹（快速穿透）
                game.addBullet(new SyringeBullet(this.x - 8, this.y - this.height/2, 0, -bulletSpeed * 1.5, 'player', damage));
                game.addBullet(new SyringeBullet(this.x + 8, this.y - this.height/2, 0, -bulletSpeed * 1.5, 'player', damage));
                break;
        }
        
        // 播放音效
        audio.play('shoot');
    }

    // 根据武器库武器发射子弹
    fireWeaponBullet(weapon, bulletSpeed, damage) {
        const dmg = damage * weapon.damage;
        const speed = bulletSpeed * (1 - weapon.fireRate * 0.5);
        
        switch(weapon.bullet) {
            case 'boomerang':
                game.addBullet(new BoomerangBullet(this.x, this.y - this.height/2, 0, -speed, 'player', dmg));
                break;
            case 'bomb':
                game.addBullet(new BombBullet(this.x, this.y - this.height/2, 0, -speed * 0.8, 'player', dmg));
                break;
            case 'scatter':
                for (let i = -1; i <= 1; i++) {
                    game.addBullet(new Bullet53(this.x + i * 12, this.y - this.height/2, i * 50, -speed, 'player', dmg));
                }
                break;
            case 'bookMountain':
                game.addBullet(new BookMountainBullet(this.x, this.y - this.height/2, 0, -speed * 0.6, 'player', dmg));
                break;
            case 'syringe':
                game.addBullet(new SyringeBullet(this.x - 8, this.y - this.height/2, 0, -speed * 1.5, 'player', dmg));
                game.addBullet(new SyringeBullet(this.x + 8, this.y - this.height/2, 0, -speed * 1.5, 'player', dmg));
                break;
            case 'laser':
                game.addBullet(new LaserBullet(this.x, this.y - this.height/2, 0, -speed * 1.3, 'player', dmg));
                break;
            case 'missile':
                game.addBullet(new MissileBullet(this.x, this.y - this.height/2, 0, -speed * 0.7, 'player', dmg));
                break;
            case 'plasma':
                game.addBullet(new PlasmaBullet(this.x, this.y - this.height/2, 0, -speed * 0.9, 'player', dmg));
                break;
            case 'split':
                game.addBullet(new SplitBullet(this.x, this.y - this.height/2, 0, -speed, 'player', dmg));
                break;
            case 'chain':
                game.addBullet(new ChainBullet(this.x, this.y - this.height/2, 0, -speed * 1.1, 'player', dmg));
                break;
            case 'blackHole':
                game.addBullet(new BlackHoleBullet(this.x, this.y - this.height/2, 0, -speed * 0.5, 'player', dmg));
                break;
            case 'ice':
                game.addBullet(new IceBullet(this.x, this.y - this.height/2, 0, -speed * 0.9, 'player', dmg));
                break;
            case 'fire':
                game.addBullet(new FireBullet(this.x, this.y - this.height/2, 0, -speed, 'player', dmg));
                break;
            case 'sonic':
                for (let i = -2; i <= 2; i++) {
                    game.addBullet(new SonicBullet(this.x, this.y - this.height/2, i * 30, -speed * 0.8, 'player', dmg));
                }
                break;
            case 'quantum':
                game.addBullet(new QuantumBullet(this.x, this.y - this.height/2, (Math.random()-0.5)*100, -speed * 1.2, 'player', dmg));
                break;
            case 'venom':
                game.addBullet(new VenomBullet(this.x, this.y - this.height/2, 0, -speed * 1.1, 'player', dmg));
                break;
            case 'railgun':
                game.addBullet(new RailgunBullet(this.x, this.y - this.height/2, 0, -speed * 2, 'player', dmg));
                break;
            case 'antimatter':
                game.addBullet(new AntimatterBullet(this.x, this.y - this.height/2, 0, -speed * 0.6, 'player', dmg));
                break;
            case 'star':
                for (let i = -2; i <= 2; i++) {
                    game.addBullet(new StarBullet(this.x + i * 15, this.y - this.height/2, i * 40, -speed * 0.9, 'player', dmg));
                }
                break;
            case 'doomsday':
                game.addBullet(new DoomsdayBullet(this.x, this.y - this.height/2, 0, -speed * 0.4, 'player', dmg));
                break;
        }
    }
    
    // 切换飞机款式
    switchStyle(direction) {
        if (this.styleSwitchCooldown > 0) return;
        
        if (direction === 'left') {
            this.currentStyleIndex = (this.currentStyleIndex - 1 + this.shipStyles.length) % this.shipStyles.length;
        } else {
            this.currentStyleIndex = (this.currentStyleIndex + 1) % this.shipStyles.length;
        }
        
        this.currentStyle = this.shipStyles[this.currentStyleIndex];
        this.styleSwitchCooldown = 0.5;
        
        audio.play('powerUp');
    }
    
    // 使用必杀技
    useUltimate() {
        if (this.energy >= this.maxEnergy) {
            game.triggerUltimate();
            this.energy = 0;
            audio.play('ultimate');
        }
    }
    
    // 增加能量
    addEnergy(amount) {
        this.energy = Math.min(this.maxEnergy, this.energy + amount);
    }
    
    // 受到伤害
    takeDamage(amount) {
        if (this.invincible || this.shieldActive) return;
        
        super.takeDamage(amount);
        this.invincible = true;
        this.invincibleTime = GAME_CONFIG.PLAYER.INVINCIBLE_TIME;
        
        audio.play('damage');
    }
    
    // 渲染玩家
    render(ctx) {
        // 如果玩家已死亡则不渲染
        if (!this.alive) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // 无敌闪烁效果
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        // 绘制护盾
        if (this.shieldActive) {
            const shieldRadius = this.width/2 + 12;
            const gradient = ctx.createRadialGradient(0, 0, this.width/2, 0, 0, shieldRadius);
            gradient.addColorStop(0, 'rgba(0, 255, 255, 0)');
            gradient.addColorStop(0.8, 'rgba(0, 255, 255, 0.3)');
            gradient.addColorStop(1, 'rgba(0, 255, 255, 0.8)');
            
            ctx.beginPath();
            ctx.arc(0, 0, shieldRadius, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
            
            ctx.strokeStyle = 'rgba(0, 255, 255, 0.8)';
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        
        // 根据款式绘制飞机
        switch(this.currentStyle) {
            case 'fighter':
                this.drawFighter(ctx);
                break;
            case 'bomber':
                this.drawBomber(ctx);
                break;
            case 'scout':
                this.drawScout(ctx);
                break;
            case 'heavy':
                this.drawHeavy(ctx);
                break;
            case 'stealth':
                this.drawStealth(ctx);
                break;
        }
        
        ctx.restore();
        
        // 绘制玩家标识
        this.drawPlayerIndicator(ctx);
        
        // 绘制能量条
        this.drawEnergyBar(ctx);
        
        // 绘制当前款式名称
        this.drawStyleName(ctx);
    }
    
    // 绘制玩家标识
    drawPlayerIndicator(ctx) {
        // 玩家编号圆圈
        const circleY = this.y - this.height / 2 - 12;
        
        ctx.beginPath();
        ctx.arc(this.x, circleY, 12, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 玩家编号文字
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.name, this.x, circleY);
        
        // 血量条（在圆圈下方）
        const hpBarWidth = 40;
        const hpBarHeight = 4;
        const hpBarX = this.x - hpBarWidth / 2;
        const hpBarY = circleY + 16;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(hpBarX - 1, hpBarY - 1, hpBarWidth + 2, hpBarHeight + 2);
        
        ctx.fillStyle = '#333333';
        ctx.fillRect(hpBarX, hpBarY, hpBarWidth, hpBarHeight);
        
        // 血量颜色
        const hpRatio = this.health / this.maxHealth;
        const hpGradient = ctx.createLinearGradient(hpBarX, hpBarY, hpBarX + hpBarWidth, hpBarY);
        if (hpRatio > 0.5) {
            hpGradient.addColorStop(0, '#44ff44');
            hpGradient.addColorStop(1, '#88ff88');
        } else if (hpRatio > 0.25) {
            hpGradient.addColorStop(0, '#ffaa00');
            hpGradient.addColorStop(1, '#ffcc00');
        } else {
            hpGradient.addColorStop(0, '#ff4444');
            hpGradient.addColorStop(1, '#ff8888');
        }
        
        ctx.fillStyle = hpGradient;
        ctx.fillRect(hpBarX, hpBarY, hpBarWidth * hpRatio, hpBarHeight);
    }
    
    // 绘制战斗机（红色）
    drawFighter(ctx) {
        const gradient = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        gradient.addColorStop(0, '#ff4444');
        gradient.addColorStop(0.5, '#aa2222');
        gradient.addColorStop(1, '#661111');
        
        ctx.fillStyle = gradient;
        
        // 三角形机身
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(-this.width/2, this.height/2);
        ctx.lineTo(-this.width/4, this.height/3);
        ctx.lineTo(this.width/4, this.height/3);
        ctx.lineTo(this.width/2, this.height/2);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.stroke();
        
        // 引擎火焰
        const flameGradient = ctx.createLinearGradient(0, this.height/3, 0, this.height/2 + 20);
        flameGradient.addColorStop(0, '#ffffff');
        flameGradient.addColorStop(0.3, '#ff6600');
        flameGradient.addColorStop(0.7, '#ff4444');
        flameGradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        ctx.fillStyle = flameGradient;
        ctx.beginPath();
        ctx.moveTo(-6, this.height/3);
        ctx.lineTo(0, this.height/2 + 15 + Math.random() * 10);
        ctx.lineTo(6, this.height/3);
        ctx.closePath();
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
    
    // 绘制轰炸机（蓝色）
    drawBomber(ctx) {
        const gradient = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        gradient.addColorStop(0, '#4444ff');
        gradient.addColorStop(0.5, '#2222aa');
        gradient.addColorStop(1, '#111166');
        
        ctx.fillStyle = gradient;
        
        // 宽机身
        ctx.beginPath();
        ctx.moveTo(-this.width/2, -this.height/4);
        ctx.lineTo(-this.width/2, this.height/2);
        ctx.lineTo(0, this.height/2 + 8);
        ctx.lineTo(this.width/2, this.height/2);
        ctx.lineTo(this.width/2, -this.height/4);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.stroke();
        
        // 双引擎火焰
        const flameGradient = ctx.createLinearGradient(0, this.height/2, 0, this.height/2 + 25);
        flameGradient.addColorStop(0, '#ffffff');
        flameGradient.addColorStop(0.3, '#4488ff');
        flameGradient.addColorStop(0.7, '#4444ff');
        flameGradient.addColorStop(1, 'rgba(0, 0, 255, 0)');
        
        ctx.fillStyle = flameGradient;
        
        // 左引擎
        ctx.beginPath();
        ctx.moveTo(-15, this.height/2);
        ctx.lineTo(-10, this.height/2 + 20 + Math.random() * 10);
        ctx.lineTo(-5, this.height/2);
        ctx.closePath();
        ctx.fill();
        
        // 右引擎
        ctx.beginPath();
        ctx.moveTo(15, this.height/2);
        ctx.lineTo(10, this.height/2 + 20 + Math.random() * 10);
        ctx.lineTo(5, this.height/2);
        ctx.closePath();
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
    
    // 绘制侦察机（绿色）
    drawScout(ctx) {
        const gradient = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        gradient.addColorStop(0, '#44ff44');
        gradient.addColorStop(0.5, '#22aa22');
        gradient.addColorStop(1, '#116611');
        
        ctx.fillStyle = gradient;
        
        // 纤细机身
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(-this.width/4, this.height/2);
        ctx.lineTo(0, this.height/3);
        ctx.lineTo(this.width/4, this.height/2);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.stroke();
        
        // 双翼
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(-this.width/2, -5);
        ctx.lineTo(-this.width/4, 5);
        ctx.lineTo(-this.width/3, 0);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.width/2, -5);
        ctx.lineTo(this.width/4, 5);
        ctx.lineTo(this.width/3, 0);
        ctx.closePath();
        ctx.fill();
        
        // 引擎火焰
        const flameGradient = ctx.createLinearGradient(0, this.height/3, 0, this.height/2 + 15);
        flameGradient.addColorStop(0, '#ffffff');
        flameGradient.addColorStop(0.3, '#44ff44');
        flameGradient.addColorStop(0.7, '#22aa22');
        flameGradient.addColorStop(1, 'rgba(0, 255, 0, 0)');
        
        ctx.fillStyle = flameGradient;
        ctx.beginPath();
        ctx.moveTo(-4, this.height/3);
        ctx.lineTo(0, this.height/2 + 10 + Math.random() * 8);
        ctx.lineTo(4, this.height/3);
        ctx.closePath();
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
    
    // 绘制重型机（橙色）
    drawHeavy(ctx) {
        const gradient = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        gradient.addColorStop(0, '#ffaa00');
        gradient.addColorStop(0.5, '#aa6600');
        gradient.addColorStop(1, '#663300');
        
        ctx.fillStyle = gradient;
        
        // 厚重机身
        ctx.beginPath();
        ctx.moveTo(-this.width/2, -this.height/3);
        ctx.lineTo(-this.width/2, this.height/2);
        ctx.lineTo(-this.width/4, this.height/2 + 10);
        ctx.lineTo(this.width/4, this.height/2 + 10);
        ctx.lineTo(this.width/2, this.height/2);
        ctx.lineTo(this.width/2, -this.height/3);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 3;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.stroke();
        
        // 装甲板
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(-this.width/2 + 8, -5, 8, 30);
        ctx.fillRect(this.width/2 - 16, -5, 8, 30);
        
        // 三引擎火焰
        const flameGradient = ctx.createLinearGradient(0, this.height/2 + 5, 0, this.height/2 + 30);
        flameGradient.addColorStop(0, '#ffffff');
        flameGradient.addColorStop(0.3, '#ffaa00');
        flameGradient.addColorStop(0.7, '#ff6600');
        flameGradient.addColorStop(1, 'rgba(255, 100, 0, 0)');
        
        ctx.fillStyle = flameGradient;
        
        // 左引擎
        ctx.beginPath();
        ctx.moveTo(-18, this.height/2 + 5);
        ctx.lineTo(-12, this.height/2 + 25 + Math.random() * 10);
        ctx.lineTo(-6, this.height/2 + 5);
        ctx.closePath();
        ctx.fill();
        
        // 中引擎
        ctx.beginPath();
        ctx.moveTo(-6, this.height/2 + 5);
        ctx.lineTo(0, this.height/2 + 30 + Math.random() * 15);
        ctx.lineTo(6, this.height/2 + 5);
        ctx.closePath();
        ctx.fill();
        
        // 右引擎
        ctx.beginPath();
        ctx.moveTo(18, this.height/2 + 5);
        ctx.lineTo(12, this.height/2 + 25 + Math.random() * 10);
        ctx.lineTo(6, this.height/2 + 5);
        ctx.closePath();
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
    
    // 绘制隐形机（紫色）
    drawStealth(ctx) {
        const gradient = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        gradient.addColorStop(0, '#aa44ff');
        gradient.addColorStop(0.5, '#6622aa');
        gradient.addColorStop(1, '#331166');
        
        ctx.fillStyle = gradient;
        
        // 流线型机身
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.quadraticCurveTo(-this.width/2, 0, -this.width/3, this.height/2);
        ctx.lineTo(-this.width/6, this.height/3);
        ctx.lineTo(this.width/6, this.height/3);
        ctx.lineTo(this.width/3, this.height/2);
        ctx.quadraticCurveTo(this.width/2, 0, 0, -this.height/2);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.stroke();
        
        // 隐形效果
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(-this.width/2, 0);
        ctx.lineTo(0, this.height/4);
        ctx.lineTo(this.width/2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        
        // 引擎火焰（微弱）
        const flameGradient = ctx.createLinearGradient(0, this.height/3, 0, this.height/2 + 15);
        flameGradient.addColorStop(0, '#ffffff');
        flameGradient.addColorStop(0.3, '#aa44ff');
        flameGradient.addColorStop(0.7, '#6622aa');
        flameGradient.addColorStop(1, 'rgba(100, 0, 255, 0)');
        
        ctx.fillStyle = flameGradient;
        ctx.beginPath();
        ctx.moveTo(-5, this.height/3);
        ctx.lineTo(0, this.height/2 + 8 + Math.random() * 5);
        ctx.lineTo(5, this.height/3);
        ctx.closePath();
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
    
    // 绘制能量条
    drawEnergyBar(ctx) {
        const barWidth = 70;
        const barHeight = 6;
        const barX = this.x - barWidth / 2;
        const barY = this.y + this.height / 2 + 15;
        
        // 背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // 能量填充
        const energyGradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
        energyGradient.addColorStop(0, '#ffff00');
        energyGradient.addColorStop(0.5, '#ff8800');
        energyGradient.addColorStop(1, '#ff4400');
        
        ctx.fillStyle = energyGradient;
        ctx.fillRect(barX, barY, barWidth * (this.energy / this.maxEnergy), barHeight);
        
        // 边框
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        // 能量满时的发光效果
        if (this.energy >= this.maxEnergy) {
            ctx.shadowColor = '#ffff00';
            ctx.shadowBlur = 10;
            ctx.fillRect(barX, barY, barWidth, barHeight);
            ctx.shadowBlur = 0;
        }
    }
    
    // 绘制当前款式名称
    drawStyleName(ctx) {
        const styleNames = {
            fighter: '战机',
            bomber: '轰炸机',
            scout: '侦察机',
            heavy: '重型机',
            stealth: '隐形机'
        };
        
        ctx.fillStyle = this.color;
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(styleNames[this.currentStyle], this.x, this.y + this.height / 2 + 35);
    }
    
    // 设置移动输入
    setKey(key, value) {
        // 检查是否属于该玩家的按键映射
        if (this.keyMappings.up.includes(key)) {
            this.keys.up = value;
        } else if (this.keyMappings.down.includes(key)) {
            this.keys.down = value;
        } else if (this.keyMappings.left.includes(key)) {
            this.keys.left = value;
        } else if (this.keyMappings.right.includes(key)) {
            this.keys.right = value;
        }
    }
    
    // 检查是否为切换款式按键
    isSwitchKey(key) {
        return this.keyMappings.switchLeft.includes(key) || this.keyMappings.switchRight.includes(key);
    }
    
    // 检查是否为必杀技按键
    isUltimateKey(key) {
        return this.keyMappings.ultimate.includes(key);
    }
    
    // 获取切换方向
    getSwitchDirection(key) {
        if (this.keyMappings.switchLeft.includes(key)) return 'left';
        if (this.keyMappings.switchRight.includes(key)) return 'right';
        return null;
    }
    
    // 设置位置（鼠标控制）
    setPosition(x, y) {
        this.x = Math.max(this.width/2, Math.min(game.width - this.width/2, x));
        this.y = Math.max(this.height/2, Math.min(game.height - this.height/2, y));
    }
}