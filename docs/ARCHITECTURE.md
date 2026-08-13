# 技术架构

## 底座

**ShipAny TanStack 版**（`shipany-tanstack-main`）。

| 层 | 技术 |
|---|---|
| 框架 | TanStack Start 1.168 + TanStack Router 1.170 |
| 构建 | Vite 8 + Nitro 3 |
| UI | React 19 + Tailwind 4 + shadcn + base-ui |
| DB | Drizzle ORM（D1 / SQLite / Postgres / MySQL 可切） |
| i18n | Paraglide (inlang) — en 不带前缀，zh 在 `/zh` |
| 内容 | `@mdx-js/rollup` + `import.meta.glob` eager |
| 邮件 | Resend |
| 部署 | **Cloudflare Workers + D1**（`pnpm cf:deploy`），托管成本 ≈ $0 |

选它的理由：用户已发过 2 个 ShipAny 站；用户优先级明确「框架排最后」。TanStack Start 比 Next.js 新，但 SSR 出的是完整 HTML + meta，Google 不关心框架，SEO 风险接近零。

## 底座已具备（不要重复造）

| 能力 | 位置 |
|---|---|
| SSR 默认开 | 框架级 |
| 每路由 `head:` API（title / description / canonical） | `src/routes/*/*.tsx` |
| 动态 sitemap.xml + hreflang alternates | `src/routes/sitemap[.]xml.ts` |
| robots.txt | `src/routes/robots[.]txt.ts` |
| **双语 MDX 内容管线**（`slug.en.mdx` / `slug.zh.mdx`） | `src/content/posts/index.ts` |
| `<html lang>` 正确输出 | `src/routes/__root.tsx` |
| GA + Plausible | `src/components/analytics/` |

MDX 管线是关键 — 双语内容 + sitemap 自动收录已打通，不需要另外接 contentlayer。

## 必须补的四样

### 1. Nitro 预渲染

`vite.config.ts` 无 prerender 配置，全部 SSR on-demand。场景页是纯静态内容，应预渲染。

加 Nitro `prerender.routes`，把 `/how-long-to-learn/*`、`/how-we-test`、`/compare/*` 静态化。

### 2. JSON-LD

全项目零结构化数据。需要：

| Schema | 用在 |
|---|---|
| `FAQPage` | 场景页 |
| `SoftwareApplication` | `/calculator` |
| `Review` / `ItemList` | `/courses/*`、`/compare/*` |

做成 `src/components/seo/json-ld.tsx`，通过路由 `head:` 的 `scripts` 注入。

### 3. 出站追踪路由 `/go/$merchant`

照抄 `sitemap[.]xml.ts` 的 `createFileRoute` + `server.handlers.GET` 模式。

必须记录的字段（缺一个都不许上线）：

```ts
{
  merchant,     // 商家 slug
  fromPage,     // 来源页面路径
  variant,      // A/B 变体
  profile,      // 计算器输入指纹（语种/目标等级/预算档）
  referrer,
  ts,
}
```

`profile` 是关键 — 没有它无法回答「哪类用户在哪个页面转化」，也就无法满足 `docs/PRODUCT.md` 的验证门槛「转化来自 ≥2 个查询簇」。

### 4. og:image / twitter card

`__root.tsx` 只出了 title + description。Reddit 分享无预览图 = 直接损失点击。这是 Reddit 渠道的硬伤，优先级高于视觉美化。

## 必须改的坑

`src/routes/robots[.]txt.ts` 有 `Disallow: /*?*` — 屏蔽所有带 query param 的 URL。

问题：Disallow 阻止**抓取**，不阻止**索引**。有人在 Reddit 贴 `/results?...` 链接，Google 仍可能收录一个无内容 URL。

**改法**：删掉 `Disallow: /*?*`，改为在 results 路由的 `head:` 输出 `<meta name="robots" content="noindex">`。

**配套硬规则**：任何想被索引的页面必须用 **path segment**，不能用 query param。

```
✅ /courses/chinese/beginner
❌ /courses?lang=zh&level=a1
```

## 删除清单

```text
src/modules/{payment,subscriptions,credits,apikeys,invite-codes,ai-tasks,tickets,rbac}/
src/core/{payment,ai}/
src/routes/(auth)/
src/routes/settings/
src/routes/admin/                  # MDX 在 git 里管，不需要 CMS
src/routes/api/{payment,credits,apikeys,tickets,invite-codes,admin,user}/
src/routes/pricing.tsx
src/blocks/pricing.tsx
src/config/pricing.ts
src/components/admin/
src/components/{pricing-table,payment-provider-modal,rich-text-editor,
                image-uploader,google-one-tap,user-menu,site-user-menu,
                app-sidebar,app-layout,data-table}.tsx
src/components/ui/dot-pattern.tsx  # 视觉噪音，见下
scripts/{init-rbac,assign-role}.ts
```

