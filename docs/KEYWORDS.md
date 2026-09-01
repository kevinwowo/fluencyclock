# 关键词与落地页架构

**先说一句会省很多返工的话：**

> 「one keyword one page」作为**原则**是对的，作为**执行方式**是这个品类最常见的死法。

区别在于「keyword」指的是什么：

| | 做法 | 结果 |
|---|---|---|
| ✅ 一个**搜索意图**一个页面 | 每页解决一个真实问题，内容换个词就不成立 | 不互相蚕食，能排 |
| ❌ 一个**关键词变体**一个页面 | `how long to learn Spanish` / `how many hours to learn Spanish` / `how long until fluent in Spanish` 各建一页 | 三页互相蚕食，且全部触发 2026 HCU 的批量薄页判定 |

判据只有一条：

> **把两个页面的正文并排放，如果 80% 一样、只有关键词不同 —— 它们是一个意图，应该是一个页面。**

---

## 数据来源

**SEMrush，US 数据库，2026-08-08。经第三方代理导出，非 SEMrush 直连** ——
无法验证中间没有缓存或改写。当作一位数精度用，别当精确值。

原始 CSV：`how-long-to-learn` / `language` / `rocket-languages` 三份广泛匹配导出。
前两份现在放在 `keywords/`（**不进 git**，见 `keywords/README.md`），可以用
`pnpm keywords:report` 重新算一遍本文的结论。实测复现过：西语簇 12,190、
`hardest languages to learn` 18,100 KD 34、`how long to learn a language calculator` 20。

`rocket-languages` 那份没留，下面的商业词结论就是它的全部产出。

---

# 数据推翻了三个假设

## 1. 排行页是最大的入口，不是场景页

| 关键词 | 量/月 | KD |
|---|---|---|
| `hardest languages to learn` | **18,100** | 34 |
| `what is the hardest language to learn` | **18,100** | 29 |
| `easiest language to learn` | **12,100** | **16** |
| `what is the easiest language to learn` | **12,100** | **15** |
| `most difficult language to learn` | 8,100 | 27 |
| `easiest languages to learn for english speakers` | 6,600 | 28 |
| `what's the hardest language to learn` | 6,600 | **11** |

整簇 **90,000+/月**。最大的单语种页（西语）全部变体加起来才 12,190。

**排行页应该当主战场做，不是当补充。** KD 也够低——easiest 那一侧只有 15-16。

### 已修：单复数搞反了一半

- **hardest**：复数 18,100 > 单数 6,600 → 复数为主 ✅ 原本就对
- **easiest**：**单数 12,100 > 复数 4,400** → ❌ 原本用的复数

已把 easiest 页的 H1 改成 `What is the easiest language to learn?`，
URL 保持不变（已是 canonical）。

### 已修：`what is the...` 疑问式没被直接回答

18,100 和 12,100 的量级，两页都只是隐含回答。现在各加了一段直接作答：

- hardest：**公开数据拒绝选出一个** —— 阿/粤/日/韩/中五种并列 2,200 小时；
  现行 NFATC 页没有日语额外数值惩罚，点名单一冠军就是加主观判断
- easiest：**公开数据同样拒绝选出一个** —— 丹/荷/意/挪/葡/罗/瑞七种并列
  24 周（552 课时）；西语和法语为 30 周（690）。最终选择仍要看使用生态

---

## 2. 计算器本身没有搜索量（假设被证实，但比预想更极端）

| 关键词 | 量/月 |
|---|---|
| `how many hours does it take to learn a language` | 210 |
| `how many hours to learn a language` | 170 |
| `how long to learn a language calculator` | **20** |
| `fsi hours to learn a language` | 20 |

**入口 100% 靠内容页，计算器是转化器不是获客器。** 现有架构正确，不要改。

~~CEFR 簇也是死的（10-20/月），庆幸没建那 180 个页面。~~
**这句错了，2026-08-30 更正 —— 见下面「等级簇不是死的」一节。**
「不建 180 个页面」的结论仍然成立，但理由不是没量。

