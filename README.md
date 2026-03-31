# 团队记事工具

一个支持实时协作的团队记事应用，让团队成员可以共同编辑和管理记事。

## 功能特性

- ✅ **记事管理**: 创建、编辑、删除记事
- ✅ **实时协作**: 多人可以同时编辑同一记事
- ✅ **用户管理**: 支持多个用户同时在线
- ✅ **自动保存**: 编辑内容实时保存
- ✅ **用户状态**: 查看在线用户列表
- ✅ **现代化UI**: 简洁美观的用户界面

## 技术栈

- **后端**: Node.js + Express
- **实时通信**: Socket.IO
- **前端**: 原生 HTML/CSS/JavaScript
- **数据存储**: JSON 文件存储

## 安装步骤

### 1. 安装依赖

```bash
npm install
```

### 2. 启动应用

```bash
npm start
```

应用将在 `http://localhost:3000` 启动

### 开发模式（自动重启）

```bash
npm run dev
```

## 使用说明

### 1. 输入用户名

在页面顶部输入框中输入你的名字，用于标识你的身份。

### 2. 创建新记事

点击左侧边栏的 "+ 新建记事" 按钮，输入标题即可创建。

### 3. 编辑记事

- 点击左侧列表中的记事进行编辑
- 修改标题和内容
- 点击"保存"按钮保存更改

### 4. 实时协作

- 多个用户可以同时打开应用
- 当有人编辑记事时，其他用户会实时看到内容更新
- 底部显示当前在线的用户列表

### 5. 删除记事

选中记事后，点击右上角的"删除"按钮。

## API 接口

### 获取所有记事
```
GET /api/notes
```

### 创建新记事
```
POST /api/notes
Content-Type: application/json

{
  "title": "记事标题",
  "content": "记事内容",
  "author": "作者名"
}
```

### 更新记事
```
PUT /api/notes/:id
Content-Type: application/json

{
  "title": "新标题",
  "content": "新内容",
  "author": "编辑者"
}
```

### 删除记事
```
DELETE /api/notes/:id
```

## Socket.IO 事件

### 客户端发送

- `user:join`: 用户加入
- `note:edit`: 实时编辑

### 服务端发送

- `note:created`: 记事创建
- `note:updated`: 记事更新
- `note:deleted`: 记事删除
- `note:live-edit`: 实时编辑
- `users:list`: 用户列表
- `user:joined`: 用户加入

## 数据存储

数据存储在 `data/notes.json` 文件中，包含：
- `notes`: 记事数组
- `users`: 用户列表

## 项目结构

```
team-notes-app/
├── package.json           # 项目配置
├── server.js              # 服务器主文件
├── public/
│   ├── index.html         # 主页面
│   ├── styles.css         # 样式文件
│   └── app.js             # 前端逻辑
├── data/
│   └── notes.json         # 数据存储
└── README.md              # 说明文档
```

## 浏览器支持

- Chrome/Edge (推荐)
- Firefox
- Safari
- 其他现代浏览器

## 注意事项

- 数据存储在本地文件中，请定期备份
- 首次运行会自动创建 `data` 目录和数据文件
- 建议在生产环境使用数据库替代 JSON 文件存储

## 许可证

MIT License
