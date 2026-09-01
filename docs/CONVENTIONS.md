# 开发规范与 Code Review 流程

## 语言

| 场景 | 语言 |
|---|---|
| 代码、变量名、函数名 | English |
| 代码注释 | English |
| 提交信息 | English |
| 项目文档（`docs/`） | 中文 |
| 网站面向用户的内容 | English（站是英文站） |

## 代码

### 算法层 `src/lib/fsi/`

- **零框架依赖。** 不 import React、TanStack、Drizzle。纯函数 + 纯数据
- 每个导出函数必须有单元测试
- 每个数据常量必须有来源注释：

```ts
// Current NFATC Category IV — explicit 2,200 class hours to an integrated
// ILR 3 in Speaking + Listening. Preserve the printed hours: 88 × 23 differs.
// Source: https://www.state.gov/national-foreign-affairs-training-center/foreign-language-training/
// Fetched: 2026-09-01
export const CATEGORY_IV_HOURS = 2200;
```

- 估算值必须显式标记，不许伪装成权威数据：

```ts
// ESTIMATE — no published research. Derived from <reasoning>.
// Must be surfaced to the user as an estimate in the UI.
export const SELF_STUDY_MULTIPLIER = 1.6;
```

### 数据文件 `src/data/`

商家数据每条必须有 `fetchedAt`：

```ts
{
  slug: 'babbel',
  network: 'impact',
  commission: { type: 'cpa', amount: 32, currency: 'USD' },
  cookieDays: 45,
  recurringCommission: false,
  fetchedAt: '2026-08-07',
  sourceUrl: 'https://...',
}
```

`fetchedAt` 超过 90 天 → 视为过期，需重新核实后才能用于任何计算。

### 组件

- shadcn 风格，`cn()` 合并 class
- 服务端逻辑走 `createServerFn` 或路由 `server.handlers`，不在组件里直接碰 DB
- 新增依赖 >50KB gzip 必须先说明理由

### 类型

- `tsc --noEmit` 必须通过，不许 `@ts-ignore` 蒙混
- 数据结构用 zod schema 定义，从 schema 推导类型
- 不许 `any`。确实需要逃逸时用 `unknown` + 类型守卫

## Git

### 分支

```
main            稳定
feat/<name>     功能
fix/<name>      修复
```

不直接在 `main` 上开发。

### 提交信息

Conventional Commits，subject ≤ 50 字符，英文：

```
feat(fsi): add related-language reduction matrix

Speakers of a Category I language learning another Category I
language complete in ~65% of baseline hours. Coefficients are
estimates — flagged in code and surfaced in the UI.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
```

body 只在「为什么」不明显时写。

### 谁执行

**`git commit` / `git push` / 部署一律由用户执行。** Agent 只准备改动和提交信息草稿。

## Code Review

### 何时必须 review

| 改动 | Review |
|---|---|
| `src/lib/fsi/` 任何改动 | ✅ 必须 |
| `src/data/merchants.ts` | ✅ 必须 |
| 路由新增/URL 变更 | ✅ 必须 |
| SEO meta / JSON-LD / sitemap / robots | ✅ 必须 |
| `/go/$merchant` 追踪逻辑 | ✅ 必须 |
| UI 样式微调 | 免 |
| 文案改动 | 免（但内容改动要过 SEO 清单） |

### 自查清单（提交前跑一遍）

**通用**
- [ ] `tsc --noEmit` 通过
- [ ] `pnpm build` 通过
- [ ] 没有 `console.log` 残留
- [ ] 没有硬编码的 key / affiliate 链接 / tracking ID

**数据诚信**
- [ ] 新增的每个数字都有来源注释或 `ESTIMATE` 标记
- [ ] 商家数据有 `fetchedAt` 且未过期
- [ ] 没有凭记忆填的数值
- [ ] **每个 `sourceUrl` 实际请求过**（M-018）。403 不等于死链 —— Zendesk 和
      出版社博客屏蔽爬虫，用浏览器确认后在 `sources.ts` 标 `botBlocked`

**产品诚信**
- [ ] 匹配规则未按佣金调整权重
- [ ] 推荐结果仍包含零佣金选项
- [ ] 每条推荐有 `notFor` 字段
- [ ] `/calculator` 页无 affiliate 链接

**SEO**（详见 `docs/SEO.md` 末尾清单）
- [ ] 目标 query 明确且不与现有页重叠
- [ ] index / noindex / canonical 正确
- [ ] JSON-LD 与可见内容一致
- [ ] **JSON-LD 里每个 URL 实际请求过，返回 200**（M-012）
- [ ] sitemap 收录状态正确
- [ ] 含 affiliate 链接的页面顶部有 FTC 披露

## 功能 review（每次改动跑一遍）

`tsc` 通过不等于功能正确。以下必须**对运行中的服务实际发请求**验证：

```bash
pnpm dev   # 或 preview_start
```

- [ ] 路由矩阵：每条路由的 status / `/go/` 链接数 / noindex / JSON-LD 数 / canonical
- [ ] **affiliate 边界断言**：`/`、`/calculator`、`/results`、`/how-we-test`、`/courses`、
      `/how-long-to-learn/*` 必须是 **0** 个 `/go/` 链接；`/courses/$slug` 必须恰好 **1** 个
- [ ] 404 路由确实返回 404，不是 200 空壳
- [ ] 完整漏斗：场景页 → 计算器 → 结果 → 商家 → `/go`，最后**查库**确认
      `outbound_clicks.profile` 非空（M-010）
- [ ] JSON-LD 能被 `json.loads` 解析，且其中的 URL 可达（M-012）
- [ ] 新增 MDX 语法要抓渲染后的 HTML 确认标签存在（M-011）
- [ ] 移动端（375px）无横向溢出
- [ ] 全站搜索模板品牌名残留：`grep -rn "ShipAny" src messages`（M-013）
- [ ] **二进制资产残留**：`shasum -a1 public/favicon.* public/logo.*` 与底座原件比对 —— 
      grep 看不见图片里的 logo（M-019）

**改文件用 `Edit` 工具，不用 python `.replace()`** —— 后者找不到目标时静默无操作，
而 `tsc`、测试、构建全都看不见这类错误（M-017）。必须批量改时替换后加断言：
`assert new != s`。

**验证含非 ASCII 的 HTML 一律用 `python3` 读取计数，不用 `grep -c`** —— grep 遇到
智能引号会判定为二进制并静默不输出，「0 次出现」和「静默失败」长得一模一样（M-009）。

### Review 分级

| 级别 | 含义 | 处理 |
|---|---|---|
| 🔴 Blocker | 违反认知边界 / 数据诚信 / 产品诚信红线 | 必须改，不许合并 |
| 🟠 Major | 功能错误、SEO 结构错误、类型不安全 | 合并前改 |
| 🟡 Minor | 可读性、命名、重复代码 | 可择期改 |
| ⚪ Nit | 格式偏好 | 不阻塞，可忽略 |

Review 输出格式（一行一条）：

```
path/to/file.ts:42: 🔴 Blocker: FSI 系数无来源注释。补来源或标 ESTIMATE。
```

不写赞美，不扩大范围。

## 测试

- `src/lib/fsi/` 每个导出函数有单元测试
- 匹配规则要有「不同输入产出不同商家」的断言 — 防止规则退化成"永远推最高佣金那个"
- 追踪路由要有「所有必填字段都写入」的测试

## 犯错以后

改完 bug，去 `docs/MISTAKES.md` 加一条。格式见该文件。

不是每个 bug 都记 — 只记**会重复发生的**和**认知层面的**错误。语法错、拼写错不记。
