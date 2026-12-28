"""Render only the reviewed answer diagrams from the local 2011–2022 source pack.

Never compile the supplied project, styles, or extra files. A change to *any*
drawing, including its original line endings, requires a fresh source review.
"""

from __future__ import annotations

from hashlib import sha256
import os
from pathlib import Path
import subprocess
import tempfile


# SHA-256 of each exact, individually reviewed UTF-8 payload, keyed by basename.
# The review covered control sequences, options, titles, labels, scopes, loops
# and active characters. Only drawing primitives and inline math were present.
_REVIEWED = {
    "2011A-14": "443c061f8df02daf774592378cdbcfaae4d626baf9db19ecce98ece3c7bc2e25",
    "2011A-15": "65185659ce55a8af2a5ddc64dfcb93b15a1b0ee6395d4b12ee726238e4a5e4e8",
    "2011B-14": "70da3124d84ce7554126aa0623aaaf2ff78cc172e6c0df35162f969b99cc7397",
    "2011B-18": "9c5ea674f98b3f4e8af9b96042f784ac6cec5230d46ee99fae2c8e85e32fc96f",
    "2012A-20": "a01ee4987f256946ec029210481dc4dddde89d9339a828cd8d908c180facb3b0",
    "2012B-20": "c9c8f4517c8efaf8153e818ec91188148e4b4327144696f074785196ab0c37e3",
    "2012B-23": "d23e81234a64ba9806e8678518660f951b0131946334ac26657f8ef9189d187b",
    "2012B-24": "84702719dc5ce0f2c0dcf77d2f46a8f8ef6e289dcad3cdfd027a70ce6150aebd",
    "2013A-11": "67e96dc1b76b89db0e52e6d50c1ed219ad064a125d7bf15acf5624f338f9f300",
    "2013B-11": "87becf1c389696c8e9eed1fa6df21a6ead2a328217e659ad45cff1f45cf1d961",
    "2013B-14": "300385a28707d91f168bfc96396fee7558be16c1c178136cfdc0a918141ae9db",
    "2014A-12": "6329bcab36d1837cfccfea7956acabd8ee24ec08b3e316bafea325102eb552e7",
    "2014A-13": "457c8abcdcf5e6edc5280ac22c5166e8140ec320ff8fabadafe864ffe8ebd631",
    "2014A-14": "789feddb8c3582b37cf1365bb5f96d3033fcf11303728d5f1b5b42a1acb6dcb4",
    "2014A-16": "1231f2953630939b575a028b601872043f18df90297d71960fa624b2e704ca66",
    "2014A-17": "add87c9b27bacb96b77494649e3532f2603deb1fa6a54f36d2627ea432d395f6",
    "2014B-13": "851ed220f2df427c7aaecb5ce18b35d2dcbc5494d22557094c6a4856b7af8cb2",
    "2014B-14": "7286fdf46ebaef35b68e69af6050a73240fd981bdb4c61106c398f61c405c74d",
    "2014B-15": "9320d8a519f522240d0ff4945159c10a65969bf2f1ac5a635668f5100ef7b35d",
    "2014B-17": "025ee2e3eeebbe5176a4ee50f0cac23a7822b0ae9a0d1b80bd571e2b25633580",
    "2014B-18": "a251bcdc5e5c9eae819f667f5981ed9fbe5f0473a6799ab2f9e721d1a41fde71",
    "2015A-13": "7207a70f413c0026916188946b5d79f47ecee20dbbfa6b3bb8ebd49aaf840130",
    "2015A-14": "349fcf88325daa540d0e4ad6e226fe2312b090be5f50af49648327a2009b77dc",
    "2015A-17": "0aceb8e1e61ce1580ddad20814389698d0e5b1b941513eb9d2f89a4a22134bd7",
    "2016B-13": "1dc4ea760678b0a6aae8c80074957932234aa844cbb78c286c3b26193d1c6dbe",
    "2016B-14": "dbe2b1ae0bb5489aeccd7c949343b9446e99bbf08bc88328deef559e4ebf793b",
    "2016B-17": "94ffd4f5390e2f4564214702c56cdf0d50604ee5fe85ab9ce5b095fd037f0607",
    "2017-13": "32b1e445cb6ffb5d9bd82d70aa26b8176f00fe012f5f9737f02c012ae4f3a635",
    "2017-14": "4abb57d84cf815ee975df6e559ce68aa23c21aa0bc45fa1c8e989e58dc430153",
    "2017-17": "63513fc7efec2f27727599b68b828cada1df4e1529591e401b36b3bc455c227c",
    "2018-12": "5ea61f91a5eca4bd5e5fae77001a73f4f3e9e63e44124d03582f1407eda61be1",
    "2018-13": "7cd54aae6abd666140108526bea294cf3d71ca92854c7390707f70b07a673fd1",
    "2019-11": "757f4171c4b886a29f585394fbae708c55ddd7f8effe354c2ebe3ae302ac0b2b",
    "2019-15": "05f6d794ed553fbba5311e7bc4b9b70d0d9a08834a9a0ea48df59784a3df0616",
    "2020-10": "f0082d32f1c237b132ea05f31bb01481cfe9baec4ab1286fb17c63903312b4b8",
    "2020-13": "dacf834c8117eb3b87c2c25e1e455046ee4429a2a99c029fa4d37a9f044e4648",
    "2021-10": "8d40e40f7be10a95d27073bece71d981661034eb18c74a9e66fd958ff8993e99",
    "2021-11": "bac436dae93a781a3d28d3a9968560cab1502cefad86bb8556687de7468b7a6b",
    "2021-14": "06859825082515131cf18305e3005a8e0eb734543ce13e0b485a8dc315a21cb6",
    "2021-15": "e2daa4f0c94bfb226f647985effdecb270457136ac2d469f2c1edb5e3b6b58f3",
    "2022-09": "41507f496e3f78669271b1a97081c23113e52784b8bd69f2ddebcae3481ac5f1",
    "2022-10": "c99affadf709756655ee9238a42f7d2afc836b36f71a68f583007ef78b9f0b49",
    "2022-11": "789feddb8c3582b37cf1365bb5f96d3033fcf11303728d5f1b5b42a1acb6dcb4",
    "2022-13": "8197178508ad00333047b901708fd234c7bd06f634352c68bf053da48c7cda8d",
}