---

## 3. `is X hard to learn` 确认不拆

不只是量更小，**KD 还更高**：

| | 量 | KD |
|---|---|---|
| `how long does it take to learn spanish` | 4,400 | **18** |
| `is the spanish language hard to learn` | 1,000 | **39** |

量少四倍、难度高一倍。**不拆，现有场景页兼着就好。**

---

# 语种真实量排序（`how long to learn` 全部变体合计）

| 语种 | 合计 | 主词量 | 主词 KD | 状态 |
|---|---|---|---|---|
| Spanish | 12,190 | 4,400 | 18 | ✅ 已建 |
| Japanese | 5,960 | 2,400 | 24 | ✅ 已建 |
| French | 5,470 | 1,300 | 26 | ✅ 已建 |
| **Chinese + Mandarin** | **4,980** | 1,000 + 1,000 | 15 | ✅ 已建（见下） |
| Arabic | 3,320 | 480 | **10** | ✅ 已建 |
| **Sign language + ASL** | **3,310** | 1,000 + 720 | **10-20** | ❌ **未覆盖** |
| German | 3,030 | 880 | 27 | ✅ 已建 |
| Korean | 2,780 | 1,000 | 17 | ✅ 已建 |
| Russian | 1,960 | 880 | **11** | ✅ 已建 |
| Italian | 1,420 | 480 | 23 | ✅ 已建 |
| Portuguese | 560 | 260 | **9** | ✅ 已建 |
| Latin | 490 | 210 | **5** | ⬜ |
| Dutch | 420 | 140 | 6 | ⬜ |
| Hebrew | 370 | 170 | 19 | ⬜ |
| Greek | 370 | 140 | 11 | ⬜ |

**KD 全线偏低（5-27）。** 这是新站能打的信号——竞品是内容站不是权威媒体。

### 已修：Chinese / Mandarin 是同一意图分裂在两个词上

`how long does it take to learn chinese` 和 `...mandarin` 各 1,000/月。
页面原本只叫 Chinese。已改标题为 `Chinese (Mandarin)`，并加一条 FAQ
说清 Chinese 是语族、Mandarin 是标准口语、粤语是另一门。

### 手语是真实空档

`how long does it take to learn sign language` 1,000 KD 20、
`how long does it take to learn asl` 720 KD 10、
`is sign language hard to learn` 590 KD 9、
`how hard is it to learn sign language` 320 KD 7。

**合计 3,000+，KD 7-20 极低。**

⚠️ **但 FSI 不覆盖手语，我们没有任何可引用的学时数据。** 建这页需要先解决
数据来源，否则违反数据诚信红线。这是目前最大的「有量但缺数据」缺口。

---

## 商业词很小 —— 架构因此被验证

整个 `rocket languages` 簇只有 8,690/月，且大头是导航词（品牌词）：

| 关键词 | 量 | KD | CPC |
|---|---|---|---|
| `rocket languages` | 2,400 | 52 | $1.47 |
| `rocket languages review` | **210** | 18 | $2.94 |
| `pimsleur vs rocket languages` | 90 | **5** | $3.62 |
| `rocket languages vs babbel` | 30 | **2** | — |

**结论：`/courses` 和 `/compare` 永远不会是流量来源，它们是转化页。**

这恰好验证了现有架构：内容页获客 → 计算器 → 商家页转化。
**不要再为这两类页投入 SEO 精力。**

不过 CPC $2.9-3.6 说明商业价值确实存在，值得保留和优化转化率，只是不值得优化排名。

对比配对选错了：现在写的是 Rocket vs Babbel（30/月），
而 **Pimsleur vs Rocket（90+90=180/月，KD 5）** 更大。Pimsleur 还不在商家表里。

---

# 修订后的建设顺序

## 已做

1. ✅ easiest 页 H1 改单数
2. ✅ 两页各加「直接作答」段，进 FAQ schema
3. ✅ Chinese 页认领 Mandarin
4. ✅ **排行页做深**：30 语种学时图表（`hours-chart.tsx`）+ 表 + 直接作答 + 4 条 caveat
5. ✅ **预填计算器链接** —— 见下

