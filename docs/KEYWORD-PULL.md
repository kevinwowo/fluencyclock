# SEMrush 待拉清单

**数据库：United States。语言：English。**

Keyword Magic Tool → 输入种子词 → **Broad Match** → Export（CSV）。
一个种子会自动展开成几百个变体，不用逐个查。

需要的列（默认就有）：`Keyword` `Volume` `KD %` `Intent` `CPC`

导出后把 CSV 放进 `keywords/`（**不进 git**，见 `keywords/README.md`），
然后跑：

```bash
pnpm keywords:report
```

---

## 状态（2026-08-30 实测）

| 批次 | 状态 |
|---|---|
| 1 语种量级 | ✅ 已拉已消化 |
| 2 `is X hard to learn` | ✅ 已拉，结论：不拆 |
| 3 排行页 | ✅ 已拉，easiest 改单数 |
| **4 考试学时** | ❌ **仍缺 —— 唯一还在阻塞内容的一批** |
| 5 工具词 | ✅ 已拉，计算器簇确认是死的 |
| 6 商业词 | ✅ 已拉，整簇 8,690/月 |
| **7 竞对 Organic Positions** | ⬜ **新增，见下** |

---

## 批次 1 — 验证现有 10 篇 + 决定下一批语种

**最重要的一批。** 现在的 10 个语种是我按 SERP 形态和学习者基数推断选的，
可能选错了。

种子词（分两次跑，结果会互补）：

```
how long to learn
how long does it take to learn
```

**我要从里面看的：**
- 每个语种的量级排序（中/日/韩/西/法/德/意/葡/俄/阿 之外，还有谁量大）
- `how long to learn spanish` vs `how long does it take to learn spanish` 哪个是主词
- 有没有我没想到的高量变体

---

## 批次 2 — 决定 `is X hard to learn` 要不要拆成独立页

现在这个意图由场景页兼着，**没拆**。要不要拆取决于量和 KD。

```
is hard to learn
how hard is
difficulty
```

**我要看的：** `is japanese hard to learn` 这类词的量，和对应的
`how long does it take to learn japanese` 比是多少。

- 如果只有 20-30% → 不拆，现有页面加个 H2 就够
- 如果接近或超过 → 值得拆，但要重写内容避免蚕食

---

## 批次 3 — 验证已建的两个排行页

```
hardest language to learn
easiest language to learn
language difficulty
```

**我要看的：** 单复数哪个是主词（`hardest language` vs `hardest languages`），
现在页面的 H1 用的是复数。还有 KD 有多高 —— 竞品是 Rosetta Stone 这种大站。

---

## 批次 4 — 考试学时（决定先做哪个考试）

**这批的量差可能是十倍，我完全无从判断。**

```
HSK
JLPT
TOPIK
how many hours to pass
```

**我要看的：**
- HSK / JLPT / TOPIK 三者的总量比
- 具体到级别的词有没有量（`jlpt n3 hours`、`hsk 4 how long`）
- `how long to pass jlpt n5` 这类是不是真有人搜

调研已发现的空档：JLPT N3 的公开学时估计从 600 到 1,700 小时都有，
差三倍且没人说清差异从哪来。如果量够，这是本站论点最锋利的一页。

---

## 批次 5 — 工具类词（计算器本身能不能带量）

```
language learning time calculator
FSI language difficulty
language difficulty ranking
CEFR levels
```

**我要看的：** 计算器本身的词有没有量。我一直假设它 <500/月，
所以入口全靠场景页 —— 如果这个假设错了，策略要改。

---

## 批次 6 — 商业词（给 /courses 和 /compare 用）

```
rocket languages review
babbel vs
italki vs preply
best app to learn
```

**我要看的：**
- `rocket languages review` 的量和 KD —— 决定商家页值不值得优化
- `X vs Y` 里哪几组配对量最大 —— 现在只写了 3 组，可能选错了
- `best app to learn spanish` 这类词的 KD —— 太高就放弃，SERP 被课程商占满

---

## 批次 7 — 竞对 Organic Positions（新增）

Domain Overview → Organic Research → **Positions** → Export，US 数据库。
五个域名，一个一份：

```
fluentu.com
lingoda.com
blog.thelinguist.com
berlitz.com
migaku.com
```

这五个是 2026-08-30 实查两个主战场词（`how long does it take to learn spanish`、
`what is the hardest language to learn`）时 SERP 上真实出现的。
另外还有 pimsleur / babbel / italki / expanish / fluencycorp，但前三者同时是
商家、后两者站小，优先级低。

**这批喂的是 `/blog-topics` 的第 2 步** —— 他们排上去的页面，就是可以逐个抽数字、
逐个查有没有出处的原料。见 `docs/BLOG-WORKFLOW.md`。

⚠️ **拉之前先看一眼域名卖的是什么。** studytogether.com 那份 708 行里 0 条语言
学习词，白拉一次（详见 `docs/KEYWORDS.md` 末节）。

---

## 如果只能跑一批

**跑批次 4。** 批次 1 已经拉过并消化了；现在唯一还在阻塞内容的是考试学时 ——
它卡着 `docs/CONTENT-PLAN.md` 的 A3、A4 两篇和最多 6 个考试类工具。

次优先是批次 7，它决定选题池能不能持续补货。

---

## 拿到数据后我会做的

1. 用真实 volume 重排 `docs/KEYWORDS.md` 的优先级（现在是推断的）
2. 确认批次 2 的拆分决策
3. 排出下一批语种页顺序
4. 把数据来源标注为「经第三方代理」而非 SEMrush 直连 —— 无法验证中间没有缓存
   或改写，和商家数据标 `fetchedAt` 是同一个道理
