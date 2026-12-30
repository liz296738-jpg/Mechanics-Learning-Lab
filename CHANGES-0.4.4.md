# V0.4.4 历史参考重点题型

## 设计与发布边界

以教学目标、题型和课程关联为编写依据，用原创算例、独立插图与推导组建题库。课程、题库目录、练习和考情分析使用同一套编号。统计仅保留历史分布，不再显示卷内题号、逐题注记或扫描页。所有年份都执行同一边界，不按年份自动解禁。

新题与旧作答隔离，其他练习、学习进度和公式记录继续使用原有数据结构。旧版浏览器若停在已下架的练习，仅结束失效队列，保留既有作答记录。数据库和外部服务不变。

回退时保留当前的资源限制，不可直接重新发布曾包含原卷的旧构建。应在空目录构建并整体替换旧站文件，清除旧缓存，同时检查此前部署、公开仓库与附件。

## 如何使用

进入[历史参考重点题型](http://127.0.0.1:4173/papers/)，可按主考点、题型、综合练习组、课程和练习状态选择范围。课程末尾的「练习本节重点题型」复用同一题库。比如[圆轴组合变形单元](http://127.0.0.1:4173/topics/combined-torsion-strength/#topic-practice)和[该单元的题库视图](http://127.0.0.1:4173/papers/?lesson=combined-torsion-strength)可以交叉查看同一题的练习状态。

## 维护题库

- 304 道练习由 67 类解题模型编写，覆盖 26 个主考点，分为 17 组。题干、选项、解答和公式在 [bank.json](src/modules/content/patterns/bank.json)，课程显示顺序在 [order.json](src/modules/content/patterns/order.json)。图形独立保存在 public/mechanics 下。
- 在 [编写脚本](scripts/build_patterns.py) 中调整模型，更新 [编写参数](src/modules/content/patterns/blueprint.json) 时应确认现有题号不变，避免无意更改其他练习。使用 [独立复算测试](tests/check-pattern-values.py) 和 [题库测试](tests/patterns.test.ts) 校验变更。
- 见[测试报告](TEST_RESULTS.md)和[部署说明](STATIC_DEPLOYMENT.md)。
