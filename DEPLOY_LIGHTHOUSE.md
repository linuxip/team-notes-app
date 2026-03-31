# 使用腾讯云 Lighthouse 控制台部署团队记事工具

## 前提条件

- ✅ 已有腾讯云 Lighthouse 服务器
- ✅ 已准备好项目代码
- ⏳ 需要上传代码到服务器

---

## 步骤概览

1. 登录 Lighthouse 控制台
2. 连接到服务器
3. 安装运行环境
4. 上传代码
5. 启动应用
6. 配置防火墙
7. 访问应用

---

## 详细步骤

### 步骤 1: 登录 Lighthouse 控制台

1. 访问：https://console.cloud.tencent.com/lighthouse/instance
2. 选择你的实例（服务器）
3. 记录以下信息：
   - **公网 IP 地址**
   - **登录方式**（密码或 SSH 密钥）
   - **操作系统**（Ubuntu/CentOS）

---

### 步骤 2: 连接到服务器

#### 方法 A: 使用 Lighthouse 控制台的 Web 终端（最简单）

1. 在实例详情页，点击 **"登录"** 按钮
2. 选择 **"VNC 登录"** 或 **"登录"**
3. 输入密码完成登录
4. 你将看到类似 `root@VM-X-X-X` 的提示符

#### 方法 B: 使用 SSH 连接（推荐）

**如果你在本地电脑上：**

打开 PowerShell 或命令提示符：

```bash
# 替换 YOUR_SERVER_IP 为你的服务器公网 IP
ssh root@YOUR_SERVER_IP

# 例如：ssh root@123.456.789.0
```

输入密码后即可连接。

---

### 步骤 3: 安装运行环境

#### 如果服务器是 Ubuntu/Debian：

```bash
# 更新系统
sudo apt update

# 安装 Node.js（安装 Node 20）
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# 验证安装
node -v
npm -v

# 安装 PM2（进程管理工具）
npm install -g pm2
```

#### 如果服务器是 CentOS：

```bash
# 更新系统
sudo yum update -y

# 安装 Node.js
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo yum install -y nodejs

# 验证安装
node -v
npm -v

# 安装 PM2
npm install -g pm2
```

---

### 步骤 4: 上传代码到服务器

#### 方法 A: 使用 SFTP 工具上传（推荐）

1. 下载并安装 **FileZilla** 或 **WinSCP**（免费）
2. 连接到你的服务器：
   - 主机：服务器公网 IP
   - 用户名：root
   - 密码：你的服务器密码
   - 端口：22

3. 上传整个项目文件夹 `team-notes-app` 到服务器的 `/root/` 目录

#### 方法 B: 使用命令行上传

在你的本地电脑上（PowerShell）：

```bash
# 先将项目打包成 zip
cd c:/Users/Administrator/CodeBuddy
Compress-Archive -Path 20260331195131/* -DestinationPath team-notes-app.zip

# 使用 scp 上传（需要安装 OpenSSH 客户端）
scp team-notes-app.zip root@YOUR_SERVER_IP:/root/
```

然后在服务器上解压：

```bash
cd /root
unzip team-notes-app.zip -d team-notes-app
```

#### 方法 C: 在服务器上直接创建文件（临时方案）

如果无法上传，可以使用 Web 终端逐个创建文件：

```bash
# 创建项目目录
mkdir -p /root/team-notes-app/public
mkdir -p /root/team-notes-app/data

# 使用 nano 或 vi 编辑器创建文件
nano /root/team-notes-app/package.json
# 粘贴 package.json 内容，按 Ctrl+O 保存，Ctrl+X 退出

nano /root/team-notes-app/server.js
# 粘贴 server.js 内容

nano /root/team-notes-app/public/index.html
# 粘贴 index.html 内容

nano /root/team-notes-app/public/styles.css
# 粘贴 styles.css 内容

nano /root/team-notes-app/public/app.js
# 粘贴 app.js 内容
```

---

### 步骤 5: 安装依赖并启动应用

在服务器上执行：

```bash
# 进入项目目录
cd /root/team-notes-app

# 安装依赖
npm install

# 测试运行（可选）
node server.js
# 如果看到 "团队记事工具运行在 http://localhost:3000" 说明成功
# 按 Ctrl+C 停止

# 使用 PM2 启动应用（推荐）
pm2 start server.js --name team-notes

# 查看 PM2 状态
pm2 status

# 查看日志
pm2 logs team-notes

# 设置开机自启
pm2 save
pm2 startup
# 复制输出的命令并执行
```

