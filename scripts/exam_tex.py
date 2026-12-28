"""Read the fixed ExamItem / RegisterAnswer dialect of the local paper archive.

This module accepts text only. It never evaluates macros, expands input files,
opens paths, or runs TeX. Unknown structure raises ValueError instead of silently
moving a solution, option or illustration to a different question.
"""

import re


_KEY = r"([0-9]{4}[AB]?) +([一二三四五六七八九十]+(?:·[0-9]+)?) +(填空题|选择题|判断题|计算题|作图题|证明题)"
_PAPER = re.compile(r"% +" + _KEY + r" +[0-9]+ +分 +\| +原扫描第 *([0-9]+) *页")
_SOLUTION = re.compile(r"% +" + _KEY + r"，原卷第 *([0-9]+) *页")
_MATH_COMMANDS = frozenset(
    "Delta alpha angle approx cdot checkmark circ cos cot delta dfrac gamma ge "
    "int kappa lambda le lvert mathrm max min mu ne nu omega overrightarrow perp "
    "pi pm propto psi quad rho rvert sigma sin sqrt sum tan tau text theta times "
    "varepsilon varphi vec".split()
) | {",", "%", " "}
_MATH_TOKEN = re.compile(r"\\([a-zA-Z]+|.)")
_BLANK = re.compile(r"\\AnswerLine\{(\([0-9]+\))?\}")
_CIRCLED = re.compile(r"\\textcircled\{\\scriptsize +([1-9])\}")


def _require(ok, message):
    if not ok:
        raise ValueError(message)


def _args(line, macro, count, *, trailing=False):
    """Read balanced arguments, including nested math such as fractions."""
    prefix = "\\" + macro
    _require(line.startswith(prefix + "{"), f"缺少 {prefix}")
    pos = len(prefix)
    fields = []
    for _ in range(count):
        _require(line.startswith("{", pos), f"{prefix} 参数不足")
        pos += 1
        start = pos
        depth = 1
        while depth and pos < len(line):
            char = line[pos]
            if char == "\\":
                pos += 1  # Escaped punctuation cannot delimit an argument.
            elif char == "{":
                depth += 1
            elif char == "}":
                depth -= 1
            pos += 1
        _require(depth == 0, f"{prefix} 花括号未闭合")
        fields.append(line[start:pos - 1])
    rest = line[pos:].strip()
    if trailing:
        fields.append(rest)
    else:
        _require(not rest, f"{prefix} 出现额外参数")
    return fields


def _readable(value):
    """Preserve inline math. Normalize only supported text macros."""
    pieces = value.split("$")
    _require(len(pieces) % 2 == 1, "行内公式未闭合")
    for idx, piece in enumerate(pieces):
        if idx % 2:
            piece = piece.strip()
            _require(piece and not piece.endswith("\\"), "行内公式为空或不完整")
            _require(all(t[1] in _MATH_COMMANDS for t in _MATH_TOKEN.finditer(piece)),
                     "公式包含不支持的命令")
        else:
            piece = _BLANK.sub(lambda m: (m[1] or "") + "＿＿＿＿", piece)
            piece = _CIRCLED.sub(lambda m: chr(0x245F + int(m[1])), piece)
            piece = piece.replace(r"\Pick{}", "（　）").replace(r"\%", "%")
            _require("\\" not in piece, "出现未识别的文本命令")
        pieces[idx] = piece
    return "$".join(pieces).strip()


def _blocks(text, marker):
    """Split on indexed comments. Keep the physical order, even in 2012B."""
    _require(isinstance(text, str) and len(text) <= 2_000_000, "卷册文本类型或大小不正确")
    preamble, blocks = [], []
    dest = preamble
    for line in text.removeprefix("\ufeff").splitlines():
        line = line.strip()
        if not line:
            continue
        match = marker.fullmatch(line)
        if match:
            dest = []
            blocks.append((match.groups(), dest))
        elif not line.startswith("%"):
            dest.append(line)
    _require(blocks, "没有可核验题号的题目块")
    return preamble, blocks


