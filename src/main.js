// 游戏入口文件

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', () => {
    // 获取画布元素
    const canvas = document.getElementById('game-canvas');
    
    // 设置画布尺寸
    canvas.width = GAME_CONFIG.WIDTH;
    canvas.height = GAME_CONFIG.HEIGHT;
    
    // 使画布可以获得键盘焦点（关键修复）
    canvas.setAttribute('tabindex', '0');
    // 页面加载后立即尝试聚焦
    canvas.focus();
    
    // 创建游戏实例
    const game = new Game(canvas);
    
    // 启动游戏
    game.start();
    
    // 将game对象暴露到全局作用域（便于调试）
    window.game = game;
    
    // 窗口大小调整处理
    window.addEventListener('resize', () => {
        console.log('窗口大小调整');
    });
    
    // 用户交互时强制聚焦画布（确保键盘事件正确捕获）
    canvas.addEventListener('click', () => {
        canvas.focus();
    });
    canvas.addEventListener('mousedown', () => {
        canvas.focus();
    });
    canvas.addEventListener('touchstart', () => {
        canvas.focus();
    }, { passive: true });
});

// 防止右键菜单
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});