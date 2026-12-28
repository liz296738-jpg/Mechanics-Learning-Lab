# 协作约定

- 先读 PRODUCT.md、ARCHITECTURE.md 和相关模块规范。先写明设计、兼容性和回滚影响，再实现。重大架构调整、真实数据迁移、付费及外部发布先与负责人确认。
- 项目位于独立仓库。不要复制、上传或改写相邻教材、试卷及备课目录。禁止编造来源、答案、审核状态及成绩。AI 内容默认待复核。
- 看图、截图分析、OCR、设计稿分析及布局检查，默认使用 ChatGPT 自带的视觉识别能力。不要调用 vision_tool.py 或外部视觉 API，除非用户之后明确要求。
- 路由、界面、领域服务、数据访问与校验分离。沿用 DESIGN_SYSTEM.md，支持小屏和键盘操作。业务数据放目录与数据库，跨模块引用稳定 ID。
- 任何数据库改动先说明理由并新增迁移，保持用户记录隔离、最小权限及 RLS 回归。不得提交 .env、连接串、管理员密码或生产数据。
- 重要变更后执行 pnpm check 并按 README.md 进行浏览器回归。无法验证的环节明确列出。同步维护 README、产品、架构、数据库、内容、设计、路线图和变更记录。
- 更新考情先核对卷次、题号、分值与主次标签。历史频率要注明统计范围和分母。公式卡使用稳定编号并附适用条件。批改预览不得接收真实密钥、自动发出请求或由平台代付。
- 现用课程按讲义第 3–66 页组织。题目索引来自指定的 LaTeX 逐题详解包。附带宏仅作数据解析，原始题面与图件留在用户私有目录。不要放宽解答图内容白名单。题库已导入时补跑 pnpm test:exams 和 tests/exam-practice.py。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
