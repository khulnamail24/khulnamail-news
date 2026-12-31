"use client";

import type { DragEvent, ReactNode } from "react";

export type EditorBoxId =
  | "publish"
  | "author"
  | "categories"
  | "featuredImage"
  | "tags"
  | "quote";

export type EditorColumnId = "left" | "right";

export const METABOX_DRAG_MIME = "application/x-km-metabox";

export const ALL_EDITOR_BOX_IDS: EditorBoxId[] = [
  "publish",
  "author",
  "categories",
  "featuredImage",
  "tags",
  "quote",
];

interface DraggableMetaboxProps {
  id: EditorBoxId;
  column: EditorColumnId;
  index: number;
  totalInColumn: number;
  title: string;
  headerExtra?: ReactNode;
  collapsed: boolean;
  isDragging: boolean;
  isDropTarget: boolean;
  onDragStart: (id: EditorBoxId) => void;
  onDragEnd: () => void;
  onDragOverBox: (column: EditorColumnId, index: number) => void;
  onDropOnBox: (
    sourceId: EditorBoxId,
    targetColumn: EditorColumnId,
    targetIndex: number
  ) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onSwapColumn: () => void;
  onToggleCollapse: () => void;
  labels: {
    dragHint: string;
    moveUp: string;
    moveDown: string;
    swapToOther: string;
    collapse: string;
    expand: string;
  };
  children: ReactNode;
}

function isEditorBoxId(value: string): value is EditorBoxId {
  return ALL_EDITOR_BOX_IDS.includes(value as EditorBoxId);
}

export function readDraggedBoxId(event: DragEvent): EditorBoxId | null {
  const raw = event.dataTransfer.getData(METABOX_DRAG_MIME);
  return isEditorBoxId(raw) ? raw : null;
}

export default function DraggableMetabox({
  id,
  column,
  index,
  totalInColumn,
  title,
  headerExtra,
  collapsed,
  isDragging,
  isDropTarget,
  onDragStart,
  onDragEnd,
  onDragOverBox,
  onDropOnBox,
  onMoveUp,
  onMoveDown,
  onSwapColumn,
  onToggleCollapse,
  labels,
  children,
}: DraggableMetaboxProps) {
  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes(METABOX_DRAG_MIME)) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
    onDragOverBox(column, index);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    const sourceId = readDraggedBoxId(event);
    if (!sourceId) return;
    event.preventDefault();
    event.stopPropagation();
    onDropOnBox(sourceId, column, index);
  }

  function handleHeaderDragStart(event: DragEvent<HTMLDivElement>) {
    event.dataTransfer.setData(METABOX_DRAG_MIME, id);
    event.dataTransfer.effectAllowed = "move";
    onDragStart(id);
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`border bg-white transition ${
        isDropTarget
          ? "border-[#c3c4c7] border-t-4 border-t-brand-green shadow-md"
          : "border-[#c3c4c7]"
      } ${isDragging ? "opacity-50" : "opacity-100"}`}
    >
      <div
        draggable
        onDragStart={handleHeaderDragStart}
        onDragEnd={onDragEnd}
        title={labels.dragHint}
        className={`flex cursor-move select-none items-center justify-between gap-2 bg-white px-3 py-2.5 transition hover:bg-[#f6f7f7] ${
          collapsed ? "" : "border-b border-[#c3c4c7]"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="shrink-0 text-[15px] leading-none text-slate-400"
          >
            ⋮⋮
          </span>
          <span className="truncate text-[14.5px] font-bold text-[#1d2327]">
            {title}
          </span>
          {headerExtra}
        </div>

        <div
          className="flex shrink-0 items-center gap-0.5"
          draggable={false}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            disabled={index === 0}
            title={labels.moveUp}
            aria-label={labels.moveUp}
            onClick={(e) => {
              e.stopPropagation();
              onMoveUp();
            }}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm text-[12px] font-bold text-[#50575e] transition hover:bg-slate-200/80 hover:text-brand-green disabled:cursor-not-allowed disabled:opacity-30"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={index === totalInColumn - 1}
            title={labels.moveDown}
            aria-label={labels.moveDown}
            onClick={(e) => {
              e.stopPropagation();
              onMoveDown();
            }}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm text-[12px] font-bold text-[#50575e] transition hover:bg-slate-200/80 hover:text-brand-green disabled:cursor-not-allowed disabled:opacity-30"
          >
            ↓
          </button>
          <button
            type="button"
            title={labels.swapToOther}
            aria-label={labels.swapToOther}
            onClick={(e) => {
              e.stopPropagation();
              onSwapColumn();
            }}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm text-[13px] font-bold text-[#50575e] transition hover:bg-slate-200/80 hover:text-[#2271b1]"
          >
            ⇄
          </button>
          <button
            type="button"
            title={collapsed ? labels.expand : labels.collapse}
            aria-label={collapsed ? labels.expand : labels.collapse}
            aria-expanded={!collapsed}
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapse();
            }}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm text-[11px] text-[#50575e] transition hover:bg-slate-200/80 hover:text-[#1d2327]"
          >
            {collapsed ? "▼" : "▲"}
          </button>
        </div>
      </div>

      {!collapsed && <div>{children}</div>}
    </div>
  );
}
