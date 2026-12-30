# 必做题专项检查与回退

## V0.4.10 二轮复核后本地验收

课程与题库共用 `src/modules/content/patterns/bank.json`。本次仅定点更新 4 个字段，未批量重生成题库或插图，原 ID、数值和答案选项不变。历史作答无须迁移。回退时一同恢复送校时的题库文件与对应生成、校验脚本。

在项目根目录对照[测试记录](TEST_RESULTS.md)执行以下检查。最后一组浏览器测试使用本机 Edge，需先通过 `pnpm preview:static` 在 4173 端口启动公开版预览，并使用已安装 Playwright 的 Python 环境。

```powershell
py -3.11 -X utf8 tests/verify-reviewed-patterns.py --site out
py -3.11 -X utf8 tests/check-pattern-values.py --probe
py -3.11 -X utf8 tests/recompute304.py
$env:BASE_URL = "http://127.0.0.1:4173"
foreach ($width in 320,390,1440) {
  .\.venv\Scripts\python.exe tests/verify-patterns-browser.py --width $width --out "$env:TEMP\mll-$width.json"
  if ($LASTEXITCODE) { throw "逐题验收未通过" }
}
```

核验脚本只读内容，浏览器使用独立临时上下文。`--site out` 需要已有的静态构建。脚本中的摘要固定到本次送校基线，未来如有新一轮批准的内容改动，应另行核验。

17 组 304 题逐题复算，258 题有修订，46 题保持原样。保留题号、分组、顺序、选项及最终数值。第 244 题补足正号及逆时针方向。修订 103 张题图，新增 051、116 两张独立受力图，保留原 24 张内力解答图。

原题为按考点编写的参数化练习。按题干检查物理模型，另参考本机现用讲义的内力符号、第四强度理论、欧拉适用条件与分块移轴方法。没有将任意一道题认定为与某一卷、教材或讲义逐字相同。私有资料与本地复核快照不参与静态构建。

## 复核范围

- 96 道选择、91 道填空、82 道计算、24 道作图、10 道判断和 1 道证明，17 组原顺序不变。
- 修改 26 道题干的说明或措辞，245 份解析有补充，含结果的近似标注。各类计数可以重叠。未发现需要更改的最终数值或选项。
- 原分段扭矩题图缺观察方向。从右向左看时原弧箭头与正号相反，9 张题图改为右手规则，内扭矩仍按截面右侧外力矩代数和计算。051 重力标记移离水平基线。
- 43 道工程取值题按实际约束检查下限向上 13 道、上限向下 30 道。019 的最近选项 154.05 mm² 不能作为 0.01 mm² 分档的工程最小值，按分档应取 154.06 mm²。
- 内力图核查 8 张轴力图、9 张扭矩图、7 张剪弯合图。分段杆核查截面法与外载突变，梁核查支反力、剪力斜率与弯矩面积、峰值及边界。作图题中没有外加集中力偶作用的梁。
- 两道斜面题新增独立解答图，其余新图沿用原题图键。采用矢量图，无试卷截图。测试使用独立环境，不写入学习者记录。

## 在项目根目录复验

```powershell
py -3.11 -X utf8 scripts/build_patterns.py --check
py -3.11 -X utf8 tests/recompute304.py --out "$env:TEMP\mll-recompute304.json"
py -3.11 -X utf8 tests/check-pattern-values.py --report
py -3.11 -X utf8 tests/check-pattern-geometry.py
py -3.11 -X utf8 tests/check-section-figures.py
py -3.11 -X utf8 tests/check-load-figures.py
pnpm test:exams
pnpm check
pnpm build:static
```

第一条命令只比较输出。去掉 `--check` 才会重新生成。第二条命令先提取题干、统一量纲并独立计算全部题目，再比对答案、判断命题、选项及工程分档，输出逐题 JSON。按 72 位十进制工作精度计算，最终展示时舍入。第三条以另一套公式核对库内数值，更新[逐题复算表](EXERCISE_AUDIT.md)。浏览器回归见 [README](README.md) 和[测试结果](TEST_RESULTS.md)。

## 兼容与回退

题库、题图索引及 `public/mechanics/type-*.svg` 应使用同一版。若要回退，从修订前快照恢复 `scripts/build_patterns.py`、`bank.json`、`drawings.json`、原 312 幅 SVG 和配套校验脚本，撤回本轮新增的两张斜面解答图及其测试，重新构建静态站。无需迁移数据库、清空浏览器记录或替换拓展题。
