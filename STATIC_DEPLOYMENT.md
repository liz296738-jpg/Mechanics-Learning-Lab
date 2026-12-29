# 力学研习室 V0.4.3 静态部署与迁移

V0.4.3 通过已有的 `/practice/` 页面提供专题入口，查询参数分别为 `?focus=beam`、`?focus=shaft` 和 `?focus=column`。无需增加重写规则或环境变量。部署时保留 `public/mechanics/pilot-*.svg` 与原有资源。

## 设计与兼容

独立目录沿用 V0.4.0 的数据协议及本机题库权限，纳入 V1.0.1 的公开版界面、作答自评、双栏布局及已获授权的 2027 回忆卷。V0.4.2 新增项目方已确认可公开的 16 份 LaTeX 排印版试卷及其参考解答。原目录、原分支、历史压缩包和现役服务保持原状。

- 通过单独的构建命令启用静态导出，仅将公开的 TSX 页面作为路由入口。开发模式保留本机受限接口与管理工具。常规生产构建继续使用 Next.js 服务端响应头。
- 以课程目录生成每个知识点的独立静态文件。按本机作答编号进入固定的解析页，浏览器加载记录。保留原有学习和公式存储格式，个人记录不参与构建。
- 保留公开索引与已授权练习，私有数据留在用户目录。只分发应用源文件、公开资源、测试与说明。
- 回退时继续使用原来的 Node 构建命令，或切回原有服务。无需修改 SQL 或清理浏览器数据。新域名须由学生自行迁移记录。

## 故障范围和方案选择

据项目方此前的观测，原站有时出现加载循环、502 和 `x-render-routing: no-deploy`。部署日志显示进程已启动且内存低于额度。仅凭这些信息无法确认平台路由故障、实例唤醒失败或其他内部原因。此次没有修改原服务，也没有把它的故障记录当作新站的实测结果。

