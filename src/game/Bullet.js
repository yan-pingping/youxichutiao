// 子弹类
class Bullet extends Entity {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, 8, 15);
        this.vx = vx;
        this.vy = vy;
        this.owner = owner;
        this.damage = damage;
        this.color = owner === 'player' ? '#00ffff' : '#ff4444';
        this.life = 2;
    }
    
    update(dt) {
        super.update(dt);
        this.life -= dt;
        if (this.life <= 0) {
            this.alive = false;
        }
        if (this.y < -50 || this.y > game.height + 50 ||
            this.x < -50 || this.x > game.width + 50) {
            this.alive = false;
        }
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        
        const gradient = ctx.createLinearGradient(-this.width/2, -this.height/2, this.width/2, this.height/2);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.width/2, this.height/2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
    }
}

// 回旋镖子弹 - 发射后会自动返回
class BoomerangBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 12;
        this.height = 25;
        this.baseSpeed = Math.abs(vy);
        this.returning = false;
        this.travelDistance = 0;
        this.maxDistance = 200;
        this.startX = x;
        this.color = '#ff8800';
        this.angle = 0;
    }
    
    update(dt) {
        this.travelDistance += this.baseSpeed * dt;
        
        if (this.travelDistance >= this.maxDistance && !this.returning) {
            this.returning = true;
        }
        
        if (this.returning && game.player) {
            const dx = game.player.x - this.x;
            const dy = game.player.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 50) {
                this.alive = false;
                return;
            }
            
            const speed = this.baseSpeed * 1.5;
            this.vx = (dx / dist) * speed;
            this.vy = (dy / dist) * speed;
        }
        
        this.angle += 10 * dt;
        super.update(dt);
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        const gradient = ctx.createLinearGradient(-this.width, 0, this.width, 0);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(0.5, '#ffff00');
        gradient.addColorStop(1, this.color);
        
        ctx.fillStyle = gradient;
        ctx.fillRect(-this.width/2, -3, this.width, 6);
        
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(-this.width/2, -3, this.width, 6);
        
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.fill();
        
        ctx.restore();
    }
}

// 炸弹子弹 - 慢速高伤害，落地爆炸
class BombBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 25;
        this.height = 35;
        this.damage = damage * 8;
        this.color = '#ff4400';
        this.explosionRadius = 80;
        this.hasExploded = false;
        this.fuseTime = 3;
    }
    
    update(dt) {
        this.fuseTime -= dt;
        
        if (this.fuseTime <= 0 && !this.hasExploded) {
            this.explode();
            return;
        }
        
        // 添加摇摆效果
        this.vx = Math.sin(Date.now() / 100) * 30;
        
        super.update(dt);
    }
    
    explode() {
        this.hasExploded = true;
        this.alive = false;
        
        if (game.entities) {
            game.entities.forEach(entity => {
                if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive) {
                    const dx = entity.x - this.x;
                    const dy = entity.y - this.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < this.explosionRadius) {
                        entity.takeDamage(this.damage);
                    }
                }
            });
        }
        
        game.addExplosion(this.x, this.y, 'big');
        audio.play('bossExplosion');
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // 炸弹主体
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width/2);
        gradient.addColorStop(0, '#ff8800');
        gradient.addColorStop(0.7, '#ff4400');
        gradient.addColorStop(1, '#660000');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.width/2, 0, Math.PI * 2);
        ctx.fill();
        
        // 引线
        ctx.strokeStyle = '#444444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.quadraticCurveTo(8, -this.height/2 - 5, 5, -this.height/2 - 10);
        ctx.stroke();
        
        // 火花
        const sparkSize = 3 + Math.random() * 3;
        ctx.fillStyle = Math.random() > 0.5 ? '#ffff00' : '#ff4400';
        ctx.beginPath();
        ctx.arc(5, -this.height/2 - 10, sparkSize, 0, Math.PI * 2);
        ctx.fill();
        
        // 发光效果
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(0, 0, this.width/2, 0, Math.PI * 2);
        ctx.stroke();
        
        // 警告闪烁
        if (this.fuseTime < 1) {
            ctx.globalAlpha = Math.sin(Date.now() / 50) * 0.5 + 0.5;
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.arc(0, 0, this.width/2 + 3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
}

// 53子弹 - 快速散射弹
class Bullet53 extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 6;
        this.height = 20;
        this.damage = damage * 2;
        this.color = '#ffff00';
        this.speedBoost = 1.5;
    }
    
    update(dt) {
        // 加速效果
        this.vx *= (1 + 0.01 * dt);
        this.vy *= (1 + 0.01 * dt);
        
        super.update(dt);
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        
        // 闪电形状
        const gradient = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.3, this.color);
        gradient.addColorStop(0.7, '#ffaa00');
        gradient.addColorStop(1, '#ff4400');
        
        ctx.fillStyle = gradient;
        
        // 锯齿形闪电
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(-this.width/2, -this.height/4);
        ctx.lineTo(0, 0);
        ctx.lineTo(this.width/2, this.height/4);
        ctx.lineTo(0, this.height/2);
        ctx.lineTo(-this.width/2, this.height/4);
        ctx.lineTo(0, 0);
        ctx.lineTo(this.width/2, -this.height/4);
        ctx.closePath();
        ctx.fill();
        
        // 发光效果
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 20;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.restore();
    }
}

