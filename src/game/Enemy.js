// 敌机类
class Enemy extends Entity {
    constructor(x, y, type) {
        const configs = {
            small: { width: 30, height: 30, health: 1, speed: 150, score: 100, color: '#ff4444' },
            medium: { width: 45, height: 45, health: 3, speed: 100, score: 300, color: '#ff6644' },
            large: { width: 60, height: 60, health: 6, speed: 70, score: 500, color: '#ff8844' },
            elite: { width: 50, height: 50, health: 10, speed: 120, score: 1000, color: '#aa44ff' }
        };
        
        const config = configs[type];
        super(x, y, config.width, config.height);
        this.type = type;
        this.health = config.health;
        this.maxHealth = config.health;
        this.speed = config.speed;
        this.scoreValue = config.score;
        this.color = config.color;
        this.fireRate = type === 'large' || type === 'elite' ? 2 : 0;
        this.lastFireTime = 0;
        this.movementPattern = this.getRandomPattern();
        this.patternTimer = 0;
        this.originalX = x;
    }
    
    // 获取随机移动模式
    getRandomPattern() {
        const patterns = ['straight', 'zigzag', 'wave', 'track'];
        // 根据类型限制移动模式
        if (this.type === 'small') {
            return patterns[Math.floor(Math.random() * 2)]; // 只使用直线和蛇形
        }
        return patterns[Math.floor(Math.random() * patterns.length)];
    }
    
    // 更新敌机
    update(dt) {
        // 移动模式
        switch(this.movementPattern) {
            case 'straight':
                this.vy = this.speed;
                this.vx = 0;
                break;
            case 'zigzag':
                this.vy = this.speed * 0.8;
                this.patternTimer += dt;
                this.vx = Math.sin(this.patternTimer * 4) * 60;
                break;
            case 'wave':
                this.vy = this.speed * 0.6;
                this.patternTimer += dt;
                this.vx = Math.sin(this.patternTimer * 2.5) * 100;
                break;
            case 'track':
                this.vy = this.speed * 0.5;
                if (game.player) {
                    const dx = game.player.x - this.x;
                    this.vx = dx * 0.02 * this.speed;
                }
                break;
        }
        
        // 更新位置
        super.update(dt);
        
        // 边界限制
        this.x = Math.max(this.width/2, Math.min(game.width - this.width/2, this.x));
        
        // 射击（大型和精英敌机）
        if (this.fireRate > 0 && game.player) {
            this.lastFireTime += dt;
            if (this.lastFireTime >= this.fireRate) {
                this.fire();
                this.lastFireTime = 0;
            }
        }
        
        // 移除屏幕外的敌机
        if (this.y > game.height + this.height) {
            this.alive = false;
        }
    }
    
    // 射击
    fire() {
        if (!game.player) return;
        
        const bulletSpeed = GAME_CONFIG.BULLET.ENEMY_SPEED;
        game.addBullet(new Bullet(this.x, this.y + this.height/2, 0, bulletSpeed, 'enemy', 1));
        audio.play('enemyShoot');
    }
    
    // 死亡处理
    onDeath() {
        // 加分
        game.addScore(this.scoreValue);
        
        // 增加武器积分（每击落一架敌机5积分）
        game.addPoints(GAME_CONFIG.POINTS_PER_KILL);
        
        // 增加能量
        if (game.player) {
            game.player.addEnergy(GAME_CONFIG.ENERGY.PER_KILL);
        }
        
        // 掉落道具（20%概率）
        if (Math.random() < GAME_CONFIG.POWERUP.DROP_CHANCE) {
            game.addPowerUp(new PowerUp(this.x, this.y));
        }
        
        // 爆炸特效
        game.addExplosion(this.x, this.y, this.type === 'large' || this.type === 'elite' ? 'big' : 'small');
        
        audio.play('explosion');
    }
    
    // 渲染敌机
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.PI); // 翻转，让敌机朝下
        
        // 绘制敌机主体
        this.drawEnemy(ctx);
        
        ctx.restore();
        
        // 绘制血条（始终显示）
        this.drawHealthBar(ctx);
    }
    
    // 绘制敌机
    drawEnemy(ctx) {
        // 机身渐变
        const gradient = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(0.5, this.color + '88');
        gradient.addColorStop(1, '#330000');
        
        ctx.fillStyle = gradient;
        
        // 三角形机身
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(-this.width/2, this.height/2);
        ctx.lineTo(this.width/2, this.height/2);
        ctx.closePath();
        ctx.fill();
        
        // 发光边框
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.stroke();
        
        // 引擎光效（小型敌机没有）
        if (this.type !== 'small') {
            const engineGradient = ctx.createRadialGradient(0, this.height/2 - 5, 0, 0, this.height/2 - 5, 10);
            engineGradient.addColorStop(0, '#ffffff');
            engineGradient.addColorStop(0.5, this.color);
            engineGradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
            
            ctx.fillStyle = engineGradient;
            ctx.beginPath();
            ctx.arc(0, this.height/2 - 5, 8, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 精英敌机特殊标记
        if (this.type === 'elite') {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(-this.width/4, -this.height/4);
            ctx.lineTo(this.width/4, this.height/4);
            ctx.moveTo(this.width/4, -this.height/4);
            ctx.lineTo(-this.width/4, this.height/4);
            ctx.stroke();
        }
    }
    
    // 绘制血条
    drawHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 4;
        const barX = this.x - barWidth / 2;
        const barY = this.y - this.height / 2 - 10;
        
        // 背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // 血量
        ctx.fillStyle = '#ff4444';
        ctx.fillRect(barX, barY, barWidth * (this.health / this.maxHealth), barHeight);
        
        // 边框
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }
}