def _question(key, lines):
    volume, label, kind, _ = key
    _require(len(lines) >= 3 and lines[0] == r"\begin{ExamItem}"
             and lines[-1] == r"\end{ExamItem}", "题目边界不完整")
    section, _, expected_number = label.partition("·")
    item_number = figure = ""
    stems, options = [], []
    for line in lines[1:-1]:
        if line.startswith(r"\PartHead{"):
            heading, _ = _args(line, "PartHead", 2)
            _require(heading.startswith(section + "、") and heading.endswith(kind),
                     "大题标题与题号不符")
        elif line.startswith(r"\ExamFigure{"):
            path, _, _ = _args(line, "ExamFigure", 3)
            _require(not figure and re.fullmatch(rf"figures/{volume}/p[0-9]+-[0-9]+\.png", path),
                     "题图重复或路径不符合卷号")
            figure = path
        elif line.startswith((r"\Pair{", r"\OptionLine{")):
            values = _args(line, "Pair", 4) if line.startswith(r"\Pair{") else _args(line, "OptionLine", 2)
            for letter, option in zip(values[::2], values[1::2]):
                _require(letter == chr(65 + len(options)) and option.strip(), "选项缺失或顺序错误")
                options.append(f"{letter}. {_readable(option)}")
        elif line.startswith(r"\SourceNote{"):
            note, = _args(line, "SourceNote", 1)
            stems.append("【原卷说明】" + _readable(note))
        else:
            if line.startswith(r"\ItemNo{"):
                _require(not item_number, "题号重复")
                item_number, line = _args(line, "ItemNo", 1, trailing=True)
            if line.startswith(r"\SubItem "):
                line = line[len(r"\SubItem "):]
            stems.append(_readable(line))
    _require(item_number == expected_number, "小题号与索引不符")
    _require(stems and stems[0], "缺少题干")
    if kind == "选择题":
        # Nine questions in the original archive show all choices in the figure.
        _require(len(options) == 4 or (not options and figure), "选择题选项不完整")
    else:
        _require(not options, "非选择题意外包含选项")
    return {"stem": "\n".join(stems), "options": options, "figure": figure}


def _solution(key, index, lines):
    volume, _, kind, _ = key
    extended = kind in ("计算题", "证明题", "作图题")
    opening = rf"\RegisterAnswer{{{index}}}{{{int(extended)}}}{{"
    _require(len(lines) >= 5 and lines[0] == opening and lines[-1] == "}",
             "解答登记序号、题型或边界有误")
    concept, reference = _args(lines[1], "Concept", 2)
    body = iter(lines[2:-1])
    steps = []
    comparison = diagram = ""
    if extended:
        while True:
            line = next(body, "")
            if not line.startswith(r"\WorkStep{"):
                break
            number, step = _args(line, "WorkStep", 2)
            _require(number == f"{len(steps) + 1}.", "解答步骤编号不连续")
            steps.append(_readable(step))
        _require(len(steps) == 3, "本版大题应包含三步解答")
        answer, = _args(line, "Conclusion", 1)
        diagram_line = next(body, "")
        if diagram_line:
            diagram, = _args(diagram_line, "input", 1)
            _require(diagram == f"solutions/diagrams/{volume}-{index:02d}.tex", "解答图路径与题序不符")
    else:
        answer, = _args(next(body, ""), "Conclusion", 1)
        explanation, = _args(next(body, ""), "Explain", 1)
        steps.append(_readable(explanation))
        if kind in ("选择题", "判断题"):
            macro = "CompareOpt" if kind == "选择题" else "ExampleCheck"
            extra, = _args(next(body, ""), macro, 1)
            comparison = _readable(extra)
    _require(not next(body, None), "解答末尾包含未识别内容")
    _require(answer.strip() and all(steps), "参考答案或步骤为空")
    return {
        "answer": _readable(answer), "steps": steps, "comparison": comparison,
        "diagram": diagram, "concept": _readable(concept), "reference": _readable(reference),
    }


def parse_paper(paper: str, solutions: str) -> list[dict]:
    """Pair each item with its solution by volume, label, type, page and ordinal.

    Volume-level SourceNote belongs to the caller's paper metadata. Notes
    attached to an individual item are retained at the end of its stem.
    """
    headers, questions = _blocks(paper, _PAPER)
    before, answers = _blocks(solutions, _SOLUTION)
    _require(headers and not before, "卷首格式不符")
    volume, _, _, _ = _args(headers[0], "PaperStart", 4)
    for note in headers[1:]:
        _args(note, "SourceNote", 1)
    _require(len(questions) == len(answers), "试题与解答数量不一致")
    end = answers[-1][1]
    _require(end and end.pop() == rf"\def\ExpectedItems{{{len(questions)}}}", "声明题数与卷内题数不符")
    rows, seen = [], set()
    for index, ((key, q), (answer_key, a)) in enumerate(zip(questions, answers), 1):
        try:
            _require(key[0] == volume and key == answer_key, "卷号、题号、题型或原卷页码不匹配")
            _require(key[1] not in seen, "题号重复")
            seen.add(key[1])
            rows.append({**_question(key, q), **_solution(key, index, a)})
        except ValueError as error:
            raise ValueError(f"{volume} 第 {index} 题（{key[1]}）{error}") from error
    return rows