// 书山子弹 - 大型穿透弹丸
class BookMountainBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 30;
        this.height = 40;
        this.damage = damage * 15;
        this.color = '#ffaa00';
        this.pierceCount = 3;
        this.piercedEnemies = [];
    }
    
    update(dt) {
        // 检查穿透
        if (game.entities) {
            game.entities.forEach(entity => {
                if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive && !this.piercedEnemies.includes(entity)) {
                    if (Collision.check(this, entity)) {
                        this.piercedEnemies.push(entity);
                        entity.takeDamage(this.damage / 3);
                        this.pierceCount--;
                        if (this.pierceCount <= 0) {
                            this.alive = false;
                        }
                    }
                }
            });
        }
        
        super.update(dt);
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        
        // 书本形状 - 厚重弹丸
        const gradient = ctx.createLinearGradient(-this.width/2, -this.height/2, this.width/2, this.height/2);
        gradient.addColorStop(0, '#ffaa00');
        gradient.addColorStop(0.3, '#ff8800');
        gradient.addColorStop(0.7, '#cc6600');
        gradient.addColorStop(1, '#884400');
        
        ctx.fillStyle = gradient;
        
        // 厚重矩形
        ctx.beginPath();
        ctx.moveTo(-this.width/2, -this.height/2 + 5);
        ctx.lineTo(-this.width/2 + 5, -this.height/2);
        ctx.lineTo(this.width/2 - 5, -this.height/2);
        ctx.lineTo(this.width/2, -this.height/2 + 5);
        ctx.lineTo(this.width/2, this.height/2 - 5);
        ctx.lineTo(this.width/2 - 5, this.height/2);
        ctx.lineTo(-this.width/2 + 5, this.height/2);
        ctx.lineTo(-this.width/2, this.height/2 - 5);
        ctx.closePath();
        ctx.fill();
        
        // 边框高光
        ctx.strokeStyle = '#ffdd00';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#ffaa00';
        ctx.shadowBlur = 15;
        ctx.stroke();
        
        // 中心标记
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('山', 0, 0);
        
        // 尾迹
        const trailGradient = ctx.createLinearGradient(0, this.height/2, 0, this.height/2 + 30);
        trailGradient.addColorStop(0, 'rgba(255, 170, 0, 0.8)');
        trailGradient.addColorStop(1, 'rgba(255, 170, 0, 0)');
        
        ctx.fillStyle = trailGradient;
        ctx.fillRect(-this.width/4, this.height/2, this.width/2, 30);
        
        ctx.restore();
    }
}

