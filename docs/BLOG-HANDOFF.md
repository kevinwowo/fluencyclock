# 博客写作交接文档

**给新 session 用。** 新 session 在本目录会自动加载 `CLAUDE.md`（定位、红线、禁止项），
这份文档只写 **CLAUDE.md 没有的、写博客当下要用的操作细节**，不重复它。

本文档所有数字都在 2026-08-30 从仓库实测得出，不是记忆。过期了就重新跑一遍命令核对。

**流程入口在 `docs/BLOG-WORKFLOW.md`** —— 五个技能从选题串到发布。
本文仍是**机械四步和测试规则的权威**，技能里的操作步骤引用的是这里。
两者冲突时以本文为准。

---

## 一、当前状态快照

| 项 | 值 | 怎么核实 |
|---|---|---|
| 站点 | https://fluencyclock.com **已上线** | `pnpm launch:smoke --base-url=https://fluencyclock.com` |
| 总页数 | 115（本地 sitemap 构建值，需上线 smoke 复核） | `pnpm build` + 上线 smoke |
| 博客 | **42 篇，草稿 0 篇**（全部已发布） | `ls src/content/posts/*.mdx \| wc -l` |
| 测试 | 399 通过 / 28 文件 | `pnpm test` |
| 变现 | AdSense 已上线（`ca-pub-7648360268202626`）+ Impact 联盟已验证 | 见生产页源码 |
| 数据库 | Neon Postgres，`outbound_clicks` + `subscribers` | D-012 |

**指纹链已修复并上线** —— `/results → /courses → /go` 全程透传 `p`，
smoke 里有专门一条锁死（`Calculator fingerprint survives into the /go link`）。

---

## 二、写一篇博客：完整四步

缺任何一步测试会红。**四步必须一起做完再提交。**

（第 2 步以前是抓不到的：`loads every registered slug` 比较的两边都来自
`BLOG_POST_SLUGS`，是同义反复。一个没注册的 .mdx 文件对路由、sitemap 和测试
同时隐形 —— 写完、提交、全绿、访问不到。现在多了一条读目录的双向检查。）

### 1. 写文件 `src/content/posts/<slug>.en.mdx`

**格式是 `export const meta`，不是 YAML frontmatter。** 照抄这个结构：

```mdx
export const meta = {
  title: 'The 10,000-hour rule was never about 10,000 hours',
  description:
    '一句话说清追的是哪个数字、以及答案是什么。会进 meta description 和社交卡片。',
  created_at: '2026-08-08',
  author_name: 'Kevin Fan',
  image: '/og/<slug>.jpg',
  draft: true,        // ← 必填。新文章一律先 true
};

正文从这里开始，直接进入主题，不要 "In this article we will..."。
```

**`draft` 必须显式写出来，漏写测试会红**（`states draft explicitly on every post`）。
新文章一律先写 `draft: true` —— 草稿能按 URL 打开预览、带 noindex 和横幅，
不进索引/sitemap/导航。**改成 `false` 只能在真人审过之后**，这是 CLAUDE.md
要求的审核门，机器替不了。

（它原先是可选、默认 `false`：最容易忘的那个字段，恰好就是绕过审核门的那个。
类型上它现在是必填，但 **MDX 的 `meta` 导出不受类型约束** —— 删掉那行仍然编译得过，
所以真正拦住它的是那条读源码的测试，不是 tsc。）

正文写作规范见下面第四节。

### 2. 注册 slug

`src/content/posts/index.ts` 的 `BLOG_POST_SLUGS` 数组加一行。
**不加就加载不到，也不进 sitemap。**

### 3. 配来源（≥2 条，硬性）

`src/data/sources.ts` 的 `POST_SOURCE_IDS` 加一条，key 是 slug：

```ts
'your-slug': ['sourceIdA', 'sourceIdB'],
```

来源 id 引用同文件里的注册表。**新来源要先在注册表里建条目**，必填
`verifiedAt`（你实际请求过的日期）和 `supports`（这条来源支撑哪句具体主张）。

> 测试原文注释：**「一篇主题是别人数字没出处的文章，自己不能没出处。这是这里最重要的一条检查。」**

403 不等于死链 —— 浏览器确认后标 `botBlocked`（见 M-018）。

### 4. 出社交卡片

`scripts/build-og-images.mjs` 的 `CARDS` 数组加一条，然后跑脚本：

```js
{
  out: '<slug>.jpg',
  eyebrow: BRAND,
  lines: ['第一行', '第二行'],
  sub: ['副标题第一行,', '副标题第二行。'],
}
```

```bash
node scripts/build-og-images.mjs
```

不加的话文章会退回默认卡片，测试会红（目前 `public/og/` 有 66 张）。

**sitemap、索引页、内链全部自动收录，不用改。**

---

## 三、内链是算出来的，不要手写

`src/content/posts/related.ts` 用**共享来源的 IDF 权重**算文章间的边，按边分配：
轮次发放保证每篇先拿到第一条边 → 覆盖 → 连通。

