"use client";

import { useOriginalIndex } from "@/components/use-original";
import { reviewHref } from "@/modules/practice/review-link";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { browserRepository } from "@/data/browser";
import {
  availableQuestions,
  initialSnapshot,
  type Snapshot,
  type StudyRepository,
} from "@/data/snapshot";
import { catalog } from "@/modules/content";
import { noteActivity } from "./daily-browser";
import { beginRun, recordAnswer, updateLearning } from "./actions";

// 局域网 HTTP 预览环境可能没有 randomUUID。仅用于本地记录主键。
function createId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  return Array.from(
    bytes,
    (n, i) => ([4, 6, 8, 10].includes(i) ? "-" : "") + n.toString(16).padStart(2, "0"),
  ).join("");
}

function useStudyService(repository: StudyRepository) {
  const [state, setState] = useState(initialSnapshot);
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");
  const current = useRef(state);
  const writable = useRef(false);
  useEffect(() => {
    let mounted = true;
    async function refresh() {
      try {
        const next = await repository.load();
        if (!mounted) return;
        current.current = next;
        setState(next);
        writable.current = true;
        setWarning("");
      } catch {
        writable.current = false;
        if (mounted)
          setWarning("本机记录不可读，已保留原数据。本次操作仅在当前页面有效，刷新后将丢失。");
      } finally {
        if (mounted) setReady(true);
      }
    }
    void refresh();
    const stop = repository.subscribe(refresh);
    return () => {
      mounted = false;
      stop();
    };
  }, [repository]);

  const change = useCallback(
    (fn: (s: Snapshot) => Snapshot) => {
      const next = fn(current.current);
      if (next === current.current) return;
      if (writable.current) {
        try {
          repository.save(next);
        } catch {
          writable.current = false;
          setWarning("浏览器存储不可用，新增记录只在当前页面有效。请检查存储空间和权限。");
        }
      }
      current.current = next;
      setState(next);
    },
    [repository],
  );

  const learn = useCallback(
    (fn: Parameters<typeof updateLearning>[0]) => change(updateLearning(fn)),
    [change],
  );
  const originals = useOriginalIndex();
  const questions = useMemo(() => {
    const rows = availableQuestions(state.imports);
    if (!Object.keys(originals).length) return rows;
    return rows.map((q) => {
      const stem = originals[q.id]?.stem;
      return stem ? { ...q, stem } : q;
    });
  }, [state.imports, originals]);
  const router = useRouter();

  function start(ids: string[], topicId?: string) {
    const id = createId();
    change((s) => beginRun(s, id, ids, topicId));
    if (topicId) noteActivity("topics", topicId);
    router.push("/practice?run=" + id);
  }
  function answer(questionId: string, values: string[], runId?: string) {
    const id = createId();
    change((s) => recordAnswer(s, questionId, values, id, new Date().toISOString(), runId));
    router.push(reviewHref(id));
  }
  return { ...state, ready, catalog, questions, warning, change, learn, start, answer };
}

const Context = createContext<ReturnType<typeof useStudyService> | null>(null);
export function StudyProvider({ children }: { children: ReactNode }) {
  const service = useStudyService(browserRepository);
  return <Context.Provider value={service}>{children}</Context.Provider>;
}
export function useStudy() {
  const context = useContext(Context);
  if (!context) throw new Error("缺少学习数据服务");
  return context;
}
