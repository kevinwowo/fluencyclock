# 上线检查清单

按顺序走。**打勾之前先确认，不是先打勾。**

部署命令一律由用户执行（CLAUDE.md 认知边界）。

## 两个脚本

```bash
pnpm launch:preflight                                    # 部署前
pnpm launch:smoke -- --base-url=https://fluencyclock.com --strict   # 部署后
```

形状取自用户已有的 `launch-saas-production` skill，**检查项是本站的**。
那套 skill 面向 Next + Vercel + Postgres/Prisma + Better Auth + Stripe + S3；
本站是 TanStack Start + Vercel + Neon（Postgres），且 auth/支付/存储模块已删。

它的 **Operating Contract 九条和八个 launch state 是栈无关的，照搬**。
它的通用检查项抓不到本站的真实风险 —— 一个校验 Stripe 密钥和 Prisma 迁移的
脚本，在计算器悄悄长出 affiliate 链接的站上会全绿。

`smoke.mjs` 爬完整 sitemap，逐页验：

| 检查 | 为什么是这条 |
|---|---|
| 内容页/工具页 `/go` = 0 | Reddit 渠道能用的前提 |
| 商家页 `/go` 恰好 1 | 多一个说明模板出错 |
| canonical 指向生产域名 | 配错域名时 100 页全指 localhost |
| 无译文的页不声明 `hreflang="zh"` | 修复前 97 页谎报中文版 |
| `/results` 带 noindex | 每种参数组合都是一个 URL |
| `/go/$merchant` 返回 302 | 返回 200 说明渲染了页面而不是跳转 —— 一分钱赚不到 |

---

## 0. 必须先决定的（阻塞上线）

- [x] **域名** —— `fluencyclock.com`（D-008 已定）
      倾向买过期域名：教育/语言相关、DR 15-30、无 spam 史、$500-2,000。
      2026 年新域名 sandbox 3-6 个月近乎无排名，这是 $1-5k 预算里 ROI 最高的一项。
- [x] **`/about` 的作者块** —— 已填：母语中文、学过英语一门。刻意不凑语言清单 ——
      一门学到底比一串浅尝更有说服力，而且读者能直接从这个站的英文判断结果。

- [x] **联系邮箱** —— `kevin.fan@large.net`，四个法务页 + `/about` 都指向它
      （单一来源在 `src/data/author.ts`）。**必须是真实且有人看的邮箱** ——
      GDPR / CCPA 的响应期限从对方发信时起算，不是从你读到时起算。

- [x] **服务条款的适用法律** —— 刻意不写，并在条款里说明了为什么（见 D-011 上方）。
      成立运营主体或商家合同要求时再回来写。**这不是法律意见** —— 上线前值得找
      律师过一遍这两页。

- [ ] ~~旧条目~~
      隐私政策承诺了查询与删除入口，服务条款和 `/about` 都指向它。现在全站没有任何
      联系方式，四个法务页里是 `TODO(launch)` 占位。一个没有联系方式的隐私政策
      在多数辖区不成立。域名定了之后 `hello@<域名>` 即可，需要真实可收信。

- [ ] **服务条款的适用法律**
      `src/content/pages/terms-of-service.{en,zh}.mdx` 留了 `TODO(launch)`。
      取决于运营主体在哪 —— 不能猜，需要你填。

- [ ] **Buy Me a Coffee 账号**（可选，但决定了打赏功能上不上线）
      `VITE_BUYMEACOFFEE_URL` 为空时打赏块**完全不渲染**，所以不配也能安全上线。
      要开就需要在 buymeacoffee.com 注册 —— **注册账号只能你来做**。
      法务页已经按「有打赏链接」写好了：中英四页都说明了钱由第三方收、
      本站不碰任何支付数据。

- [ ] **域名定了之后重跑 OG 卡片**：`assets/` 和 `scripts/build-og-images.mjs` 里的
      `FLUENCYCLOCK` 字样要换。

## 1. 商家与合规

- [ ] 申请 Babbel（Impact）和 italki —— 网络级，当天可过
- [ ] 申请 Preply（Admitad）
- [ ] Rocket Languages **也在 Day 1 申请一次**（被拒零成本，月 3 带流量数据重申，见 D-005）
- [ ] 拿到的 affiliate URL 写进生产环境变量 `AFFILIATE_URL_*`，**永不进 git**
- [ ] 复核 `src/data/merchants.ts` 每条的 `fetchedAt`。超过 90 天页面会自动标「未验证」，
      但那是兜底不是流程
- [ ] 确认每个商家的条款允许「工具/计算器」类站点（部分禁止优惠券站和 PPC，本站都不是）

## 2. 环境变量（生产）

```
VITE_APP_URL=https://<域名>          # 必须是最终域名，canonical/og/sitemap 全靠它
VITE_APP_NAME=<品牌名>
DATABASE_PROVIDER=d1
AFFILIATE_URL_BABBEL=...
AFFILIATE_URL_ITALKI=...
AFFILIATE_URL_PREPLY=...
VITE_PLAUSIBLE_DOMAIN=<域名>         # 或 VITE_GOOGLE_ANALYTICS_ID
```

⚠️ **`VITE_APP_URL` 错了会污染全站** —— canonical、og:url、og:image、sitemap 全部由它拼接。
上线后第一件事是 `curl` 确认 canonical 指向真实域名而不是 localhost。

## 3. Vercel + Neon

**Neon（先做，Vercel 构建时要读到它）**

