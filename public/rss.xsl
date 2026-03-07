<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:atom="http://www.w3.org/2005/Atom">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/">
    <html lang="zh-CN">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title><xsl:value-of select="rss/channel/title" /> - RSS</title>
        <style>
          body { margin: 0; padding: 24px; font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; background: #f5f7fb; color: #1f2937; }
          .wrap { max-width: 860px; margin: 0 auto; }
          .hero { border: 1px solid #d7deea; border-radius: 16px; padding: 20px; background: linear-gradient(135deg, #eff6ff, #ffffff); }
          .title { margin: 0; font-size: 30px; }
          .desc { margin: 8px 0 0; color: #475569; }
          .meta { margin-top: 12px; color: #64748b; font-size: 13px; }
          .list { margin-top: 18px; display: grid; gap: 12px; }
          .item { border: 1px solid #d7deea; border-radius: 14px; background: #fff; padding: 14px 16px; }
          .item h3 { margin: 0 0 8px; font-size: 20px; }
          .item h3 a { color: #0f3d8f; text-decoration: none; }
          .item h3 a:hover { text-decoration: underline; }
          .date { color: #64748b; font-size: 13px; margin-bottom: 8px; }
          .text { color: #334155; line-height: 1.75; }
          .tips { margin-top: 16px; color: #64748b; font-size: 13px; }
          code { background: #eef2ff; padding: 2px 6px; border-radius: 6px; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="hero">
            <h1 class="title"><xsl:value-of select="rss/channel/title" /></h1>
            <p class="desc"><xsl:value-of select="rss/channel/description" /></p>
            <p class="meta">这是 RSS 订阅预览页。订阅地址：<code><xsl:value-of select="rss/channel/atom:link/@href" /></code></p>
          </div>

          <div class="list">
            <xsl:for-each select="rss/channel/item">
              <article class="item">
                <h3><a href="{link}"><xsl:value-of select="title" /></a></h3>
                <div class="date"><xsl:value-of select="pubDate" /></div>
                <div class="text"><xsl:value-of select="description" /></div>
              </article>
            </xsl:for-each>
          </div>

          <p class="tips">说明：RSS 本质是 XML。此页面仅用于浏览器友好预览，阅读器会直接读取原始 XML。</p>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
