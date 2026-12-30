# 力学研习室 V0.4.10 静态部署与迁移

[本版变更](CHANGES-0.4.10.md) · [本机验收](TEST_RESULTS.md)

## V0.4.10 二轮复核后本地验收

本次保留本地源码包与静态产物，未触发远程部署。普通预览使用 4173 端口。发布候选不含本机原图版资料目录或学习记录。

本版静态产物包含 75 个公开页面。必做题提供 304 道原创参数化练习，按 26 个考点编为 17 组。课程中的 457 处关联与总题库共用编号。历史样本仅提供分类汇总。线上发布范围须由项目负责人确认，任何未经许可的材料均不得进入发布目录和公开仓库。

## 发布前先处理既有公开副本

更换工作目录或发布新站不会自动撤销以前的公开访问。以下事项由具备相应权限的维护者另行办理，本机验收不能证明这些事项已完成。

1. 若受限材料仍可访问，先暂停旧站及相关预览的公开访问，或切换到不含受限内容的维护页。核查旧服务的默认域名、自定义域名、分支预览和直接文件地址。不要为迁移学习记录重新开放旧构建。
2. 检查公开仓库、历史提交、分支、标签、发布附件、构建产物和共享链接。限制相关副本的公开访问。涉及删除发布记录、改写版本历史或改变仓库可见性时，先取得负责人授权并协调协作者。只在新提交里移除文件，旧提交仍可能可见。
3. 清理托管平台、CDN、反向代理和构建缓存。逐项检查旧链接已失效，必要时请平台或第三方维护者处理缓存副本。已下载的副本无法由新站自动收回。
4. 核对新题库和考情统计的发布授权，留存审核结果。不要自行按年份判断资料可以公开。发现遗留材料时暂停发布并通知负责人。

## 交给 GitHub 维护者

1. 在空目录解压，只交付包含 `package.json`、`pnpm-lock.yaml`、`render.yaml` 和 `.node-version` 的项目内容。不要在旧源码目录直接覆盖解压，避免未被新版覆盖的旧资源继续发布。
2. 在获准使用的仓库与分支中核对完整文件清单。检查 `git status --short --branch`、`git diff` 和 `git diff --cached`，特别检查移除项。禁止提交上层教学资料、个人学习记录、旧包、真实环境变量、依赖目录和构建缓存。ZIP 不携带 Git 历史。
3. 在干净工作目录完成以下构建与验收。经授权后方可推送、配置部署或修改线上服务。使用不同仓库或分支时一并核对 Blueprint。

## 安装和运行