# Fixed, self-contained drawing dialect. Only installed TeX Live packages and
# fonts are used. Each input becomes one page (some pages contain two sketches).
_PREAMBLE = r"""
\documentclass[11pt,multi=examdiagram,border=4pt]{standalone}
\usepackage{xeCJK}
\setCJKmainfont{FandolSong-Regular.otf}
\usepackage{tikz}
\usetikzlibrary{arrows.meta}
\definecolor{ink}{HTML}{18394B}
\definecolor{mute}{HTML}{465F71}
\definecolor{sea}{HTML}{096C70}
\definecolor{warm}{HTML}{AA4D22}
\definecolor{rulec}{HTML}{A4B9BF}
\definecolor{pale}{HTML}{E7F6F2}
\newenvironment{examdiagram}{\begin{minipage}{16.8cm}\centering\color{ink}}{\end{minipage}}
\newcommand{\GraphTitle}[1]{\par\smallskip{\small\color{mute}#1\par}\medskip}
\tikzset{
  >=Stealth,line cap=round,line join=round,
  every node/.style={font=\small},
  guide/.style={thin,densely dashed,rulec},
  fz/.style={warm,very thick,->},
  cut/.style={sea,line width=1.1pt},
  rod/.style={ink,line width=1.3pt},
  bar/.style={ink,line width=1.7pt},
  force/.style={warm,thick,->},
  dim/.style={mute,thin,<->}
}
\newcommand{\lpic}{\par\begin{tikzpicture}[x=1cm,y=1cm]}
\newcommand{\rend}{\end{tikzpicture}\par}
\newcommand{\dia}[1]{\par\begin{tikzpicture}[scale=.87,transform shape]#1\end{tikzpicture}\par}
\newcommand{\hinge}[2]{\draw[fill=white,thick] (#1,#2) circle[radius=2.2pt];}
\newcommand{\udl}[4]{%
  \draw[sea] (#1,{#3+.72}) -- (#2,{#3+.72}) node[midway,above] {$#4$};
  \foreach \j in {0,...,9}{
    \draw[sea,->] ({#1+(#2-#1)*\j/9},{#3+.72}) -- +(0,-.69);
  }
}
\begin{document}
"""


