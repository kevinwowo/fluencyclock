# 项目主文档 — 语言学习决策工具站

工作代号：`fluencyclock`（域名未定，见 `docs/DECISIONS.md` D-008）

## 一句话定位

以 FSI 数据驱动的**免费学习时长/成本计算器**为核心、通过**多商家 affiliate 佣金**变现的英文垂直站。

不是内容站。不是 SaaS。不是单商家评测站。

## 每次开工前读这些

| 文档 | 内容 | 什么时候读 |
|---|---|---|
| `docs/PRODUCT.md` | 产品定义、单位经济、商家策略、验证门槛 | 涉及产品决策时 |
| `docs/ARCHITECTURE.md` | 技术架构、底座改造清单、目录约定 | 写代码前 |
| `docs/SEO.md` | SEO 规范（**用户第一优先级**） | 碰路由/meta/内容时 |
| `docs/CONVENTIONS.md` | 代码规范 + code review 流程 | 每次提交前 |
| `docs/DECISIONS.md` | 已做的决定和被推翻的判断 | 想改变方向时 |
| `docs/MISTAKES.md` | 犯过的错 | 每次开工时扫一遍 |
| `docs/BLOG-HANDOFF.md` | **写博客的完整流程**（四步缺一测试就红）+ 已写的 30 篇 | 要写/改博客时 |
| `docs/BLOG-WORKFLOW.md` | **博客流水线**（`/blog-topics` → `research` → `draft` → `check` → `publish`） | 要写博客时先读这条，机械步骤仍看 HANDOFF |
| `docs/SEO-PLAN.md` | **当前关键词规划**：深耕/新上/不做，每项带门槛，第 6 周复核 | 想动 SEO 之前 |
| `docs/KEYWORDS.md` | **关键词架构 + SEMrush 实测数据** | 想新建落地页时 |
| `docs/KEYWORD-PULL.md` | 还没拉的关键词清单 | 有 SEMrush 访问时 |
| `docs/LAUNCH.md` | 上线检查清单 | 准备部署时 |
| `AGENTS.md` | **底座原厂说明**（ShipAny TanStack 的技术栈、命令、模块约定） | 碰底座代码时 |

`AGENTS.md` 是底座作者写的，讲的是这个 boilerplate 怎么用。本文件和 `docs/` 讲的是**这个项目**怎么做。两者冲突时以本文件为准。

## 用户明确的优先级

```
SEO > 前端观感 > 技术框架
```

框架争论已结束：**ShipAny TanStack 版**（TanStack Start + Vite + Nitro + Drizzle + Paraglide i18n + MDX，部署 **Vercel**，数据库 **Neon**（Postgres），见 D-012）。不换，不讨论。

前端及格线：「看起来像正经站，不像 affiliate 农场」。到线即停，不再投入。

---

# 认知边界

以下规则优先于任何"看起来更好"的技术判断。违反任何一条 = 这次改动无效，需要回滚。

## 数据诚信红线（最高优先级）

**任何数字必须有可核验来源，不许推断、不许"合理估算"、不许沿用记忆。**

| 数据类型 | 要求 |
|---|---|
| FSI 学时基准 | 必须来自 FSI/State Dept 公开材料，源 URL 写进代码注释 |
| CEFR / HSK / ILR 映射 | 必须引用官方对照表；**无官方对照的部分标为估算**并在 UI 上说明 |
| 商家佣金率 / cookie 窗口 / AOV | 必须来自商家官方联盟页或联盟网络后台，**在数据文件里记录抓取日期** |
| 转化率 / EPC | 只能来自自己的追踪数据或平台后台。**外部博客引用的数值一律标记为未验证** |

代码层面已经用 `Provenance` 类型强制了这条（`src/lib/fsi/types.ts`）。每个常量必须带 `confidence` + `sourceUrl` + `fetchedAt`，估算值必须带 `basis`，有争议的必须带 `dispute`。

**不确定就标 TODO，不许填一个看起来合理的数。** 缺数据时正确做法：

```ts
// TODO(data): FSI 未公布该语种的官方 tier。当前值为占位，
// 需人工从 <来源> 核实后替换。不要在 UI 上展示未核实的语种。
baselineHours: null, // 不是 1100
```

## 产品诚信红线