[Render 免费服务说明](https://render.com/docs/free)列明免费 Web Service 在无入站流量 15 分钟后可能休眠。[Static Site](https://render.com/docs/static-sites)把网站产物放到 CDN。发布后每个页面、导航数据、样式、脚本、KaTeX 字体、题图和公开 PDF 直接按文件访问。Node 与 pnpm 只用于构建。访问静态站的学生不再经过原站的进程唤醒路径。CDN、网络、缓存、构建失败和用量限制仍会影响可用性。费用与配额以实际工作区为准。

## 交给 GitHub 维护者

1. 解压 ZIP，进入内含 `package.json`、`pnpm-lock.yaml` 和 `render.yaml` 的目录，把目录内文件放到目标仓库根目录，包含 `.node-version` 等隐藏配置。不要把 ZIP、外层资料文件夹、测试生成的下载记录或部署产物上传到仓库。
2. 原始本机仓库检查时位于 `main`，尚无提交、没有 remote，文件均未跟踪。此次在独立工作目录初始化 `feature/static-deployment`，未提交、推送、创建线上分支或替换原站。ZIP 不携带 Git 历史。线上分支状态由交接人以 GitHub 实际记录为准。
3. 在目标仓库的新克隆中，从已核对的基线创建或切换至 `feature/static-deployment`，先检查 `git status --short --branch` 和 `git diff`。如该分支已存在，先核对差异，不要强制推送。评审[本版变更](CHANGES-0.4.3.md)和[上版变更](CHANGES-0.4.2.md)后提交。尤其注意下面两个旧入口必须完成重命名，否则覆盖式复制会留下重复路由。

| 先前的文件 | 静态部署分支对应文件 |
| --- | --- |
| `src/app/admin/page.tsx` | `src/app/admin/page.ts` |
| `src/app/review/[id]/page.tsx` | `src/app/review/[id]/page.ts`，另有 `src/app/review/page.tsx` |

## 安装和运行

实测 Node.js 24.24.0 和 pnpm 11.25.0。使用与仓库中 `.node-version`、`packageManager` 一致的工具链。没有 pnpm 时可用 `npm install --global pnpm@11.25.0`。全新环境需能下载锁文件中的依赖。

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm build:static
pnpm preview:static
```

最后一条只在本机以 HTTP 提供 `out`，默认 [127.0.0.1:4173](http://127.0.0.1:4173/)，改用其他端口可执行 `pnpm preview:static 4180`。也可使用 `python -m http.server 4173 --bind 127.0.0.1 --directory out`，后者不添加安全头。请通过 HTTP 验证，直接双击 HTML 无法正确解析根路径资源。

| 目的 | 执行命令 | 产物或可用功能 |
| --- | --- | --- |
| 开发 | `pnpm dev` | 本机 3000，支持受限的内容管理及已导入的本机真题 |
| 动态生产 | `pnpm build` 后 `pnpm start --hostname 127.0.0.1 --port 3927` | 常规 Next 服务。生产模式拒绝本机管理和预览 API |
| 静态生产 | `pnpm build:static` | 生成 `out/` 并自动执行 `pnpm verify:static`。无数据库、API 进程、登录或启动命令 |
| 独立复核 | `pnpm verify:static` | 核对允许发布的页面、导航数据、资源引用、课程 ID、文件与内容边界 |

两种生产构建共享 Next 的 `.next` 中间目录，不要在同一目录同时构建。切回 Node 服务前重新执行 `pnpm build`。静态导出开关只在脚本子进程内生效。静态部署仅发布 `out/`，不发布项目根目录或 `.next/`。

## Render Static Site 参数

新建独立服务，现有的 mechanics-learning-lab Web Service 保留。可以在控制台按下表手动建立，也可以审核仓库的 [render.yaml](render.yaml) 后用 Blueprint 建立。两种方式任选一种。[Blueprint 字段说明](https://render.com/docs/blueprint-spec)及[Node 版本选择规则](https://render.com/docs/node-version)可供复核。

| Render 字段 | 值 |
| --- | --- |
| Service Type | Static Site，Blueprint 等效为 `type: web` 和 `runtime: static` |
| Name | `mechanics-learning-lab-static`，实际名称和域名以新建结果为准 |
| Repository | [liz296738-jpg/Mechanics-Learning-Lab](https://github.com/liz296738-jpg/Mechanics-Learning-Lab) |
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

[旧网址](https://mechanics-learning-lab.onrender.com)已经对外分享。在新站通过验收之前保持旧服务、付费设置和现有入口不动。不能假定新的 Static Site 可以直接占用原有 onrender.com 地址。先用新服务实际分配的地址进行平行验证，不要为了获取旧名称删除旧服务。

1. 先核对审核分支、测试结果、真实新域名和 HTTPS，保留旧服务作为回退入口。建议验收后将项目可控的长期自定义域名指向新站，再更换对外链接和二维码，减少今后换址的影响。
2. 本地存储按来源隔离。不同协议、域名或端口下，浏览器不能直接读取旧记录。若旧版还没有导出按钮，须在负责人确认后，先让旧网址提供兼容导出功能，再通知使用者。旧网址打不开时，新站无法取回旧记录。不要让学生清除网站数据。
3. 在原网址原浏览器打开「学习记录 → 迁移学习记录 → 导出学习记录」。再在新站选择该 JSON，检查预览，点击「确认合并」。可取消或重复导入。确认后检查已学知识点、错题、收藏和公式进度。文件含个人学习信息，妥善保管，不要上传到 GitHub 或发给管理员。
4. 迁移上限 5 MB。仅包含公开题目关联的作答选项、自评、学习进度、错题、收藏、公式状态和可移植的进行中练习。本机导入题库、审核草稿、私有题解以及主观题原文不随文件迁移。优先保留新站本机已有的状态及未完成的练习。导入过程不调用外部服务。
5. 新旧站并行期间，旧链接可由负责人同意后增加迁移提示。保留旧站导出入口，避免直接跳走。新站异常时，暂停切换并将通知入口恢复至旧站，或在新服务回退至已验收的提交。不同来源上的新增记录仍需分别导出。

## 路由和运行边界

| 路径或模块 | 访问方式 |
| --- | --- |
| `/`、`/course/`、`/analysis/`、`/papers/`、`/papers/2027/` | 独立 HTML 及对应的导航数据。考情索引为 2011–2022 年 16 套卷共 292 题，2027 回忆卷单列 |
| `/papers/[id]/` | 预生成 16 份原卷，例如 `/papers/2022/` 和 `/papers/2014A/`。须保持卷别大写。`public/exam-papers/` 下的 JSON 及配图全部随站发布，练习按卷加载。答案默认折叠，仍是公开内容 |
| `/topics/[id]/` | 根据本项目课程目录的 64 个 ID 生成，不接受任意新 ID。更新课程目录后重新构建 |
| `/practice/?run=…`、`/review/?id=…`、`/grading/?attempt=…` | 练习、解析、作答自评。客户端通过查询参数关联当前浏览器记录，解析缺失、无效、重复编号有返回入口。URL 不包含作答内容 |
| `/records/`、`/mistakes/`、`/favorites/`、`/formulas/` | 沿用 `mechanics:local:v1` 和 `mechanics:formulas:v1`。数据在挂载后加载。公式查找保留当前路径的尾斜杠 |
| `/review/[id]` 旧链接 | Node 版将其引导到新路径。静态站无旧动态目录，旧书签请从「学习记录」重新打开，换域后须先导入记录 |
| `/admin`、`/api/exam-preview` | 静态构建无入口，常规生产服务返回 404。本机开发保留管理工具、同源及回环访问限制。公开版本不会探测私有 API |

静态配置使用 Next.js 16.5.3 的 [Static Export](https://nextjs.org/docs/app/guides/static-exports)，启用 `trailingSlash` 和 `images.unoptimized`，图片直接指向文件。公开路由入口采用 `.tsx`，只有常规模式纳入 `.ts` 服务端入口。普通的 TypeScript 业务模块仍照常被导入。新增公共页面时按此约定创建入口，并更新 `scripts/verify-static.mjs` 的发布清单。

Windows 上该版本的 Next 有时把导航数据导出为嵌套目录。构建脚本在输出中按浏览器使用的点分文件名补齐同内容副本，若扁平文件已存在则比对内容。Linux 原生扁平输出无需补齐。请勿过滤 `_next/`、`__next.*.txt` 或目录内的 `index.txt`。静态校验失败时应核对差异，避免跳过校验强行发布。

## 新站公网验收清单

下列检查留给获准部署后的实际新站。没有部署前无法验证平台分配的域名或 CDN 的长时间表现。

- 新建独立站后，在控制台核对部署提交和实际 URL。分别使用电脑、真实手机浏览器及钉钉内置浏览器。首次进入前打开网络面板，保留请求记录，检查首页不是加载占位页。
- 使用 `node scripts/check-site.mjs https://实际新站域名`。将参数替换为真实 HTTPS 根地址。脚本只访问指定站点一次，检查响应内容、状态码、响应头、导航文件与 PDF。脚本不模拟登录，不持续轮询。它不能替代真实浏览器交互检查。
- 在无访问超过 15 分钟、超过 1 小时、隔夜后分别做冷访问。避免这些时间段内的定时访问，记录首次请求时刻、首个状态码、跳转链、响应时间、页面是否可操作及网络环境。若发生错误，保存去除个人数据后的请求标识和响应头。公共流量影响空闲条件时注明。
- 每轮直接打开并刷新 `/topics/normal-force/`，从首页进入考情、公式卡、专项练习。答错、收藏、查看解析、刷新、重新练习并验证记录。另开无记录的浏览器访问该解析链接，应显示记录不可用。核对 `/admin`、`/api/exam-preview` 和任意不存在的路径返回 404。
- 记录真实结果。不得以控制台 Live 或本机测试替代公网验收。公开路由或资源出现 404，出现 502、503、循环加载、页面不可交互或私有材料外露时，停止推广并排查。先核对域名、发布目录、响应头、构建版本和路由规则，再决定回退。

| 检查时间 | 实际新网址与提交 | 设备与网络 | 首次响应和跳转 | 关键交互 | 结论 |
| --- | --- | --- | --- | --- | --- |
| 首次 | — | — | — | — | 未执行 |
| 空闲超过 15 分钟 | — | — | — | — | 未执行 |
| 空闲超过 1 小时 | — | — | — | — | 未执行 |
| 隔夜 | — | — | — | — | 未执行 |

## 后续接入独立后端

保留 `StudyRepository` 与浏览器适配器。先在隔离的 Supabase 测试环境验证 Auth、行级权限和两位用户的数据边界，再按用户引入远程适配器。上传记录前取得个人同意，设计重试、冲突处理与删除机制。需要可信成绩时由服务端根据题目版本重算，不能把本地自评当作正式分数。管理员授权、私有内容分发及 AI 请求可放在单独服务或 Serverless 函数，密钥只在服务端使用。当前静态站没有账号、自动同步或真实 AI 评分。
