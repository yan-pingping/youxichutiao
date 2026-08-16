// 粒子类
class Particle extends Entity {
    constructor(x, y, color, size, speed, life) {
        super(x, y, size, size);
        this.color = color;
        this.speed = speed;
        this.life = life;
        this.maxLife = life;
        this.angle = Math.random() * Math.PI * 2;
        this.vx = Math.cos(this.angle) * speed;
        this.vy = Math.sin(this.angle) * speed;
        this.gravity = 0;
        this.friction = 0.98;
        this.fadeIn = false;
    }
    
    // 更新粒子
    update(dt) {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity * dt;
        
        super.update(dt);
        
        this.life -= dt;
        if (this.life <= 0) {
            this.alive = false;
        }
    }
    
    // 渲染粒子
    render(ctx) {
        ctx.save();
        
        // 计算透明度（根据存活时间）
        let alpha = this.life / this.maxLife;
        if (this.fadeIn && this.life > this.maxLife * 0.5) {
            alpha = 1 - alpha;
        }
        
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        
        // 绘制圆形粒子
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}

// 爆炸效果类
class Explosion {
    constructor(x, y, size = 'small') {
        this.x = x;
        this.y = y;
        this.size = size;
        this.particles = [];
        this.alive = true;
        
        // 根据爆炸大小生成不同数量的粒子
        const particleCount = {
            small: 15,
            big: 30,
            massive: 60
        }[size] || 15;
        
        // 生成爆炸粒子
        for (let i = 0; i < particleCount; i++) {
            const colors = ['#ff4444', '#ff8800', '#ffff00', '#ffffff'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const particleSize = Math.random() * 6 + 2;
            const speed = Math.random() * 150 + 50;
            const life = Math.random() * 0.5 + 0.3;
            
            this.particles.push(new Particle(x, y, color, particleSize, speed, life));
        }
    }
    
    // 更新爆炸
    update(dt) {
        this.particles.forEach(p => p.update(dt));
        this.particles = this.particles.filter(p => p.alive);
        
        if (this.particles.length === 0) {
            this.alive = false;
        }
    }
    
    // 渲染爆炸
    render(ctx) {
        this.particles.forEach(p => p.render(ctx));
    }
}

// 星星背景类
class StarField {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.stars = [];
        
        // 生成星星
        for (let i = 0; i < 150; i++) {
            this.stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 2 + 0.5,
                speed: Math.random() * 30 + 10,
                brightness: Math.random() * 0.5 + 0.3
            });
        }
    }
    
    // 更新星星
    update(dt) {
        this.stars.forEach(star => {
            star.y += star.speed * dt;
            
            // 重置出界星星
            if (star.y > this.height) {
                star.y = 0;
                star.x = Math.random() * this.width;
            }
            
            // 闪烁效果
            star.brightness += (Math.random() - 0.5) * 0.1;
            star.brightness = Math.max(0.3, Math.min(1, star.brightness));
        });
    }
    
    // 渲染星星
    render(ctx) {
        this.stars.forEach(star => {
            ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        });
    }
}