1. **匹配规则必须先于商家写死，写死后不许按佣金调权重。** 规则变更需在 `docs/DECISIONS.md` 记录理由，理由不能是"这个商家佣金更高"。
2. **推荐结果必须包含至少一个零佣金选项**（Anki / Language Reactor / 免费资源）。删掉它 = 违规。
3. **每条推荐必须有 `notFor` 字段**（不适合人群）。空值不许上线。
4. **`/calculator` 页零 affiliate 链接。** 这是 Reddit 渠道能用的前提。affiliate 链接只允许出现在 `/courses/*` 和 `/compare/*`。
5. **不批量生成模板页。** 任何自动生成 N 个页面的方案，先问。
6. **`reachable: false` 必须如实呈现。** 模型判定某方法达不到目标等级时，UI 不许只显示一个时长数字蒙混过去 —— 这是本站最有价值的一句话。

## 禁止（不问也不做）

- ❌ `git push`、`git commit`、部署、`wrangler deploy` — 一律由用户执行
- ❌ 把 affiliate 链接、API key、tracking ID 写进 git（用 `.env` / D1）
- ❌ 删除或重置 `outbound_clicks` 等追踪数据表
- ❌ 编造 FSI / CEFR / 佣金数据（见上）
- ❌ 在没有 `<meta name="robots" content="noindex">` 的情况下让 `/results` 可索引
- ❌ 引入新的重型依赖（>50KB gzip）而不说明理由
- ❌ 恢复已删除的 SaaS 模块（payment / subscriptions / credits / rbac / auth）
- ❌ 声称任何学习方法有"保证"效果 — FTC 披露要求见 `docs/PRODUCT.md`
- ❌ **用 `rsync` / `cp -r` 往仓库根目录覆盖文件**（见 `docs/MISTAKES.md` M-006）

## 必须先问用户

- 换技术栈、换框架、换部署目标
- 改变 URL 结构（已上线的页面）
- 新增或移除 affiliate 商家
- 改动匹配算法的权重或规则
- 任何影响已收集数据可比性的改动
- 花钱的事（域名、样品、付费工具）

## 可以直接做

- 写/改算法层（`src/lib/fsi/`）、组件、路由
- 加 JSON-LD、meta、sitemap 条目
- 写 MDX 内容草稿（标 `draft: true`，用户审后再发布）
- 删 SaaS 模块（按 `docs/ARCHITECTURE.md` 的清单）
- 跑 `pnpm test` / `pnpm typecheck` / `pnpm build`
- 重构、加测试、修 bug

## 承认不知道

不知道就说不知道。不许用"通常""一般来说""大概"填补事实空缺。

需要联网核实的，明说需要核实，不要凭记忆作答 — 商家条款、搜索量、SERP 排名、平台政策**全部会过期**。

---

## 当前状态

阶段：**115 页就绪，三个上线阻塞项已清**。399 个测试通过，全站无底座残留（含法务页与二进制资产）。

- ✅ 底座已导入，SaaS 模块已删（119 文件 / 142 包）
- ✅ `src/lib/fsi/` 算法层已迁移到 `nfatc-integrated-ilr3-v2`：现行 NFATC 口语+听力综合 ILR 3 端点；中文 2,200h，西语 30 周 × 23 课时 = 690h（透明推导）
- ✅ DB 重写：`outbound_clicks` + `subscribers`，只留 sqlite/D1 dialect
- ✅ `/go/$merchant` 追踪路由
- ✅ `src/data/merchants.ts` 商家注册表（7 家，含 2 个零佣金）
- ✅ 匹配规则 `src/lib/fsi/match.ts`，佣金无关性由测试锁死
- ✅ `/calculator`（零 JS 原生表单）→ `/results`（noindex）→ `/courses/$slug` → `/go`
- ✅ `/how-we-test` 方法论页、`/courses` 与 `/compare` 索引页
- ✅ `/compare/$pair` 对比页（4 组**手写策展**配对，非批量生成）
- ✅ 场景页 **33 篇**（模型 31 个语种全覆盖 + Tagalog 无现行基准分支 + 手语 + 拉丁语）
  马来语**刻意不写** —— 和印尼语正文会 80% 重合，按判据是一个意图
- ✅ 无 FSI 基准的语种（ASL、拉丁）走 `unmodelled: true` 分支：不显示学时、不出方法图，
  改引各自领域的能力框架，**来源按页归属**（曾误把聋人翻译认证机构引到拉丁语页）
- ✅ 场景页表格里的 49 个手写学时数**由测试对齐模型**（`tables.test.ts`）——
  改模型会让漂移的页面立刻失败