**所以：你配的 `POST_SOURCE_IDS` 直接决定这篇文章和谁互链。**
两篇共享冷门来源 = 强关联；共享 `fsi` 这种人人都引的 = 弱关联。

不要手工在正文里堆内链去"补"关系。测试查的是**渲染后**的图不是抽象图 ——
前两版都因为查错对象漏掉孤儿。

---

## 四、选题判据（写之前先过这关）

**每篇追一个被反复引用、却没人能溯源的数字。** 这是本站唯一的结构性优势 ——
`src/lib/fsi/` 每个常量带 `sourceUrl`，别的站写不了这种文章。

测试会挡掉两类：

- **`does not restate a scenario page`** —— 不写「学 X 要多久」，那是场景页的词，
  两页会互相蚕食，一起排差
- **`makes no guarantee about anyone learning anything`** —— 不许出现保证性表述（FTC）

已发的 42 篇以 `BLOG_POST_SLUGS` 为准，**别重复**。最初 30 篇如下：

```
adults-vs-children              app-only-ceiling            arabic-which-arabic
buy-once-or-subscribe           cantonese-is-not-a-dialect  cefr-levels-explained
duolingo-34-hours               dutch-easiest-and-hardest   fifteen-minutes-a-day
fluent-has-no-definition        fsi-600-hours-misquoted     fsi-category-confusion
hardest-language-lists-disagree how-many-words-fluent       hsk-cefr-dispute
immersion-how-much-faster       japanese-vs-chinese-difficulty
listening-is-the-time-sink      no-ilr-cefr-crosswalk       plateau-is-the-shape
related-language-head-start     streaks-measure-the-wrong-thing
ten-thousand-hours              the-free-route              two-languages-at-once
what-a-tutor-actually-buys      what-unreachable-means      where-this-model-is-wrong
why-self-study-stalls           writing-system-is-the-small-part
```

2026-09-01 新发 12 篇：

```
bilingualism-and-dementia       cantonese-six-or-nine-tones
character-counts-two-official-lists critical-period-is-not-a-cliff
ebbinghaus-measured-savings     how-many-languages-there-are
hsk-levels-changed-underneath   jlpt-nine-hundred-hours
native-vocabulary-counting-methods spanish-speaker-counts
supermemo-ninety-percent-is-a-setting thousand-hour-fluency-claim
```

候选清单在 `docs/CONTENT-PLAN.md`。

---

## 五、写作时最容易踩的测试（共 21 条）

`src/content/posts/posts.test.ts` 全部规则：

| 会红的情况 | 规则 |
|---|---|
| 标题或描述和别篇撞 | 每篇 title/description 必须互不相同 |
| 来源少于 2 条 | `cites sources on every post` |
| 正文没有站内链接 | `links back into the site from every post` |
| 没配 OG 卡片 | `gives every post its own social card` |
| 写了保证性表述 | `makes no guarantee...`（**是启发式，不是合规保证**，见下） |
| 主题和场景页重合 | `does not restate a scenario page` |
| 新文章成孤儿 | `leaves no post unreachable once everything is published` |
| 已发文章链到草稿 | `never surfaces a draft from a published post` |

### 关于保证性表述那条检查

它匹配 `we/you are/you will be + guarantee/promise`、`guarantee(s|d) you/fluency/results/success`、
`promise(s|d) you/fluency`、`guaranteed to reach/learn/become/speak`。

**这是启发式，不是合规审查。** 换一种说法就能绕过去（比如把主语藏进从句）。
FTC 管的是整体印象，不是关键词。**把 `draft: true` 拿掉之前，人要自己读一遍全文**，
问的是「读者会不会以为这是承诺」，而不是「有没有触发正则」。

---

## 六、红线（违反 = 回滚）

- **博客页 affiliate 链接数必须是 0。** `/go/` 只允许出现在 `/courses/*` 和 `/compare/*`。
  内容页链到 `/courses/xxx` 是内链，**允许且鼓励**（漏斗靠这个）
- **不编造数字。** 不确定标 `TODO(data)`，不许填一个看起来合理的数
- **不 `git push` / 不部署** —— 除非用户当次明确要求
- 提交前跑 `python3 .claude/skills/security-scan/scripts/scan_staged.py`

---

## 七、命令

```bash
pnpm test          # 362 个，改博客后必跑
pnpm typecheck
pnpm build
pnpm dev           # 草稿可按 URL 直接打开预览
node scripts/build-og-images.mjs
```

草稿机制：meta 里加 `draft: true` → 可按 URL 打开、带 noindex + 横幅，
不进索引/sitemap/导航。删掉这行即发布。审核队列见 `docs/REVIEW-QUEUE.md`。

---

## 八、已知文档漂移（别被误导）

- ~~`docs/CONTENT-PLAN.md` 说工具「已上线 4 个」~~ **已修**（2026-08-30）。以 `src/data/tools.ts` 的 `status` 字段为准：8 live / 3 blocked
- `docs/ARCHITECTURE.md` 有几处滞后于 D-012（Vercel + Neon），碰底座前先看 `docs/DECISIONS.md`

发现新的漂移就直接改文档，不要绕过。
