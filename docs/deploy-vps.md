# VPS 部署与反向代理

## 1) 前置条件

- 一台 Linux VPS（推荐 Ubuntu 22.04+）
- 已安装 Docker 与 Docker Compose
- 域名已解析到 VPS 公网 IP

## 2) 拉取代码并配置

```bash
git clone <your-repo-url> blog
cd blog
cp .env.example .env
```

编辑 `.env`：

- `SITE_URL`：改成你的正式域名，如 `https://blog.example.com`
- `COMMENTS_REQUIRE_REVIEW`：是否开启评论审核

## 3) 启动服务

```bash
docker compose up -d --build
```

检查状态：

```bash
docker compose ps
docker compose logs -f app
```

## 4) HTTPS 方案

当前仓库内置的是 HTTP 反代（80端口）。

你可以选择：

- 在宿主机 Nginx/Caddy 上做 TLS 终止，再转发到 `127.0.0.1:80`
- 或在云服务商负载均衡/CDN 层做 HTTPS

## 5) 宿主机 Nginx 反代示例（如果你不用容器内 Nginx）

```nginx
server {
  listen 80;
  server_name blog.example.com;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

## 6) 升级与回滚

升级：

```bash
git pull
docker compose up -d --build
```

回滚（回到上一个 git 提交后重建）：

```bash
git reset --hard HEAD~1
docker compose up -d --build
```

## 7) 数据说明

评论数据使用 SQLite，位置：`/app/data/dev.db`（容器内），
通过 `blog_data` volume 持久化。迁移服务器时请备份该 volume。