## 预填计算器落地链接

数据确认计算器本身没有搜索量（`how long to learn a language calculator` = 20/月），
所以工具靠内容页导流。`can I learn X in 3 months` 这类是**计算器查询不是内容查询**，
不该为每种组合建页面。

做法：

```
/calculator                                     通用入口
/results?lang=ja&to=B2&via=tutor&min=60&days=5  从日语页链过来，已填好
```

`/results` 是 noindex 的（每种组合一个 URL，索引它们就是批量模板页），
但从内容页链到预填好的计算器完全安全。

**已实现**：10 篇场景页各有一个「Run this for your own pace」按钮，按该语种预填。
方法对比图就在按钮上方 —— 读者先看到「方法差 2-4 倍、app 根本到不了 B2」，
再点进计算器调自己的节奏。

## 下一批

| 优先级 | 做什么 | 依据 |
|---|---|---|
| **1** | 把排行页做深 —— 它是 90,000/月的簇，现在只是个表 | 量级碾压其他一切 |
| 2 | 手语/ASL 页 —— **先解决学时数据来源** | 3,300/月，KD 7-20 |
| 3 | 加 Pimsleur 到商家表，重做对比配对 | vs Pimsleur 是 vs Babbel 的 6 倍 |
| 4 | 更多语种页：Latin(KD 5) / Dutch(KD 6) / Greek(KD 11) | 量小但几乎无竞争 |

## 仍然不建

- 每个 CEFR 等级 × 每个语种一页 —— 仍然不建，但**理由是意图重合不是没量**（该簇实为 35,350/月，见「等级簇不是死的」）
- `how many hours` / `until fluent` 同义变体独立页
- 拆 `is X hard to learn` —— 仍然不拆，但**当初的量/KD 论据站不住**，见「`is X hard` 的 KD 论据取错了样本」

---

## 还没拉的数据

- **批次 4（考试学时 HSK/JLPT/TOPIK）** —— 见 `docs/KEYWORD-PULL.md`。
  这批的量差可能十倍，仍无从判断

---

# 竞对导出改了两个结论（2026-08-30，lingoda.com）

第一份真竞对 Organic Positions：`lingoda.com`，2026-08-29 导出，50,000 行，
非品牌 49,450 个词。**它推翻了本文两处结论，而且两处都是同一个原因。**

## 先说 lingoda 的大头不是我们的

按内容类型切一刀：

| 类型 | 词数 | 量 | 我们该不该写 |
|---|---|---|---|
| 短语/翻译（`good morning in spanish`、`colors in spanish`） | 16,305 | 8,025,610/mo | **不该。** 这是词典页，本站红线明禁批量模板页 |
| 学习元问题（时长/难度/方法/等级） | 735 | 887,080/mo | 是我们的 |

`keyword-report.mjs` 报 lingoda「12,234 个未覆盖」，**那个数字会骗人** ——
大头是短语页。看竞对缺口时先按内容类型切，再看量。

## 等级簇不是死的：10-20/月 → **35,350/月**

本文原先写「CEFR 簇也是死的（10-20/月）」。lingoda 实测：

| 语种 | 词数 | 量/月 | KD 中位数 | 头词 |
|---|---|---|---|---|
| Spanish | 53 | **10,160** | **15** | `spanish language levels` 1,000 |
| English | 22 | 6,170 | 36 | `english language levels` 1,600 |
| French | 33 | 4,620 | 23 | `french language levels` 480 |
| German | 40 | 4,490 | 23 | `german language levels` 590 |
| 不带语种 | 47 | 10,080 | — | `what is a1` 1,900 |
| **合计** | **194** | **35,350** | | |

lingoda 靠 `/blog/en/spanish-language-levels/` 一页拿下 `levels of spanish fluency`
第 3、`spanish proficiency levels` 第 5、`spanish language proficiency levels` 第 1。