package.json 移除：`stripe` `better-auth` `@dnd-kit/*` `@tiptap/*` `recharts` `replicate` `aws4fetch` `mysql2` `postgres` `motion` `tw-animate-css`

**保留**：`src/content/`（核心）、`src/core/{db,email,i18n}`、drizzle、paraglide、`resend`、sitemap/robots 路由。

邮件名单不需要 auth — Drizzle 建一张 `subscribers` 表 + 一个表单即可。

## 目录与路由

```text
src/
  routes/
    index.tsx                        首页 → 计算器 CTA
    calculator.tsx                   工具（唯一的重 JS 区域）
    results.tsx                      noindex，query param 承载
    how-long-to-learn.$language.tsx  场景页，MDX 驱动
    courses/$slug.tsx                商家页（affiliate 链接只在这）
    compare/$pair.tsx                对比页（affiliate 链接可在这）
    how-we-test.tsx                  E-E-A-T / 算法方法论
    go/$merchant.ts                  出站追踪 302
    sitemap[.]xml.ts                 扩展：从 content glob 自动生成
  content/
    scenarios/*.{en,zh}.mdx
    courses/*.{en,zh}.mdx
  lib/
    fsi/                             算法层 — 纯 TS，零框架依赖 ✅ 已完成
      types.ts                       类型 + Provenance（来源强制）
      languages.ts                   按学时建模的语言基准表
      proficiency.ts                 CEFR / HSK / ILR 映射（含争议标注）
      related-languages.ts           相关语言折减矩阵
      methods.ts                     学习方法效率系数 + 等级天花板
      estimate.ts                    主计算
      estimate.test.ts               26 个单元测试
      index.ts
      cost.ts                        达标成本模型 ⬜ 待写
      match.ts                       商家匹配规则 ⬜ 待写
  data/
    merchants.ts                     商家配置（佣金/cookie/抓取日期）
  components/
    seo/json-ld.tsx
```

`src/lib/fsi/` **必须零框架依赖** — 纯函数 + 纯数据。这样它可测、可移植、换框架不受影响。

`sitemap[.]xml.ts` 现在硬编码 5 条 `STATIC_PATHS`，要改成从 content glob 自动生成。文件里已有 blog posts 的做法，照抄。

## 前端观感（及格线即停）

三个动作：

1. **启用 serif** — `@fontsource/libre-baskerville` 已经装了，默认主题没用。正文换它，标题留 Inter
2. **删视觉噪音** — `motion`、`tw-animate-css`、`dot-pattern.tsx`。渐变/动画/点阵背景是「AI 生成站」信号，伤 E-E-A-T
3. **收窄正文** — `blog/$slug.tsx` 是 `max-w-3xl`（~768px），场景页改 `max-w-[68ch]`

到此为止。用户优先级：SEO > 前端 > 框架。

## 导入与改造顺序

1. ✅ 解压底座到仓库，`pnpm install`，确认 `pnpm dev` 起得来
2. ✅ 执行删除清单，`tsc --noEmit` 通过
3. ✅ 写 `src/lib/fsi/`（纯 TS，零框架依赖）
4. ✅ `/go/$merchant` 追踪路由 + Drizzle `outbound_clicks` 表
5. ✅ JSON-LD 组件 + og:image
6. ✅ robots.txt 修正
7. ✅ 计算器 UI
8. ⬜ 场景页 MDX + sitemap 自动生成（sitemap 已自动收录 courses）

### 第 5、7 步实际做了什么

**计算器是零 JS 的原生 `<form method="get">`，不是 React island。** 提交直接跳
`/results?...`，答案服务端渲染在可分享的 URL 上，禁用 JS 也能用，CWV 零成本。
React 受控表单会是更多代码换更差的页面。

代价：原生表单绕过 router，locale 前缀要自己烤进 `action`，否则中文访客会掉到
英文页。已在 `calculator.tsx` 的 loader 里用 `localizeUrl` 处理。

**新增路由**：

| 路由 | 说明 |
|---|---|
| `/calculator` | 表单。**零 affiliate 链接**——这是 Reddit 能发的前提 |
| `/results` | noindex + canonical→`/calculator`。七个输入的每种组合都是一个 URL，索引它们就是本项目拒绝做的批量模板页 |
| `/courses/$slug` | 唯一允许 affiliate 链接的地方。FTC 披露在**首屏第一个链接之上**，不是页脚 |
| `/how-we-test` | 方法论页。每个系数 + 出处 + 哪些是估算 |

**JSON-LD**（`src/components/seo/json-ld.tsx`）：`SoftwareApplication`（计算器）、
`FAQPage`（how-we-test）、`Product` + `BreadcrumbList`（courses）。

