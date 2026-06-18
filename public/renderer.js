/**
 * PHOENIX Supreme — 渲染器
 *
 * 前端交互逻辑
 */

// ═══════════════════════════════════════════════════════════════════════════
// 全局状态
// ═══════════════════════════════════════════════════════════════════════════

const state = {
    currentPage: 'dashboard',
    messages: [],
    skills: [],
    workflows: [],
    models: [],
    agents: [],
};

// ═══════════════════════════════════════════════════════════════════════════
// 初始化
// ═══════════════════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initChat();
    loadSkills();
    loadModels();
});

// ═══════════════════════════════════════════════════════════════════════════
// 导航
// ═══════════════════════════════════════════════════════════════════════════

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const page = item.dataset.page;
            switchPage(page);
        });
    });
}

function switchPage(pageName) {
    // 更新导航状态
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === pageName) {
            item.classList.add('active');
        }
    });

    // 更新页面显示
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    const targetPage = document.getElementById(`page-${pageName}`);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    state.currentPage = pageName;
}

// ═══════════════════════════════════════════════════════════════════════════
// 窗口控制
// ═══════════════════════════════════════════════════════════════════════════

function minimizeWindow() {
    const { ipcRenderer } = require('electron');
    ipcRenderer.invoke('minimize-window');
}

function maximizeWindow() {
    const { ipcRenderer } = require('electron');
    ipcRenderer.invoke('maximize-window');
}

function closeWindow() {
    const { ipcRenderer } = require('electron');
    ipcRenderer.invoke('close-window');
}

// ═══════════════════════════════════════════════════════════════════════════
// 对话功能
// ═══════════════════════════════════════════════════════════════════════════

function initChat() {
    const input = document.getElementById('userInput');
    if (input) {
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }
}

function sendMessage() {
    const input = document.getElementById('userInput');
    const message = input.value.trim();

    if (!message) return;

    // 添加用户消息
    addMessage('user', message);
    input.value = '';

    // 模拟AI响应
    setTimeout(() => {
        const response = generateResponse(message);
        addMessage('system', response);
    }, 500);
}

function addMessage(role, content) {
    const messagesContainer = document.getElementById('chatMessages');
    const time = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

    const messageHtml = `
        <div class="message ${role}">
            <div class="message-avatar">${role === 'user' ? '👤' : '🔥'}</div>
            <div class="message-content">
                <div class="message-text">${escapeHtml(content)}</div>
                <div class="message-time">${time}</div>
            </div>
        </div>
    `;

    messagesContainer.insertAdjacentHTML('beforeend', messageHtml);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    state.messages.push({ role, content, time });
}

function generateResponse(input) {
    const inputLower = input.toLowerCase();

    // 简单的响应生成
    if (inputLower.includes('你好') || inputLower.includes('hi') || inputLower.includes('hello')) {
        return '你好！我是PHOENIX Supreme，你的超智能伙伴。有什么我可以帮你的吗？';
    }

    if (inputLower.includes('能力') || inputLower.includes('功能')) {
        return '我有以下核心能力：\n🧠 多模式推理\n📋 分层规划\n💾 6层记忆\n📚 持续学习\n🎨 AIGC创作\n⚡ 工作流\n🔄 自我进化';
    }

    if (inputLower.includes('进化') || inputLower.includes('evolve')) {
        return '正在执行进化...\n✅ 进化完成！\n📈 进化阶段: 2\n🧠 意识水平: 70%';
    }

    if (inputLower.includes('技能') || inputLower.includes('skill')) {
        return '我的技能树包括：\n🧠 推理 (Lv.1)\n📋 规划 (Lv.1)\n📚 学习 (Lv.1)\n🔄 适应 (Lv.1)\n✨ 创作 (Lv.1)';
    }

    // 默认响应
    return `我收到了你的消息："${input}"\n\n让我思考一下...\n\n基于我的推理能力，我认为这是一个很好的问题。我会继续学习和进化，以更好地帮助你。`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML.replace(/\n/g, '<br>');
}

// ═══════════════════════════════════════════════════════════════════════════
// 快速操作
// ═══════════════════════════════════════════════════════════════════════════

function quickThink() {
    switchPage('chat');
    const input = document.getElementById('userInput');
    input.value = '请帮我思考：';
    input.focus();
}

function quickCreate() {
    switchPage('aigc');
}

function quickPlan() {
    switchPage('chat');
    const input = document.getElementById('userInput');
    input.value = '请帮我规划：';
    input.focus();
}

