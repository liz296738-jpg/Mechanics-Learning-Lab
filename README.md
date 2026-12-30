# 力学研习室 · Mechanics Learning Lab V0.4.10

**静态部署分支**　[Render 部署与迁移](STATIC_DEPLOYMENT.md) · [版本和文件变更](CHANGES-0.4.10.md) · [验收记录](TEST_RESULTS.md) · [逐题复算表](EXERCISE_AUDIT.md)

## V0.4.10 二轮复核后本地验收

二轮复核后只修改四处。052、157 在参考答案补上“适用欧拉公式”，原数值分别为 92.896 MPa 和 51.504 MPa。109 要求校核适用条件后选择最接近的临界应力，仍选 C（74.099 MPa）。215 只把解析的余弦改成标准 LaTeX 命令 `\cos`。保留其余 300 题、全部选项、数值、评分规则和 314 幅图。

本地验收完成，待发布。详情见[测试记录](TEST_RESULTS.md)和[复验步骤](PATTERN_REVIEW.md)。

## V0.4.10 必做题专项复核

17 组 304 题逐题复算，258 题有修订，46 题保持原样。保留题号、分组、顺序、选项及最终数值。第 244 题补足正号及逆时针方向。修订 103 张题图，新增 051、116 两张独立受力图，保留原 24 张内力解答图。

见[专项检查与回退](PATTERN_REVIEW.md)与[逐题复算表](EXERCISE_AUDIT.md)。

面向西南科技大学 819 工程力学考生。先看考点分布，再按知识点复习概念、公式与受力图，完成练习并复习错题。学习记录保存在当前浏览器。

## 学习首页

手机底部导航保留「考情分析」。桥梁图下的快捷入口依次为必做题、公式背诵、我的收藏和作答自评。首次使用可从学习路线开始，之后可从最近学习返回读过的章节。

今日任务默认学习或复习 2 个知识点、提交 5 道必做题、为 10 张公式卡自评。点击任一任务可以单独开始。标记学完、完成今日复习或从本节开始配套练习均可计入知识点。公式卡选择「记住了」或「再复习」后计数。每日按设备日期更新，每项按编号去重。必做题进度按累计已提交的不同题目统计，答对比例单独显示。

## 课程题量

内置题库共 340 题。必做题共 304 题，拓展练习由 6 道基础辨析和 30 道综合题组成。见[选题及资料对照表](SELECTED_EXERCISES.md)。目录行的数字是本节可直接作答的题目数，同一解题模型可以有多道变式。不同知识点可以复用同一道题。整组专题入口与讲义页码索引不另计数。

## 必做题

