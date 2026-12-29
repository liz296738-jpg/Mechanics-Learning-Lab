"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookMarked,
  BookOpen,
  BookOpenCheck,
  Bookmark,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Database,
  FileText,
  History,
  House,
  PanelLeft,
  Search,
  X,
  Menu,
  GraduationCap,
  ArrowUpRight,
  ChartNoAxesCombined,
  Layers3,
  ClipboardPenLine,
  UserRound,
} from "lucide-react";
import { useStudy } from "@/modules/study/provider";
import { recallOf, recallPath } from "@/modules/content/recall2027";
import { stats } from "@/modules/learning";

const studyLinks = [
  { url: "/", label: "学习首页", icon: House },
  { url: "/analysis", label: "考情分析", icon: ChartNoAxesCombined },
  { url: "/course", label: "课程学习", icon: BookOpen },
  { url: "/practice", label: "专项练习", icon: BookOpenCheck },
  { url: "/papers", label: "历年真题", icon: FileText },
  { url: "/formulas", label: "公式背诵", icon: Layers3 },
  { url: "/grading", label: "作答自评", icon: ClipboardPenLine },
];
const personalLinks = [
  { url: "/mistakes", label: "错题本", icon: BookMarked },
  { url: "/favorites", label: "我的收藏", icon: Bookmark },
  { url: "/records", label: "学习记录", icon: History },
];
const adminLink = { url: "/admin", label: "内容管理", icon: Database };
const internal = process.env.NODE_ENV === "development";
const links = [...studyLinks, ...personalLinks, ...(internal ? [adminLink] : [])];
const quickNav = links.filter((l) =>
  ["/", "/analysis", "/course", "/practice", "/mistakes"].includes(l.url),
);

