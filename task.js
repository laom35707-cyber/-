<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>寒假冲刺计划-单文件终极版</title>
    <style>
        :root { --primary: #2c3e50; --accent: #e74c3c; --success: #27ae60; --bg: #f4f7f9; }
        body { font-family: -apple-system, sans-serif; background: var(--bg); margin: 0; padding: 10px; font-size: 14px; }
        .container { max-width: 480px; margin: 0 auto; background: white; border-radius: 12px; padding: 15px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
        h2 { font-size: 1.3em; margin: 0 0 5px; text-align: center; color: var(--primary); }
        .subtitle { font-size: 0.8em; color: #888; text-align: center; margin-bottom: 15px; }

        /* 随机抽取 */
        .random-box { background: #fff5f5; border: 1px solid #ffe3e3; padding: 12px; border-radius: 8px; text-align: center; margin-bottom: 15px; }
        #suggestion { font-weight: bold; color: var(--accent); margin-bottom: 8px; min-height: 1.4em; }
        .btn-pick { background: var(--accent); color: white; border: none; padding: 6px 16px; border-radius: 20px; font-size: 0.9em; cursor: pointer; font-weight: bold; }

        /* 任务列表布局 */
        .section-header { font-size: 0.95em; font-weight: bold; color: #555; margin: 15px 0 8px; display: flex; justify-content: space-between; align-items: center; }
        .task-group { border: 1px solid #eee; border-radius: 8px; overflow: hidden; margin-bottom: 10px; }
        .task-row { border-bottom: 1px solid #f2f2f2; position: relative; }
        .task-row:last-child { border-bottom: none; }
        
        .task-main { display: flex; align-items: center; padding: 10px; cursor: pointer; }
        .check-box { width: 20px; height: 20px; border: 2px solid #ccc; border-radius: 4px; margin-right: 12px; flex-shrink: 0; position: relative; z-index: 2; }
        .task-row.done .check-box { background: var(--success); border-color: var(--success); }
        .task-row.done .check-box::after { content: '✓'; color: white; position: absolute; left: 4px; top: -2px; font-size: 14px; font-weight: bold; }
        
        .task-text { flex-grow: 1; color: #333; font-weight: 500; }
        .task-row.done .task-text { text-decoration: line-through; color: #aaa; }
        .time-tag { font-size: 0.8em; color: #999; margin-left: 8px; }

        /* 详情区 */
        .task-detail { display: none; padding: 10px 15px 12px 42px; background: #f8faff; font-size: 0.85em; color: #666; line-height: 1.5; border-top: 1px solid #edf2f7; }
        .task-detail.active { display: block; }
        .review-row { border-left: 4px solid var(--accent); }

        .footer { margin-top: 20px; text-align: center; font-size: 0.8em; color: #999; border-top: 1px solid #eee; padding-top: 10px; }
        .btn-reset { color: #999; border: none; background: none; text-decoration: underline; cursor: pointer; padding: 10px; }
    </style>
</head>
<body>

<div class="container">
    <h2>🎯 寒假全火力冲刺</h2>
    <div class="subtitle">打卡进度实时保存 | 点击文字看 PDF 手册</div>

    <div class="random-box">
        <div id="suggestion">今天想挑战哪一项？</div>
        <button class="btn-pick" onclick="pickRandom()">🎲 帮我选一项选做</button>
    </div>

    <div class="section-header" style="color: var(--accent);">📅 每日必做 (每天重置)</div>
    <div id="must-list" class="task-group"></div>

    <div class="section-header"><span>🏆 选做任务池</span> <span id="pool-progress">0/13</span></div>
    <div id="pool-list" class="task-group"></div>

    <div class="footer">
        <button class="btn-reset" onclick="resetPool()">重置 8 天周期进度</button>
    </div>
</div>

<script>
    // --- 数据区 ---
    const mustTasks = [
        { id: 'm1', cat: "语", name: "背古诗/文言文", time: "30m", detail: "<b>PDF要求：</b>早晨进行。背诵并确保能默写核心句子。" },
        { id: 'm2', cat: "英", name: "背单词(六年级起)", time: "40m", detail: "<b>PDF要求：</b>按教材顺序背诵，注意拼写及语境用法。" },
        { id: 'm3', cat: "考", name: "🌙 晚间小复盘", time: "10m", isReview: true, detail: "<b>PDF要求：</b>总结今日，确认与AI交流的错题是否真正弄懂。" }
    ];

    const poolTasks = [
        { id: 1, cat: "数", name: "数学复习+AI交流", time: "120m", detail: "<b>PDF：</b>90m做题+30m订正。不论对错都要和AI探讨最优解。" },
        { id: 2, cat: "数", name: "数学预习+AI交流", time: "120m", detail: "<b>PDF：</b>看录播做题。与AI深入交流最优解方案。" },
        { id: 3, cat: "语", name: "作文+AI二次修改", time: "90m", detail: "<b>PDF：</b>60m写+30m分析。写后根据AI建议完成<b>二次修改</b>。" },
        { id: 4, cat: "语", name: "语文做题方法练习", time: "50m", detail: "<b>PDF：</b>针对题型练习技巧。" },
        { id: 5, cat: "英", name: "语法录播+练习", time: "120m", detail: "<b>PDF：</b>晓燕语法课，配套练习必做。" },
        { id: 6, cat: "英", name: "课外练习(晓燕)", time: "40m", detail: "<b>PDF：</b>配套练习书专项巩固。" },
        { id: 7, cat: "英", name: "阅读理解练习书", time: "40m", detail: "<b>PDF：</b>限时练习，分析长难句。" },
        { id: 8, cat: "英", name: "做题方法课+练习", time: "120m", detail: "<b>PDF：</b>应用录播中的解题技巧。" },
        { id: 9, cat: "英", name: "阅读理解课+练习", time: "120m", detail: "<b>PDF：</b>学习文章结构分析。" },
        { id: 10, cat: "物", name: "物理八上+AI抽问", time: "120m", detail: "<b>PDF：</b>复述给AI听，并让AI模拟抽问。" },
        { id: 11, cat: "物", name: "物理八下+AI抽问", time: "120m", detail: "<b>PDF：</b>理解物理逻辑，通过AI自测。" },
        { id: 12, cat: "化", name: "化学八上+AI抽问", time: "120m", detail: "<b>PDF：</b>向AI转述实验性質，让AI抽问。" },
        { id: 13, cat: "化", name: "化学八下+AI抽问", time: "120m", detail: "<b>PDF：</b>模拟考试场景，AI随机考查概念。" }
    ];

    // --- 逻辑区 ---
    function init() {
        const today = new Date().toDateString();
        if (localStorage.getItem('last_date') !== today) {
            localStorage.setItem('daily_done', '[]');
            localStorage.setItem('last_date', today);
        }
        render();
    }

    function render() {
        const dDone = JSON.parse(localStorage.getItem('daily_done') || '[]');
        const pDone = JSON.parse(localStorage.getItem('pool_done') || '[]');

        const listMaker = (data, storage, type) => data.map(t => `
            <div class="task-row ${storage.includes(t.id)?'done':''} ${t.isReview?'review-row':''}">
                <div class="task-main" onclick="toggleDetail('${type}-${t.id}')">
                    <div class="check-box" onclick="event.stopPropagation(); toggleTask('${t.id}', '${type}', ${t.isReview})"></div>
                    <div class="task-text">[${t.cat}] ${t.name} <span class="time-tag">${t.time}</span></div>
                </div>
                <div id="detail-${type}-${t.id}" class="task-detail">${t.detail}</div>
            </div>
        `).join('');

        document.getElementById('must-list').innerHTML = listMaker(mustTasks, dDone, 'must');
        document.getElementById('pool-list').innerHTML = listMaker(poolTasks, pDone, 'pool');
        document.getElementById('pool-progress').innerText = `${pDone.length}/${poolTasks.length}`;
    }

    function toggleDetail(id) {
        const el = document.getElementById('detail-' + id);
        const isShow = el.classList.contains('active');
        document.querySelectorAll('.task-detail').forEach(d => d.classList.remove('active'));
        if (!isShow) el.classList.add('active');
    }

    function toggleTask(id, type, isReview) {
        let key = type === 'must' ? 'daily_done' : 'pool_done';
        let done = JSON.parse(localStorage.getItem(key) || '[]');
        if (isReview && !done.includes(id)) {
            if (!confirm("复盘确认：今天所有错题的最优解都找AI聊过了吗？")) return;
        }
        done = done.includes(id) ? done.filter(i => i != id) : [...done, id];
        localStorage.setItem(key, JSON.stringify(done));
        render();
    }

    function pickRandom() {
        const pDone = JSON.parse(localStorage.getItem('pool_done') || '[]');
        const left = poolTasks.filter(t => !pDone.includes(t.id));
        const res = document.getElementById('suggestion');
        if (!left.length) return res.innerText = "清空啦！🎉";
        const lucky = left[Math.floor(Math.random() * left.length)];
        res.innerText = `💡 建议：[${lucky.cat}] ${lucky.name}`;
    }

    function resetPool() {
        if(confirm("重置8天周期进度？")) {
            localStorage.setItem('pool_done', '[]');
            render();
        }
    }

    init();
</script>
</body>
</html>