在手机菜单或桌面侧栏打开[必做题](http://127.0.0.1:4173/papers/)，按练习组、主考点、题型、知识点或练习状态选题。也可从课程末尾的「开始必做题」进入。点击题名练单题，展开「查看题目」可先浏览题干。

- 304 道原创参数化练习按 26 个考点编为 17 组，覆盖选择、判断、填空、作图、计算、证明六种形式。题干为可编辑文本，公式用 LaTeX 编写，KaTeX 渲染，图件单独提供。
- 61 个课程单元共有 457 处关联。同一题从不同入口打开时共用编号、作答、收藏和错题记录。其余 3 个单元保留原有拓展练习。
- 加上 36 道新版拓展题，全站共有 340 道练习。历史考情只保留汇总统计，练习题不计入历史样本。

**发布提醒**　使用空目录解压并构建。旧网站、旧仓库历史和旧附件中的材料不会因替换本地项目自动撤下。发布前请按[部署手册](STATIC_DEPLOYMENT.md)核对授权、完成下线与缓存清理。不要重新上线曾包含受限材料的旧版本。

## 本地运行

建议使用 Node.js 24 和 pnpm 11.25.0。解压后在包含 `package.json` 的目录打开终端。首次安装依赖通常需要联网。若无 pnpm，可先用 `npm install --global pnpm@11.25.0` 安装。

```powershell
pnpm install --frozen-lockfile
pnpm build:static
pnpm preview:static
```

打开 [学习首页](http://127.0.0.1:4173)。使用 Ctrl+C 停止服务。修改源码时运行 `pnpm dev`，在 [开发服务](http://127.0.0.1:3000) 查看改动。普通学习无需账号、密钥、数据库或 TeX 环境。

## 学习功能

| 入口 | 可以做什么 |
| --- | --- |
| [考情分析](http://127.0.0.1:4173/analysis/) | 2011–2022 年 16 套卷共 292 道题的题量、分值、题型与主考点汇总。819 与 830 分开，默认选取 819 最近收录的 5 个年份。可排除年份推定样本。点击考点练同类原创题。历史频率仅描述收录样本。 |
| [课程学习](http://127.0.0.1:4173/course) | 64 个知识点与分步例题，按讲义第 3–66 页组织，包括导学、11 章、两份附录及综合复习。配有公式、适用条件、易错点和章节练习。 |
| [专项练习](http://127.0.0.1:4173/practice) | 可自主选题，或选择专题强化、必做题。按章节、知识点、题型、难度、状态和来源筛选，支持顺序或随机练习、解析、收藏与错题重练。 |
| [专题强化](http://127.0.0.1:4173/practice/?focus=beam) | 平面平衡、轴向变形、圆轴组合、梁与变形、应力分析和压杆稳定各 5 题。点题名练单题，也可练整组、未答题或待复习错题。答题后可查看详解、易错点和适用的解答图。 |
| [必做题](http://127.0.0.1:4173/papers/) | 按组练习或只做未答题、待复习错题与收藏题。提交后查看参考答案、解题过程和易错点。 |
| [公式背诵](http://127.0.0.1:4173/formulas) | 104 张公式卡，支持按章检索、翻卡、自评和集中复习。 |
| [作答自评](http://127.0.0.1:4173/grading) | 选取题目或带入已有作答，按解题检查表与参考解析核对。临时编辑内容不上传，不调用付费 AI 接口。 |

点阵图可以放大、平移，按 Esc 返回。推荐查看 [圆轴拉扭和弯扭](http://127.0.0.1:4173/topics/combined-torsion-strength)、[挠曲线积分](http://127.0.0.1:4173/topics/deflection-integration) 和 [两端铰支压杆](http://127.0.0.1:4173/topics/pinned-column-buckling)。可交互模型的变形经过放大，计算以题面给出的量为准。

## 个人记录

在学习记录页展开「迁移学习记录」，可下载或选择本机 JSON，先预览再确认合并。文件上限 5 MB，排除私有题库、管理草稿及主观题原文。新域名不会自动读取旧域名记录，换址前请先阅读[迁移说明](STATIC_DEPLOYMENT.md)。

记录保存在当前浏览器的 `localStorage`，使用相同设备、浏览器配置、协议、域名和端口可继续学习。主记录键为 `mechanics:local:v1`，公式记录为 `mechanics:formulas:v1`。开启新练习会替换当前进行中的题目队列，历史作答保留。清除站点数据会清除本机记录。请勿在多标签页同时提交或录入敏感信息。个人练习与自评不适合保密考试或正式成绩管理。

## 维护必做题

题库位于 `src/modules/content/patterns/`。教学目标、题型和分组在 `blueprint.json` 中定义，`bank.json` 包含编排好的练习，`order.json` 保存各知识点的练习顺序。图件索引使用 `drawings.json`。同一题只维护一份，避免不同入口出现不同答案。

静态构建直接使用已生成的内容。维护者可用 Python 3.11 执行 `py -3.11 -X utf8 scripts/build_patterns.py --check` 复验生成结果，并用 `pnpm test:exams` 检查新题库的覆盖范围、关联、公式和评分。修改教学目标或参数后应重新检查题意、结果、图文与既有题目编号。不要把受限试题、原图、扫描件或逐题索引放进项目。

## 工程检查

`pnpm check` 执行 ESLint、Next 路由生成、TypeScript、单元测试、数据库验证和常规 Next 生产构建。单独的 `pnpm build:static` 会构建并检查静态产物。两种生产模式按顺序执行，切换前停止正在使用同一目录的生产服务。

静态回归时保持 `pnpm preview:static` 运行，另开 PowerShell。下列命令使用已安装的 Chrome、Edge 与 Python 3.11，浏览器测试使用独立上下文。

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install playwright
$env:BASE_URL="http://127.0.0.1:4173"
node scripts/check-site.mjs
.\.venv\Scripts\python.exe tests/static-browser.py
.\.venv\Scripts\python.exe tests/focus.py
.\.venv\Scripts\python.exe tests/selected.py
py -3.11 -X utf8 scripts/build_selected.py --check
py -3.11 -X utf8 tests/check-selected.py
.\.venv\Scripts\python.exe tests/exam-practice.py
.\.venv\Scripts\python.exe tests/browser.py
.\.venv\Scripts\python.exe tests/dashboard.py
.\.venv\Scripts\python.exe tests/daily.py
.\.venv\Scripts\python.exe tests/course-counts.py
.\.venv\Scripts\python.exe tests/features.py
.\.venv\Scripts\python.exe tests/diagrams.py
.\.venv\Scripts\python.exe tests/transfer.py
```

`tests/transfer.py` 默认用 127.0.0.1 和 localhost 模拟不同来源。如本机 localhost 不能连接 IPv4，可另开 `pnpm preview:static 4180`，将 `$env:TRANSFER_URL` 设为 `"http://127.0.0.1:4180"`。

本机内容管理测试另行使用 `pnpm dev` 运行。将 `$env:BASE_URL` 改为 `"http://127.0.0.1:3000"`，再执行 `.\.venv\Scripts\python.exe tests/management.py`。

## 数据库

`pnpm test:db` 可独立验证三份 SQL 迁移，在 PGlite 中模拟 Auth 身份，不依赖云账号或 Docker。真实 Supabase 测试库的初始化、策略核对、回退和权限边界详见 [DATABASE.md](DATABASE.md)。测试夹具只能在临时数据库使用。

`.env.example` 是后续接入模板。本版没有启用远程适配器，仅填写变量不会改变数据来源。真实连接串与凭据不得写入源码、前端或公共仓库。本机后台不具备线上身份认证能力。

## 部署

- 新建 Render Static Site，使用审核后的 `feature/static-deployment` 分支，构建命令为 `pnpm install --frozen-lockfile && pnpm build:static`，发布目录为 `out`，无启动命令。对应的 [render.yaml](render.yaml) 已配置静态站安全响应头。
- 如果仍需 Node 模式，执行 `pnpm build` 后运行 `pnpm start --hostname 127.0.0.1 --port 3927`。两种部署方案、安全响应头、迁移、备份和公网复测详见[部署说明](STATIC_DEPLOYMENT.md)。
- 只部署通过检查的 `out/`。旧服务、仓库公开历史、附件、预览和缓存须由授权维护者另行处置，不能直接切回旧站。

## 维护入口

[产品与验收](PRODUCT.md) · [架构与路由](ARCHITECTURE.md) · [数据库](DATABASE.md) · [录入规范](CONTENT_SCHEMA.md) · [界面规范](DESIGN_SYSTEM.md) · [路线图](ROADMAP.md) · [变更记录](CHANGELOG.md) · [协作规则](AGENTS.md)

通用组件见 `src/components`，页面见 `src/app`，课程和练习见 `src/modules/content`。

## 本机原图练习

在资料目录齐备的电脑上先执行 `pnpm build:static`，再执行 `pnpm preview:originals`，打开 [圆轴组合专题](http://127.0.0.1:4176/practice/?focus=shaft)。[使用和回退说明](LOCAL_ORIGINALS.md)包含本机阅读文件的生成方式。

## 必做题内力图规范

修改必做题内力图后，用 Python 3.11 运行 tests/check-pattern-geometry.py 和 tests/check-pattern-values.py，分别核对图形几何和数值。图面幅值和区段符号的约定见 [设计规范](DESIGN_SYSTEM.md#必做题内力图)。
