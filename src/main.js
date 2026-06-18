/**
 * PHOENIX Supreme — 主进程
 *
 * 神经元超智能系统的核心
 */

const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

// ═══════════════════════════════════════════════════════════════════════════
// 全局状态
// ═══════════════════════════════════════════════════════════════════════════

let mainWindow = null;
let tray = null;
let server = null;
let io = null;

// ═══════════════════════════════════════════════════════════════════════════
// 应用配置
// ═══════════════════════════════════════════════════════════════════════════

const CONFIG = {
  window: {
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
  },
  server: {
    port: 3000,
  },
  phoenix: {
    dataDir: path.join(app.getPath('userData'), 'phoenix-data'),
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 创建主窗口
// ═══════════════════════════════════════════════════════════════════════════

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: CONFIG.window.width,
    height: CONFIG.window.height,
    minWidth: CONFIG.window.minWidth,
    minHeight: CONFIG.window.minHeight,
    frame: true,
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 10, y: 10 },
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    icon: path.join(__dirname, '../assets/icon.png'),
  });

  mainWindow.loadFile(path.join(__dirname, '../public/index-v5.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  return mainWindow;
}

// ═══════════════════════════════════════════════════════════════════════════
// 创建系统托盘
// ═══════════════════════════════════════════════════════════════════════════

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, '../assets/icon.png'));
  tray = new Tray(icon.resize({ width: 16, height: 16 }));

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示主窗口', click: () => mainWindow?.show() },
    { label: '隐藏主窗口', click: () => mainWindow?.hide() },
    { type: 'separator' },
    { label: '退出', click: () => app.quit() },
  ]);

  tray.setToolTip('PHOENIX Supreme');
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    mainWindow?.show();
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 启动API服务器
// ═══════════════════════════════════════════════════════════════════════════

function startServer() {
  const expressApp = express();
  server = http.createServer(expressApp);
  io = socketIo(server, {
    cors: {
      origin: '*',
    },
  });

  // 静态文件
  expressApp.use(express.static(path.join(__dirname, '../public')));

  // API路由
  expressApp.use(express.json());

  // 健康检查
  expressApp.get('/api/health', (req, res) => {
    res.json({ status: 'ok', version: '2.0.0' });
  });

  // 获取状态
  expressApp.get('/api/status', (req, res) => {
    res.json({
      phoenix: {
        state: 'active',
        consciousness: 0.6,
        evolution_stage: 1,
      },
      skills: {
        total: 5,
        branches: 10,
      },
    });
  });

  // WebSocket连接
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('message', (data) => {
      console.log('Message received:', data);
      // 处理消息
      handleMessage(socket, data);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  // 启动服务器
  server.listen(CONFIG.server.port, () => {
    console.log(`PHOENIX Server running on port ${CONFIG.server.port}`);
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 消息处理
// ═══════════════════════════════════════════════════════════════════════════

function handleMessage(socket, data) {
  const { type, payload } = data;

  switch (type) {
    case 'think':
      handleThink(socket, payload);
      break;
    case 'create':
      handleCreate(socket, payload);
      break;
    case 'plan':
      handlePlan(socket, payload);
      break;
    case 'execute':
      handleExecute(socket, payload);
      break;
    default:
      socket.emit('error', { message: `Unknown message type: ${type}` });
  }
}

async function handleThink(socket, payload) {
  // 模拟思考
  const result = {
    type: 'think_result',
    payload: {
      conclusion: `思考结果: ${payload.problem}`,
      confidence: 0.9,
    },
  };
  socket.emit('message', result);
}

async function handleCreate(socket, payload) {
  // 模拟创作
  const result = {
    type: 'create_result',
    payload: {
      content: `创作结果: ${payload.description}`,
      type: payload.contentType,
    },
  };
  socket.emit('message', result);
}

async function handlePlan(socket, payload) {
  // 模拟规划
  const result = {
    type: 'plan_result',
    payload: {
      goal: payload.goal,
      steps: ['步骤1', '步骤2', '步骤3'],
    },
  };
  socket.emit('message', result);
}

async function handleExecute(socket, payload) {
  // 模拟执行
  const result = {
    type: 'execute_result',
    payload: {
      tool: payload.tool,
      result: '执行成功',
    },
  };
  socket.emit('message', result);
}

// ═══════════════════════════════════════════════════════════════════════════
// IPC通信
// ═══════════════════════════════════════════════════════════════════════════

ipcMain.handle('get-status', async () => {
  return {
    phoenix: {
      state: 'active',
      consciousness: 0.6,
      evolution_stage: 1,
    },
    skills: {
      total: 5,
      branches: 10,
    },
  };
});

ipcMain.handle('minimize-window', () => {
  mainWindow?.minimize();
});

ipcMain.handle('maximize-window', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});

ipcMain.handle('close-window', () => {
  mainWindow?.hide();
});

// ═══════════════════════════════════════════════════════════════════════════
// 应用生命周期
// ═══════════════════════════════════════════════════════════════════════════

app.whenReady().then(() => {
  createMainWindow();
  createTray();
  startServer();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});

app.on('before-quit', () => {
  server?.close();
});
