# 云端部署指南

本文档提供多种部署团队记事工具到云端的方式。

---

## 方案1：使用 Docker 部署（推荐）

### 1.1 部署到自己的云服务器

#### 准备工作
1. 购买一台云服务器（腾讯云轻量应用服务器、阿里云 ECS 等）
   - 推荐：2核4G配置
   - 系统：Ubuntu 20.04 或更高版本
2. 安装 Docker：
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   ```

#### 部署步骤
1. 将项目上传到服务器：
   ```bash
   # 本地执行
   scp -r team-notes-app user@your-server-ip:/home/
   ```

2. 构建并运行 Docker 容器：
   ```bash
   # 在服务器上执行
   cd /home/team-notes-app
   docker build -t team-notes .
   docker run -d -p 3000:3000 --name team-notes -v $(pwd)/data:/app/data team-notes
   ```

3. 配置防火墙（开放 3000 端口）

4. 访问：`http://your-server-ip:3000`

---

## 方案2：使用免费云平台

### 2.1 Render（推荐）

1. 访问 https://render.com 注册账号
2. 点击 "New +" → "Web Service"
3. 连接 GitHub 仓库（或将代码上传到 GitHub）
4. 配置：
   - Name: `team-notes`
   - Region: 选择 Singapore 或 Hong Kong
   - Branch: `main`
   - Runtime: `Node`
   - Build Command: `npm install`
   - Start Command: `node server.js`
5. 点击 "Create Web Service"
6. 等待部署完成（2-3分钟）

**注意**: Render 免费版会自动休眠，需要付费版保持常驻。

### 2.2 Railway

1. 访问 https://railway.app 注册账号
2. 点击 "New Project" → "Deploy from GitHub repo"
3. 选择你的仓库
4. Railway 会自动检测 Node.js 项目
5. 添加环境变量（如需要）
6. 点击 "Deploy"

### 2.3 Vercel（仅前端）

1. 访问 https://vercel.com 注册账号
2. 点击 "New Project"
3. 导入 GitHub 仓库
4. 配置：
   - Framework Preset: `Other`
   - Build Command: `npm install`
   - Output Directory: `public`
5. 点击 "Deploy"

**注意**: Vercel 主要是静态托管，需要单独部署后端服务。

---

## 方案3：使用腾讯云 Lighthouse

### 3.1 购买服务器

1. 访问 https://cloud.tencent.com/product/lighthouse
2. 购买轻量应用服务器
   - 地域：选择离你近的区域（如广州/上海）
   - 镜像：选择 Node.js 镜像
   - 配置：2核4G 或更高

### 3.2 部署应用

方式一：使用 Docker（推荐）
```bash
# SSH 登录服务器
ssh root@your-server-ip

# 安装 Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 上传代码后执行
cd /root/team-notes-app
docker build -t team-notes .
docker run -d -p 3000:3000 --name team-notes -v $(pwd)/data:/app/data team-notes
```

方式二：直接运行
```bash
# SSH 登录服务器
ssh root@your-server-ip

# 安装依赖
cd /root/team-notes-app
npm install

# 使用 PM2 管理进程（推荐）
npm install -g pm2
pm2 start server.js --name team-notes
pm2 save
pm2 startup
```

### 3.3 配置域名（可选）

1. 在域名提供商购买域名
2. 在 Lighthouse 控制台绑定域名
3. 配置 DNS 解析

---

## 方案4：使用 Nginx 反向代理

如果你已有服务器并安装了 Nginx：

1. 安装 Nginx：
   ```bash
   sudo apt install nginx
   ```

2. 创建配置文件 `/etc/nginx/sites-available/team-notes`：
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

3. 启用配置：
   ```bash
   sudo ln -s /etc/nginx/sites-available/team-notes /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

---

## 数据备份建议

由于使用文件存储（JSON），建议定期备份数据：

```bash
# 备份数据目录
tar -czf backup-$(date +%Y%m%d).tar.gz data/

# 恢复数据
tar -xzf backup-20250331.tar.gz
```

---

## 环境变量配置（可选）

如需配置环境变量，创建 `.env` 文件：

```env
PORT=3000
NODE_ENV=production
```

---

## 常见问题

### Q: 如何查看运行日志？
```bash
# Docker 容器
docker logs team-notes -f

# PM2
pm2 logs team-notes

# 直接运行
# 日志会输出到控制台
```

### Q: 如何更新应用？
```bash
# Docker
docker stop team-notes
docker rm team-notes
docker build -t team-notes .
docker run -d -p 3000:3000 --name team-notes -v $(pwd)/data:/app/data team-notes

# PM2
git pull
npm install
pm2 restart team-notes
```

### Q: 免费平台有什么限制？
- Render: 免费版休眠15分钟，冷启动需要时间
- Railway: 免费版有 $5/月 额度限制
- Vercel: 静态托管免费，需要单独部署后端

---

## 推荐部署方案

| 场景 | 推荐方案 |
|------|---------|
| 快速体验 | Render 或 Railway |
| 个人项目 | 腾讯云 Lighthouse（便宜） |
| 团队项目 | 自己的服务器 + Docker |
| 企业应用 | 腾讯云/阿里云 ECS + K8s |

---

需要帮助部署到特定平台？告诉我你的选择，我可以提供更详细的指导！
