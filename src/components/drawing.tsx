"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { ZoomIn, ZoomOut, X } from "lucide-react";
import type { Question } from "@/modules/content";
import { questionDrawing, type DrawingData } from "@/modules/content/diagrams";
import { Figure } from "./figure";
import { useModal } from "./use-modal";

function Enlarged({
  children,
  label,
  close,
}: {
  children: ReactNode;
  label: string;
  close: () => void;
}) {
  const dialog = useModal();
  const [zoom, setZoom] = useState(1);
  return (
    <dialog
      className="drawing-dialog"
      ref={dialog}
      onCancel={close}
      aria-label={label}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="drawing-tools">
        <strong>{label}</strong>
        <button type="button" aria-label="缩小" disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.5)}>
          <ZoomOut size={19} />
        </button>
        <output>{zoom * 100}%</output>
        <button type="button" aria-label="放大" disabled={zoom >= 3} onClick={() => setZoom(zoom + 0.5)}>
          <ZoomIn size={19} />
        </button>
        <button type="button" aria-label="关闭大图" onClick={close}>
          <X size={20} />
        </button>
      </div>
      <div className="diagram drawing-scroll" tabIndex={0}>
        <div style={{ width: zoom * 100 + "%" }}>{children}</div>
      </div>
    </dialog>
  );
}

type Props = { label: "概念图" | "例题图" | "练习图" | "解答图" } & (
  { image: DrawingData; children?: never } | { image?: never; children: ReactNode }
);

export function Drawing({ label, image, children }: Props) {
  const [open, setOpen] = useState(false);
  const art = image ? (
    <Image src={image.src} alt={image.alt} width={image.width} height={image.height} unoptimized />
  ) : (
    children
  );
  const maxWidth = image ? Math.min(610, image.width * 1.78, (330 * image.width) / image.height) : 450;
  return (
    <figure className="drawing" data-drawing={label}>
      <button
        className="diagram drawing-sheet"
        aria-label={"放大查看" + label}
        type="button"
        onClick={() => setOpen(true)}
      >
        <span style={{ maxWidth }}>{art}</span>
        <ZoomIn className="drawing-zoom" size={17} aria-hidden="true" />
      </button>
      {open && (
        <Enlarged label={label} close={() => setOpen(false)}>
          {art}
        </Enlarged>
      )}
    </figure>
  );
}

export function QuestionDiagram({ question }: { question: Question }) {
  const drawing = questionDrawing(question);
  if (drawing) return <Drawing label="练习图" image={drawing} />;
  if (question.figure)
    return (
      <Drawing label="练习图">
        <Figure kind={question.figure} />
      </Drawing>
    );
  return null;
}
