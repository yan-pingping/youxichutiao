// BOSS类 - 克苏鲁风格
class Boss extends Entity {
    constructor(x, y, type) {
        const configs = {
            mini: { width: 120, height: 120, health: 80, speed: 25, score: 2000, phases: 1, color: '#666644' },
            mid: { width: 180, height: 160, health: 200, speed: 20, score: 5000, phases: 2, color: '#556644' },
            final: { width: 220, height: 190, health: 600, speed: 15, score: 15000, phases: 3, color: '#445544' }
        };
        
        const config = configs[type];
        super(x, y, config.width, config.height);
        this.type = type;
        this.health = config.health;
        this.maxHealth = config.health;
        this.speed = config.speed;
        this.scoreValue = config.score;
        this.color = config.color;
        this.phases = config.phases;
        this.currentPhase = 1;
        this.attackPattern = 'tentacle';
        this.attackTimer = 0;
        this.moveDirection = 1;
        this.isEntering = true;
        this.entryTime = 0;
        this.entryDuration = 2.5; // 入场时间
        this.isWarning = true;
        this.warningTime = 2.5; // 警告时间
        
        // 出场进度
        this.spawnProgress = 0;
        
        // 触手动画
        this.tentacleAngle = 0;
        this.tentacleSpeed = 2;
        
        // 眼睛闪烁
        this.eyeBlink = 0;
        this.eyeGlow = 1;
    }
    
    update(dt) {
        // 警告阶段
        if (this.isWarning) {
            this.warningTime -= dt;
            // 警告进度 (0-1)
            this.warningProgress = 1 - (this.warningTime / 2.5);
            
            if (this.warningTime <= 0) {
                this.isWarning = false;
                game.hideBossWarning();
            }
            return;
        }
        
        // 入场阶段
        if (this.isEntering) {
            this.entryTime += dt;
            // 入场进度 (0-1)
            this.spawnProgress = Math.min(1, this.entryTime / this.entryDuration);
            
            if (this.entryTime < this.entryDuration) {
                // BOSS 从屏幕外进入到顶部展示位置
                const targetY = this.height / 2 + 30; // 目标位置（让 BOSS 完全显示）
                const startY = -this.height; // 从屏幕外开始
                const t = this.spawnProgress;
                // 使用缓动函数使入场更平滑
                const easeT = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                this.y = startY + (targetY - startY) * easeT;
                return;
            }
            this.isEntering = false;
            this.y = this.height / 2 + 30; // 确保停在正确位置
        }
        
        // 左右移动
        this.x += this.speed * this.moveDirection * dt;
        if (this.x > game.width - this.width/2 || this.x < this.width/2) {
            this.moveDirection *= -1;
        }
        
        super.update(dt);
        
        // 攻击逻辑
        this.attackTimer += dt;
        this.performAttack();
        
        // 触手动画更新
        this.tentacleAngle += this.tentacleSpeed * dt;
        
        // 眼睛闪烁
        this.eyeBlink += dt;
        this.eyeGlow = Math.sin(this.eyeBlink * 3) * 0.5 + 0.5;
    }
    
    performAttack() {
        const attackInterval = Math.max(0.8, 1.5 - this.currentPhase * 0.3);
        
        if (this.attackTimer >= attackInterval) {
            this.attackTimer = 0;
            
            const patterns = ['tentacle', 'spread', 'summon'];
            const availablePatterns = patterns.slice(0, Math.min(this.currentPhase + 1, patterns.length));
            this.attackPattern = availablePatterns[Math.floor(Math.random() * availablePatterns.length)];
            
            switch(this.attackPattern) {
                case 'tentacle':
                    this.tentacleAttack();
                    break;
                case 'spread':
                    this.spreadAttack();
                    break;
                case 'summon':
                    this.summonAttack();
                    break;
            }
            
            audio.play('bossAttack');
        }
    }
    
    // 触手攻击 - 多方向触手弹幕
    tentacleAttack() {
        const tentacleCount = 6 + this.currentPhase * 2;
        const baseAngle = Math.PI / 2;
        
        for (let i = 0; i < tentacleCount; i++) {
            const angleOffset = (Math.PI * 0.4 / (tentacleCount - 1)) * i - Math.PI * 0.2;
            const angle = baseAngle + angleOffset + Math.sin(this.tentacleAngle) * 0.3;
            const speed = 200 + this.currentPhase * 20;
            
            game.addBullet(new Bullet(
                this.x, this.y + this.height/2,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                'enemy',
                1
            ));
        }
    }
    
    // 散射攻击
    spreadAttack() {
        const bulletCount = 10 + this.currentPhase * 4;
        const speed = 180 + this.currentPhase * 20;
        
        for (let i = 0; i < bulletCount; i++) {
            const angle = (Math.PI * 2 / bulletCount) * i + this.tentacleAngle;
            game.addBullet(new Bullet(
                this.x, this.y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                'enemy',
                1
            ));
        }
    }
    
