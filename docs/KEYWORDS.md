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

- hardest：**公开数据拒绝选出一个** —— 阿/粤/日/韩/中五种并列 2,200 小时，
  FSI 只额外标注日语更难。任何点名单一冠军的都是在数据上加了主观判断
- easiest：**西班牙语，但赢的理由和语言本身无关** —— 和意语并列 600 小时，
  真正的差距是周边生态（5 亿母语者、更多课程/家教/影视）

---

## 2. 计算器本身没有搜索量（假设被证实，但比预想更极端）

| 关键词 | 量/月 |
|---|---|
| `how many hours does it take to learn a language` | 210 |
| `how many hours to learn a language` | 170 |
| `how long to learn a language calculator` | **20** |
| `fsi hours to learn a language` | 20 |

**入口 100% 靠内容页，计算器是转化器不是获客器。** 现有架构正确，不要改。

CEFR 簇也是死的（10-20/月），庆幸没建那 180 个页面。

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

- 每个 CEFR 等级 × 每个语种一页 —— **数据确认该簇 10-20/月，死的**
- `how many hours` / `until fluent` 同义变体独立页
- 拆 `is X hard to learn` —— **数据确认量更小且 KD 更高**

---

## 还没拉的数据

- **批次 4（考试学时 HSK/JLPT/TOPIK）** —— 见 `docs/KEYWORD-PULL.md`。
  这批的量差可能十倍，仍无从判断
