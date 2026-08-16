// 道具类
class PowerUp extends Entity {
    constructor(x, y) {
        super(x, y, 25, 25);
        this.types = ['health', 'energy', 'weapon', 'shield', 'attack', 'coin'];
        this.type = this.types[Math.floor(Math.random() * this.types.length)];
        this.speed = GAME_CONFIG.POWERUP.SPEED;
        this.vy = this.speed;
        this.rotationSpeed = 2;
        this.floatOffset = 0;
    }
    
    // 更新道具
    update(dt) {
        super.update(dt);
        this.rotation += this.rotationSpeed * dt;
        this.floatOffset = Math.sin(Date.now() / 200) * 3;
        
        // 出界移除
        if (this.y > game.height + 50) {
            this.alive = false;
        }
    }
    
    // 应用道具效果
    applyEffect(player) {
        switch(this.type) {
            case 'health':
                player.health = Math.min(player.maxHealth, player.health + 1);
                break;
            case 'energy':
                player.addEnergy(player.maxEnergy * 0.5);
                break;
            case 'weapon':
                player.weaponLevel = Math.min(5, player.weaponLevel + 1);
                player.weaponUpgradeTime = GAME_CONFIG.PLAYER.WEAPON_UPGRADE_TIME;
                break;
            case 'shield':
                player.shieldActive = true;
                player.shieldTime = GAME_CONFIG.PLAYER.SHIELD_TIME;
                break;
            case 'attack':
                player.damageMultiplier = 2;
                player.attackBoostTime = GAME_CONFIG.PLAYER.ATTACK_BOOST_TIME;
                break;
            case 'coin':
                game.addScore(GAME_CONFIG.SCORE.COIN_POWERUP);
                break;
        }
        
        audio.play('powerUp');
        this.alive = false;
    }
    
    // 渲染道具
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y + this.floatOffset);
        ctx.rotate(this.rotation);
        
        // 发光背景
        const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width);
        glowGradient.addColorStop(0, this.getColor());
        glowGradient.addColorStop(0.5, this.getColor() + '66');
        glowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.width, 0, Math.PI * 2);
        ctx.fill();
        
        // 发光效果
        ctx.shadowColor = this.getColor();
        ctx.shadowBlur = 15;
        
        // 图标背景（六边形）
        ctx.fillStyle = this.getColor();
        this.drawHexagon(ctx, 0, 0, 12);
        ctx.fill();
        
        ctx.shadowBlur = 0;
        
        // 图标
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.getIcon(), 0, 0);
        
        ctx.restore();
    }
    
    // 获取颜色
    getColor() {
        const colors = {
            health: '#ff4444',
            energy: '#ffff00',
            weapon: '#00ffff',
            shield: '#44ff44',
            attack: '#ff8800',
            coin: '#ffd700'
        };
        return colors[this.type];
    }
    
    // 获取图标
    getIcon() {
        const icons = {
            health: '❤️',
            energy: '⚡',
            weapon: '🔫',
            shield: '🛡️',
            attack: '⚔️',
            coin: '💰'
        };
        return icons[this.type];
    }
    
    // 绘制六边形
    drawHexagon(ctx, x, y, radius) {
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i - Math.PI / 2;
            const px = x + radius * Math.cos(angle);
            const py = y + radius * Math.sin(angle);
            if (i === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        }
        ctx.closePath();
    }
}