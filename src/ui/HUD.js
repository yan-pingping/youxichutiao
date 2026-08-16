// HUD类 - 游戏界面显示（支持多人模式）
class HUD {
    constructor(game) {
        this.game = game;
        this.score = 0;
        this.level = 1;
    }

    // 更新HUD
    update() {
        this.score = this.game.score;
        this.level = this.game.level;
    }

    // 渲染HUD
    render(ctx) {
        // 顶部HUD
        this.renderTopHUD(ctx);

        // 底部HUD
        this.renderBottomHUD(ctx);
    }

    // 渲染顶部HUD
    renderTopHUD(ctx) {
        const players = this.game.players;

        ctx.save();

        // 分数显示（居中）
        const scoreX = this.game.width / 2;
        const scoreY = 30;

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 10;
        ctx.fillText(`分数: ${this.score.toLocaleString()}`, scoreX, scoreY);
        ctx.shadowBlur = 0;

        // 积分显示（右上角）
        const points = this.game.playerPoints || 0;
        const equippedId = this.game.equippedWeaponId;
        let weaponName = '';
        if (equippedId !== undefined && equippedId !== null) {
            const w = WEAPONS.find(wp => wp.id === equippedId);
            if (w) weaponName = w.name;
        }

        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`积分: ${points}`, this.game.width - 20, 25);
        if (weaponName) {
            ctx.fillStyle = '#ff8800';
            ctx.font = 'bold 14px Arial';
            ctx.fillText(`武器: ${weaponName}`, this.game.width - 20, 45);
        }

        // 多玩家状态显示
        if (players.length > 0) {
            // 左上方玩家状态
            const totalWidth = players.length * 140 + (players.length - 1) * 10;
            let startX = 20;
            let y = 20;

            players.forEach((player, index) => {
                if (!player.alive) {
                    startX += 150;
                    return;
                }

                const x = startX;

                // 玩家编号
                ctx.fillStyle = player.color;
                ctx.font = 'bold 14px Arial';
                ctx.textAlign = 'left';
                ctx.fillText(`${player.name}`, x, y + 5);

                // 血量条
                const hpBarWidth = 80;
                const hpBarHeight = 6;
                const hpBarX = x;
                const hpBarY = y + 12;

                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(hpBarX - 1, hpBarY - 1, hpBarWidth + 2, hpBarHeight + 2);

                ctx.fillStyle = '#333333';
                ctx.fillRect(hpBarX, hpBarY, hpBarWidth, hpBarHeight);

                // 血量颜色
                const hpRatio = player.health / player.maxHealth;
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

                // 能量条
                const enBarWidth = 80;
                const enBarHeight = 4;
                const enBarX = x;
                const enBarY = y + 22;

                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                ctx.fillRect(enBarX - 1, enBarY - 1, enBarWidth + 2, enBarHeight + 2);

                const enGradient = ctx.createLinearGradient(enBarX, enBarY, enBarX + enBarWidth, enBarY);
                enGradient.addColorStop(0, '#ffff00');
                enGradient.addColorStop(0.5, '#ff8800');
                enGradient.addColorStop(1, '#ff4400');

                ctx.fillStyle = '#333333';
                ctx.fillRect(enBarX, enBarY, enBarWidth, enBarHeight);

                ctx.fillStyle = enGradient;
                ctx.fillRect(enBarX, enBarY, enBarWidth * (player.energy / player.maxEnergy), enBarHeight);

                // 款式名称
                const styleNames = {
                    fighter: '战机',
                    bomber: '轰炸机',
                    scout: '侦察机',
                    heavy: '重型机',
                    stealth: '隐形机'
                };
                ctx.fillStyle = player.color;
                ctx.font = '11px Arial';
                ctx.textAlign = 'left';
                ctx.fillText(styleNames[player.currentStyle], x, y + 35);

                startX += 150;
            });

            // 死亡玩家提示
            const deadPlayers = players.filter(p => !p.alive);
            if (deadPlayers.length > 0) {
                const deadText = deadPlayers.map(p => `${p.name}已阵亡`).join('  ');
                ctx.fillStyle = '#ff4444';
                ctx.font = 'bold 12px Arial';
                ctx.textAlign = 'left';
                ctx.fillText(deadText, 20, 60);
            }
        }