- ✅ 法务页按真实行为重写（无账号/无支付/无分析，含 affiliate 披露），中英同步
- ✅ 空 `/blog` 不进导航、不进 sitemap、带 noindex（D-010）
- ✅ `/about` 页（E-E-A-T）—— Kevin Fan，⚠️ 学过的语言那段待你补
- ✅ 邮件名单：零 JS 表单 + `/api/subscribe` + `/unsubscribe`（蜜罐、限流、单次确认、可退订）
- ✅ 落地页文案全部重写，底座 demo 内容和品牌徽章已清除
- ✅ JSON-LD + **每页 OG 卡片** + sitemap 自动收录
- ✅ `docs/LAUNCH.md` 上线检查清单
- ✅ `/hardest-languages-to-learn` + `/easiest-languages-to-learn`
- ✅ `/tools` 工具区 **8 个上线**：calculator / hours-per-day / can-i-learn-in /
  known-language-boost / compare-languages / cost-to-learn / fsi-categories /
  which-language。反解层在 `src/lib/fsi/solve.ts`
- ✅ `/compare` **10 组**手写策展配对（测试禁止反向重复）
- ✅ 自定义 search 序列化（`src/lib/search-params.ts`）—— 原生表单勾选两项以上
  不再 307 重定向，分享 URL 保持可读
- ✅ 博客 42 篇已发布；2026-09-01 的 12 篇由用户明确选择同日发布，选题仍统一为「追一个没人能溯源的数字」
- ✅ 博客互链由**共享来源的 IDF 权重算出**（`posts/related.ts`），**按边分配**：
  轮次发放保证每篇先拿到第一条边 → 覆盖 → 连通。测试查的是**渲染后**的图，
  不是抽象图 —— 前两版都因为查错对象而漏掉孤儿
- ✅ 图片：`src/data/images.ts` 注册表（alt/许可/来源/核实日期全必填），
  `scripts/fetch-met-image.mjs` 强制校验 `isPublicDomain`
- ✅ 域名 `fluencyclock.com`（D-008），联系邮箱 `kevin.fan@large.net`，
  适用法律刻意不写并在条款内说明（D-011 上方）
- ✅ `/about` 作者块已填（母语中文 + 学过英语，不凑语言清单）
- ✅ **中文只做 3 页**（首页/隐私/条款），其余 97 页不声明 `hreflang="zh"`、
  canonical 指回英文原页（D-011）—— 修复前是 97 页谎报中文版 + 每页 alternate
  都指向首页

## 内容与工具的判据（新建之前必读）

**博客**：每篇追一个被反复引用、却没人能溯源的数字。这是本站唯一的结构性优势 ——
`src/lib/fsi/` 每个常量带 `sourceUrl`，别的站写不了这种文章。
不写「学 X 要多久」（场景页已占）。清单见 `docs/CONTENT-PLAN.md`。

**工具**：`src/data/tools.ts` 每条必须填 `distinctBecause` —— 写不出就不该建。
明确禁止：每语种一个计算器、每 CEFR 等级一页。

**审核门**：博客 `draft` 必须**显式写出**（漏写测试红；MDX 导出不受类型约束，tsc 拦不住），新文章一律先 `true`。草稿可按 URL 打开、带 noindex + 横幅，
不进索引/sitemap/导航。删掉 `draft: true` 即发布。队列见 `docs/REVIEW-QUEUE.md`。

**图片**：不用 stock 摄影。只允许 ①生成的排版卡（兼作 OG）②CC0 文物。
文字样本不算图片 —— `你好` 是文本，做成图片全面更差。

**判据不是「切题」，是「能证明这一页的某句话」。** 目前 5 个候选否了 3 个：
日语草书（页面讲三套文字混用，图只有假名，证明了反面）、中文隶书（可能能证明
「部件重复」，但写 caption 要先准确识字，我没把握 —— 宁可不用）、带人像的希腊墓碑
（装饰）。通过的两张各自对应页面的一个具体句子。

## 图表与品牌资产

**两个图表**，都是内联 SVG、零 JS、`currentColor` 跟随主题：

- `hours-chart.tsx` —— 31 个模型语种的当前 NFATC 学时，在排行页。story 是「Category I 有两个日程，其余三类是台阶」
- `method-chart.tsx` —— 同一语言不同学习方法，在每篇场景页。story 是
  **「怎么学比学什么影响更大」**，且 app-only 那根是斜纹条 + 「never reaches B2」