// 针管子弹 - 快速穿透直线弹
class SyringeBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 8;
        this.height = 40;
        this.damage = damage * 3;
        this.color = '#44ffaa';
        this.pierceCount = 5;
        this.piercedEnemies = [];
    }
    
    update(dt) {
        // 检查穿透
        if (game.entities) {
            game.entities.forEach(entity => {
                if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive && !this.piercedEnemies.includes(entity)) {
                    if (Collision.check(this, entity)) {
                        this.piercedEnemies.push(entity);
                        entity.takeDamage(this.damage / 2);
                        this.pierceCount--;
                        if (this.pierceCount <= 0) {
                            this.alive = false;
                        }
                    }
                }
            });
        }
        
        super.update(dt);
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        
        // 针管形状
        const gradient = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.2, this.color);
        gradient.addColorStop(0.8, '#228866');
        gradient.addColorStop(1, '#114422');
        
        ctx.fillStyle = gradient;
        
        // 尖锐头部
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(-this.width/4, -this.height/3);
        ctx.lineTo(this.width/4, -this.height/3);
        ctx.closePath();
        ctx.fill();
        
        // 针管主体
        ctx.fillRect(-this.width/2, -this.height/3, this.width, this.height * 2/3);
        
        // 活塞部分
        ctx.fillStyle = '#888888';
        ctx.fillRect(-this.width/2, this.height/3, this.width, 8);
        
        // 边框
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 20;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(-this.width/4, -this.height/3);
        ctx.lineTo(-this.width/2, this.height/3);
        ctx.lineTo(this.width/2, this.height/3);
        ctx.lineTo(this.width/4, -this.height/3);
        ctx.closePath();
        ctx.stroke();
        
        // 液体效果
        ctx.fillStyle = 'rgba(68, 255, 170, 0.5)';
        ctx.fillRect(-this.width/2 + 1, -this.height/4, this.width - 2, this.height/2);
        
        // 拖尾
        const trailLength = 20;
        const trailGradient = ctx.createLinearGradient(0, this.height/2, 0, this.height/2 + trailLength);
        trailGradient.addColorStop(0, 'rgba(68, 255, 170, 0.8)');
        trailGradient.addColorStop(1, 'rgba(68, 255, 170, 0)');
        
        ctx.fillStyle = trailGradient;
        ctx.beginPath();
        ctx.moveTo(-2, this.height/2);
        ctx.lineTo(2, this.height/2);
        ctx.lineTo(1, this.height/2 + trailLength);
        ctx.lineTo(-1, this.height/2 + trailLength);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }
}

// 激光子弹类
class LaserBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 15;
        this.height = 50;
        this.damage = damage * 5;
        this.color = owner === 'player' ? '#00ff00' : '#ff00ff';
        this.life = 1;
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        
        const gradient = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.3, this.color);
        gradient.addColorStop(0.7, this.color);
        gradient.addColorStop(1, 'rgba(0, 255, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 20;
        ctx.fill();
        
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(-this.width/2, -this.height/2, this.width, this.height);
        ctx.restore();
    }
}

// 导弹子弹类
class MissileBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 20;
        this.height = 35;
        this.damage = damage * 10;
        this.color = '#ffff00';
        this.target = null;
        this.homingStrength = 0.6;
        this.life = 3;
    }
    
    update(dt) {
        if (!this.target && game.entities) {
            this.target = game.entities.find(e => e instanceof Enemy && e.alive);
        }
        
        if (this.target && this.target.alive) {
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const angle = Math.atan2(dy, dx);
            
            this.vx += Math.cos(angle) * this.homingStrength * dt * 800;
            this.vy += Math.sin(angle) * this.homingStrength * dt * 800;
            
            const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            if (speed > 350) {
                this.vx = (this.vx / speed) * 350;
                this.vy = (this.vy / speed) * 350;
            }
        }
        
        super.update(dt);
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        
        const bodyGradient = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        bodyGradient.addColorStop(0, '#ffffff');
        bodyGradient.addColorStop(0.5, this.color);
        bodyGradient.addColorStop(1, '#ff8800');
        
        ctx.fillStyle = bodyGradient;
        
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(-this.width/2, this.height/2);
        ctx.lineTo(this.width/2, this.height/2);
        ctx.closePath();
        ctx.fill();
        
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        const flameGradient = ctx.createLinearGradient(0, this.height/2, 0, this.height/2 + 25);
        flameGradient.addColorStop(0, '#ffffff');
        flameGradient.addColorStop(0.3, '#ffff00');
        flameGradient.addColorStop(0.7, '#ff8800');
        flameGradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
        
        ctx.fillStyle = flameGradient;
        ctx.beginPath();
        ctx.moveTo(-6, this.height/2);
        ctx.lineTo(0, this.height/2 + 20 + Math.random() * 15);
        ctx.lineTo(6, this.height/2);
        ctx.closePath();
        ctx.fill();
        
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.fill();
        
        ctx.restore();
    }
}

