# Mechanics Learning Lab V0.4.1 交接清单

> 仅供查阅版本历史。发布规则已更新，禁止直接重新部署旧产物或导出旧题库。现行要求见 [V0.4.4](CHANGES-0.4.4.md)。

这份 ZIP 是可独立安装的完整工程。V0.4.1 是本次静态部署分支的名称，沿用 V0.4.0 的项目架构和本机数据版本，合入了本机 V1.0.1 的已完成功能。请勿仅按语义版本排序选择上传文件。核对 `package.json` 中的 `build:static`、`render.yaml` 和本文档即可识别本次交付。

## 和本机最新源码 V1.0.1 比较

以下路径相对于包含 `package.json` 的根目录。打包前按路径和文件内容比对，忽略 CRLF 与 LF 的区别。

| 文件 | 变更 |
| --- | --- |
| `src/app/globals.css` | Tailwind 只在 `src` 下查找项目使用的类名，避免 ZIP 解压后缺少 Git 元数据时把依赖和测试资料一起扫描。保留现有样式与页面布局。如需回退，恢复第一行的默认导入 |
| `package.json`、`.node-version` | 版本 0.4.1，增加静态构建、校验、预览命令，固定实测 Node 版本。包管理器使用 pnpm 11.25.0 |
| `next.config.ts`、`security-headers.json`、`render.yaml` | 区分常规服务与静态导出，配置 TSX 路由入口、尾斜杠、静态图片及两类服务的响应头 |
| `scripts/build-static.mjs`、`scripts/static-segments.mjs` | 单次启动导出子进程，兼容 Windows 的导航数据文件名，禁止覆盖冲突内容 |
| `scripts/verify-static.mjs` | 产生发布目录后检查页面、资源清单、字体、导航数据和私有内容边界 |
| `scripts/preview-static.mjs`、`scripts/check-site.mjs` | 仅从 out 提供文件的回环 HTTP 服务，以及手动运行的站点可用性检查 |
| `src/app/topics/[id]/page.tsx` | 构建时从课程目录读取知识点 ID，未知路径返回 404 |
| `src/app/admin/page.tsx` → `src/app/admin/page.ts` | 本机开发保留原管理界面和访问限制，导出图中排除此入口 |
| `src/app/review/[id]/page.tsx` → `src/app/review/[id]/page.ts` | 常规服务兼容原有解析链接，重定向到固定页 |
| `src/app/review/page.tsx`、`src/modules/practice/review.tsx`、`src/modules/practice/review-link.ts` | 以 Suspense 隔离客户端查询参数，统一生成解析链接，保留错题、自评、收藏、重做、下一题和版本校验 |
| `src/modules/study/provider.tsx`、`src/modules/study/library.tsx`、`src/app/records/page.tsx`、`src/modules/exams/recall.tsx`、`src/modules/grading/grading.tsx` | 提交、错题、收藏、记录、回忆卷和作答自评统一指向新解析页。记录页加入折叠迁移入口 |
| `src/components/shell.tsx`、`src/modules/formulas/trainer.tsx` | 尾斜杠路径保留导航高亮、页面标题和公式查询状态 |
| `src/modules/exams/use-preview.ts` | 仅开发环境发出本机题库请求。原接口 `src/app/api/exam-preview/route.ts` 保持权限校验，静态模式不注册 |
| `src/data/transfer.ts`、`src/modules/study/transfer.tsx` | 用户主动导出、预览、确认合并公开学习记录。保留原存储键和版本 |
| `tests/browser.py`、`tests/recall.py` | 同时适配常规与尾斜杠链接，核对查询参数中的独立作答编号 |
| `tests/static-browser.py`、`tests/transfer.py`、`tests/deployment.test.ts`、`tests/transfer.test.ts` | 新增静态深链、跨来源、配置一致性与迁移异常测试 |
| `README.md`、`STATIC_DEPLOYMENT.md`、`CHANGES-0.4.1.md`、`TEST_RESULTS.md` | 安装、双构建、发布步骤、迁移说明、验收结果和边界 |
| `CHANGELOG.md`、`PRODUCT.md`、`ARCHITECTURE.md`、`DATABASE.md`、`CONTENT_SCHEMA.md`、`DESIGN_SYSTEM.md`、`ROADMAP.md` | 同步记录本次部署方案和后续方向 |

## 从 V0.4.0 接手时保留的后续改动

- 首页及学习界面沿用已优化的双栏等高布局、手机导航、点阵纸及图件放大。保留作答自评检查表和独立评分样例，未连接付费 AI。
- `src/modules/content/recall2027/`、`public/recall/2027/`、`src/app/papers/2027/` 与相关题图、解答图、课程、搜索、练习和测试已在包内。仅这份回忆卷获得项目方公开传播确认，其中的参考解析由本站补充。早年私有材料仅保留公开索引和本地导入程序。
- 保留 64 个知识点、75 道原创题、12 道回忆题、104 张公式卡。保留数据库迁移、业务模块、教学图稿和导入工具。无需重新购买服务或配置数据库。`pnpm-lock.yaml` 随包保留，未增加运行时依赖。

## 交付范围

ZIP 不携带 Git 历史、依赖缓存、编译中间目录、可重新生成的 out、临时测试账户数据、学生记录、私有题库或外部凭据。`.env.example` 只有空值模板。`supabase/tests/` 的测试夹具用于临时数据库。切勿在生产库加载这些测试夹具或将个人凭据填入要上传的文件。

[部署说明](STATIC_DEPLOYMENT.md) · [测试结果](TEST_RESULTS.md) · [工程入口](README.md)
