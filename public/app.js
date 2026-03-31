const socket = io();
let currentNoteId = null;
let currentUsername = '';
let notes = [];

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  loadNotes();
  setupEventListeners();
  
  // 从本地存储加载用户名
  const savedUsername = localStorage.getItem('username');
  if (savedUsername) {
    document.getElementById('usernameInput').value = savedUsername;
    currentUsername = savedUsername;
    joinAsUser(savedUsername);
  }
});

// 设置事件监听
function setupEventListeners() {
  // 用户名输入
  document.getElementById('usernameInput').addEventListener('change', (e) => {
    const username = e.target.value.trim();
    if (username) {
      currentUsername = username;
      localStorage.setItem('username', username);
      joinAsUser(username);
    }
  });
  
  // 实时编辑
  document.getElementById('noteContent').addEventListener('input', (e) => {
    if (currentNoteId) {
      socket.emit('note:edit', {
        id: currentNoteId,
        content: e.target.value,
        author: currentUsername
      });
    }
  });
  
  // 标题编辑
  document.getElementById('noteTitle').addEventListener('input', () => {
    updateNoteListTitle();
  });
}

// 加载记事列表
async function loadNotes() {
  try {
    const response = await fetch('/api/notes');
    notes = await response.json();
    renderNotesList();
  } catch (error) {
    console.error('加载记事失败:', error);
  }
}

// 渲染记事列表
function renderNotesList() {
  const notesList = document.getElementById('notesList');
  notesList.innerHTML = '';
  
  notes.forEach(note => {
    const noteItem = document.createElement('div');
    noteItem.className = 'note-item';
    noteItem.dataset.id = note.id;
    noteItem.innerHTML = `
      <h3>${escapeHtml(note.title)}</h3>
      <p>${escapeHtml(note.content || '无内容')}</p>
      <div class="meta">
        ${note.author ? `作者: ${escapeHtml(note.author)}` : ''} · 
        ${formatDate(note.updatedAt)}
      </div>
    `;
    noteItem.onclick = () => selectNote(note.id);
    notesList.appendChild(noteItem);
  });
}

// 选择记事
function selectNote(noteId) {
  currentNoteId = noteId;
  const note = notes.find(n => n.id === noteId);
  
  if (note) {
    document.getElementById('editorPlaceholder').style.display = 'none';
    document.getElementById('editorContainer').style.display = 'flex';
    
    document.getElementById('noteTitle').value = note.title;
    document.getElementById('noteContent').value = note.content || '';
    document.getElementById('lastEdited').textContent = `最后编辑: ${formatDate(note.updatedAt)}`;
    document.getElementById('author').textContent = note.author ? `作者: ${note.author}` : '';
    
    // 更新活动状态
    document.querySelectorAll('.note-item').forEach(item => {
      item.classList.remove('active');
      if (item.dataset.id === noteId) {
        item.classList.add('active');
      }
    });
  }
}

// 创建新记事
async function createNewNote() {
  const title = prompt('请输入记事标题:', '新记事');
  if (!title) return;
  
  try {
    const response = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        content: '',
        author: currentUsername
      })
    });
    
    const newNote = await response.json();
    notes.push(newNote);
    renderNotesList();
    selectNote(newNote.id);
  } catch (error) {
    alert('创建记事失败');
    console.error(error);
  }
}

// 保存记事
async function saveNote() {
  if (!currentNoteId) return;
  
  const title = document.getElementById('noteTitle').value.trim();
  const content = document.getElementById('noteContent').value;
  
  try {
    const response = await fetch(`/api/notes/${currentNoteId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        content,
        author: currentUsername
      })
    });
    
    const updatedNote = await response.json();
    const index = notes.findIndex(n => n.id === currentNoteId);
    if (index !== -1) {
      notes[index] = updatedNote;
    }
    renderNotesList();
    
    // 保存成功提示
    showNotification('保存成功!');
  } catch (error) {
    alert('保存失败');
    console.error(error);
  }
}

// 删除当前记事
async function deleteCurrentNote() {
  if (!currentNoteId) return;
  
  if (confirm('确定要删除这个记事吗？')) {
    try {
      await fetch(`/api/notes/${currentNoteId}`, {
        method: 'DELETE'
      });
      
      notes = notes.filter(n => n.id !== currentNoteId);
      renderNotesList();
      
      currentNoteId = null;
      document.getElementById('editorPlaceholder').style.display = 'flex';
      document.getElementById('editorContainer').style.display = 'none';
      
      showNotification('删除成功!');
    } catch (error) {
      alert('删除失败');
      console.error(error);
    }
  }
}

// 加入用户
function joinAsUser(username) {
  socket.emit('user:join', username);
}

// 更新记事列表标题
function updateNoteListTitle() {
  if (currentNoteId) {
    const noteItem = document.querySelector(`[data-id="${currentNoteId}"] h3`);
    if (noteItem) {
      noteItem.textContent = document.getElementById('noteTitle').value;
    }
  }
}

// 显示通知
function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    background: #10b981;
    color: white;
    border-radius: 0.5rem;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    animation: slideIn 0.3s ease-out;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 2000);
}

// Socket.IO 事件监听

// 记事创建
socket.on('note:created', (note) => {
  notes.push(note);
  renderNotesList();
});

// 记事更新
socket.on('note:updated', (note) => {
  const index = notes.findIndex(n => n.id === note.id);
  if (index !== -1) {
    notes[index] = note;
    renderNotesList();
    
    // 如果正在编辑这个记事，更新内容
    if (currentNoteId === note.id) {
      document.getElementById('lastEdited').textContent = `最后编辑: ${formatDate(note.updatedAt)}`;
    }
  }
});

// 记事删除
socket.on('note:deleted', (noteId) => {
  notes = notes.filter(n => n.id !== noteId);
  renderNotesList();
  
  if (currentNoteId === noteId) {
    currentNoteId = null;
    document.getElementById('editorPlaceholder').style.display = 'flex';
    document.getElementById('editorContainer').style.display = 'none';
  }
});

// 实时编辑
socket.on('note:live-edit', (data) => {
  if (currentNoteId === data.id && data.author !== currentUsername) {
    document.getElementById('noteContent').value = data.content;
    
    // 显示正在输入提示
    const typingIndicator = document.getElementById('typingIndicator');
    typingIndicator.textContent = `${data.author} 正在编辑...`;
    typingIndicator.style.display = 'block';
    
    // 3秒后隐藏提示
    setTimeout(() => {
      typingIndicator.style.display = 'none';
    }, 3000);
    
    // 更新本地数据
    const index = notes.findIndex(n => n.id === data.id);
    if (index !== -1) {
      notes[index].content = data.content;
      notes[index].updatedAt = data.timestamp;
    }
  }
});

// 用户列表
socket.on('users:list', (users) => {
  renderUsersList(users);
});

// 用户加入
socket.on('user:joined', (username) => {
  showNotification(`${username} 加入了团队`);
});

// 渲染用户列表
function renderUsersList(users) {
  const usersList = document.getElementById('usersList');
  const onlineCount = document.getElementById('onlineCount');
  
  onlineCount.textContent = users.length;
  usersList.innerHTML = users.map(user => 
    `<span class="user-badge">${escapeHtml(user)}</span>`
  ).join('');
}

// 工具函数
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diff = now - date;
  
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
  
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