**刻意没有 `aggregateRating` / `review`。** 我们没有大规模实测这些产品，为了抢
富摘要编一个星级就是 CLAUDE.md 禁止的编造。有真实第一手测试后再加。

**og:image**：`public/og-default.png`（1200×630）。macOS 上没有 rsvg/PIL，用
`qlmanage` 渲染 SVG 再 `sips` 裁剪生成。域名和品牌定了之后（D-008）需要重做。

**匹配规则** `src/lib/fsi/match.ts` 规则顺序即产品：

1. 目标不可达 → 覆盖一切，换成能达到的方法再匹配
2. 硬过滤（等级不够 / 超预算）→ 直接排除并给出理由，不是排低
3. 排序：方法契合 > 等级余量 > 用户成本。平局按 slug，永不按佣金
4. 至少一个零佣金选项必须触达用户

`match.test.ts` 会把所有商家佣金改写成 $999 和 $1 各跑一遍，断言输出逐字节相同。
这是规则 1「不许按佣金调权重」的机械保障。

### 第 4 步实际做了什么

**数据库彻底重写。** 底座的 22 张 SaaS 表全删，换成两张：

| 表 | 用途 |
|---|---|
| `outbound_clicks` | 每次点击商家。含 `profile`（计算器输入指纹）——这是能回答「哪类用户在哪个页面转化」的唯一依据，也就是验证门槛「转化来自 ≥2 个查询簇」的前提 |
| `subscribers` | 邮件名单。双重确认（`confirmedAt`），CAN-SPAM/GDPR 要求 |

**不存 IP。** 只存 CDN 边缘给的国家码。IP 回答不了任何值得问的问题，存了反而把点击日志变成个人数据。

**顺带完成了之前欠的 db 驱动裁剪**（只写一个 dialect 却留三份 schema 更糟）：
- 删 `schema.{mysql,postgres}.ts`、`core/db/{mysql,postgres,driver-stub}.ts`
- `create-db.ts` 从 199 行降到 ~100 行（去掉 `withMysqlCompat` 代理）
- 移除 `mysql2` `postgres` 依赖
- `vite.config.ts` 的 driver-stub aliasing hack 整段删除
- `drizzle.config.ts` / `db-setup.mjs` 收敛到 sqlite dialect

**新增文件**：

```text
src/data/merchants.ts            商家元数据（客户端安全，无 URL）
src/data/merchant-urls.server.ts affiliate URL 解析（server-only，读 env）
src/lib/tracking.ts              来源分类 + 输入清洗（纯函数）
src/routes/go/$merchant.ts       302 追踪路由
```

**商家数据分两层是刻意的**：元数据可进客户端 bundle，affiliate URL 只在服务端从 env 解析。所以浏览器永远看不到 affiliate 链接，换商家不用改代码，链接也不会被爬。

**安全**：`/go` **没有** `url` 参数，目的地只从自有注册表和 env 解析。接受 URL 参数就是开放重定向——一个有排名的域名上的开放重定向对钓鱼者值真钱。已有测试覆盖。

### 第 2 步实际做了什么

删除 119 个文件、移除 142 个 npm 包。删除清单之外还额外处理了：

| 文件 | 处理 |
|---|---|
| `src/routes/__root.tsx` | analytics 从 DB settings 改为读 env（省掉每次渲染的 DB 往返和冷启动开销），移除 GoogleOneTap |
| `src/config/index.ts` | 砍掉 payment / auth / storage / AI 的 env，加 analytics |
| `src/content/posts/{index,server}.ts` | 去掉 DB 分支，纯 MDX |
| `src/routes/sitemap[.]xml.ts` | 去掉 DB posts 分支，`/pricing` 出表 |
| `src/routes/blog/$slug.tsx` | 去掉 `MarkdownContent` 回退分支 |
| `src/components/site-header.tsx` | 剥离 session / 用户菜单；`ctaHref` 改为可选，缺省不渲染按钮 |
| `src/blocks/{header,footer,hero,cta}.tsx` | 清死链（`/settings`、`/admin`）、去占位社交链接、去 dot-pattern |
| `src/components/ui/{chart,drawer}.tsx`、`markdown-content.tsx` | 无引用，删 |
| `pnpm-workspace.yaml` | 新建。pnpm 11 不再读 package.json 的 `pnpm` 字段，构建脚本未授权会让**所有** `pnpm <script>` exit 1 |

**保留未动**：`src/core/db` 的 mysql / postgres 驱动。部署目标是 D1，可后续裁掉（能再省 2 个包 + 172 行，并去掉 `vite.config.ts` 里的 driver-stub aliasing）。

**修正**：`tw-animate-css` 原列在删除清单里，实际不能删 —— 它给 shadcn 提供 Tailwind 4 下的 `animate-*` 功能性过渡（弹窗、下拉），不是装饰动画。
