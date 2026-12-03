import { useState } from "react";
import { Check, Pencil, Trash2, X } from "lucide-react";
import type { WatchLogEntry } from "../hooks/useChecklist";
import StarRating from "./StarRating";

type EntryUpdate = { watched_at: string; rating: number | null; comment: string | null };

type WatchHistoryModalProps = {
  name: string;
  entries: WatchLogEntry[];
  onDelete: (logId: string) => void;
  onUpdateEntry: (logId: string, entry: EntryUpdate) => void;
  onClose: () => void;
};

function WatchHistoryModal({
  name,
  entries,
  onDelete,
  onUpdateEntry,
  onClose,
}: WatchHistoryModalProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editRating, setEditRating] = useState(0);
  const [editComment, setEditComment] = useState("");

  function startEdit(entry: WatchLogEntry) {
    setEditingId(entry.id);
    setEditDate(entry.watched_at.slice(0, 10));
    setEditRating(entry.rating ?? 0);
    setEditComment(entry.comment ?? "");
  }

  function saveEdit(logId: string) {
    if (editDate) {
      onUpdateEntry(logId, {
        watched_at: editDate,
        rating: editRating > 0 ? editRating : null,
        comment: editComment.trim() === "" ? null : editComment.trim(),
      });
    }
    setEditingId(null);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="flex min-h-[240px] max-h-[85vh] w-full max-w-sm flex-col overflow-hidden rounded-lg bg-(--bg) p-6 shadow-sm"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex shrink-0 items-center justify-between gap-2">
          <h2 className="text-lg">{name} 시청 기록</h2>
          <button type="button" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-sm opacity-70">아직 기록이 없어요</p>
          </div>
        ) : (
          <ul className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="flex items-start justify-between gap-2 border-b border-(--border) pb-2 text-sm last:border-none"
              >
                {editingId === entry.id ? (
                  <div className="flex flex-1 flex-col gap-2">
                    <input
                      type="date"
                      value={editDate}
                      onChange={(event) => setEditDate(event.target.value)}
                      className="w-fit rounded border border-(--border) px-1.5 py-0.5 text-sm"
                    />
                    <StarRating value={editRating} onChange={setEditRating} size={14} />
                    <textarea
                      value={editComment}
                      onChange={(event) => setEditComment(event.target.value)}
                      rows={2}
                      placeholder="코멘트 (선택)"
                      className="w-full rounded border border-(--border) p-1.5 text-sm"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <p>{entry.watched_at.slice(0, 10)}</p>
                    {entry.rating != null && (
                      <StarRating value={entry.rating} size={12} readOnly />
                    )}
                    {entry.comment && <p className="opacity-70">{entry.comment}</p>}
                  </div>
                )}
                <div className="flex shrink-0 items-center gap-2">
                  {editingId === entry.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => saveEdit(entry.id)}
                        aria-label="기록 저장"
                      >
                        <Check size={14} className="text-(--accent)" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="수정 취소"
                      >
                        <X size={14} className="opacity-60" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(entry)}
                        aria-label="기록 수정"
                        className="opacity-60"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(entry.id)}
                        aria-label="기록 삭제"
                        className="opacity-60"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default WatchHistoryModal;