建议使用 Node.js 24.24.0 和 pnpm 11.25.0。使用与仓库中 `.node-version`、`packageManager` 一致的工具链。没有 pnpm 时可用 `npm install --global pnpm@11.25.0`。全新环境需能下载锁文件中的依赖。

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm build:static
pnpm preview:static
```

最后一条只在本机以 HTTP 提供 `out`，默认 [127.0.0.1:4173](http://127.0.0.1:4173/)，改用其他端口可执行 `pnpm preview:static 4180`。也可使用 `python -m http.server 4173 --bind 127.0.0.1 --directory out`，后者不添加安全头。请通过 HTTP 验证，直接双击 HTML 无法正确解析根路径资源。

| 目的 | 执行命令 | 产物或可用功能 |
| --- | --- | --- |
| 开发 | `pnpm dev` | 本机 3000，支持本机内容管理 |
| 动态生产 | `pnpm build` 后 `pnpm start --hostname 127.0.0.1 --port 3927` | 常规 Next 服务。生产模式关闭本机管理入口 |
| 静态生产 | `pnpm build:static` | 生成 `out/` 并自动执行 `pnpm verify:static`。无数据库、API 进程、登录或启动命令 |
| 独立复核 | `pnpm verify:static` | 核对允许发布的页面、导航数据、资源引用、课程 ID、文件与内容边界 |

两种生产构建共享 Next 的 `.next` 中间目录，不要在同一目录同时构建。切回 Node 服务前重新执行 `pnpm build`。静态导出开关只在脚本子进程内生效。静态部署仅发布 `out/`，不发布项目根目录或 `.next/`。

## Render Static Site 参数

在授权范围内新建独立静态服务。旧服务按上文的下线要求处理。可以在控制台按下表手动建立，也可以审核仓库的 [render.yaml](render.yaml) 后用 Blueprint 建立。两种方式任选一种。[Blueprint 字段说明](https://render.com/docs/blueprint-spec)及[Node 版本选择规则](https://render.com/docs/node-version)可供复核。

| Render 字段 | 值 |
| --- | --- |
| Service Type | Static Site，Blueprint 等效为 `type: web` 和 `runtime: static` |
| Name | `mechanics-learning-lab-static`，实际名称和域名以新建结果为准 |
| Repository | 配置默认值为 `liz296738-jpg/Mechanics-Learning-Lab`，上线前确认已清理并获准使用 |
| Branch | `feature/static-deployment`，上传并审核后选择 |
| Root Directory | 留空，以上述文件位于仓库根目录为前提。如果保留了项目外层目录，填写含 package.json 的相对目录 |
| Build Command | `pnpm install --frozen-lockfile && pnpm build:static` |
| Publish Directory | `out`，Blueprint 使用等价的 `./out` |
| Start Command | 无 |
| Environment Variables | 无必填项。无需 PORT、MLL_STATIC_EXPORT、数据库或 AI 密钥。避免将旧 Web Service 的变量组绑定到新站 |
| Auto-Deploy | 首次验收关闭，待人工确认后决定是否启用 |
| Redirects / Rewrites | 默认留空。按路径提供目录内的 index.html 和真实 404，保留查询参数。不要将 `/*` 重写到 `/index.html` |

当前部署以域名根路径为基准，不配置 basePath、资源前缀或子目录。若访问子页面出现 404，先检查发布目录中是否存在 `topics/normal-force/index.html` 和 `review/index.html`，核对请求路径、路由文件和缓存。通配重写会掩盖资源缺失，还可能给导航请求返回 HTML。参见 [Render 路径规则](https://render.com/docs/redirects-rewrites)。

### 安全响应头

手动建站时在 [Headers](https://render.com/docs/static-site-headers) 添加以下规则。使用 Blueprint 时已写在配置中。普通 Node 服务与本机静态预览读取 `security-headers.json`。两者一致性由测试校验。

| Path | Name | Value |
| --- | --- | --- |
| `/*` | X-Content-Type-Options | `nosniff` |
| `/*` | Referrer-Policy | `same-origin` |
| `/*` | Content-Security-Policy | `object-src 'none'; frame-ancestors 'none'; base-uri 'self'; img-src 'self' data:` |
| `/*` | Permissions-Policy | `camera=(), microphone=(), geolocation=()` |

不对 HTML 或导航数据强制长期缓存，避免更新后引用旧脚本。不要在构建环境注入私有密钥。前端可见的内容和 `NEXT_PUBLIC_` 变量都应视为公开信息。

## 域名、学习记录与回退

1. 核对审核分支、测试结果、实际域名和 HTTPS。先用新服务实际分配的地址验证。验收后再切换已获授权的长期域名，对外更新链接和二维码。
2. 浏览器存储按协议、域名和端口隔离。不同来源不能自动共享学习记录。优先在已清理并获准提供服务的原域名上使用新版导出功能。若不可用，只使用此前合法保存的学习备份。不要要求学生清除站点数据。
3. 在原浏览器打开「学习记录 → 迁移学习记录 → 导出学习记录」。在新站选择 JSON，检查预览，再点击「确认合并」。确认后核对已学知识点、错题、收藏和公式进度。文件含个人学习信息，妥善保管，不上传至仓库。
4. 文件上限 5 MB。迁移范围包括当前支持的作答选项、自评、学习进度、错题、收藏、公式状态和可移植的进行中练习。排除本机导入题库、审核草稿及主观题原文。已下架题目不会自动映射到新题。遇到版本或编号不匹配时保留原备份，避免手工篡改数据。
5. **禁止直接回滚旧版本。** 新站异常时先暂停公开访问或显示维护页。只有经过内容复审、重新构建和验证的安全版本才可恢复发布。不得切回含受限材料的旧服务、旧提交、旧发布包或缓存产物。

## 路由和运行边界

| 路径或模块 | 访问方式 |
| --- | --- |
| `/`、`/course/`、`/analysis/` | 首页、课程和考情分析。2011–2022 年 16 套卷共 292 道题仅参与汇总统计 |
| `/papers/` | 必做题。练习组独立编排，按主考点、题型、知识点和练习状态筛选 |
| `/practice/` | 共 340 题，其中 304 道必做题、6 道基础辨析、30 道专题强化。专题参数 focus 支持 statics、axial、shaft、beam、stress、column |
| `/topics/[id]/` | 根据本项目课程目录的 64 个 ID 生成，不接受任意新 ID。更新课程目录后重新构建 |
| `/practice/?run=…`、`/review/?id=…`、`/grading/?attempt=…` | 练习、解析、作答自评。客户端通过查询参数关联当前浏览器记录，解析缺失、无效、重复编号有返回入口。URL 不包含作答内容 |
| `/records/`、`/mistakes/`、`/favorites/`、`/formulas/` | 沿用 `mechanics:local:v1` 和 `mechanics:formulas:v1`。数据在挂载后加载。公式查找保留当前路径的尾斜杠 |
| `/review/[id]` 旧链接 | Node 版将其引导到新路径。静态站无旧动态目录，旧书签请从「学习记录」重新打开，换域后须先导入记录 |
| `/admin`、`/api/exam-preview` | 静态构建无入口，常规生产服务返回 404。本机开发保留管理工具。旧预览接口已移除 |

静态配置使用 Next.js 16.5.3 的 [Static Export](https://nextjs.org/docs/app/guides/static-exports)，启用 `trailingSlash` 和 `images.unoptimized`，图片直接指向文件。公开路由入口采用 `.tsx`，只有常规模式纳入 `.ts` 服务端入口。普通的 TypeScript 业务模块仍照常被导入。新增公共页面时按此约定创建入口，并更新 `scripts/verify-static.mjs` 的发布清单。

Windows 上该版本的 Next 有时把导航数据导出为嵌套目录。构建脚本在输出中按浏览器使用的点分文件名补齐同内容副本，若扁平文件已存在则比对内容。Linux 原生扁平输出无需补齐。请勿过滤 `_next/`、`__next.*.txt` 或目录内的 `index.txt`。静态校验失败时应核对差异，避免跳过校验强行发布。

## 新站公网验收清单

下列检查留给获准部署后的实际新站。没有部署前无法验证平台分配的域名或 CDN 的长时间表现。

- 新建独立站后，在控制台核对部署提交和实际 URL。分别使用电脑、真实手机浏览器及钉钉内置浏览器。首次进入前打开网络面板，保留请求记录，检查首页不是加载占位页。
- 使用 `node scripts/check-site.mjs https://实际新站域名`。将参数替换为真实 HTTPS 根地址。脚本只访问指定站点一次，检查响应内容、状态码、响应头、导航文件与必做题页面。脚本不模拟登录，不持续轮询。它不能替代真实浏览器交互检查。
- 在无访问超过 15 分钟、超过 1 小时、隔夜后分别做冷访问。避免这些时间段内的定时访问，记录首次请求时刻、首个状态码、跳转链、响应时间、页面是否可操作及网络环境。若发生错误，保存去除个人数据后的请求标识和响应头。公共流量影响空闲条件时注明。
- 每轮直接打开并刷新 `/topics/normal-force/`，从主导航进入考情分析，从首页进入公式卡、必做题及今日任务。答错、收藏、查看解析、刷新、重新练习并验证记录。另开无记录的浏览器访问该解析链接，应显示记录不可用。核对 `/admin`、`/api/exam-preview`、已退役分卷页面、旧题图与文件地址和任意不存在的路径均返回 404。确认同一道练习从课程和总库打开时能共用收藏与记录。
- 记录真实结果。不得以控制台 Live 或本机测试替代公网验收。公开路由或资源出现 404，出现 502、503、循环加载、页面不可交互或私有材料外露时，停止推广并排查。先核对域名、发布目录、响应头、构建版本和路由规则，按上文的回退要求处置。

| 检查时间 | 实际新网址与提交 | 设备与网络 | 首次响应和跳转 | 关键交互 | 结论 |
| --- | --- | --- | --- | --- | --- |
| 首次 | — | — | — | — | 未执行 |
| 空闲超过 15 分钟 | — | — | — | — | 未执行 |
| 空闲超过 1 小时 | — | — | — | — | 未执行 |
| 隔夜 | — | — | — | — | 未执行 |

## 后续接入独立后端

保留 `StudyRepository` 与浏览器适配器。先在隔离的 Supabase 测试环境验证 Auth、行级权限和两位用户的数据边界，再按用户引入远程适配器。上传记录前取得个人同意，设计重试、冲突处理与删除机制。需要可信成绩时由服务端根据题目版本重算，不能把本地自评当作正式分数。管理员授权、私有内容分发及 AI 请求可放在单独服务或 Serverless 函数，密钥只在服务端使用。当前静态站没有账号、自动同步或真实 AI 评分。