// 等离子子弹 - 能量球穿透
class PlasmaBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 18; this.height = 18;
        this.damage = damage * 6;
        this.color = '#00ccff';
        this.pierceCount = 3;
        this.piercedEnemies = [];
        this.life = 2;
    }
    update(dt) {
        if (game.entities) {
            game.entities.forEach(entity => {
                if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive && !this.piercedEnemies.includes(entity)) {
                    if (Collision.check(this, entity)) {
                        this.piercedEnemies.push(entity);
                        entity.takeDamage(this.damage);
                        this.pierceCount--;
                        if (this.pierceCount <= 0) { this.alive = false; game.addExplosion(this.x, this.y, 'big'); }
                    }
                }
            });
        }
        super.update(dt);
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width/2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, this.color); g.addColorStop(0.7, '#0066aa'); g.addColorStop(1, 'rgba(0,100,200,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, this.width/2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = this.color; ctx.shadowBlur = 20; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
    }
}

// 分裂子弹 - 击中后分裂
class SplitBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 10; this.height = 20;
        this.damage = damage * 4;
        this.color = '#ff66ff';
        this.hasSplit = false;
        this.life = 2;
    }
    update(dt) {
        if (!this.hasSplit && game.entities) {
            for (const entity of game.entities) {
                if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive && Collision.check(this, entity)) {
                    entity.takeDamage(this.damage);
                    this.hasSplit = true;
                    this.alive = false;
                    for (let i = 0; i < 4; i++) {
                        const angle = (i / 4) * Math.PI * 2;
                        game.addBullet(new Bullet(this.x, this.y, Math.cos(angle) * 200, Math.sin(angle) * 200, 'player', this.damage * 0.5));
                    }
                    game.addExplosion(this.x, this.y, 'small');
                    break;
                }
            }
        }
        super.update(dt);
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        const g = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        g.addColorStop(0, '#ff66ff'); g.addColorStop(1, '#880088');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, -this.height/2); ctx.lineTo(-this.width/2, this.height/3); ctx.lineTo(this.width/2, this.height/3); ctx.closePath(); ctx.fill();
        ctx.fillRect(-this.width/2, this.height/3, this.width, this.height/6);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();
        ctx.shadowColor = this.color; ctx.shadowBlur = 10; ctx.fill();
        ctx.restore();
    }
}

// 雷电链子弹 - 连锁闪电
class ChainBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 8; this.height = 25;
        this.damage = damage * 3;
        this.color = '#88ccff';
        this.chainCount = 3;
        this.chainedEnemies = [];
        this.life = 1.5;
    }
    update(dt) {
        if (game.entities) {
            for (const entity of game.entities) {
                if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive && !this.chainedEnemies.includes(entity) && Collision.check(this, entity)) {
                    this.chainedEnemies.push(entity);
                    entity.takeDamage(this.damage);
                    this.chainCount--;
                    if (this.chainCount <= 0) { this.alive = false; return; }
                }
            }
        }
        super.update(dt);
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        const g = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#88ccff'); g.addColorStop(0.7, '#4488ff'); g.addColorStop(1, '#0044aa');
        ctx.fillStyle = g;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const x = (i % 2 === 0 ? -3 : 3); const y = -this.height/2 + i * this.height/5;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
        ctx.shadowColor = '#88ccff'; ctx.shadowBlur = 15; ctx.fill();
        ctx.restore();
    }
}

// 黑洞弹 - 吸引敌人
class BlackHoleBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 30; this.height = 30;
        this.damage = damage * 2;
        this.color = '#8800ff';
        this.pullRadius = 120;
        this.life = 2.5;
        this.angle = 0;
    }
    update(dt) {
        this.angle += 3 * dt;
        this.vy *= 0.95;
        this.vx *= 0.95;
        if (game.entities) {
            game.entities.forEach(entity => {
                if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive) {
                    const dx = this.x - entity.x; const dy = this.y - entity.y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    if (dist < this.pullRadius && dist > 5) {
                        entity.x += dx/dist * 80 * dt;
                        entity.y += dy/dist * 80 * dt;
                    }
                    if (dist < this.width && Collision.check(this, entity)) {
                        entity.takeDamage(this.damage * dt * 5);
                    }
                }
            });
        }
        super.update(dt);
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.angle);
        const g = ctx.createRadialGradient(0, 0, 5, 0, 0, this.width/2);
        g.addColorStop(0, '#000000'); g.addColorStop(0.3, '#440088'); g.addColorStop(0.7, '#8800ff'); g.addColorStop(1, 'rgba(136,0,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, this.width/2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#aa44ff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
    }
}

