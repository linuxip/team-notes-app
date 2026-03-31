# 部署到 Render 完整指南

## 前提条件

- ✅ 项目代码已准备完成
- ⏳ 需要 GitHub 账号
- ⏳ 需要访问 Render.com

---

## 部署步骤

### 步骤 1: 创建 GitHub 账号（如果还没有）

1. 访问：https://github.com
2. 点击右上角 "Sign up"
3. 填写注册信息
4. 验证邮箱

---

### 步骤 2: 创建 GitHub 仓库

1. 登录 GitHub 后，点击右上角 "+" → "New repository"
2. 填写信息：
   - **Repository name**: `team-notes-app`
   - **Description**: `团队记事工具 - 支持实时协作`
   - **Public/Private**: 建议选择 Public（可以免费部署）
3. 点击 "Create repository"

---

### 步骤 3: 上传代码到 GitHub

**由于系统没有 Git，使用浏览器直接上传：**

#### 方法 A: 浏览器直接上传（推荐）

1. 在刚创建的 GitHub 仓库页面，点击 **"uploading an existing file"** 链接
2. 点击蓝色 **"upload files"** 按钮
3. 将以下文件拖拽到浏览器窗口（从项目文件夹中）：

   ```
   ✅ 必须上传的文件：
   - package.json
   - server.js
   - public/index.html
   - public/styles.css
   - public/app.js

   🔹 建议上传的文件：
   - README.md
   - .gitignore
   - Dockerfile
   - DEPLOY.md
   - deploy-render.md
   ```

4. **重要：保持文件夹结构**
   - 先创建 `public` 文件夹
   - 上传 index.html, styles.css, app.js 到 public 文件夹内

5. 在下方的 "Commit changes" 输入框填写：
   ```
   Initial commit: 团队记事工具
   ```

6. 点击绿色 **"Commit changes"** 按钮

#### 方法 B: 使用 GitHub Desktop

1. 下载安装：https://desktop.github.com/
2. 打开 GitHub Desktop
3. File → "Add Local Repository" → 选择项目文件夹
4. 点击 "Publish repository"
5. 填写仓库名称和描述
6. 点击 "Publish"

---

### 步骤 4: 在 Render 创建 Web Service

1. 访问：https://render.com
2. 点击右上角 **"Sign Up"**
3. 使用 GitHub 账号登录（推荐）或 Google 账号
4. 首次登录需要授权 Render 访问 GitHub：
   - 点击 "Connect account"
   - 选择 GitHub 账号
   - 点击 "Authorize TonicApp"

---

### 步骤 5: 部署应用

1. 登录 Render 后，点击顶部 **"+"** → **"New Web Service"**
2. 如果没有授权，先点击 "Connect account" 授权 GitHub
3. 在 "Connect a repository" 页面：
   - 找到并选择 `team-notes-app` 仓库
   - 点击 **"Connect"**
4. 配置部署参数：

   **Basic Information:**
   - Name: `team-notes`
   - Region: `Singapore`（新加坡，访问快）或 `Hong Kong`

   **Build & Deploy:**
   - Branch: `main`
   - Runtime: `Node`
   - Build Command: `npm install`
   - Start Command: `node server.js`

5. 在底部找到 "Instance Type"
   - 选择 **Free**（免费套餐）

6. 检查所有配置无误后，点击右下角 **"Create Web Service"**

---

### 步骤 6: 等待部署

- 首次部署需要 3-5 分钟
- 在页面可以看到部署进度（Build 和 Deploy 阶段）
- 可以点击 "View logs" 查看详细日志

**部署成功后会显示：**
- ✅ Deploy successful
- 一个访问 URL，如：`https://team-notes.onrender.com`

---

### 步骤 7: 访问应用

1. 点击 Render 页面上显示的 URL
2. 或直接在浏览器输入：`https://team-notes.onrender.com`
3. 就可以访问你的团队记事工具了！

---

## 测试应用

访问成功后：

1. **输入用户名**
2. **点击"+ 新建记事"**
3. **编辑和保存**
4. **分享 URL 给团队成员**

---

## 更新应用

如果修改了代码：

1. 重新上传文件到 GitHub
2. Render 会自动检测到更新
3. 自动重新部署

---

## 常见问题

### Q: 部署失败怎么办？

1. 点击 Render 页面上的 "View logs"
2. 查看错误信息
3. 常见错误：
   - **Module not found**: 检查 package.json 是否正确
   - **Port error**: 确保使用 PORT 环境变量（当前代码已支持）
   - **Build timeout**: 依赖安装超时

### Q: 应用无法访问？

1. 检查 Render 状态是否显示 "Live"
2. 查看日志是否有错误
3. 等待几分钟让 CDN 缓存刷新

### Q: 如何配置自定义域名？

1. 在 Render 项目中点击 "Settings"
2. 点击 "Custom Domains" → "Add Domain"
3. 输入你的域名
4. 按照提示配置 DNS

### Q: 免费版有什么限制？

- ✅ 完全免费
- ⚠️ 15 分钟无访问后休眠
- ⚠️ 休眠后首次访问需要等待 10-30 秒启动
- ✅ 有访问请求会自动唤醒
- 💡 可使用 Uptime Robot 保持唤醒

---

## 保持应用唤醒（避免休眠）

使用免费的监控服务：

1. 访问：https://uptimerobot.com
2. 注册账号
3. 点击 "Add New Monitor"
4. 配置：
   - Monitor Type: HTTPS
   - URL: 你的 Render URL
   - Monitoring Interval: 5 minutes
5. 保存后，服务会每 5 分钟 ping 一次，保持唤醒

---

## 下一步

部署成功后：

1. ✅ 分享访问地址给团队
2. 📝 测试创建和编辑记事
3. 👥 邀请团队成员使用
4. 🔔 设置 Uptime Robot 保持唤醒

---

## 技术支持

遇到问题？

1. 查看 Render 日志
2. 检查 GitHub 仓库文件是否完整
3. 重新部署
4. 或询问技术支持

---

部署成功后告诉我，我可以帮你优化或添加新功能！
