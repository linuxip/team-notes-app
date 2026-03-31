# 免费部署到 Render 指南

## 步骤概览

1. 注册 Render 账号
2. 将代码上传到 GitHub
3. 在 Render 创建项目
4. 配置部署参数
5. 完成部署

---

## 详细步骤

### 步骤 1: 注册 Render 账号

1. 访问 https://render.com
2. 点击右上角 "Sign Up"
3. 选择登录方式：
   - 使用 GitHub 账号登录（推荐）
   - 或使用 Google 账号登录
4. 完成邮箱验证

### 步骤 2: 准备 GitHub 仓库

如果你还没有 GitHub 账号：
1. 访问 https://github.com 注册
2. 创建新仓库：点击右上角 "+" → "New repository"
3. 仓库名称：`team-notes-app`
4. 选择 Public（公开）或 Private（私有）
5. 点击 "Create repository"

**上传项目代码到 GitHub**：

```bash
# 在项目目录下执行
cd c:/Users/Administrator/CodeBuddy/20260331195131

# 初始化 Git（如果还没有）
git init
git add .
git commit -m "Initial commit: 团队记事工具"

# 关联远程仓库（替换 YOUR_USERNAME）
git remote add origin https://github.com/YOUR_USERNAME/team-notes-app.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

或者使用 GitHub Desktop 上传：
1. 安装 GitHub Desktop：https://desktop.github.com/
2. 打开 GitHub Desktop
3. File → Add Local Repository → 选择你的项目文件夹
4. 点击 "Publish repository"

### 步骤 3: 在 Render 创建 Web Service

1. 登录 Render 后，点击顶部 "+" 按钮
2. 选择 "New Web Service"
3. 如果是第一次使用，Render 会请求连接 GitHub：
   - 点击 "Connect account"
   - 授权 Render 访问你的 GitHub 仓库
   - 选择要部署的仓库（team-notes-app）
   - 点击 "Connect"

### 步骤 4: 配置部署参数

在 "Create a new Web Service" 页面填写以下信息：

**基本信息**
- **Name**: `team-notes`（或任意名称）
- **Region**: `Singapore`（新加坡，访问快）或 `Hong Kong`（香港）

**构建配置**
- **Branch**: `main`
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `node server.js`

**环境变量（可选，但推荐添加）**
点击 "Advanced" → "Add Environment Variable"：
- Key: `PORT` → Value: `3000`
- Key: `NODE_ENV` → Value: `production`

**实例类型**
- **Instance Type**: `Free`（免费）

### 步骤 5: 启动部署

1. 检查所有配置无误
2. 点击右下角 "Create Web Service"
3. 等待部署完成（首次部署约 3-5 分钟）
4. 部署完成后，会显示一个 `.onrender.com` 结尾的 URL

### 步骤 6: 访问应用

部署成功后：
1. 点击显示的 URL（例如：`https://team-notes.onrender.com`）
2. 就可以访问你的团队记事工具了！

---

## 重要提示

### 关于 Render 免费版限制

- ✅ **完全免费**：无需信用卡
- ⚠️ **休眠机制**：15分钟无访问后自动休眠
- ⚠️ **冷启动**：休眠后首次访问需要等待 10-30 秒启动
- ✅ **自动恢复**：有访问请求时会自动唤醒
- ⏱️ **运行时间**：活跃时可以持续运行，休眠不扣费用

### 如何避免休眠？

如果需要 24/7 在线，可以考虑：

**方案 A**: 使用免费监控服务保持唤醒
- 使用 Uptime Robot (https://uptimerobot.com)
- 每 10 分钟 ping 一次你的 Render URL

**方案 B**: 升级到付费版
- Starter 计划：$7/月，无休眠限制

---

## 常见问题

### Q: 部署失败怎么办？

1. 查看 Render 部署日志：
   - 进入项目详情页
   - 点击 "Events" → "View logs"

2. 常见错误解决：
   - **Module not found**: 检查 `package.json` 中的依赖是否正确
   - **Port in use**: 确保使用环境变量 `PORT` 而不是硬编码端口
   - **Build timeout**: 依赖安装超时，可以添加缓存或简化依赖

### Q: 如何更新代码？

1. 修改代码后推送到 GitHub：
   ```bash
   git add .
   git commit -m "Update code"
   git push
   ```

2. Render 会自动检测到更新并重新部署

### Q: 如何查看实时日志？

在 Render 控制台：
1. 进入你的 Web Service
2. 点击 "Logs"
3. 可以看到实时运行日志

### Q: 数据会持久化吗？

⚠️ **重要提示**：Render 免费版每次部署会重置文件系统，数据不会持久化！

**解决方案**：升级到 Starter 计划（$7/月），可以启用持久化存储。

### Q: 如何配置自定义域名？

1. 在 Render 项目中点击 "Settings"
2. 点击 "Custom Domains" → "Add Domain"
3. 输入你的域名并按照提示配置 DNS

---

## 备选免费方案：Railway

如果 Render 不方便，也可以尝试 Railway：

### Railway 部署步骤

1. 访问 https://railway.app 注册
2. 点击 "New Project" → "Deploy from GitHub repo"
3. 选择你的仓库
4. Railway 会自动检测 Node.js
5. 点击 "Deploy"
6. Railway 会提供一个 `.railway.app` 结尾的 URL

**Railway 限制**：
- 免费额度：$5/月（包含一定使用量）
- 超出后会暂停服务

---

## 快速部署检查清单

在部署前，请确认：

- [ ] 已创建 GitHub 仓库并上传代码
- [ ] `package.json` 配置正确
- [ ] `server.js` 可以在本地正常运行
- [ ] 已注册 Render 账号
- [ ] 已授权 Render 访问 GitHub
- [ ] 配置了正确的 Start Command: `node server.js`

---

## 下一步

部署成功后：

1. **测试应用**：访问 URL 并创建一个记事测试
2. **分享给团队**：将 URL 发送给团队成员
3. **设置监控**（可选）：使用 Uptime Robot 避免休眠

---

需要我帮你解决部署过程中的任何问题吗？