后者是全站最重要的图 —— `reachable: false` 写在表格里会被忽略，画成一根停住的柱子不会。
**不可达用斜纹 + 文字标注，不用颜色** —— 这个含义必须在灰度、打印、
forced-colors 和各种色觉下都成立。

三条设计决定，改之前先读：

- **单一色相，所有柱同色**。语种是名义变量，按数值上色等于用身份通道
  重复编码柱长已经表达的东西。档位是有序的但派生自学时，按档位上色是同一个错误换个说法
- **档位靠分组标题标，不靠颜色** —— 名称是颜色载不动的信息
- **四段平台的结构自己会浮现**（同档柱长完全相同），比上色更有说服力

图表**不替代表格**，两个都要：图回答「差多少」，表回答「具体是多少」。

**改图表尺寸前先在浏览器里量文字宽度**，不要猜 —— `getComputedTextLength()`。
两个图都因为估的 label 宽度不够裁过字。

**品牌资产** `scripts/` 里没有生成器，标记是手写 SVG（`public/favicon.svg`）
再用 qlmanage + sips 出 PNG。四根柱按 FSI 真实比例，**logo 就是数据**。
域名定了（D-008）之后要重做。

## 社交卡片

`public/og/*.jpg` 由 `scripts/build-og-images.mjs` 生成（macOS `qlmanage` + `sips`，
本机没有 rsvg/PIL）。**加场景页时要在脚本的 `CARDS` 里加一条并重跑**，否则新页面
会退回默认卡片 —— 有测试锁死（`scenarios.test.ts` 断言 `ogImage === slug`）。

纸纹来自 Unsplash（许可见 `assets/README.md`），12% 透明度。再重黑色衬线字就压不住了。

## 邮件名单：谁是发件人

**收了地址，这个站就是发件人**，无论邮件里推的是谁的产品。CAN-SPAM 和 GDPR 管的是
发信方，不是被推广的商家。所以：

- 每个订阅者有 `unsubscribeToken`（64 位随机十六进制）。链接里**绝不放邮箱或行 id** ——
  放邮箱等于谁都能退别人的订，放递增 id 等于可以遍历整个名单
- `/unsubscribe` GET 只显示确认页，**POST 才真的退订**。邮件客户端和企业安全扫描器
  会跟踪所有 GET 链接，直接退订会让名单被扫描器悄悄清空
- 退订是**标记不是删除**。删了的行会被后续导入重新加回来再次发信
- 退订后重新订阅会清除标记 —— 那是新的同意
- **开始发信前的清单见 `docs/LAUNCH.md` 7.5 节**（List-Unsubscribe 头、实体地址、
  发送查询过滤、SPF/DKIM/DMARC）

## 引用与外链

`src/data/sources.ts` 是唯一的引用注册表，`<Sources>` 组件渲染。

- **每个 URL 必须实际请求过**，`verifiedAt` 记日期（M-018）
- **403 不等于死链** —— 用浏览器确认后标 `botBlocked`
- `supports` 字段必须说清这个来源**支撑哪条具体主张**，不是摆个链接
- 引用外链**不加 `nofollow`** —— 引了权威却告诉 Google 别算，是不想被关联的行为

场景页之间的互链**由模型算出来**（`relatedLanguageFactor`），不手工维护。
阈值 10%：同支 30%、类型学 25%/12%、共享文字 15% 保留，仅同语系 8% 丢弃 ——
「会俄语让德语快 8%」是真的，但不构成「你也该读这篇」。

## 新建落地页之前

**读 `docs/KEYWORDS.md`。** 一句话版本：

> 「one keyword one page」原则对，但 keyword 指的是**搜索意图**不是**关键词变体**。
> 判据：两页正文并排放，80% 一样只有词不同 → 它们是一个意图，应该合成一页。

`how many hours to learn X` / `how long until fluent in X` 这类同义变体**不建独立页**，
由 `how long to learn X` 那一页承接。

## 加一篇场景页要做的四件事

1. 写 `src/content/scenarios/<slug>.en.mdx` —— **必须有该语种独有内容**，
   FAQ 问题不许和其他页重复（`scenarios.test.ts` 会查）
2. 注册到 `SCENARIO_SLUGS`
3. 在 `scripts/build-og-images.mjs` 的 `CARDS` 加一条，跑 `node scripts/build-og-images.mjs`
4. 表格里的数字**用模型实算**，不要手写估计

sitemap 和索引页会自动收录，不用改。

