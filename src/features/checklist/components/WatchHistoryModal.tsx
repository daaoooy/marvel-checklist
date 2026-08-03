import { Trash2, X } from "lucide-react";
import type { WatchLogEntry } from "../hooks/useChecklist";
import StarRating from "./StarRating";

type WatchHistoryModalProps = {
  name: string;
  entries: WatchLogEntry[];
  onDelete: (logId: string) => void;
  onClose: () => void;
};

function WatchHistoryModal({
  name,
  entries,
  onDelete,
  onClose,
}: WatchHistoryModalProps) {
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
                <div className="flex flex-col gap-1">
                  <p>{entry.watched_at.slice(0, 10)}</p>
                  {entry.rating != null && (
                    <StarRating value={entry.rating} size={12} readOnly />
                  )}
                  {entry.comment && <p className="opacity-70">{entry.comment}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(entry.id)}
                  aria-label="기록 삭제"
                  className="opacity-60"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default WatchHistoryModal;
