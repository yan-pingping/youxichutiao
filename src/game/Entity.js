// 实体基类
class Entity {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = 0;
        this.vx = 0;
        this.vy = 0;
        this.health = 1;
        this.maxHealth = 1;
        this.alive = true;
        this.sprite = null;
        this.rotation = 0;
    }
    
    // 更新实体位置
    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }
    
    // 渲染实体
    render(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        if (this.sprite) {
            ctx.drawImage(this.sprite, -this.width/2, -this.height/2, this.width, this.height);
        } else {
            // 默认绘制（调试用）
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        }
        
        ctx.restore();
    }
    
    // 受到伤害
    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.alive = false;
            this.onDeath();
        }
    }
    
    // 死亡回调，子类重写
    onDeath() {
        // 死亡逻辑由子类实现
    }
    
    // 获取碰撞边界
    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height
        };
    }
    
    // 检测是否在屏幕内
    isOnScreen() {
        return this.x > -this.width &&
               this.x < game.width + this.width &&
               this.y > -this.height &&
               this.y < game.height + this.height;
    }
}