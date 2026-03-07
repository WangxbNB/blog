# 个人博客（Next.js）

这是一个支持以下能力的个人博客：

- Markdown 内容管理（后续可迁移 CMS）
- 分类 / 标签 / 归档
- 搜索
- 评论（自建 API + Prisma）
- RSS、Sitemap、Robots

## 本地开发

1. 安装依赖

```bash
pnpm install
```

2. 配置环境变量

```bash
cp .env.example .env
```

3. 初始化数据库（SQLite）

```bash
pnpm prisma generate
pnpm prisma db push
```

4. 启动开发环境

```bash
pnpm dev
```

## 在其他电脑运行

迁移到新电脑后，只需要：

```bash
pnpm install
cp .env.example .env
pnpm prisma generate
pnpm prisma db push
pnpm build
pnpm start
```

默认端口为 `3000`。

## 反向代理（推荐）

你可以通过两种方式反代：

1. 用仓库内 `docker-compose.yml`（自带 Nginx 反代）
2. 用你现有的 Nginx/Caddy，把流量转发到 `127.0.0.1:3000`

Nginx 示例配置见 `deploy/nginx/default.conf`。

## Docker 一键部署

```bash
docker compose up -d --build
```

启动后：

- `app` 容器运行 Next.js
- `nginx` 容器负责反向代理到 `app:3000`
- SQLite 数据持久化在 `blog_data` volume

更多 VPS 部署说明见 `docs/deploy-vps.md`。
