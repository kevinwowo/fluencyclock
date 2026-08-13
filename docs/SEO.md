# SEO 规范

**用户第一优先级。** 与其它考虑冲突时，SEO 赢。

## 页面 intent 分配（一页一意图，不许重叠）

| URL | 目标 query | index | 备注 |
|---|---|---|---|
| `/` | 品牌词 | ✅ | 主 CTA → 计算器 |
| `/calculator` | `language learning time calculator` | ✅ | **零 affiliate 链接** |
| `/results?...` | 无 | ⛔ **noindex** + canonical → `/calculator` | |
| `/how-long-to-learn/chinese` | `how long does it take to learn chinese` | ✅ | 首个切入语种 |
| `/how-long-to-learn/$language` | 同上，按语种 | ✅ | 一语种一页，不批量生成 |
| `/courses/rocket-languages` | `rocket languages review` | ✅ | affiliate 链接允许 |
| `/compare/rocket-vs-babbel` | `rocket vs babbel` | ✅ | affiliate 链接允许 |
| `/how-we-test` | 无（E-E-A-T 用） | ✅ | 算法方法论 |
| `/about` | 无 | ✅ | 作者凭证 |

**红线**：不批量生成模板页。每个 `/how-long-to-learn/$language` 页必须有该语种独有的内容（文字系统、声调、语法难点、学习者常见卡点），不是模板换个语种名。

## URL 设计硬规则

想被索引的页面必须用 **path segment**，不能用 query param。

```
✅ /courses/chinese/beginner
❌ /courses?lang=zh&level=a1
```

原因：底座 `robots.txt` 有 `Disallow: /*?*`（待改，见 `docs/ARCHITECTURE.md`），且 query param URL 天然有重复内容和爬取预算问题。

## 结构化数据

| Schema | 用在 | 必填字段 |
|---|---|---|
| `FAQPage` | 场景页 | 问答对必须与页面可见内容一致 |
| `SoftwareApplication` | `/calculator` | `applicationCategory`、`offers.price: 0` |
| `Review` | `/courses/*` | `author`、`reviewRating`、`itemReviewed` |
| `ItemList` | `/compare/*` | |
| `Organization` + `Person` | `/about` | 作者凭证 |

**不许标记页面上不存在的内容。** Schema 与可见内容不一致 = 结构化数据垃圾，会被处罚。

## 内链

单向收敛，不要互相乱链：

```
场景页 ──主 CTA──> /calculator ──结果──> /courses/* ──> /go/$merchant
   │                                          ↑
   └──────────── 上下文链接（少量）────────────┘
```

- 每个场景页正文中**恰好一个**主 CTA 指向计算器
- `/how-we-test` 从计算器和每个场景页页脚链入（E-E-A-T 传导）
- `/results` 绝不出现在任何内链里，也绝不进 sitemap

## sitemap

- 分组：content / tools / courses
- 从 content glob 自动生成，不硬编码
- `/results` 永不进入
- hreflang alternates 底座已实现，保持

## 对抗 AI Overview

AIO 让信息型查询首位 CTR 降约 58%。场景页会被吃掉一部分流量。

策略：

1. **场景页开头直接给答案** — AI 会抓，但会带来源链接，仍有点击
2. **真正的价值放在计算器交互里** — AI 总结不走一个需要 6 个输入参数的工具
3. **所有场景页 CTA 指向计算器** — 把 AIO 剩下的流量导进工具

这是必须做工具站而不是内容站的核心原因。纯文章站在 AIO 下是净亏损。

## E-E-A-T

2026 HCU 要求 first-hand experience + 可核验方法论。

必须有：

- **`/how-we-test`** — 写清算法来源：FSI 官方学时基准 + **每一项调整系数和依据**。系数是估算的就写"估算"，不许伪装成研究结论。同时说明 FSI 存在两套编号（官方现行 I–IV、社区常见 I–V，学时相同）——把这个说清楚本身就是差异化，竞品全都只选一套当事实讲
- **`/about`** — 作者凭证。中文母语背景是真凭证，写实，不包装
- **FTC 披露** — 每个含 affiliate 链接的页面**顶部**明确披露，不是页脚小字
- **数据来源标注** — 商家价格/佣金数据标注抓取日期

## Core Web Vitals

- 公开内容页由 Nitro 在构建时预渲染；交互工具只加载实际需要的客户端 JS
- 计算器是唯一允许重 JS 的区域
- 图片全部 WebP + 显式 width/height
- 字体 `font-display: swap`，只加载用到的字重

## 每次改动前自查

- [ ] 这个页面的目标 query 是什么？和现有页面重叠吗？
- [ ] 该 index 还是 noindex？canonical 指向哪？
- [ ] 有对应的 JSON-LD 吗？标记的内容页面上真的存在吗？
- [ ] 进 sitemap 了吗？该进吗？
- [ ] 内链从哪来、到哪去？
- [ ] 含 affiliate 链接的话，FTC 披露在顶部吗？
- [ ] 用了 query param 吗？该改成 path segment 吗？
