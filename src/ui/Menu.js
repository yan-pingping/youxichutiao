// 菜单系统
class Menu {
    constructor(game) {
        this.game = game;
        this.currentMenu = 'main';
        this.selectedIndex = 0;

        // 动画时间
        this.animTime = 0;

        // 主菜单选项
        this.mainMenuItems = [
            { text: '单人模式', action: () => this.game.startGame('classic') },
            { text: '双人模式', action: () => this.game.startGame('twoPlayer') },
            { text: '三人模式', action: () => this.game.startGame('threePlayer') },
            { text: '武器库', action: () => this.showWeaponArsenal() },
            { text: '排行榜', action: () => this.showLeaderboard() },
            { text: '设置', action: () => this.showSettings() }
        ];

        // 玩家名称映射
        this.playerModeNames = {
            'classic': '单人模式',
            'twoPlayer': '双人模式',
            'threePlayer': '三人模式'
        };

        // 设置菜单选项
        this.settingsMenuItems = [
            { text: '返回', action: () => this.showMainMenu() }
        ];

        // 排行榜数据
        this.leaderboard = this.loadLeaderboard();

        // 武器库 - 武器列表引用
        this.weapons = WEAPONS;

        // 武器库选中索引（列, 行）
        this.weaponCol = 0;
        this.weaponRow = 0;
        this.weaponsPerRow = 5;
    }

    // 渲染菜单
    render(ctx) {
        this.animTime += 0.016;

        switch(this.currentMenu) {
            case 'main':
                this.renderMainMenu(ctx);
                break;
            case 'settings':
                this.renderSettings(ctx);
                break;
            case 'leaderboard':
                this.renderLeaderboard(ctx);
                break;
            case 'weaponArsenal':
                this.renderWeaponArsenal(ctx);
                break;
        }
    }

    // 渲染主菜单
    renderMainMenu(ctx) {
        ctx.save();

        // 背景
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, this.game.width, this.game.height);

        // 星星背景
        this.drawStars(ctx);

        // 绘制章鱼怪缠绕
        this.drawOctopus(ctx);

        // 标题
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 56px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 30;
        ctx.fillText('星际战机', this.game.width / 2, 230);

        ctx.font = '28px Arial';
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 0;
        ctx.fillText('STAR FIGHTER', this.game.width / 2, 270);

        // 菜单选项
        const menuY = 340;
        const menuSpacing = 55;

        this.mainMenuItems.forEach((item, index) => {
            ctx.font = index === this.selectedIndex ? 'bold 34px Arial' : '28px Arial';
            ctx.fillStyle = index === this.selectedIndex ? '#00ffff' : '#aaaaaa';

            if (index === this.selectedIndex) {
                ctx.shadowColor = '#00ffff';
                ctx.shadowBlur = 15;

                // 选中框
                const textWidth = ctx.measureText(item.text).width;
                ctx.strokeStyle = 'rgba(0, 255, 255, 0.5)';
                ctx.lineWidth = 2;
                ctx.strokeRect(
                    this.game.width / 2 - textWidth / 2 - 20,
                    menuY + index * menuSpacing - 25,
                    textWidth + 40,
                    40
                );
            } else {
                ctx.shadowBlur = 0;
            }

            ctx.fillText(item.text, this.game.width / 2, menuY + index * menuSpacing);
        });

        // 操作提示
        ctx.font = '18px Arial';
        ctx.fillStyle = '#666666';
        ctx.shadowBlur = 0;
        ctx.fillText('↑↓ 选择  Enter 确认', this.game.width / 2, this.game.height - 50);

