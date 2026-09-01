# 现在要拉的 Semrush 导出

照这个做，导出后把 CSV 丢进 `keywords/`，然后跑：

```bash
pnpm keywords:report
```

**全部设置：Database = United States，Language = English。** 两批都是。

---

## 批次 4 — 考试词（优先级 1）

**为什么先拉这批**：50,003 行的 `language` 导出里 `hsk` / `jlpt` / `topik` 各 **0 条**，
11,416 行的 `how-long-to-learn` 里只有 9 条、全是 20/mo 的
`how long does it take to learn hsk N`。判断不了任何事。

**卡着什么**：`docs/CONTENT-PLAN.md` 的 A3、A4 两篇博客 + 最多 6 个考试类工具
（JLPT/HSK/TOPIK/DELE/DELF/TestDaF 各一个，每个考试的评分标准和级别结构都不同，
是真的不同工具，不是模板页）。

### 怎么拉

Keyword Magic Tool → 输入种子 → 左侧切到 **Broad Match** → Export → CSV。

四个种子，**分四次跑，四个文件**：

```
HSK
JLPT
TOPIK
how many hours to pass
```

### 文件命名

沿用现有约定，日期用你实际导出的那天：

```
hsk_broad-match_us_2026-XX-XX.csv
jlpt_broad-match_us_2026-XX-XX.csv
topik_broad-match_us_2026-XX-XX.csv
how-many-hours-to-pass_broad-match_us_2026-XX-XX.csv
```

（脚本按表头自动识别格式，文件名不影响解析，但报告里会原样打出来，
方便一年后知道这份是哪天拉的。）

### 拿到后我要看的三件事

1. **HSK / JLPT / TOPIK 三者总量比** —— 决定先做哪个考试
2. **具体到级别的词有没有量** —— `jlpt n3 hours`、`hsk 4 how long` 这类
3. **`how long to pass jlpt n5` 这种是不是真有人搜**

调研已经发现一个空档：**JLPT N3 的公开学时估计从 600 到 1,700 小时都有，
差三倍且没人说清差异从哪来。** 如果量够，这是本站论点最锋利的一页 ——
JLPT 官方（`src/data/sources.ts` 里的 `jlpt`）**根本不公布学时**，
那些数字全部来自学校和博客。

---

## 批次 7 — 真竞对 Organic Positions（优先级 2）

**为什么**：喂 `/blog-topics` 的第 2 步。他们排上去的页面就是原料 ——
逐页抽数字、逐个查有没有出处。这是选题池能不能持续补货的关键。

**这五个域名是实查出来的**，不是猜的。2026-08-30 搜了两个主战场词
（`how long does it take to learn spanish`、`what is the hardest language to learn`），
SERP 上真实出现的：

```
fluentu.com
lingoda.com
blog.thelinguist.com
berlitz.com
migaku.com
```

### 怎么拉

Domain Overview → 输入域名 → **Organic Research** → **Positions** 标签 → Export → CSV。

**五个域名各一份，五个文件。** 不要合并。

### 文件命名

```
fluentu.com-organic.Positions-us-2026-XX-XX.csv
lingoda.com-organic.Positions-us-2026-XX-XX.csv
blog.thelinguist.com-organic.Positions-us-2026-XX-XX.csv
berlitz.com-organic.Positions-us-2026-XX-XX.csv
migaku.com-organic.Positions-us-2026-XX-XX.csv
```

### 如果导出有行数上限

先按 **Volume 降序**排序再导。低量长尾对缺口分析没用，砍掉不心疼。

### 没列进去的，和为什么

| 域名 | 为什么不拉 |
|---|---|
| `pimsleur.com` `babbel.com` `italki.com` | 同时是商家。`docs/KEYWORDS.md` 已确认整个商业簇只有 8,690/月且以品牌词为主，**明确写了不要再为这类页投 SEO 精力** |
| `expanish.com` `fluencycorp.com` `kochiva.com` `palteca.com` | 站太小，缺口信号弱 |
| `visualcapitalist.com` | 排行页排得上，但它是数据可视化站不是语言站，主题重合度低 |

想加的话按同样格式拉，脚本认。

---

## 已经不用再拉的

| 批次 | 状态 |
|---|---|
| 1 语种量级 | ✅ 已消化 —— `docs/KEYWORDS.md` 的语种排序表就是它 |
| 2 `is X hard to learn` | ✅ 已消化 —— 结论：不拆，量少四倍且 KD 高一倍 |
| 3 排行页 | ✅ 已消化 —— easiest 已改单数 |
| 5 工具词 | ✅ 已消化 —— 计算器簇确认是死的（20/mo） |
| 6 商业词 | ✅ 已消化 —— 整簇 8,690/月，不投 SEO |

## ⚠️ 不要拉的

**`studytogether.com`**。2026-08-21 拉过一份，2026-08-30 实测：
**708 个词里 0 条语言学习词。** 它卖的是虚拟自习室 —— Zoom、Discord、
`study spots near me`。非品牌前 20 名的 290 个词离题率 100%。

`scripts/keyword-report.mjs` 现在会自动报这个形态（离题占比 >70% 直接警告），
但最省事的检查还是**拉之前先看一眼这个域名到底卖什么**。

---

## 拉完之后

```bash
cp ~/Downloads/*.csv keywords/
pnpm keywords:report
```

然后 `/blog-topics` 就能用新数据补选题池了。CSV 本身不会进 git
（`.gitignore` 挡着），进 git 的是 `docs/KEYWORDS.md` 里的结论。
