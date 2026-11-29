# 决策记录（ADR）

记录已做的决定和**被推翻的判断**。想改变方向前先读这里 — 很多方案已经评估并否决过。

格式：
```
## D-00X 标题
日期 / 状态（已定 | 待定 | 已推翻）
决定：
理由：
否决的替代方案：
```

---

## D-001 垂直选择：语言学习，不做枕头

2026-08-07 / **已定**

**决定**：做语言学习（英语母语者学中文切入），不做 Derila/枕头。

**理由**：

| Offer | EPC | ×20% 出站 | $500/月需访客 | Gravity |
|---|---|---|---|---|
| Rocket Languages | $3.83 | $0.77 | 650 | 9.9 |
| InstaDoodle | $1.74 | $0.35 | 1,430 | 25.1 |
| Derila | $1.52 | $0.30 | 1,670 | 41.1 |
| VINCheckup | $0.58 | $0.12 | 4,170 | 10.4 |

- Rocket 是「高 EPC + 低 Gravity」= 有成交、尚未拥挤，正是用户方法论要找的画像
- Derila 相反：Gravity 41.1 挤、EPC 只有 1/2.5、排名从第 4 跌到第 46
- 枕头 SERP 被 Consumer Reports / Tom's Guide / Mattress Nerd（DR 70+，有实体测试实验室）锁死，新站 6 个月零机会
- Derila 有 BBB F 评级、澳洲 CHOICE 向 ACCC 投诉暗黑模式 → 品牌污染 + chargeback 风险
- 枕头计算器的「肩宽→loft」映射无研究支撑，会被当伪科学打，反噬 E-E-A-T；FSI 是美国国务院公开权威数据

**否决的替代方案**：
- 床垫（客单价高 10 倍）— SERP 同样被巨头锁死
- VINCheckup — 佣金太薄（$0.12/访客），且搜 `free vin check` 的用户已声明不付钱。优点是零审批门槛 + NHTSA vPIC API 免费 + Reddit 契合度高，作为备选保留
- InstaDoodle — AI 视频工具正在吞噬白板动画品类

---

## D-002 站型：工具型 Affiliate，不做 SaaS

2026-08-07 / **已定**

**决定**：免费决策工具 + 多商家 affiliate 变现。

**理由**：语言课程购买低频，没有月付理由。SaaS 需要账户、支付、客服、退款，把轻验证变成重产品。

升级条件见 `docs/PRODUCT.md`。

---

## D-003 多商家，不做单商家评测站

2026-08-07 / **已定**

**决定**：一个站 × 一个决策场景 × 3-6 个商家。启动 2 家，稳态 4-6 家，上限 8 家。

**理由**：单商家 = 单点风险（降佣金、关计划、改 cookie、拒流量）。且只输出一个答案的"匹配器"不是匹配器，是广告页。

**明确禁止**：一个站做多品类（语言 + 枕头 + VIN）。那是用户自己批判过的"批量建站稀释"。

---

## D-004 技术底座：ShipAny TanStack 版

2026-08-07 / **已定**

**决定**：用 `shipany-tanstack-main`。删掉 SaaS 模块，补 4 样（预渲染 / JSON-LD / `/go` 追踪 / og:image）。

**理由**：用户已发过 2 个 ShipAny 站；用户优先级「SEO > 前端 > 框架」。双语 MDX 管线 + sitemap hreflang 已内置。Cloudflare Workers 部署成本 ≈ $0。

**否决的替代方案**：
- Astro + MDX — 理论最优（islands、零 JS 内容页），但用户不熟，学习成本在 6 个月窗口里是纯损失
- Next.js 版 ShipAny — 内容管线弱于 TanStack 版
- WordPress — 核心资产是计算逻辑 + 结构化数据，不是文章。匹配规则在 WP 里会变成一堆 shortcode
- distarter（目录站模板）— 只借它的列表/筛选/详情页信息架构给课程数据库用，**不用它建整站**（目录模板诱导批量生成模板页）

**框架争论到此为止，不再重开。**

---

## D-005 启动商家：Babbel + italki，Rocket 排到月 3

2026-08-07 / **已定**

**决定**：Day 1 只接 Babbel（Impact）+ italki。Rocket Languages 在月 3 带真实流量数据申请。

**理由**：Rocket 申请要求提交网站、**流量数据**、推广方式、以往联盟经验。公开反馈明确「刚起步的会因流量不足被拒」。新站 Day 1 大概率被拒。

Day 1 也投一次（被拒零成本，可重申），但**不能把 Rocket 的 $103.95 APV 计入启动期预期**。

---

## D-006 切入语种：中文优先

2026-08-07 / **已定**

**决定**：先做「英语母语者学中文」，不做西班牙语。

**理由**：用户是中文母语者 → 对汉字/声调/HSK-CEFR 对应有第一手权威 → 满足 2026 HCU 的 first-hand experience 要求。这是用户在所有候选品类里唯一天然具备的优势。跑通后复制到日/韩/阿（同 Category V）。

---

## D-007 定位修正：不是"填补空白"，是"做对竞品做错的部分"

