# 力学研习室 · Mechanics Learning Lab V0.4.1

**静态部署分支**　[Render 部署与迁移](STATIC_DEPLOYMENT.md) · [版本和文件变更](CHANGES-0.4.1.md) · [验收记录](TEST_RESULTS.md)

交接时将本目录中的文件放到 GitHub 仓库根目录。选择独立的 Render Static Site，发布目录为 `out`。原 Web Service 保留。ZIP 提供完整源码和公开资源，依赖与构建产物通过下方命令生成。

面向西南科技大学 819 工程力学考生的数字化学习平台。学生可以先查历年题型和考点，再回到课程看概念、公式和受力图，按知识点练习并复习错题。

## 2027 年 819 工程力学

首页、历年真题和考情分析都能进入 [回忆重构卷](http://127.0.0.1:4173/papers/2027)。在全站搜索中输入“2027”也能找到整卷及单题。专项练习可以按题目来源筛选。

- [原始文件](public/recall/2027/819_2027.pdf) 共 5 页。按原题序提供 3 道填空题、4 道单选题、5 道计算题。每题都有关联知识点、题图、参考解析和相应 PDF 页码，支持整卷、分题型或单题练习。
- 本卷根据考生回忆重构，部分选项、条件及图形有补充。文件未列各题分值和标准答案。8 张题图取自 PDF，另外 4 张辅助示意图、3 张解答图和逐题参考解析由本站补充。计算第 3 题按题面比较 AB 和 BC 两段，等应力使直径之比为 1，解析中解释了与阶梯外形的差异。
- 单选题自动判断正误，填空题与计算题支持纸上作答并对照解析自评。整卷进度按已提交的不同题目数计算，重练保留历史。回忆卷单独列出，不计入历年试卷数量、分值和考点频率。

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
| [考情分析](http://127.0.0.1:4173/analysis) | 查看 2011–2022 年 16 套卷、292 道题的索引。819 与历史科目 830 分开，默认选取 819 最近收录的 5 个年份。按年份、卷别、题量或分值查看分布，点击考点回溯题号与页码。2014 年 A 卷年份据索引推定，可选择排除。历史频率仅描述已收录样本。 |
| [课程学习](http://127.0.0.1:4173/course) | 64 个知识点与分步例题，按讲义第 3–66 页组织，包括导学、11 章、两份附录及综合复习。配有公式、适用条件、易错点和章节练习。 |
| [专项练习](http://127.0.0.1:4173/practice) | 75 道原创巩固题与 12 道回忆重构题。按章节、知识点、题型、难度、状态和来源筛选，支持顺序或随机练习、解析、收藏与错题重练。 |
| [历年真题](http://127.0.0.1:4173/papers) | 选择 2027 年可练整卷或阅读 PDF。2011–2022 年提供题目索引、分值和考点，历史原卷及详解留在个人设备。 |
| [公式背诵](http://127.0.0.1:4173/formulas) | 104 张公式卡，支持按章检索、翻卡、自评和集中复习。 |
| [作答自评](http://127.0.0.1:4173/grading) | 选取题目或带入已有作答，按解题检查表与参考解析核对。临时编辑内容不上传，不调用付费 AI 接口。 |

点阵图可以放大、平移，按 Esc 返回。推荐查看 [圆轴拉扭和弯扭](http://127.0.0.1:4173/topics/combined-torsion-strength)、[挠曲线积分](http://127.0.0.1:4173/topics/deflection-integration) 和 [两端铰支压杆](http://127.0.0.1:4173/topics/pinned-column-buckling)。可交互模型的变形经过放大，计算以题面给出的量为准。

## 个人记录

在学习记录页展开「迁移学习记录」，可下载或选择本机 JSON，先预览再确认合并。文件上限 5 MB，排除私有题库、管理草稿及主观题原文。新域名不会自动读取旧域名记录，换址前请先阅读[迁移说明](STATIC_DEPLOYMENT.md)。

记录保存在当前浏览器的 `localStorage`，使用相同设备、浏览器配置、协议、域名和端口可继续学习。主记录键为 `mechanics:local:v1`，公式记录为 `mechanics:formulas:v1`。开启新练习会替换当前进行中的题目队列，历史作答保留。清除站点数据会清除本机记录。请勿在多标签页同时提交或录入敏感信息。个人练习与自评不适合保密考试或正式成绩管理。

## 2011–2022 年本机题库

在获得相应资料使用权的个人设备上，可单独导入历年题干、图片和解答。开发服务按卷或按考点提供真题自练入口，只保留自评，统计与内置练习分开。生产服务关闭 `/admin` 和私有题库接口。

本机已导入时只需运行开发服务。换机后在项目目录准备 Python 3.11、TeX Live（含 XeLaTeX、xdvipdfmx）和 Poppler（pdftoppm），按实际路径执行下列命令。

```powershell
py -3.11 -X utf8 scripts/import_exams.py "..\04_历年真题_2011-2022\工程力学_2011-2022_LaTeX_含逐题详解.zip" --local
pnpm test:exams
```

缺少制图依赖时可加 `--without-diagrams` 仅导入题干、原题图和文字解答，页面会提示缺少解答图。完整校验 `pnpm test:exams` 需要 44 份解答图。私有题目保存在当前用户主目录的 `.mechanics-platform/exams` 中，源码包不含这些内容。仅使用绑定到回环地址的 `pnpm dev`，不要暴露开发端口或反向代理开发服务。这套本机题库独立于随站提供的 2027 年回忆重构卷。

## 工程检查

`pnpm check` 执行 ESLint、Next 路由生成、TypeScript、单元测试、数据库验证和常规 Next 生产构建。单独的 `pnpm build:static` 会构建并检查静态产物。两种生产模式按顺序执行，切换前停止正在使用同一目录的生产服务。

静态回归时保持 `pnpm preview:static` 运行，另开 PowerShell。下列命令使用已安装的 Chrome 与 Python 3.11，浏览器测试使用独立上下文。

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install playwright
$env:BASE_URL="http://127.0.0.1:4173"
node scripts/check-site.mjs
.\.venv\Scripts\python.exe tests/static-browser.py
.\.venv\Scripts\python.exe tests/browser.py
.\.venv\Scripts\python.exe tests/dashboard.py
.\.venv\Scripts\python.exe tests/features.py
.\.venv\Scripts\python.exe tests/diagrams.py
.\.venv\Scripts\python.exe tests/recall.py
.\.venv\Scripts\python.exe tests/transfer.py
```

`tests/transfer.py` 默认用 127.0.0.1 和 localhost 模拟不同来源。如本机 localhost 不能连接 IPv4，可另开 `pnpm preview:static 4180`，将 `$env:TRANSFER_URL` 设为 `"http://127.0.0.1:4180"`。

管理和历史原题测试只在另行启动的 `pnpm dev` 上运行。将 `$env:BASE_URL` 改为 `"http://127.0.0.1:3000"`，再执行 `.\.venv\Scripts\python.exe tests/management.py`。仅在已获授权且已导入完整本机题库时运行 `pnpm test:exams` 和 `.\.venv\Scripts\python.exe tests/exam-practice.py`。静态构建不需要这些材料。

## 数据库

`pnpm test:db` 可独立验证三份 SQL 迁移，在 PGlite 中模拟 Auth 身份，不依赖云账号或 Docker。真实 Supabase 测试库的初始化、策略核对、回退和权限边界详见 [DATABASE.md](DATABASE.md)。测试夹具只能在临时数据库使用。

`.env.example` 是后续接入模板。本版没有启用远程适配器，仅填写变量不会改变数据来源。真实连接串与凭据不得写入源码、前端或公共仓库。本机后台不具备线上身份认证能力。

## 部署

- 新建 Render Static Site，使用审核后的 `feature/static-deployment` 分支，构建命令为 `pnpm install --frozen-lockfile && pnpm build:static`，发布目录为 `out`，无启动命令。对应的 [render.yaml](render.yaml) 已配置静态站安全响应头。
- 如果仍需 Node 模式，执行 `pnpm build` 后运行 `pnpm start --hostname 127.0.0.1 --port 3927`。两种部署方案、安全响应头、迁移、备份和公网复测详见[部署说明](STATIC_DEPLOYMENT.md)。
- 项目方确认 2027 年 PDF、题面与配图可公开。2011–2022 年仅提供公开索引。不要把上层备课目录、用户主目录中的私有题库、个人学习记录、实际环境变量或缓存提交到仓库。

## 维护入口

[产品与验收](PRODUCT.md) · [架构与路由](ARCHITECTURE.md) · [数据库](DATABASE.md) · [录入规范](CONTENT_SCHEMA.md) · [界面规范](DESIGN_SYSTEM.md) · [路线图](ROADMAP.md) · [变更记录](CHANGELOG.md) · [协作规则](AGENTS.md)

通用组件见 `src/components`，页面见 `src/app`，课程和练习见 `src/modules/content`。2027 卷的题干、解答、知识点关联和题图索引见 `src/modules/content/recall2027`。