function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={close} aria-label="关闭">
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function SearchBox({ close }: { close: () => void }) {
  const [query, setQuery] = useState("");
  const { catalog, questions, start } = useStudy();
  const key = query.trim().toLowerCase();
  const topics = catalog.topics.filter((t) =>
    [t.title, t.summary, t.body].join("").toLowerCase().includes(key),
  );
  const showRecall =
    !!key &&
    ["2027 年 819 工程力学", "考生回忆重构卷", "回忆版", "2027年", "819_2027"].some((s) =>
      s.includes(key),
    );
  const matches = questions.filter((q) => {
    const item = recallOf(q.id);
    return (
      q.stem.toLowerCase().includes(key) || Boolean(item && (showRecall || item.title.includes(key)))
    );
  });
  return (
    <Dialog title="搜索知识点与题目" close={close}>
      <input
        autoFocus
        type="search"
        maxLength={80}
        placeholder="输入知识点或题干关键词"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="search-results mt-3">
        {key && (
          <Link href={"/formulas?q=" + encodeURIComponent(query.trim())} onClick={close}>
            <Layers3 size={17} />
            在公式库中查找<span className="truncate">“{query.trim()}”</span>
          </Link>
        )}
        {showRecall && (
          <Link href={recallPath} onClick={close}>
            <FileText size={17} />
            2027 年 819 工程力学 · 回忆重构卷
          </Link>
        )}
        {topics.map((t) => (
          <Link key={t.id} href={"/topics/" + t.id} onClick={close}>
            <BookOpen size={17} />
            {t.title}
          </Link>
        ))}
        {matches.slice(0, 30).map((q) => (
          <button
            key={q.id}
            onClick={() => {
              close();
              start([q.id]);
            }}
          >
            <ClipboardList size={17} />
            <span className="truncate">
              {recallOf(q.id) ? "2027 年 · " + recallOf(q.id)?.title : q.stem}
            </span>
          </button>
        ))}
        {!topics.length && !matches.length && (
          <p className="muted p-4">没有找到相关内容，试试“力矩”或“支座”。</p>
        )}
      </div>
    </Dialog>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname().replace(/\/$/, "") || "/";
  const [modal, setModal] = useState<"help" | "search" | "user" | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [compact, setCompact] = useState(false);
  const { learning, warning } = useStudy();
  const pending = stats(learning).pending;
  const key = path.startsWith("/papers/")
    ? "/papers"
    : path.startsWith("/topics/")
      ? "/course"
      : path === "/review" || path.startsWith("/review/")
        ? "/practice"
        : path;
  const title =
    key !== path
      ? key === "/papers"
        ? path === recallPath
          ? "2027 年回忆重构卷"
          : "历年真题"
        : key === "/course"
          ? "知识点学习"
          : "答案解析"
      : links.find((l) => l.url === path)?.label;
  const close = () => {
    setModal(null);
    setDrawer(false);
  };
  useEffect(() => {
    const keyboard = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setModal("search");
      }
      if (e.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, []);
  function navLink({ url, icon: Icon, label }: (typeof links)[number]) {
    return (
      <Link
        key={url}
        href={url}
        className={url === "/course" ? "course-link" : undefined}
        title={label}
        onClick={close}
        aria-current={key === url ? "page" : undefined}
      >
        <Icon size={20} />
        <span>{label}</span>
        {url === "/mistakes" && pending > 0 && <small>{pending}</small>}
      </Link>
    );
  }
  return (
    <div className={"workspace" + (drawer ? " drawer" : "") + (compact ? " compact" : "")}>
      {drawer && <button aria-label="关闭导航" className="overlay" onClick={close} />}
      <aside className="sidebar">
        <Link className="brand" href="/" onClick={close}>
          <svg viewBox="0 0 42 42" width="39" height="39" aria-label="力学研习室">
            <path d="M2 35 18 6h6l16 29H28l-4-7h5l-8-14L10 35Z" fill="#087e73" />
            <path d="m14 35 8-14 8 14Z" fill="#21b6a1" />
            <circle cx="21" cy="7" r="4" fill="#087e73" />
          </svg>
          <span>力学研习室</span>
        </Link>
        <nav aria-label="主导航">
          <div className="nav-section">学习中心</div>
          {studyLinks.map(navLink)}
          <div className="nav-section">个人学习</div>
          {personalLinks.map(navLink)}
          <div className="nav-end">
            {internal && navLink(adminLink)}
            <button
              title="使用帮助"
              onClick={() => {
                setDrawer(false);
                setModal("help");
              }}
            >
              <CircleHelp size={20} />
              <span>使用帮助</span>
            </button>
          </div>
        </nav>
      </aside>
      <div className="stage">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button
              className="icon-btn desktop-button"
              aria-label="收起或展开侧栏"
              onClick={() => setCompact(!compact)}
            >
              <PanelLeft size={19} />
            </button>
            <button
              className="icon-btn mobile-button"
              aria-label="打开导航"
              onClick={() => setDrawer(true)}
            >
              <Menu size={21} />
            </button>
            <i className="divider" />
            <strong>{title || "力学研习室"}</strong>
          </div>
          <div className="flex items-center gap-5">
            <button className="search" aria-label="搜索" onClick={() => setModal("search")}>
              <Search size={17} />
              <span>搜索知识点、题目</span>
              <kbd>Ctrl K</kbd>
            </button>
            <i className="divider" />
            <button
              className="visitor flex items-center gap-2.5"
              onClick={() => setModal("user")}
              aria-label="我的学习"
            >
              <span className="avatar">
                <GraduationCap size={21} />
              </span>
              <span>我的学习</span>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>
        <main>
          {warning && (
            <p className="notice mb-4" role="alert">
              {warning}
            </p>
          )}
          {children}
        </main>
      </div>
      <nav className="mobile-nav" aria-label="快捷导航">
        {quickNav.map(navLink)}
      </nav>
      {modal === "search" && <SearchBox close={close} />}
      {modal === "help" && (
        <Dialog title="使用帮助" close={close}>
          <div className="prose-note">
            <p>
              从课程目录按章节或关键词查找知识点。学完可查看关联真题的考点、原卷题号与分值，再做配套练习。开始配套练习时，本节会记为已学。
            </p>
            <p>填空、简答、计算和作图可在纸上作答，再对照参考解答自评。只有客观题计入正确率。</p>
            <p>
              考情分析按已收录的考试年份统计。点击年份或知识点可查看题号、分值与考法。公式背诵可翻卡自评，使用“只看待复习”集中温习。
            </p>
            <p>在作答自评中核对解题步骤、公式与单位。对照练习解析时，可回到原题修改思路。</p>
          </div>
        </Dialog>
      )}
      {modal === "user" && (
        <Dialog title="我的学习" close={close}>
          <div className="prose-note">
            <p className="flex items-center gap-2">
              <UserRound size={18} />
              个人学习记录保存在当前浏览器。
            </p>
            <p>
              请在同一设备和浏览器内继续学习。清除网站数据或关闭隐私窗口会删除记录，请勿在共享设备上填写敏感信息。
            </p>
            <Link className="text-link inline-flex items-center gap-2" href="/records" onClick={close}>
              查看学习记录
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </Dialog>
      )}
    </div>
  );
}