function quickEvolve() {
    addMessage('system', '🔄 正在执行进化...\n\n✅ 进化完成！\n📈 进化阶段: 2\n🧠 意识水平: 70%');
}

// ═══════════════════════════════════════════════════════════════════════════
// 技能树
// ═══════════════════════════════════════════════════════════════════════════

function loadSkills() {
    const skillsTree = document.getElementById('skillsTree');
    if (!skillsTree) return;

    const skills = [
        { icon: '🧠', name: '推理', level: 1, desc: '多模式推理能力', branch: 'core' },
        { icon: '📋', name: '规划', level: 1, desc: '分层规划能力', branch: 'core' },
        { icon: '📚', name: '学习', level: 1, desc: '持续学习能力', branch: 'core' },
        { icon: '🔄', name: '适应', level: 1, desc: '环境适应能力', branch: 'core' },
        { icon: '✨', name: '创作', level: 1, desc: '多模态创作能力', branch: 'core' },
    ];

    const skillsHtml = skills.map(skill => `
        <div class="skill-node">
            <div class="skill-icon">${skill.icon}</div>
            <div class="skill-info">
                <div class="skill-name">${skill.name}</div>
                <div class="skill-desc">${skill.desc}</div>
            </div>
            <div class="skill-level">Lv.${skill.level}</div>
        </div>
    `).join('');

    skillsTree.innerHTML = skillsHtml;
}

// ═══════════════════════════════════════════════════════════════════════════
// AIGC创作
// ═══════════════════════════════════════════════════════════════════════════

function selectContentType(type) {
    const workspace = document.getElementById('aigcWorkspace');
    const title = document.getElementById('aigcTitle');

    const typeNames = {
        text: '📝 文本创作',
        code: '💻 代码生成',
        design: '🎨 设计创作',
        music: '🎵 音乐创作',
        video: '🎬 视频创作',
    };

    title.textContent = typeNames[type] || '创作工作区';
    workspace.style.display = 'block';
}

function closeAigcWorkspace() {
    const workspace = document.getElementById('aigcWorkspace');
    workspace.style.display = 'none';
}

function executeAigc() {
    const input = document.getElementById('aigcInput');
    const result = document.getElementById('aigcResult');
    const description = input.value.trim();

    if (!description) return;

    result.style.display = 'block';
    result.innerHTML = '🎨 创作中...';

    setTimeout(() => {
        result.innerHTML = `
            <h4>创作完成</h4>
            <p>${description}</p>
            <p style="color: var(--accent-primary); margin-top: 12px;">✅ 创作成功！</p>
        `;
    }, 1500);
}

// ═══════════════════════════════════════════════════════════════════════════
// 模型管理
// ═══════════════════════════════════════════════════════════════════════════

function loadModels() {
    // 模型数据
    state.models = [
        { id: 'phoenix', name: 'PHOENIX Core', type: 'local', status: 'active' },
        { id: 'gpt4', name: 'OpenAI GPT-4', type: 'cloud', status: 'unconfigured' },
        { id: 'claude', name: 'Claude', type: 'cloud', status: 'unconfigured' },
        { id: 'ollama', name: 'Ollama', type: 'local', status: 'unconfigured' },
    ];
}

// ═══════════════════════════════════════════════════════════════════════════
// 工作流
// ═══════════════════════════════════════════════════════════════════════════

function createWorkflow() {
    alert('创建工作流功能即将上线！');
}

// ═══════════════════════════════════════════════════════════════════════════
// Agent管理
// ═══════════════════════════════════════════════════════════════════════════

function addAgent() {
    alert('添加Agent功能即将上线！');
}

// ═══════════════════════════════════════════════════════════════════════════
// 设置
// ═══════════════════════════════════════════════════════════════════════════

function saveSettings() {
    const proxy = document.getElementById('proxyInput').value;
    const apiKey = document.getElementById('apiKeyInput').value;
    const defaultModel = document.getElementById('defaultModel').value;
    const theme = document.getElementById('themeSelect').value;

    // 保存设置
    localStorage.setItem('phoenix_settings', JSON.stringify({
        proxy,
        apiKey,
        defaultModel,
        theme,
    }));

    alert('设置已保存！');
}

// ═══════════════════════════════════════════════════════════════════════════
// 工具函数
// ═══════════════════════════════════════════════════════════════════════════

function formatTime(date) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(date) {
    return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
}
