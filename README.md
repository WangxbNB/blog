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

管理员后台密码在 `.env` 中配置：

```bash
ADMIN_PASSWORD="你的后台密码"
ADMIN_SESSION_SECRET="一段随机长字符串"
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

如需修改默认端口，在 `.env` 中添加或修改：

```bash
PORT="3000"
```

例如改成 `8080`：`PORT="8080"`。

生产启动命令使用：

```bash
pnpm start
```

说明：不要手动只运行 `node .next/standalone/server.js` 后就拷贝目录到其他电脑。
`standalone` 运行时还需要 `/.next/static` 和 `/public` 资源，否则页面会只剩文字（CSS 404）。
当前 `pnpm start` 已自动同步这些资源。

## RSS 订阅说明

- 主地址：`/rss.xml`
- 兼容地址：`/feed.xml`
- 本机预览：`http://localhost:3000/rss.xml`

注意：上线后请把 `.env` 里的 `SITE_URL` 改成真实域名（如 `https://blog.example.com`），
否则 RSS 中的文章链接会保留为本地地址。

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