---

### 步骤 6: 配置防火墙

#### 在 Lighthouse 控制台配置：

1. 进入实例详情页
2. 点击 **"防火墙"** 标签
3. 点击 **"添加规则"**
4. 添加以下规则：

   | 类型 | 端口 | 协议 | 来源 |
   |------|------|------|------|
   | HTTP | 80 | TCP | 0.0.0.0/0 |
   | 自定义 | 3000 | TCP | 0.0.0.0/0 |

5. 点击 **"确定"** 保存

#### 或使用命令行（如果系统安装了 firewalld/ufw）：

**Ubuntu (ufw):**
```bash
sudo ufw allow 3000/tcp
sudo ufw reload
```

**CentOS (firewalld):**
```bash
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --reload
```

---

### 步骤 7: 访问应用

在浏览器中访问：

```
http://YOUR_SERVER_IP:3000
```

例如：`http://123.456.789.0:3000`

如果成功，你将看到团队记事工具的主界面！

---

## 配置域名（可选）

如果你有域名，可以配置自定义域名：

### 1. 解析域名

在你的域名服务商（如阿里云、腾讯云）添加 DNS 记录：

| 类型 | 主机记录 | 记录值 |
|------|----------|--------|
| A | www | 服务器 IP |
| A | @ | 服务器 IP |

### 2. 配置 Nginx 反向代理

在服务器上安装和配置 Nginx：

```bash
# 安装 Nginx
sudo apt install nginx  # Ubuntu
# 或
sudo yum install nginx  # CentOS

# 创建配置文件
sudo nano /etc/nginx/sites-available/team-notes

# 粘贴以下内容（替换 your-domain.com）
```

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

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

```bash
# 启用配置
sudo ln -s /etc/nginx/sites-available/team-notes /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

现在可以通过 `http://your-domain.com` 访问了！

---

## 常用管理命令

### PM2 进程管理

```bash
# 查看状态
pm2 status

# 查看日志
pm2 logs team-notes

# 重启应用
pm2 restart team-notes

# 停止应用
pm2 stop team-notes

# 删除应用
pm2 delete team-notes

# 监控
pm2 monit
```

### 查看服务器资源

```bash
# CPU 和内存使用率
top

# 磁盘使用
df -h

# 查看端口占用
netstat -tlnp | grep 3000
```

---

## 数据备份

由于使用文件存储，建议定期备份：

```bash
# 备份数据目录
cd /root/team-notes-app
tar -czf backup-$(date +%Y%m%d).tar.gz data/

# 恢复数据
tar -xzf backup-20250331.tar.gz
```

---

## 更新应用

当你修改代码后：

```bash
# 方法 1: 上传新代码后
cd /root/team-notes-app
npm install
pm2 restart team-notes

# 方法 2: 使用 git（如果使用 Git 管理）
cd /root/team-notes-app
git pull
npm install
pm2 restart team-notes
```

---

## 故障排查

### 应用无法启动

```bash
# 查看详细日志
pm2 logs team-notes

# 检查端口是否被占用
netstat -tlnp | grep 3000

# 手动测试
cd /root/team-notes-app
node server.js
```

### 无法访问应用

1. 检查防火墙规则是否开放 3000 端口
2. 检查 PM2 进程是否运行：`pm2 status`
3. 检查服务器是否正常：ping 服务器 IP
4. 尝试使用本地测试：在服务器上运行 `curl http://localhost:3000`

### 内存不足

如果服务器内存较小，可以增加 swap：

```bash
# 创建 2GB swap 文件
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# 永久生效
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

## 安全建议

1. **修改默认 SSH 端口**
2. **配置 SSH 密钥登录**
3. **定期更新系统和依赖**
4. **限制防火墙访问来源 IP**
5. **启用 HTTPS（使用 Let's Encrypt）**

---

## 完成检查清单

- [ ] 服务器已安装 Node.js
- [ ] 代码已上传到服务器
- [ ] 依赖已安装
- [ ] 应用已通过 PM2 启动
- [ ] 防火墙已开放 3000 端口
- [ ] 可以通过浏览器访问应用
- [ ] 已测试创建和编辑记事

---

## 下一步

部署成功后：

1. **分享访问地址**给团队成员
2. **配置监控和备份**
3. **考虑使用域名**
4. **升级到 HTTPS**

---

需要帮助解决部署中的任何问题？随时告诉我！
