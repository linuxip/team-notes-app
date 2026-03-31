const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 数据存储文件路径
const DATA_FILE = path.join(__dirname, 'data', 'notes.json');

// 初始化数据存储
async function initDataStore() {
  const dataDir = path.join(__dirname, 'data');
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir);
  }
  
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify({ notes: [], users: [] }, null, 2));
  }
}

// 读取数据
async function readData() {
  const data = await fs.readFile(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

// 保存数据
async function saveData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// API 路由

// 获取所有记事
app.get('/api/notes', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.notes);
  } catch (error) {
    res.status(500).json({ error: '获取记事失败' });
  }
});

// 创建新记事
app.post('/api/notes', async (req, res) => {
  try {
    const { title, content, author } = req.body;
    const data = await readData();
    
    const newNote = {
      id: uuidv4(),
      title: title || '无标题',
      content: content || '',
      author: author || '匿名用户',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      collaborators: [author || '匿名用户']
    };
    
    data.notes.push(newNote);
    await saveData(data);
    
    io.emit('note:created', newNote);
    res.json(newNote);
  } catch (error) {
    res.status(500).json({ error: '创建记事失败' });
  }
});

// 更新记事
app.put('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, author } = req.body;
    const data = await readData();
    
    const noteIndex = data.notes.findIndex(n => n.id === id);
    if (noteIndex === -1) {
      return res.status(404).json({ error: '记事不存在' });
    }
    
    data.notes[noteIndex].title = title || data.notes[noteIndex].title;
    data.notes[noteIndex].content = content ?? data.notes[noteIndex].content;
    data.notes[noteIndex].updatedAt = new Date().toISOString();
    data.notes[noteIndex].author = author || data.notes[noteIndex].author;
    
    if (!data.notes[noteIndex].collaborators.includes(author)) {
      data.notes[noteIndex].collaborators.push(author);
    }
    
    await saveData(data);
    
    io.emit('note:updated', data.notes[noteIndex]);
    res.json(data.notes[noteIndex]);
  } catch (error) {
    res.status(500).json({ error: '更新记事失败' });
  }
});

// 删除记事
app.delete('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = await readData();
    
    const noteIndex = data.notes.findIndex(n => n.id === id);
    if (noteIndex === -1) {
      return res.status(404).json({ error: '记事不存在' });
    }
    
    const deletedNote = data.notes.splice(noteIndex, 1)[0];
    await saveData(data);
    
    io.emit('note:deleted', id);
    res.json({ message: '删除成功' });
  } catch (error) {
    res.status(500).json({ error: '删除记事失败' });
  }
});

// 实时协作
io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);
  
  // 用户加入
  socket.on('user:join', async (username) => {
    const data = await readData();
    if (!data.users.includes(username)) {
      data.users.push(username);
      await saveData(data);
    }
    socket.emit('users:list', data.users);
    socket.broadcast.emit('user:joined', username);
  });
  
  // 用户离开
  socket.on('disconnect', async () => {
    console.log('用户断开连接:', socket.id);
  });
  
  // 实时编辑
  socket.on('note:edit', async (data) => {
    const { id, content, author } = data;
    const notesData = await readData();
    const noteIndex = notesData.notes.findIndex(n => n.id === id);
    
    if (noteIndex !== -1) {
      notesData.notes[noteIndex].content = content;
      notesData.notes[noteIndex].updatedAt = new Date().toISOString();
      await saveData(notesData);
      
      socket.broadcast.emit('note:live-edit', {
        id,
        content,
        author,
        timestamp: new Date().toISOString()
      });
    }
  });
});

const PORT = process.env.PORT || 3000;
initDataStore().then(() => {
  server.listen(PORT, () => {
    console.log(`团队记事工具运行在 http://localhost:${PORT}`);
  });
});
