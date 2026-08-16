// 碰撞检测系统
class Collision {
    // 矩形与矩形碰撞
    static rectRect(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    // 圆形与圆形碰撞
    static circleCircle(circle1, circle2) {
        const dx = circle1.x - circle2.x;
        const dy = circle1.y - circle2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < circle1.radius + circle2.radius;
    }
    
    // 矩形与圆形碰撞
    static rectCircle(rect, circle) {
        const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
        
        const dx = circle.x - closestX;
        const dy = circle.y - closestY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        return distance < circle.radius;
    }
    
    // 获取实体的碰撞边界（简化版，使用矩形）
    static getBounds(entity) {
        return {
            x: entity.x - entity.width / 2,
            y: entity.y - entity.height / 2,
            width: entity.width,
            height: entity.height
        };
    }
    
    // 检测两个实体是否碰撞
    static check(entity1, entity2) {
        const bounds1 = this.getBounds(entity1);
        const bounds2 = this.getBounds(entity2);
        return this.rectRect(bounds1, bounds2);
    }
}