## 商家定价模型（改这块前必读）

`Merchant.pricing` 是判别联合类型，**不是一个数字**：

```ts
free | subscription{approxMonthlyUsd} | one-off{approxUsd} | per-lesson{approxMonthlyUsd}
```

- **展示**用 `describePrice()` —— 永远显示用户真实会被收的数字
- **排序/预算比较**用 `monthlyEquivalentUsd()` —— 买断按 12 个月摊销，**仅内部使用**
- **预算为 0 时任何有价格的商家都不合格**

曾经用单个 `approxMonthlyUsd: number` 表示，买断制填 0，导致 $260 的课显示成 "Free"
且被推荐给零预算用户。见 `docs/MISTAKES.md` M-015。

上线前必读 `docs/LAUNCH.md`。两个阻塞项：**域名未定**（D-008）、
**`/about` 作者块是占位**（没有真人的 About 页比没有更弱，编造绝对不行）。

## 品类边界（被问过，写下来免得再问）

**这个站只推语言学习类，这是刻意的。** 三个理由：主题权威度是排名核心，混品类两边
都排不上；一个说「匹配规则不看佣金」的计算器转头推别的品类，可信度归零；一个站 =
一个决策场景（D-003）。

品类内空间远没用尽 —— 现在只接了 4 个付费商家，语言学习里还有考试备考、工具类，
以及**海外语言学校（客单价 $1,500-5,000）**。计算器输出「沉浸式最快」时天然导向后者。

真要做别的品类，**另建站、独立域名、复用这套代码底座**，绝不共用域名。

## 漏斗与 affiliate 边界（测试和实测均已验证）

```
/  /calculator  /results  /how-we-test        → affiliate 链接数 0
/how-long-to-learn/*  /blog/*  /tools/*        → affiliate 链接数 0
/courses/$slug                                 → 恰好 1 个 /go 链接
/results                                       → noindex, canonical → /calculator
```

**内容页到商家页是内链，不是 affiliate 链接。** 场景页渲染 `<CourseOptions>`
（用同一套匹配规则算出，含零佣金选项），排行页链到 `/courses` 和 `/compare`。
这把内容→商家从**四跳压到两跳**，红线一条没碰 —— 禁的是内容页出现 `/go/`。

在此之前 73 个内容页到商家页的链接数是 **0**：每条 affiliate 边界测试都在查
「内容页没有 /go」（确实没有），但**没有一条在查路径是否存在**。
`src/data/funnel.test.ts` 现在两个方向都锁。

`profile` 指纹在 `/results → /courses → /go` 全程透传。**断了这条链，
`outbound_clicks.profile` 就全是空的，验证门槛「转化来自 ≥2 个查询簇」无法判定。**

## 打赏（Buy Me a Coffee）

**不用底座的支付模块** —— 那套已经删了，CLAUDE.md 也禁止恢复。为一个 $5 打赏
装回 Stripe + 订阅 + 结账流程不成比例，还会把本站重新拖进处理银行卡数据的范畴。

BMC 是**纯外链**：账户、收款、付款人信息都在他们那边，本站只存一个 URL。
`VITE_BUYMEACOFFEE_URL` 为空则整块不渲染。

放置规则和 affiliate 同源 —— **一次访问不索取两次**：

```
/calculator  /tools/*        → 有打赏块，无 affiliate
/courses/*   /compare/*      → 有 affiliate，无打赏块
场景页  博客                  → 两者都无
```

文案**必须点明佣金收入**。一个暗示「本站没有其他收入」的打赏请求，正是这个
项目在批评的那种省略 —— 读者事后发现佣金披露，有理由觉得被误导。
`support-link.test.ts` 锁死放置和披露两条。

## 追踪层约定（改这块前必读）

- **affiliate 链接只从 env 读**，永不进 git。`src/data/merchants.ts` 是元数据
  （客户端安全），`merchant-urls.server.ts` 才解析 URL
- **`/go` 绝不接受 `url` 参数** —— 那是开放重定向。目的地只从自有注册表解析
- **`profile` 参数必须一直写** —— 计算器输入指纹。没有它就无法回答
  「转化来自哪个查询簇」，验证门槛就没法判定
- **不存 IP**，只存 CDN 国家码
- 商家数据每条带 `fetchedAt`，超过 90 天视为过期（`STALE_AFTER_DAYS`）

命令：

```bash
pnpm test && pnpm typecheck && pnpm build
```