        ctx.restore();
    }

    // 渲染底部HUD
    renderBottomHUD(ctx) {
        const player = this.game.player;
        if (!player) return;

        ctx.save();
        ctx.font = 'bold 18px Arial';

        // 波次显示
        const waveX = 20;
        const waveY = this.game.height - 20;

        ctx.fillStyle = '#00ffff';
        ctx.textAlign = 'left';
        ctx.fillText(`波次: ${this.level}`, waveX, waveY);

        // 武器等级显示（显示当前主玩家信息）
        const weaponX = this.game.width / 2;
        const weaponY = this.game.height - 20;

        const styleNames = {
            fighter: '战机',
            bomber: '轰炸机',
            scout: '侦察机',
            heavy: '重型机',
            stealth: '隐形机'
        };
        const bulletNames = {
            fighter: '回旋镖',
            bomber: '炸弹',
            scout: '53闪电',
            heavy: '书山',
            stealth: '针管'
        };
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(`款式: ${styleNames[player.currentStyle]} | 子弹: ${bulletNames[player.currentStyle]}`, weaponX, weaponY);

        // 切换提示
        const playerCount = this.game.players.length;
        if (playerCount === 1) {
            ctx.fillStyle = '#666666';
            ctx.font = '12px Arial';
            ctx.fillText('WASD/方向键 移动 | Z/X 切换款式 | Space 必杀', weaponX, weaponY + 18);
        } else {
            ctx.fillStyle = '#666666';
            ctx.font = '12px Arial';
            ctx.fillText(`P1: WASD移动 Z/X切换 Space必杀 | P2: IJKL移动 U/O切换 H必杀 | P3: 8456移动 7/9切换 0必杀`, weaponX, weaponY + 18);
        }

        // 攻击加成提示
        if (player.damageMultiplier > 1) {
            ctx.fillStyle = '#ff8800';
            ctx.font = 'bold 18px Arial';
            ctx.fillText('攻击翻倍!', weaponX, weaponY - 25);
        }

        // BOSS状态显示
        const boss = this.game.entities.find(e => e instanceof Boss);
        if (boss && !boss.isWarning && !boss.isEntering) {
            const bossHealth = Math.floor((boss.health / boss.maxHealth) * 100);
            const bossX = this.game.width - 20;
            const bossY = this.game.height - 20;

            const bossNames = {
                mini: '幼体',
                mid: '成熟体',
                final: '完全体'
            };

            ctx.fillStyle = '#ff4444';
            ctx.textAlign = 'right';
            ctx.fillText(`BOSS(${bossNames[boss.type]}): ${bossHealth}%`, bossX, bossY);
        }

        ctx.restore();
    }

    // 渲染暂停界面
    renderPause(ctx) {
        ctx.save();

        // 半透明背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, this.game.width, this.game.height);

        // 暂停标题
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 20;
        ctx.fillText('游戏暂停', this.game.width / 2, this.game.height / 2 - 50);

        ctx.shadowBlur = 0;

        // 提示文字
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px Arial';
        ctx.fillText('按 P 或 ESC 继续游戏', this.game.width / 2, this.game.height / 2 + 20);
        ctx.fillText('按 Q 返回主菜单', this.game.width / 2, this.game.height / 2 + 50);

        ctx.restore();
    }

    // 渲染游戏结束界面
    renderGameOver(ctx) {
        ctx.save();

        // 半透明背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, this.game.width, this.game.height);

        // 游戏结束标题
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#ff4444';
        ctx.shadowBlur = 20;
        ctx.fillText('游戏结束', this.game.width / 2, this.game.height / 2 - 100);

        ctx.shadowBlur = 0;

        // 玩家统计
        const players = this.game.players;
        let statY = this.game.height / 2 - 40;

        if (players.length > 1) {
            ctx.fillStyle = '#ffffff';
            ctx.font = '20px Arial';
            ctx.fillText('各玩家统计:', this.game.width / 2, statY);
            statY += 30;

            players.forEach(player => {
                ctx.fillStyle = player.alive ? player.color : '#666666';
                ctx.font = 'bold 18px Arial';
                const status = player.alive ? '存活' : '阵亡';
                ctx.fillText(`${player.name}: ${status}  血量: ${player.health}/${player.maxHealth}`, this.game.width / 2, statY);
                statY += 25;
            });

            statY += 10;
        }

        // 最终分数
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px Arial';
        ctx.fillText('最终得分', this.game.width / 2, statY);

        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 36px Arial';
        ctx.fillText(`${this.score.toLocaleString()}`, this.game.width / 2, statY + 40);

        // 提示文字
        ctx.fillStyle = '#aaaaaa';
        ctx.font = '20px Arial';
        ctx.fillText('按 Enter 重新开始', this.game.width / 2, statY + 90);
        ctx.fillText('按 Q 返回主菜单', this.game.width / 2, statY + 120);

        ctx.restore();
    }

    // 渲染BOSS警告
    renderBossWarning(ctx) {
        ctx.save();

        // 闪烁背景
        const alpha = Math.sin(Date.now() / 100) * 0.3 + 0.7;
        ctx.fillStyle = `rgba(255, 0, 0, ${alpha * 0.2})`;
        ctx.fillRect(0, 0, this.game.width, this.game.height);

        // 获取 BOSS 实例
        const boss = this.game.entities.find(e => e instanceof Boss);

        // BOSS警告文字
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#ff4444';
        ctx.shadowBlur = 30;

        // 文字抖动效果
        const shakeX = (Math.random() - 0.5) * 10;
        const shakeY = (Math.random() - 0.5) * 10;
        ctx.fillText('⚠️ BOSS来袭 ⚠️', this.game.width / 2 + shakeX, this.game.height / 2 - 40 + shakeY);

        ctx.shadowBlur = 0;

        // 警告进度条
        if (boss && boss.warningProgress !== undefined) {
            const barWidth = 400;
            const barHeight = 12;
            const barX = this.game.width / 2 - barWidth / 2;
            const barY = this.game.height / 2 + 10;

            // 背景
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4);

            // 进度
            const progressGradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
            progressGradient.addColorStop(0, '#ff4444');
            progressGradient.addColorStop(0.5, '#ff8800');
            progressGradient.addColorStop(1, '#ffff00');

            ctx.fillStyle = progressGradient;
            ctx.fillRect(barX, barY, barWidth * boss.warningProgress, barHeight);

            // 边框
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(barX, barY, barWidth, barHeight);

            // 倒计时文字
            const seconds = Math.max(0, Math.ceil(boss.warningTime));
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 18px Arial';
            ctx.fillText(`BOSS 降临中... ${seconds}秒`, this.game.width / 2, barY + barHeight + 30);
        }

        ctx.restore();
    }
}