- [ ] Neon 建项目，复制 **Pooled connection** 串（自带密码和 `?sslmode=require`）
- [ ] 首次建表：`pnpm db:push`
      ✅ **空库首次建表用 `db:push` 是安全的** —— 没有数据可毁
      ⚠️ **一旦有真实点击落库，就再也不用 `db:push`** —— 它在需要丢数据时会
      交互提示，在 CI/非交互环境直接失败，且可能毁掉 `outbound_clicks`
      （CLAUDE.md 禁止）。之后改 schema 一律 `pnpm db:generate` + `pnpm db:migrate`
- [ ] 确认 `outbound_clicks` 和 `subscribers` 两张表存在

**GitHub**

- [ ] `gh repo create kevinwowo/fluencyclock --private --source=. --remote=origin`
- [ ] 推 `main`

**Vercel**

- [ ] Import 该仓库。框架会被识别为 Nitro，构建命令 `pnpm build` 无需改
      （Nitro 靠 `VERCEL` 环境变量自己选 preset，不用带 `NITRO_PRESET`）
- [ ] Environment Variables → **Production** 作用域，按 `.env.production.example` 逐条填
      ⚠️ **改环境变量不会自动重新部署** —— 填完要手动 redeploy，否则新值不生效
- [ ] 加自定义域名 `fluencyclock.com`，并把 `www` 也加上
      —— `vercel.json` 已配 `www` → apex 的 **301**
- [ ] 部署，然后跑 `pnpm launch:smoke https://fluencyclock.com`

## 4. 上线后立刻验证（对生产域名跑一遍）

```bash
# 路由 + SEO 边界
curl -sI https://<域名>/                      # 200
curl -s  https://<域名>/robots.txt            # Sitemap 指向真实域名
curl -s  https://<域名>/sitemap.xml           # 无 /results，无草稿场景页
curl -s  https://<域名>/calculator | grep -c '/go/'   # 必须是 0
curl -s  https://<域名>/courses/babbel | grep -c '/go/'  # 必须是 1
curl -s  https://<域名>/blog | grep -c noindex          # 无文章时必须 ≥1
curl -s  https://<域名>/privacy-policy | grep -ci 'TODO(launch)'  # 必须是 0
```

- [ ] canonical / og:url 全部指向生产域名（不是 localhost）
- [ ] og:image 实际能加载（`curl -sI https://<域名>/og/default.jpg` → 200 image/jpeg）
- [ ] 走一次完整漏斗，然后**查 Neon** 确认 `outbound_clicks.profile` 非空
- [ ] 提交一次邮件订阅，确认 `subscribers` 有行
- [ ] Google Rich Results Test 跑 `/calculator`、`/how-we-test`、`/courses/babbel`、
      `/how-long-to-learn/chinese`

## 5. 收录

- [ ] Google Search Console 验证域名所有权
- [ ] 提交 sitemap
- [ ] Bing Webmaster Tools 同上
- [ ] **不要**手动请求索引全部页面 —— 新站集中提交容易被视为异常

## 6. 首批推广（前 3 个月唯一流量来源）

Reddit 纪律（`docs/PRODUCT.md` 风险表）：

- [ ] 优先分语种 sub：r/ChineseLanguage、r/Spanish、r/German —— 比 r/languagelearning 宽容
- [ ] **发计算器链接，不发商家页**。计算器页零 affiliate 链接，这是能发的前提
- [ ] 先参与再发帖。r/languagelearning 规则明确「不要频繁提交自有内容」，累犯永久封禁
- [ ] 每个 sub 的规则单独读一遍，规则会变

## 7. 已知的上线时状态（不是缺陷，是决定）

| 项 | 状态 |
|---|---|
| 场景页 | 10 篇（中/日/韩/阿/俄/德/法/西/意/葡）+ 索引页 + 两个难度排行页 |
| 商家 | 6 家，其中 Rocket 需审批、暂无 affiliate URL → `/go` 走 fallback 到官网，**点击仍会记录** |
| 邮件 | 单次确认（single opt-in），入库即标记 confirmed。退订链路已实现。**没有发信管道** —— 名单在攒，但还发不出去 |
| 语种覆盖 | 30 个可算，10 个有场景页（= 12 个 SEO 入口，含两个排行页） |
| 对比页 | 3 组策展配对 |

## 7.5 开始发信之前必须做的

现在只收地址不发信，所以下面这些还不是问题。**第一封信发出去之前全部要有**：

- [ ] 每封信底部放退订链接：`unsubscribeUrl(app_url, subscriber.unsubscribeToken)`
- [ ] 加 `List-Unsubscribe` 和 `List-Unsubscribe-Post` 邮件头（RFC 8058）——
      Gmail 和 Yahoo 对批量发件人已经强制要求，缺了直接进垃圾箱
- [ ] **每封信里放一个真实的实体邮寄地址** —— CAN-SPAM 硬性要求，
      推广性邮件（affiliate 邮件正是）一封都不能少
- [ ] 发送查询必须 `where unsubscribed_at is null` —— 退订的行是标记不是删除，
      查询漏了这个条件就等于没退订
- [ ] 主题行不得误导（CAN-SPAM）
- [ ] 配 SPF / DKIM / DMARC，否则新域名的信基本到不了收件箱

**责任在发信人身上，不在被推广的商家身上。** 推 Babbel 的邮件出了问题，
被投诉的是这个站，不是 Babbel。

## 8. 上线后第一周要看的

- [ ] `outbound_clicks` 按 `source` 分组 —— reddit vs organic vs direct 的实际比例
- [ ] `outbound_clicks` 按 `from_page` 分组 —— 哪个入口在产生点击
- [ ] 计算器完成率：`/calculator` 访问数 vs `/results` 访问数
- [ ] Search Console 的收录进度（新站 3-6 周才会有动静，别慌）

**不要在拿到 100 个合格出站点击之前扩内容**（`docs/PRODUCT.md` 验证门槛）。
在那之前加语种是在没有信号的情况下押注。