### 为什么旧数据看不见它 —— 这才是要记住的部分

**因为种子词是 `language` 和 `cefr`，而人不这么搜。**

广泛匹配要求关键词里含种子词。`spanish proficiency levels` 里没有 "language"，
也没有 "cefr" —— 它对这两个种子**结构上不可见**。旧的两份导出里
「proficiency/fluency levels」类只有 19 个词、430/月，头词是
`levels of language learning` 140/月。那不是这个簇小，那是漏斗口开错了。

`cefr` 是行话，是我们内部的说法。用户搜的是 **levels**。

> **教训：一个种子词查不出量，只能说明这个词没量，不能说明这个意图没需求。**
> 竞对导出的价值正在这里 —— 它按「谁真的排上去了」列词，不按我们想到的词列。

### 但「不建 180 个页面」仍然对

按本文自己的 80% 判据：`a2 level spanish` 320、`b1 level spanish` 260、
`b2 level spanish` 320 三页并排会 80% 一样。**它们是一个意图，一页承接。**

数据支持的是**每语种一页**（3-4 页），不是每语种 × 每等级一页（180 页）。
这属于新建落地页，按 CLAUDE.md 红线要先问用户，未擅自开工。

## `is X hard` 的 KD 论据取错了样本

本文原先写：`is the spanish language hard to learn` 1,000 KD **39** vs
`how long does it take to learn spanish` 4,400 KD 18 → 「量少四倍、KD 高一倍」。

那是拿簇里**最难的一个词**代表整簇。lingoda 实测该簇：

**51 个词，14,370/月，KD 中位数 18** —— 和场景页头词的 KD 一样。且低难度的不少：

| 关键词 | 量 | KD |
|---|---|---|
| `is german hard to learn for english speakers` | 880 | **9** |
| `is it difficult to learn german` | 390 | **13** |
| `is italian hard to learn` | 720 | **14** |
| `how hard to learn german` | 390 | **16** |

**结论不变（仍然不拆），但理由要换。** 不拆的依据是意图重合 ——
场景页并排放会 80% 一样 —— 不是「量小难度高」。那句话不成立。

实际动作应该是**把现有场景页的难度段做厚**去接这些词，不是建新页。

---

## 已核为非竞对：studytogether.com

2026-08-21 拉过一份 Organic Positions，2026-08-30 实测：**708 个词里 0 条语言学习词。**

它卖的是虚拟自习室 —— Zoom、Discord、study rooms、`study spots near me`。
总流量 3,644/月，非品牌前 20 名的 290 个词**离题率 100%**。

**不要再拉它。** `scripts/keyword-report.mjs` 现在会自动报这个形态：
非品牌排名离题占比 >70% 就直接警告。

顺带一个教训：那份数据第一次跑的时候，覆盖度判断把 290 个词里的 192 个
报成「本站已覆盖」—— 因为 `study` 这个词出现在博客 slug `why-self-study-stalls`
里，`study spots near me` 就匹配上了。**覆盖判断打在无关词上不只是噪音，
它会把真正的缺口埋在一堆假命中后面。** 现在先过主题门再判覆盖。

---

## 已拉批次的状态

| 批次 | 状态 |
|---|---|
| 1 语种量级 | ✅ 已消化，见上文语种排序表 |
| 2 `is X hard to learn` | ✅ 已消化，结论：不拆 |
| 3 排行页 | ✅ 已消化，easiest 改单数 |
| 4 考试学时 HSK/JLPT/TOPIK | ❌ **仍缺**。现有两份文件里只有 9 个考试词，全是 20/mo 的 `how long does it take to learn hsk N`，判断不了任何事 |
| 5 工具词 | ✅ 已消化，计算器簇确认是死的 |
| 6 商业词 | ✅ 已消化，整簇 8,690/月，不投 SEO |
| **7 竞对 Organic Positions** | ⬜ **新增，未拉** —— 喂 `/blog-topics` 第 2 步 |