// 冰霜弹 - 减速效果
class IceBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 14; this.height = 22;
        this.damage = damage * 3;
        this.color = '#aaddff';
        this.life = 2;
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        const g = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#aaddff'); g.addColorStop(0.7, '#4488cc'); g.addColorStop(1, '#224488');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, -this.height/2); ctx.lineTo(-this.width/2, 0); ctx.lineTo(0, this.height/2); ctx.lineTo(this.width/2, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();
        ctx.shadowColor = '#aaddff'; ctx.shadowBlur = 15; ctx.fill();
        ctx.restore();
    }
}

// 火焰弹 - 持续灼烧
class FireBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 16; this.height = 20;
        this.damage = damage * 4;
        this.color = '#ff6600';
        this.life = 1.5;
        this.burnTimer = 0;
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width/2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.2, '#ffcc00'); g.addColorStop(0.5, '#ff6600'); g.addColorStop(0.8, '#ff3300'); g.addColorStop(1, 'rgba(255,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, this.width/2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = '#ff6600'; ctx.shadowBlur = 20; ctx.fill();
        ctx.restore();
    }
}

// 音波炮 - 扇形冲击波
class SonicBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 20; this.height = 20;
        this.damage = damage * 3;
        this.color = '#ccff00';
        this.life = 1;
        this.radius = 10;
    }
    update(dt) {
        this.radius += 200 * dt;
        this.width = this.radius; this.height = this.radius;
        super.update(dt);
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius);
        g.addColorStop(0, 'rgba(204,255,0,0.6)'); g.addColorStop(0.5, 'rgba(150,200,0,0.3)'); g.addColorStop(1, 'rgba(100,150,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, this.radius, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(204,255,0,0.8)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
    }
}

// 量子弹 - 随机闪现
class QuantumBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 10; this.height = 10;
        this.damage = damage * 7;
        this.color = '#00ffdd';
        this.life = 2;
        this.teleportTimer = 0;
    }
    update(dt) {
        this.teleportTimer += dt;
        if (this.teleportTimer > 0.15) {
            this.teleportTimer = 0;
            this.x += (Math.random() - 0.5) * 60;
            this.y += (Math.random() - 0.5) * 20;
        }
        this.x = Math.max(0, Math.min(game.width, this.x));
        this.y = Math.max(0, Math.min(game.height, this.y));
        super.update(dt);
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        const alpha = 0.5 + Math.sin(Date.now()/50) * 0.5;
        ctx.globalAlpha = alpha;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width/2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#00ffdd'); g.addColorStop(0.7, '#008866'); g.addColorStop(1, 'rgba(0,255,200,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, this.width/2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = '#00ffdd'; ctx.shadowBlur = 15; ctx.fill();
        ctx.restore();
    }
}

// 毒液弹 - 中毒效果
class VenomBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 12; this.height = 18;
        this.damage = damage * 2;
        this.color = '#88ff00';
        this.life = 2;
        this.poisonTimer = 0;
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        const g = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        g.addColorStop(0, '#88ff00'); g.addColorStop(0.5, '#44aa00'); g.addColorStop(1, '#226600');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(0, 0, this.width/2, this.height/2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#bbff44'; ctx.lineWidth = 1; ctx.stroke();
        ctx.shadowColor = '#88ff00'; ctx.shadowBlur = 12; ctx.fill();
        ctx.restore();
    }
}

// 电磁炮 - 超高速穿透
class RailgunBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 6; this.height = 60;
        this.damage = damage * 12;
        this.color = '#4488ff';
        this.piercedEnemies = [];
        this.life = 0.5;
    }
    update(dt) {
        if (game.entities) {
            game.entities.forEach(entity => {
                if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive && !this.piercedEnemies.includes(entity)) {
                    if (Collision.check(this, entity)) {
                        this.piercedEnemies.push(entity);
                        entity.takeDamage(this.damage);
                    }
                }
            });
        }
        super.update(dt);
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        ctx.rotate(Math.atan2(this.vy, this.vx));
        const g = ctx.createLinearGradient(0, -this.height/2, 0, this.height/2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.2, '#4488ff'); g.addColorStop(0.5, '#2266cc'); g.addColorStop(0.8, '#4488ff'); g.addColorStop(1, '#ffffff');
        ctx.fillStyle = g; ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.strokeRect(-this.width/2, -this.height/2, this.width, this.height);
        ctx.shadowColor = '#4488ff'; ctx.shadowBlur = 25; ctx.fill();
        ctx.restore();
    }
}