    // 召唤小怪
    summonAttack() {
        const enemyCount = 2 + this.currentPhase;
        
        for (let i = 0; i < enemyCount; i++) {
            setTimeout(() => {
                const x = this.x + (Math.random() - 0.5) * 200;
                const y = this.y + 50;
                const type = Math.random() < 0.5 ? 'medium' : 'elite';
                game.addEnemy(new Enemy(
                    Math.max(30, Math.min(game.width - 30, x)),
                    y,
                    type
                ));
            }, i * 300);
        }
    }
    
    takeDamage(amount) {
        super.takeDamage(amount);
        
        const healthThresholds = [0.8, 0.5, 0.2];
        for (let i = 0; i < healthThresholds.length; i++) {
            if (this.health / this.maxHealth <= healthThresholds[i] && this.currentPhase < i + 1) {
                this.currentPhase = i + 1;
                audio.play('bossPhase');
                break;
            }
        }
    }
    
    onDeath() {
        game.addScore(this.scoreValue);
        
        if (game.player) {
            game.player.addEnergy(GAME_CONFIG.ENERGY.BOSS_KILL);
        }
        
        for (let i = 0; i < GAME_CONFIG.POWERUP.BOSS_DROP_COUNT; i++) {
            setTimeout(() => {
                game.addPowerUp(new PowerUp(
                    this.x + (Math.random() - 0.5) * 100,
                    this.y + Math.random() * 50
                ));
            }, i * 200);
        }
        
        game.addExplosion(this.x, this.y, 'massive');
        audio.play('bossExplosion');
        game.onBossDefeated();
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // 警告状态闪烁
        if (this.isWarning) {
            ctx.globalAlpha = Math.sin(Date.now() / 100) * 0.3 + 0.7;
        }
        
        // 如果正在入场，根据进度显示
        if (this.isEntering) {
            ctx.globalAlpha = this.spawnProgress;
        }
        
        // 绘制克苏鲁风格BOSS
        this.drawCthulhu(ctx);
        
        ctx.restore();
        
        // 绘制血条（入场完成后显示）
        if (!this.isWarning && !this.isEntering) {
            this.drawHealthBar(ctx);
        }
        
        // 绘制出场进度条
        if (this.isEntering) {
            this.drawSpawnProgress(ctx);
        }
    }
    
    // 绘制出场进度条
    drawSpawnProgress(ctx) {
        const barWidth = 300;
        const barHeight = 8;
        const barX = game.width / 2 - barWidth / 2;
        const barY = game.height / 2 - 30;
        
        // 背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // 进度
        const progressGradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
        progressGradient.addColorStop(0, '#44ff44');
        progressGradient.addColorStop(1, '#88ff88');
        
        ctx.fillStyle = progressGradient;
        ctx.fillRect(barX, barY, barWidth * this.spawnProgress, barHeight);
        
        // 边框
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        // 文字
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#44ff44';
        ctx.shadowBlur = 10;
        ctx.fillText('BOSS 正在降临...', game.width / 2, barY - 15);
        ctx.shadowBlur = 0;
    }
    
    // 绘制克苏鲁风格BOSS
    drawCthulhu(ctx) {
        const w = this.width;
        const h = this.height;
        
        // 触手（从底部伸出）
        this.drawTentacles(ctx, w, h);
        
        // 身体主体
        this.drawBody(ctx, w, h);
        
        // 头部
        this.drawHead(ctx, w, h);
        
        // 眼睛
        this.drawEyes(ctx, w, h);
    }
    
    // 绘制触手
    drawTentacles(ctx, w, h) {
        const tentacleCount = 8;
        const baseY = h / 4;
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#224422';
        ctx.shadowBlur = 10;
        
        for (let i = 0; i < tentacleCount; i++) {
            const startX = -w/2 + (w / (tentacleCount - 1)) * i;
            const waveOffset = Math.sin(this.tentacleAngle + i * 0.5) * 15;
            const endY = h/2 + 30 + Math.sin(this.tentacleAngle + i) * 20;
            
            ctx.beginPath();
            ctx.moveTo(startX, baseY);
            
            // 贝塞尔曲线触手
            const cp1x = startX + waveOffset;
            const cp1y = baseY + 20;
            const cp2x = startX + waveOffset * 2;
            const cp2y = baseY + 40;
            const endX = startX + waveOffset * 1.5;
            
            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
            ctx.stroke();
        }
        
        ctx.shadowBlur = 0;
    }
    
    // 绘制身体
    drawBody(ctx, w, h) {
        // 主体渐变
        const bodyGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, w/2);
        bodyGradient.addColorStop(0, '#88aa66');
        bodyGradient.addColorStop(0.4, this.color);
        bodyGradient.addColorStop(0.8, '#334433');
        bodyGradient.addColorStop(1, '#1a2a1a');
        
        ctx.fillStyle = bodyGradient;
        