2026-08-07 / **已定** / ⚠️ 推翻了初版判断

**初版判断（错的）**：「FSI 计算器没人做，这是空白」。

**实际**：`procalculator.co.uk` 已实现 FSI 基线 + 20+ 语种 + 自学乘数 + 天赋系数。

**修正后的差异化**（它没做的）：零变现层、不考虑相关语言折减、无 CEFR 映射、不算成本、不区分学习方法。

**含义**：护城河是浅的，靠执行深度而非先发优势。详见 `docs/MISTAKES.md` M-002。

---

## D-008 域名：fluencyclock.com

2026-08-11 / **已定**（原为「未定」）

`fluencyclock.com` 全新注册，非过期域名。

**为什么不买老域名。** 调研后推翻了之前「买过期域名 ROI 最高」的判断，原因是
筛选条件写错了：真正决定价值的是**主题相关性**，不是 DR。一个 DR 30 的不相关
老域名，外链传不了权重，买到的只是一个注册日期。而语言学习相关、历史干净的
老域名池子极窄，两周未必碰得到 —— 那两周本可以已经上线并被收录。

**Google 政策核实过**（[垃圾政策原文](https://developers.google.com/search/docs/essentials/spam-policies)）：
expired domain abuse 要同时满足「主要为操纵排名而购买」和「内容对用户几乎无价值」
两个条件。本站 100 页原创不满足第二条，所以放老域名本身不违规 —— 风险在别处
（查不出来的历史处罚）。

**为什么是这个名字**：全套资产（四柱 logo、66 张 OG 卡、favicon）已是这个名字；
品牌化但点题；不锁死任何单一关键词，而本站最大流量簇（难度排行）和场景页是
不同的词。

---

## D-011 中文只做三页，其余不声明中文版

2026-08-11 / **已定**

站点路由支持 `/zh`，但只有 3 页有真实中文正文：首页（消息目录）、隐私政策、
服务条款。其余 97 页在 `/zh` 下发的是英文正文 + 中文界面。

**发现的问题**：这 97 页原本都声明 `hreflang="zh"` —— 向 Google 谎报有中文版，
同一份英文内容出现在两个 URL 上互相竞争。而且 `__root.tsx` 把**每一页的
alternate 都指向首页**（`localizeUrl(appUrl + '/')` 恒为根路径），指错页比不指更糟。

**决定**：不翻译其余 97 页。本站定位是英文垂直站（US 搜索），翻译 100 页
不改变这个定位，还会稀释主题权威度。

**做法**（`src/lib/urls.ts`）：
- `TRANSLATED_PATHS` 白名单，只有 3 条
- `alternateLinks()` 只为真有译文的语言发 hreflang
- `canonicalUrl()` 让未翻译的 `/zh` 页 canonical 指回英文原页
- `urls.test.ts` 锁死，并要求白名单里每条非根路径都有对应的 `.zh.mdx`

## D-009 SEO 数据待补

2026-08-07 / **待定**

Ahrefs connector 未授权，`how long to learn chinese/spanish` 词簇的真实 KD / volume / 竞争页 DR 拿不到。当前 SERP 判断是定性的（人工看了前 10 名的站点性质），不是定量的。

**需要用户**：在 claude.ai connector 设置里授权 Ahrefs，或在交互式 session 用 `claude mcp`。

ClickBank 登录后数据（Rocket 的 refund rate / cancellation rate / 国家限制）同样待补 — 只有用户能拉。

---

## D-010 空 blog 不进导航、不进 sitemap

2026-08-08 / **已定**

`/blog` 有路由但零文章。之前它出现在顶部导航、页脚和 sitemap 里，页面内容是
"No posts yet — check back soon."

**决定**：三处入口全部以 `BLOG_POST_SLUGS.length` 为条件；空时页面额外带
`noindex, follow`。路由本身保留。

**理由**：一个导航位换一个说「暂无文章」的页面是净亏；把空页提交给 Google 是
拿薄内容页去代表整站。用条件而不是删除，是因为用户明确说过之后要写博客 ——
写下第一篇的那天，三处入口自己回来，不需要有人记得改回去。

**没做**：用 seo-machine 那类工具批量生成博客。CLAUDE.md 禁止批量生成模板页，
且站点内容主线在 `/how-long-to-learn/*`，再开一个内容筒会自己跟自己抢词。

---

## D-012 部署到 Vercel，数据库换 Neon（Postgres），只留一个 dialect

2026-08-13 / **已定**（推翻 D-004 的 Cloudflare Workers + D1）

用户已购 Vercel 会员，且**手上已有的数据库是 Neon**。两件事都按用户的现状定。

### 连带的必然改动：D1 用不了

D1 是 Cloudflare 独有的，Vercel 上不存在。两张表必须换后端。

### 为什么是 Neon 而不是 Turso

Turso 本可零改动 —— schema 本来就是 sqlite dialect，客户端本来就是 libsql。
**但那是我的方便，不是用户的。** 用户已经在运维 Neon；为省我这边半小时的
dialect 转换，让他多养一个数据库厂商，是把成本从我身上挪到他身上。

转换的实际代价比看上去小，因为先量过：

- 全站只有 **3 个消费点**（`/go/$merchant`、`/api/subscribe`、`/unsubscribe`）
- 查询全是普通 drizzle 的 select / insert / update，**零 transaction、零 `.for()`**
- 日期用 `Date` 进出。Postgres `timestamptz` 配 `mode:'date'` 同样是 `Date` 进出
  → **三个调用点一行没改**
- 没有任何测试连数据库 → 352 个测试不受影响

### 顺手删掉的东西（这才是主要收益）

底座为「支持四种 dialect」付的成本，在一个两张表的站上全是负债：

| 删除 | 原因 |
|---|---|
| `withSqliteCompat` 代理（~80 行） | 存在只为补 sqlite/D1 的两个坑：`.for()` 不存在、D1 无交互事务。Postgres 两样都有 |
| `src/core/db/d1.ts`、`sqlite.ts` | 驱动随目标一起走 |
| `src/config/db/schema.sqlite.ts` | 与 `schema.ts` **逐字节相同**且无人 import |
| `scripts/db-setup.mjs` + `prebuild` 钩子 | **这条最重要**：它按 `DATABASE_PROVIDER` 把 `schema.<provider>.ts` 拷成 `schema.ts`，挂在 `prebuild` 上。留着它，下一次 `pnpm build` 会把 Postgres schema 静默覆盖回 sqlite |
| `wrangler.jsonc` / `.example` / `cf:*` 脚本 | 驱动删了以后 `cf:build` 能构建但跑不通。留一个假的退路比没有退路更坏 |
| `@libsql/client` 依赖 | 无人 import |

**Cloudflare 退路是真的没有了。** 想换回去要重写 schema 和驱动 —— 这是刻意的，
不是遗漏：一条"能构建、跑起来每次写入都失败"的退路，比明确没有退路更危险。

### 驱动：HTTP 不是 WebSocket

`@neondatabase/serverless` 的 `neon()` + `drizzle-orm/neon-http`。全站每个查询
都是单条语句，HTTP 一次往返、不持连接，40ms 的 serverless 函数不会开一个池套接字
然后丢掉。代价是不支持交互式事务 —— 现在一处都没用。真要用，改一行 import 换成
`neon-serverless`，**不是**把兼容代理加回来。

### 最容易忘、也最不会报错的一条

`DATABASE_URL` 配错时，站点渲染完全正常、跳转完全正常，只是每次出站点击和每个
订阅被静默丢掉 —— 因为 `/go` 和 `/api/subscribe` **都刻意吞掉自己的异常**
（日志失败不该让用户丢一次点击）。这个设计是对的，副作用是配错了没人会发现。

所以 `launch:preflight` 对这条**报 blocker 不报 warning**，并且认 URL 形态：
`file:` / `libsql:` / `.turso.io` 都直接拦（说明 schema 和驱动对不上），
非 `postgresql://` 拦，缺 `sslmode=require` 报 warning。

---

## D-013 商家价格按官方页重新核实，推荐结果随之变化

2026-11-29 / **已定**（用户确认「先统一频率再部署」）

7 家商家的条款全部是 2026-08-07/08 记录的，过了 90 天，对比页一直挂着过期提示。
按各家官方页重新核实，三处价格和一处佣金与记录不符：

| 商家 | 原记录 | 2026-11-29 官方页 |
|---|---|---|
| Rocket | $260 买断 | Level 1 $149.95 / 1–2 $299.90 / 1–3 $449.85 |
| Preply | ~$40/月，按课付费 | 改为每 28 天续费的订阅（每周 1–5 小时），西语课平均 $17 → ~$74/月 |
| italki | ~$60/月 | 首页 20 位西语老师 $5–19.95/小时，中位数 $10 → ~$43/月 |
| italki 佣金 | $18/单 | 「每个新学员至少 $10」 |

**两家家教平台统一按「每周 1 节」换算月费。** 原先 italki 隐含约每月 6 小时、
Preply 约 4.3 小时，口径不一致会让比价结论偏向一方。

**匹配规则没有改动。** 但在西语 × 4 种方法 × 4 个等级 × 5 档预算的 80 个画像上，
价格修正改变了 51 个画像的推荐顺序（64%）：Rocket 进入 $20 预算段；italki 取代
Preply 成为第一个真人家教推荐。**没有任何画像因此失去真人家教选项** —— 统一频率前
有（$50 预算下 B2/C1 用户一个家教都拿不到），统一后为 0。

**对数据分析的影响：2026-11-29 是分界日。** 在此之前和之后的 `outbound_clicks`
不能直接合并比较各商家的点击份额 —— 推荐顺序变了，点击份额自然会变，这不是用户偏好变了。

同日新增 `pricingCheckedAt`：价格和佣金分开记日期。Babbel、Pimsleur、Preply
的佣金页这次读不到（403 或不写费率），所以它们的 `fetchedAt` 保持原值，没有被改成今天。