def _approved(sources: dict[str, str]) -> list[tuple[str, str]]:
    permitted = {f"solutions/diagrams/{stem}.tex": stem for stem in _REVIEWED}
    pages = []
    for path, text in sorted(sources.items()):
        stem = permitted.get(path)
        if not stem or sha256(text.encode("utf-8")).hexdigest() != _REVIEWED[stem]:
            raise ValueError("答案配图的名称或内容未经核验，已停止制图。")
        pages.append((stem, text))
    return pages


def _program(name: str) -> Path:
    # Do not trust a command placed next to an uploaded archive or in its cwd.
    for directory in os.get_exec_path():
        base = Path(directory)
        if not base.is_absolute() or base.resolve() == Path.cwd():
            continue
        exe = base / (name + ".exe" if os.name == "nt" else name)
        if exe.is_file() and os.access(exe, os.X_OK):
            # TeX Live may use an executable symlink whose name selects the format.
            return exe
    raise RuntimeError(f"未找到 {name}，生成本机配图需要 TeX Live 和 Poppler。")


def _run(program: Path, args: list[str], work: Path) -> None:
    # Keep credentials, application configuration and custom TeX search paths
    # out of child processes. Only a clean temporary directory is writable by TeX.
    env = {k: os.environ[k] for k in ("SystemRoot", "WINDIR", "LANG") if k in os.environ}
    for key in ("HOME", "USERPROFILE", "TMPDIR", "TEMP", "TMP", "TEXMFHOME", "TEXMFVAR",
                "TEXMFCONFIG", "TEXMFCACHE", "TEXMFOUTPUT"):
        env[key] = str(work)
    env.update(PATH=str(program.parent), openin_any="p", openout_any="p", shell_escape="f")
    try:
        result = subprocess.run(
            [str(program), *args], cwd=work, env=env, shell=False,
            stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0), timeout=150, check=False,
        )
    except subprocess.TimeoutExpired as error:
        raise RuntimeError(f"{program.name} 制图超时。") from error
    if result.returncode:
        details = result.stdout.decode("utf-8", errors="replace").strip()[-850:]
        raise RuntimeError(f"{program.name} 制图失败。\n{details}")
    if program.stem == "xelatex" and (b"Missing character:" in result.stdout or b"Overfull " in result.stdout):
        raise RuntimeError("配图存在缺字或排版溢出，请检查 TeX Live 字体与图幅。")


def render_diagrams(sources: dict[str, str], output: Path) -> None:
    """Write one private PNG per approved ZIP-relative source; never extract files."""
    pages = _approved(sources)
    if not pages:
        return
    xelatex, converter, rasterizer = map(_program, ("xelatex", "xdvipdfmx", "pdftoppm"))
    output = output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output, prefix=".exam-render-") as folder:
        work = Path(folder)
        with (work / "pages.tex").open("w", encoding="utf-8", newline="\n") as stream:
            stream.write(_PREAMBLE)
            for _, text in pages:
                stream.write("\\begin{examdiagram}\n")
                stream.write(text.replace("\r\n", "\n"))
                stream.write("\n\\end{examdiagram}\n")
            stream.write("\\end{document}\n")
        _run(xelatex, [
            "-no-shell-escape", "-no-parse-first-line", "-no-pdf", "-halt-on-error",
            "-interaction=nonstopmode", "pages.tex",
        ], work)
        _run(converter, ["-q", "-o", "pages.pdf", "pages.xdv"], work)
        _run(rasterizer, ["-r", "240", "-png", "pages.pdf", "figure"], work)
        images = sorted(work.glob("figure-*.png"), key=lambda p: int(p.stem.split("-")[1]))
        numbers = [int(p.stem.split("-")[1]) for p in images]
        if numbers != list(range(1, len(pages) + 1)):
            raise RuntimeError("配图页数与来源不符，未写入结果。")
        for image, (stem, _) in zip(images, pages):
            image.replace(output / f"{stem}.png")