        // 蘑菇状身体
        ctx.beginPath();
        ctx.ellipse(0, 0, w/2, h/3, 0, Math.PI, 0);
        ctx.fill();
        
        // 边缘波浪
        ctx.strokeStyle = '#224422';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#446644';
        ctx.shadowBlur = 15;
        
        for (let i = 0; i <= 10; i++) {
            const x = -w/2 + (w / 10) * i;
            const y = Math.sin(i * Math.PI) * h/3 + Math.sin(this.tentacleAngle + i) * 3;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
        
        ctx.shadowBlur = 0;
        
        // 身体纹理
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        for (let i = 0; i < 5; i++) {
            const tx = -w/3 + (w / 6) * i;
            ctx.beginPath();
            ctx.arc(tx, -5, 8, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // 绘制头部
    drawHead(ctx, w, h) {
        // 头部
        const headGradient = ctx.createRadialGradient(0, -h/6, 0, 0, -h/6, w/3);
        headGradient.addColorStop(0, '#99bb77');
        headGradient.addColorStop(0.5, this.color);
        headGradient.addColorStop(1, '#223322');
        
        ctx.fillStyle = headGradient;
        ctx.beginPath();
        ctx.ellipse(0, -h/6, w/3, h/5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 头部触须
        ctx.strokeStyle = '#224422';
        ctx.lineWidth = 3;
        
        for (let i = -2; i <= 2; i++) {
            const startX = i * 20;
            const startY = -h/3;
            const waveX = Math.sin(this.tentacleAngle * 2 + i) * 5;
            
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.quadraticCurveTo(
                startX + waveX * 2,
                startY - 15,
                startX + waveX * 3,
                startY - 25
            );
            ctx.stroke();
        }
        
        // 嘴部
        ctx.fillStyle = '#110000';
        ctx.beginPath();
        ctx.ellipse(0, -h/8, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 牙齿
        ctx.fillStyle = '#ffffff';
        for (let i = -2; i <= 2; i++) {
            ctx.beginPath();
            ctx.moveTo(i * 5, -h/8 - 2);
            ctx.lineTo(i * 5 - 2, -h/8 + 4);
            ctx.lineTo(i * 5 + 2, -h/8 + 4);
            ctx.closePath();
            ctx.fill();
        }
    }
    
    // 绘制眼睛
    drawEyes(ctx, w, h) {
        const eyeY = -h/5;
        const eyeSpacing = w/5;
        const eyeSize = 10;
        const pupilSize = 5 + this.eyeGlow * 2;
        
        // 眼白
        ctx.fillStyle = '#ffffee';
        ctx.shadowColor = '#ffaa00';
        ctx.shadowBlur = 15 + this.eyeGlow * 10;
        
        // 左眼
        ctx.beginPath();
        ctx.arc(-eyeSpacing, eyeY, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        
        // 右眼
        ctx.beginPath();
        ctx.arc(eyeSpacing, eyeY, eyeSize, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
        
        // 瞳孔
        ctx.fillStyle = '#ff4400';
        
        // 左眼瞳孔
        ctx.beginPath();
        ctx.arc(-eyeSpacing, eyeY, pupilSize, 0, Math.PI * 2);
        ctx.fill();
        
        // 右眼瞳孔
        ctx.beginPath();
        ctx.arc(eyeSpacing, eyeY, pupilSize, 0, Math.PI * 2);
        ctx.fill();
        
        // 瞳孔高光
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-eyeSpacing - 2, eyeY - 2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eyeSpacing - 2, eyeY - 2, 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制血条
    drawHealthBar(ctx) {
        const barWidth = 300;
        const barHeight = 18;
        const barX = game.width / 2 - barWidth / 2;
        const barY = 15;
        
        // 背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4);
        
        // 血条背景
        ctx.fillStyle = '#333333';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // 血量
        const healthGradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
        healthGradient.addColorStop(0, '#ff0000');
        healthGradient.addColorStop(0.3, '#ff4400');
        healthGradient.addColorStop(0.6, '#ff8800');
        healthGradient.addColorStop(1, '#ffff00');
        
        ctx.fillStyle = healthGradient;
        const healthWidth = barWidth * (this.health / this.maxHealth);
        ctx.fillRect(barX, barY, healthWidth, barHeight);
        
        // 血量高光
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(barX, barY, healthWidth, barHeight / 3);
        
        // 边框
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        // BOSS名称和阶段
        const bossNames = {
            mini: '克苏鲁·幼体',
            mid: '克苏鲁·成熟体',
            final: '克苏鲁·完全体'
        };
        
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fillText(bossNames[this.type] || '克苏鲁', game.width / 2, barY - 10);
        ctx.shadowBlur = 0;
        
        // 阶段显示
        ctx.fillStyle = '#ffff00';
        ctx.font = 'bold 14px Arial';
        ctx.fillText(`阶段 ${this.currentPhase}/${this.phases} | 血量: ${Math.ceil(this.health)}/${this.maxHealth}`, game.width / 2, barY + barHeight + 20);
    }
}