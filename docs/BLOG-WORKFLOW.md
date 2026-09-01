# 博客写作流水线

五个技能串成一条线。**入口是 `/blog-topics`，终点是 `/blog-publish`。**

```
/blog-topics   →  选题池        docs/CONTENT-PLAN.md「选题池」一节
      ↓ 人挑一条
/blog-research →  研究简报      docs/research/<slug>.md + sources.ts 草案
      ↓
/blog-draft    →  草稿 + 四步注册  draft: true
      ↓
/blog-check    →  闸门 + 人审清单
      ↓ 人读完全文
/blog-publish  →  draft: false
```

技能定义在 `.claude/skills/blog-*/SKILL.md`。**全程跑 Claude Code 订阅，不调任何
外部 API，零 OpenRouter 消耗。**

## 和现有文档的分工

| 文档 | 管什么 |
|---|---|
| 本文 | 五个技能怎么串，各自的边界 |
| `docs/BLOG-HANDOFF.md` | **机械四步的权威说明** + 21 条测试全表。技能里的操作步骤以它为准 |
| `docs/CONTENT-PLAN.md` | 角度的论证 + 已写清单 + 选题池 |
| `docs/KEYWORDS.md` | 关键词架构与实测结论 |
| `docs/KEYWORD-PULL.md` | 还没拉的 SEMrush 批次 |
| `keywords/README.md` | 原始 CSV 放哪、怎么拉、为什么不进 git |

有冲突时，**机械步骤以 `BLOG-HANDOFF.md` 为准**，本文只讲流程编排。

## 为什么是这五步

后半程（写文件 → 注册 slug → 配来源 → 出卡片）本来就有文档，缺的是前半程。
**真正的缺口是选题供给**：`docs/CONTENT-PLAN.md` 计划的 30 篇已全部写完，
剩下 A3/A4/E7 三条全部阻塞，没有下一批。

所以 `/blog-topics` 是这条线里最重要的一个 —— 它把「追一个没人能溯源的数字」
从「靠人想」变成「从竞对文章里挖」：抓他们排名页的每个数字，逐个判定有没有原始
出处，与本站 `src/data/sources.ts` 对照，出候选池。**角度不变，只是供给自动化。**

## 关键词数据

```bash
pnpm keywords:report                                  # 全部文件
node scripts/keyword-report.mjs --seed jlpt --top 40  # 临时簇
```

原始 CSV 放 `keywords/`，**不进 git**（见 `keywords/README.md`）。
脚本认两种 SEMrush 格式：Keyword Magic 出簇汇总，Organic Positions 出竞对缺口。

竞对缺口那条会先判断关键词是不是语言学习主题。这个门是补上去的 —— 第一版
把 studytogether.com 的 290 个词里 192 个报成「本站已覆盖」，因为 `study` 这个词
出现在 `why-self-study-stalls` 这个 slug 里。**覆盖判断打在无关词上，不只是噪音，
它会把真缺口埋掉。** 现在离题占比 >70% 会直接警告「这可能不是竞对」。

## 三条不会变的边界

1. **`draft: true` 是人审门，机器不翻。** `/blog-check` 跑完所有测试也不代表可以发。
   `makes no guarantee...` 那条测试是启发式不是合规审查 —— 换个说法就能绕过，
   FTC 管的是整体印象。发之前人要通读全文。
2. **内链是算出来的，不手写。** `related.ts` 按共享来源 IDF 加权。配的
   `POST_SOURCE_IDS` 决定和谁互链。图不好看要回去改来源，不是在正文里堆链接。
3. **不 commit、不 push、不部署。** `CLAUDE.md` 禁止项，用户自己执行。

## 明确不做的

- **不移植 blogo 十步流**（`~/Documents/ai blog/article-flow/`）。它按 API 计费，
  且三块规则和本站冲突：stock 配图（本站禁）、外链靠参考池（本站要 `sources.ts`
  + `verifiedAt` + `supports`）、带 CTA 块（博客禁商家块）。借骨架思路，不借实现。
- **不接 seomachine**。它的价值在 DataForSEO/GSC/GA4 模块，都要付费 API key。
- **不新开第二个博客角度**。如果判断单一角度挖尽了，说出来并停下，不要悄悄放宽。