// 反物质弹 - 概率秒杀
class AntimatterBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 24; this.height = 28;
        this.damage = damage * 20;
        this.color = '#ff4488';
        this.life = 2;
        this.instakillChance = 0.15;
    }
    update(dt) {
        if (game.entities) {
            game.entities.forEach(entity => {
                if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive && Collision.check(this, entity)) {
                    if (Math.random() < this.instakillChance) {
                        entity.takeDamage(entity.health * 10);
                    } else {
                        entity.takeDamage(this.damage);
                    }
                    this.alive = false;
                    game.addExplosion(this.x, this.y, 'big');
                }
            });
        }
        super.update(dt);
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width/2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#ff4488'); g.addColorStop(0.7, '#880044'); g.addColorStop(1, 'rgba(255,68,136,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, this.width/2, 0, Math.PI * 2); ctx.fill();
        const pulse = Math.sin(Date.now()/100) * 5 + 15;
        ctx.shadowColor = '#ff4488'; ctx.shadowBlur = pulse; ctx.fill();
        ctx.strokeStyle = '#ff88aa'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
    }
}

// 星辰炮 - 多弹道齐射
class StarBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 10; this.height = 22;
        this.damage = damage * 5;
        this.color = '#ffcc00';
        this.life = 1.5;
        this.angle = 0;
    }
    update(dt) {
        this.angle += 8 * dt;
        super.update(dt);
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.angle);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width/2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#ffcc00'); g.addColorStop(0.7, '#ff8800'); g.addColorStop(1, 'rgba(255,100,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = (i/5)*Math.PI*2 - Math.PI/2;
            const r = this.width/2; const ir = r * 0.4;
            if (i===0) ctx.moveTo(Math.cos(a)*r, Math.sin(a)*r);
            else ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r);
            ctx.lineTo(Math.cos(a+Math.PI/5)*ir, Math.sin(a+Math.PI/5)*ir);
        }
        ctx.closePath(); ctx.fill();
        ctx.shadowColor = '#ffcc00'; ctx.shadowBlur = 15; ctx.fill();
        ctx.restore();
    }
}

// 末日审判 - 终极武器
class DoomsdayBullet extends Bullet {
    constructor(x, y, vx, vy, owner, damage = 1) {
        super(x, y, vx, vy, owner, damage);
        this.width = 40; this.height = 40;
        this.damage = damage * 50;
        this.color = '#ff0000';
        this.life = 3;
        this.expanding = true;
        this.currentRadius = 20;
        this.maxRadius = 300;
    }
    update(dt) {
        if (this.expanding) {
            this.currentRadius += 250 * dt;
            this.width = this.currentRadius; this.height = this.currentRadius;
            if (this.currentRadius >= this.maxRadius) {
                this.expanding = false;
                this.alive = false;
            }
            if (game.entities) {
                game.entities.forEach(entity => {
                    if ((entity instanceof Enemy || entity instanceof Boss) && entity.alive) {
                        const dx = this.x - entity.x; const dy = this.y - entity.y;
                        if (Math.sqrt(dx*dx+dy*dy) < this.currentRadius) {
                            entity.takeDamage(this.damage * dt * 3);
                        }
                    }
                });
            }
        }
        super.update(dt);
    }
    render(ctx) {
        ctx.save(); ctx.translate(this.x, this.y);
        const alpha = this.expanding ? 0.6 : 0;
        const g = ctx.createRadialGradient(0, 0, this.currentRadius*0.3, 0, 0, this.currentRadius);
        g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.2, 'rgba(255,200,0,0.7)'); g.addColorStop(0.5, 'rgba(255,100,0,0.4)'); g.addColorStop(0.8, 'rgba(255,0,0,0.2)'); g.addColorStop(1, 'rgba(255,0,0,0)');
        ctx.fillStyle = g; ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.arc(0, 0, this.currentRadius, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,200,0,0.8)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, this.currentRadius, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }
}