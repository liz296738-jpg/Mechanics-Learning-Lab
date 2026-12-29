"use client";

import { useRef, useState } from "react";
import { Download, FileInput } from "lucide-react";
import { storageKey } from "@/data/browser";
import { exportProgress, previewProgress, transferLimit } from "@/data/transfer";
import { useStudy } from "./provider";

export function TransferProgress() {
  const { warning } = useStudy();
  const chooser = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ReturnType<typeof previewProgress> | null>(null);
  const [message, setMessage] = useState("");
  const [reading, setReading] = useState(false);

  function download() {
    try {
      const raw = exportProgress(window.localStorage);
      const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "mechanics-progress-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setMessage("请保存下载的 JSON 文件，在新网址的「学习记录」中选择该文件。");
    } catch {
      setMessage("无法导出。请检查浏览器存储权限、记录完整性和文件大小。");
    }
  }

  async function inspect(file: File) {
    setPreview(null);
    setMessage("");
    if (file.size > transferLimit) {
      setMessage("文件过大，请选择 5 MB 以内的迁移文件。");
      return;
    }
    setReading(true);
    try {
      const raw = await file.text();
      setPreview(previewProgress(window.localStorage, raw));
    } catch {
      setMessage("无法读取文件或记录不兼容。请使用本站导出的 JSON 文件，本机记录未改动。");
    } finally {
      setReading(false);
    }
  }

  function confirm() {
    if (!preview) return;
    setPreview(null);
    try {
      preview.apply();
    } catch {
      setMessage("未能合并。请检查可用空间、存储权限，关闭其他学习标签页后重新选择文件。");
      return;
    }
    setMessage("已合并学习记录。");
    // 同一个窗口写入本地存储不会触发原生 storage 事件。
    window.dispatchEvent(new StorageEvent("storage", { key: storageKey }));
  }

  return (
    <details className="panel item mt-5">
      <summary className="font-semibold">迁移学习记录</summary>
      <p className="muted text-sm mt-3">
        更换网址或设备时，在原网址导出文件，再到新网址导入。文件包含课程进度、公开练习的作答选项和自评、错题、收藏及公式背诵进度。主观题原文和本机导入的题库不随文件迁移。
      </p>
      <p className="muted text-sm mt-2">
        文件仅在浏览器内处理，无需上传。请妥善保管，仅导入自己的文件。
      </p>
      <div className="actions mt-4">
        <button className="btn secondary" disabled={!!warning || reading} onClick={download}>
          <Download size={16} /> 导出学习记录
        </button>
        <input
          hidden
          type="file"
          ref={chooser}
          aria-label="迁移文件"
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void inspect(file);
          }}
        />
        <button
          className="btn secondary"
          disabled={!!warning || reading}
          onClick={() => chooser.current?.click()}
        >
          <FileInput size={16} /> 选择迁移文件
        </button>
      </div>
      {preview && (
        <div className="notice mt-4">
          <p>
            将新增 {preview.added} 次作答、{preview.ratings} 张公式卡自评。合并后已学 {preview.completed}{" "}
            个知识点，收藏 {preview.favorites} 道题。
          </p>
          <p className="mt-2">
            重复作答记录仅保留一份。自评、掌握状态及进行中的练习有冲突时保留本机内容。
          </p>
          <div className="actions mt-3">
            <button className="btn" disabled={!!warning} onClick={confirm}>
              确认合并
            </button>
            <button
              className="btn secondary"
              onClick={() => {
                setPreview(null);
                setMessage("");
              }}
            >
              取消
            </button>
          </div>
        </div>
      )}
      <div role="status" className="text-sm mt-3">
        {reading ? "正在检查文件…" : message}
      </div>
    </details>
  );
}