        ctx.restore();
    }

    // 绘制巨型章鱼怪蛰伏态 - 触手缠绕标题和选项卡边缘
    drawOctopus(ctx) {
        const W = this.game.width;
        const H = this.game.height;
        const centerX = W / 2;
        const centerY = 160; // 巨型章鱼主体中心

        // 蛰伏态 - 极慢呼吸
        const breathCycle = Math.sin(this.animTime * 0.4) * 0.06 + 1;
        const bodyRadius = 55 * breathCycle;

        ctx.save();

        // 绘制暗色光晕（蛰伏态暗沉）
        const auraGradient = ctx.createRadialGradient(centerX, centerY, bodyRadius * 0.5, centerX, centerY, bodyRadius * 2.5);
        auraGradient.addColorStop(0, 'rgba(30, 50, 30, 0.4)');
        auraGradient.addColorStop(0.5, 'rgba(20, 35, 20, 0.2)');
        auraGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = auraGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, bodyRadius * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // === 8条巨型触手，缠绕标题和选项卡边缘 ===
        const tentacleDefs = [
            // 触手0: 从左上方缠绕标题左边缘
            { baseAngle: -2.6, targetX: W/2 - 220, targetY: 200, cpDist: 80, cpOffset: 40 },
            // 触手1: 从右上方缠绕标题右边缘
            { baseAngle: -0.54, targetX: W/2 + 220, targetY: 200, cpDist: 80, cpOffset: -40 },
            // 触手2: 标题左侧向下延伸
            { baseAngle: -2.2, targetX: W/2 - 180, targetY: 260, cpDist: 100, cpOffset: 60 },
            // 触手3: 标题右侧向下延伸
            { baseAngle: -0.94, targetX: W/2 + 180, targetY: 260, cpDist: 100, cpOffset: -60 },
            // 触手4: 左侧缠绕到菜单选项卡区域
            { baseAngle: -2.8, targetX: 200, targetY: 400, cpDist: 160, cpOffset: 100 },
            // 触手5: 右侧缠绕到菜单选项卡区域
            { baseAngle: -0.34, targetX: W - 200, targetY: 400, cpDist: 160, cpOffset: -100 },
            // 触手6: 左下缠绕菜单底部
            { baseAngle: -3.0, targetX: 250, targetY: 550, cpDist: 200, cpOffset: 130 },
            // 触手7: 右下缠绕菜单底部
            { baseAngle: -0.14, targetX: W - 250, targetY: 550, cpDist: 200, cpOffset: -130 }
        ];

        tentacleDefs.forEach((def, i) => {
            const phase = this.animTime * 0.8 + i * 0.6; // 蛰伏态极慢摆动
            const sway = Math.sin(phase) * 8; // 微小摆动

            const startX = centerX + Math.cos(def.baseAngle) * bodyRadius * 0.6;
            const startY = centerY + Math.sin(def.baseAngle) * bodyRadius * 0.6;

            // 控制点1
            const cp1x = centerX + Math.cos(def.baseAngle) * def.cpDist * 0.3;
            const cp1y = centerY + Math.sin(def.baseAngle) * def.cpDist * 0.3 + 30;

            // 控制点2
            const cp2x = def.targetX + Math.cos(def.baseAngle + 1.5) * 50 + sway;
            const cp2y = def.targetY - 60 + sway * 0.5;

            // 触手尖端
            const tipX = def.targetX + sway * 0.3;
            const tipY = def.targetY + Math.sin(phase * 0.5) * 5;

            // 绘制粗触手
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, tipX, tipY);

            const tentGradient = ctx.createLinearGradient(startX, startY, tipX, tipY);
            tentGradient.addColorStop(0, '#3a4a3a');
            tentGradient.addColorStop(0.3, '#2d3d2d');
            tentGradient.addColorStop(0.7, '#1a2a1a');
            tentGradient.addColorStop(1, 'rgba(20, 30, 20, 0.4)');

            ctx.strokeStyle = tentGradient;
            ctx.lineWidth = 7 + Math.sin(phase) * 1.5;
            ctx.lineCap = 'round';
            ctx.stroke();

            // 触手吸盘（沿触手分布）
            for (let s = 0.4; s < 0.9; s += 0.15) {
                const sx = startX + (tipX - startX) * s + (cp1x - startX) * s * (1-s) * 2 + (cp2x - startX) * s * s * (1-s) * 2;
                const sy = startY + (tipY - startY) * s + (cp1y - startY) * s * (1-s) * 2 + (cp2y - startY) * s * s * (1-s) * 2;
                ctx.beginPath();
                ctx.arc(sx, sy, 2.5 + Math.sin(phase + s) * 0.5, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(40, 60, 40, 0.6)';
                ctx.fill();
            }

            // 触手尖端缠绕效果
            ctx.beginPath();
            ctx.arc(tipX, tipY, 5 + Math.sin(phase * 2) * 1, 0, Math.PI * 2);
            ctx.fillStyle = '#2d3d2d';
            ctx.fill();
            ctx.strokeStyle = '#4a5a4a';
            ctx.lineWidth = 1;
            ctx.stroke();
        });

        // === 绘制巨型主身体 ===
        // 身体暗影
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 5, bodyRadius + 5, bodyRadius * 0.7, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fill();

        // 主体渐变
        const bodyGradient = ctx.createRadialGradient(centerX - 8, centerY - 10, bodyRadius * 0.1, centerX, centerY, bodyRadius);
        bodyGradient.addColorStop(0, '#4a5a3a');
        bodyGradient.addColorStop(0.3, '#3a4a2a');
        bodyGradient.addColorStop(0.6, '#2a3a1a');
        bodyGradient.addColorStop(0.85, '#1a2a0a');
        bodyGradient.addColorStop(1, '#0a1a05');

        ctx.beginPath();
        ctx.ellipse(centerX, centerY, bodyRadius, bodyRadius * 0.75, 0, 0, Math.PI * 2);
        ctx.fillStyle = bodyGradient;
        ctx.fill();

        // 身体纹理 - 蛰伏态暗色纹路
        ctx.strokeStyle = 'rgba(20, 30, 15, 0.6)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + this.animTime * 0.1;
            ctx.beginPath();
            ctx.arc(centerX, centerY, bodyRadius * 0.4, angle, angle + 0.8);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(centerX, centerY, bodyRadius * 0.7, angle + 0.3, angle + 0.9);
            ctx.stroke();
        }

        // 身体高光
        ctx.beginPath();
        ctx.ellipse(centerX - 10, centerY - 12, bodyRadius * 0.25, bodyRadius * 0.15, -0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.fill();

        // === 眼睛（3只，蛰伏态半闭） ===
        const eyePositions = [
            { x: -15, y: -8, size: 6 },
            { x: 8, y: -10, size: 5 },
            { x: 18, y: 2, size: 4.5 }
        ];

        eyePositions.forEach(eye => {
            const eyeX = centerX + eye.x;
            const eyeY = centerY + eye.y;
            // 蛰伏态：眼睛大部分时间半闭
            const blink = Math.sin(this.animTime * 0.3 + eye.x) > 0.85 ? 0.2 : 0.6;

            // 眼白（暗红色）
            ctx.beginPath();
            ctx.ellipse(eyeX, eyeY, eye.size, eye.size * blink, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#662222';
            ctx.fill();

            // 发光瞳孔（蛰伏态暗淡）
            ctx.shadowColor = '#440000';
            ctx.shadowBlur = 5;
            ctx.beginPath();
            ctx.arc(eyeX + Math.sin(this.animTime * 0.2 + eye.x) * 0.3, eyeY, eye.size * 0.4 * blink, 0, Math.PI * 2);
            ctx.fillStyle = '#883333';
            ctx.fill();
            ctx.shadowBlur = 0;

            // 眼睑（蛰伏态下垂）
            ctx.beginPath();
            ctx.ellipse(eyeX, eyeY - eye.size * 0.3, eye.size * 1.1, eye.size * 0.4, 0, Math.PI, Math.PI * 2);
            ctx.fillStyle = 'rgba(10, 20, 10, 0.7)';
            ctx.fill();
        });

        // === 蛰伏态粘液缓慢滴落 ===
        const dripPhase = (this.animTime * 0.15) % 3;
        for (let d = 0; d < 3; d++) {
            const dripTime = (dripPhase + d * 0.8) % 3;
            if (dripTime < 2) {
                const dripX = centerX + (d - 1) * 15;
                const dripY = centerY + bodyRadius * 0.7 + dripTime * 20;
                const dripAlpha = Math.max(0, 1 - dripTime * 0.5);

                ctx.beginPath();
                ctx.ellipse(dripX, dripY, 2.5, 5, 0, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(60, 90, 60, ${dripAlpha * 0.4})`;
                ctx.fill();
            }
        }

        ctx.restore();
    }

    // 渲染设置菜单
    renderSettings(ctx) {
        ctx.save();

        // 背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
        ctx.fillRect(0, 0, this.game.width, this.game.height);

        // 标题
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('设置', this.game.width / 2, 80);

        // 音量控制
        const volumeY = 180;

        ctx.fillStyle = '#ffffff';
        ctx.font = '24px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('音量:', 250, volumeY);

        // 音量条
        const sliderX = 340;
        const sliderY = volumeY - 10;
        const sliderWidth = 200;
        const sliderHeight = 10;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(sliderX, sliderY, sliderWidth, sliderHeight);

        ctx.fillStyle = '#00ffff';
        ctx.fillRect(sliderX, sliderY, sliderWidth * audio.volume, sliderHeight);

        // 静音选项
        const muteY = 250;
        ctx.fillText('静音:', 250, muteY);

        ctx.fillStyle = audio.muted ? '#ff4444' : '#44ff44';
        ctx.font = 'bold 20px Arial';
        ctx.fillText(audio.muted ? '✓' : '', 340, muteY);

        // 菜单选项
        const menuY = 400;
        const menuSpacing = 40;

        this.settingsMenuItems.forEach((item, index) => {
            ctx.font = index === this.selectedIndex ? 'bold 28px Arial' : '24px Arial';
            ctx.fillStyle = index === this.selectedIndex ? '#00ffff' : '#aaaaaa';

            if (index === this.selectedIndex) {
                ctx.shadowColor = '#00ffff';
                ctx.shadowBlur = 10;
            } else {
                ctx.shadowBlur = 0;
            }

            ctx.textAlign = 'center';
            ctx.fillText(item.text, this.game.width / 2, menuY + index * menuSpacing);
        });

        ctx.restore();
    }

    // 渲染排行榜
    renderLeaderboard(ctx) {
        ctx.save();

        // 背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
        ctx.fillRect(0, 0, this.game.width, this.game.height);

        // 标题
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('排行榜', this.game.width / 2, 80);

        // 排行榜列表
        const listY = 150;
        const listSpacing = 40;

        // 表头
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('排名', 280, listY);
        ctx.textAlign = 'right';
        ctx.fillText('分数', 520, listY);

        // 列表项
        this.leaderboard.slice(0, 10).forEach((entry, index) => {
            const y = listY + (index + 1) * listSpacing;

            ctx.fillStyle = index === 0 ? '#ffd700' : index === 1 ? '#c0c0c0' : index === 2 ? '#cd7f32' : '#ffffff';
            ctx.font = 'bold 18px Arial';
            ctx.textAlign = 'left';
            ctx.fillText(`#${index + 1}`, 280, y);

            ctx.textAlign = 'right';
            ctx.fillText(entry.score.toLocaleString(), 520, y);
        });

        // 空列表提示
        if (this.leaderboard.length === 0) {
            ctx.fillStyle = '#666666';
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('暂无记录', this.game.width / 2, listY + 50);
        }

        // 返回按钮
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 24px Arial';
        ctx.fillText('返回', this.game.width / 2, this.game.height - 50);

        ctx.restore();
    }

    // 处理输入
    handleInput(key) {
        switch(this.currentMenu) {
            case 'main':
                this.handleMainMenuInput(key);
                break;
            case 'settings':
                this.handleSettingsInput(key);
                break;
            case 'leaderboard':
                this.handleLeaderboardInput(key);
                break;
            case 'weaponArsenal':
                this.handleWeaponArsenalInput(key);
                break;
        }
    }

    // 处理主菜单输入
    handleMainMenuInput(key) {
        switch(key) {
            case 'ArrowUp':
            case 'KeyW':
                this.selectedIndex = Math.max(0, this.selectedIndex - 1);
                break;
            case 'ArrowDown':
            case 'KeyS':
                this.selectedIndex = Math.min(this.mainMenuItems.length - 1, this.selectedIndex + 1);
                break;
            case 'Enter':
            case 'Space':
                this.mainMenuItems[this.selectedIndex].action();
                break;
        }
    }

    // 处理设置菜单输入
    handleSettingsInput(key) {
        switch(key) {
            case 'ArrowUp':
            case 'KeyW':
                this.selectedIndex = Math.max(0, this.selectedIndex - 1);
                break;
            case 'ArrowDown':
            case 'KeyS':
                this.selectedIndex = Math.min(this.settingsMenuItems.length - 1, this.selectedIndex + 1);
                break;
            case 'Enter':
            case 'Space':
                this.settingsMenuItems[this.selectedIndex].action();
                break;
            case 'Escape':
                this.showMainMenu();
                break;
        }
    }

    // 处理排行榜输入
    handleLeaderboardInput(key) {
        if (key === 'Enter' || key === 'Space' || key === 'Escape') {
            this.showMainMenu();
        }
    }

    // 显示主菜单
    showMainMenu() {
        this.currentMenu = 'main';
        this.selectedIndex = 0;
    }

    // 显示设置
    showSettings() {
        this.currentMenu = 'settings';
        this.selectedIndex = this.settingsMenuItems.length - 1;
    }

    // 显示排行榜
    showLeaderboard() {
        this.currentMenu = 'leaderboard';
        this.selectedIndex = 0;
    }

    // 保存分数到排行榜
    saveScore(score) {
        this.leaderboard.push({ score, date: new Date().toISOString() });
        this.leaderboard.sort((a, b) => b.score - a.score);
        this.leaderboard = this.leaderboard.slice(0, 10);

        try {
            localStorage.setItem('starFighterLeaderboard', JSON.stringify(this.leaderboard));
        } catch (e) {
            console.warn('无法保存排行榜');
        }
    }

    // 加载排行榜
    loadLeaderboard() {
        try {
            const data = localStorage.getItem('starFighterLeaderboard');
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    }

    // 绘制星星背景
    drawStars(ctx) {
        for (let i = 0; i < 100; i++) {
            const x = (i * 137.5 + this.animTime * 10 * ((i % 3) + 1)) % this.game.width;
            const y = (i * 97.3 + this.animTime * 5 * ((i % 2) + 1)) % this.game.height;
            const size = (i % 3) + 1;
            const brightness = 0.3 + (i % 5) * 0.15;

            ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 显示武器库
    showWeaponArsenal() {
        this.currentMenu = 'weaponArsenal';
        this.weaponCol = 0;
        this.weaponRow = 0;
    }

    // 渲染武器库
    renderWeaponArsenal(ctx) {
        ctx.save();

        // 背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.92)';
        ctx.fillRect(0, 0, this.game.width, this.game.height);

        // 星星背景
        this.drawStars(ctx);

        // 标题
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 20;
        ctx.fillText('武器库', this.game.width / 2, 50);
        ctx.shadowBlur = 0;

        // 积分显示
        const points = this.game.playerPoints || 0;
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 22px Arial';
        ctx.fillText(`积分: ${points}`, this.game.width / 2, 80);

        // 武器网格布局
        const gridStartX = 30;
        const gridStartY = 100;
        const cardWidth = 180;
        const cardHeight = 130;
        const gapX = 12;
        const gapY = 12;
        const cols = this.weaponsPerRow;

        this.weapons.forEach((weapon, index) => {
            const col = index % cols;
            const row = Math.floor(index / cols);
            const cx = gridStartX + col * (cardWidth + gapX);
            const cy = gridStartY + row * (cardHeight + gapY);

            const isSelected = (col === this.weaponCol && row === this.weaponRow);
            const isUnlocked = weapon.cost === 0 || this.game.isWeaponUnlocked(weapon.id);
            const isEquipped = this.game.equippedWeaponId === weapon.id;
            const canAfford = points >= weapon.cost;

            // 卡片背景
            ctx.fillStyle = isSelected ? 'rgba(0, 255, 255, 0.15)' : 'rgba(20, 20, 40, 0.8)';
            ctx.strokeStyle = isEquipped ? '#ffd700' : (isSelected ? '#00ffff' : (isUnlocked ? '#44aa44' : '#444466'));
            ctx.lineWidth = isSelected ? 3 : 1.5;
            ctx.beginPath();
            ctx.roundRect(cx, cy, cardWidth, cardHeight, 8);
            ctx.fill();
            ctx.stroke();

            // 选中发光
            if (isSelected) {
                ctx.shadowColor = '#00ffff';
                ctx.shadowBlur = 15;
                ctx.strokeStyle = 'rgba(0, 255, 255, 0.6)';
                ctx.stroke();
                ctx.shadowBlur = 0;
            }

            // 武器图标
            ctx.fillStyle = weapon.color;
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(weapon.icon, cx + cardWidth / 2, cy + 28);

            // 武器名称
            ctx.fillStyle = isUnlocked ? '#ffffff' : '#888888';
            ctx.font = 'bold 14px Arial';
            ctx.fillText(weapon.name, cx + cardWidth / 2, cy + 50);

            // 描述
            ctx.fillStyle = '#888888';
            ctx.font = '10px Arial';
            ctx.fillText(weapon.desc, cx + cardWidth / 2, cy + 66);

            // 伤害和射速
            ctx.fillStyle = '#aaaaaa';
            ctx.font = '9px Arial';
            ctx.fillText(`伤害:${weapon.damage} 射速:${(1/weapon.fireRate).toFixed(1)}/s`, cx + cardWidth / 2, cy + 80);

            // 状态/价格
            if (isEquipped) {
                ctx.fillStyle = '#ffd700';
                ctx.font = 'bold 13px Arial';
                ctx.fillText('已装备', cx + cardWidth / 2, cy + 100);
            } else if (isUnlocked) {
                ctx.fillStyle = '#44ff44';
                ctx.font = 'bold 13px Arial';
                ctx.fillText('已解锁', cx + cardWidth / 2, cy + 100);
            } else {
                ctx.fillStyle = canAfford ? '#ffaa00' : '#ff4444';
                ctx.font = 'bold 13px Arial';
                ctx.fillText(`${weapon.cost} 积分`, cx + cardWidth / 2, cy + 100);
            }

            // 免费标签
            if (weapon.cost === 0) {
                ctx.fillStyle = '#44ff44';
                ctx.font = 'bold 10px Arial';
                ctx.fillText('免费', cx + cardWidth / 2, cy + 115);
            }
        });

        // 操作提示
        ctx.fillStyle = '#666666';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('↑↓←→ 选择武器  Enter 购买/装备  Q/Esc 返回', this.game.width / 2, this.game.height - 30);

        ctx.restore();
    }

    // 处理武器库输入
    handleWeaponArsenalInput(key) {
        const totalRows = Math.ceil(this.weapons.length / this.weaponsPerRow);
        const currentIndex = this.weaponRow * this.weaponsPerRow + this.weaponCol;

        switch(key) {
            case 'ArrowUp':
            case 'KeyW':
                this.weaponRow = Math.max(0, this.weaponRow - 1);
                break;
            case 'ArrowDown':
            case 'KeyS':
                this.weaponRow = Math.min(totalRows - 1, this.weaponRow + 1);
                break;
            case 'ArrowLeft':
            case 'KeyA':
                if (this.weaponCol > 0) {
                    this.weaponCol--;
                } else if (this.weaponRow > 0) {
                    this.weaponRow--;
                    this.weaponCol = this.weaponsPerRow - 1;
                }
                break;
            case 'ArrowRight':
            case 'KeyD':
                if (this.weaponCol < this.weaponsPerRow - 1) {
                    this.weaponCol++;
                } else if (this.weaponRow < totalRows - 1) {
                    this.weaponRow++;
                    this.weaponCol = 0;
                }
                break;
            case 'Enter':
            case 'Space':
                this.purchaseWeapon(currentIndex);
                break;
            case 'Escape':
            case 'KeyQ':
                this.showMainMenu();
                break;
        }

        // 确保索引有效
        const maxRow = Math.ceil(this.weapons.length / this.weaponsPerRow) - 1;
        this.weaponRow = Math.min(this.weaponRow, maxRow);
        const maxCol = (this.weaponRow === maxRow) ? (this.weapons.length % this.weaponsPerRow || this.weaponsPerRow) - 1 : this.weaponsPerRow - 1;
        this.weaponCol = Math.min(this.weaponCol, maxCol);
    }

    // 购买/装备武器
    purchaseWeapon(index) {
        if (index < 0 || index >= this.weapons.length) return;

        const weapon = this.weapons[index];
        const points = this.game.playerPoints || 0;

        if (weapon.cost === 0 || this.game.isWeaponUnlocked(weapon.id)) {
            // 免费或已解锁 -> 装备
            this.game.equipWeapon(weapon.id);
            audio.play('powerUp');
        } else if (points >= weapon.cost) {
            // 购买并装备
            this.game.playerPoints -= weapon.cost;
            this.game.unlockWeapon(weapon.id);
            this.game.equipWeapon(weapon.id);
            this.game.saveWeaponData();
            audio.play('powerUp');
        } else {
            // 积分不足
            audio.play('damage');
        }
    }

    // 获取当前菜单
    getCurrentMenu() {
        return this.currentMenu;
    }
}