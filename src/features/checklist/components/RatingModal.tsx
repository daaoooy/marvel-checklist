import { useState } from "react";
import { X } from "lucide-react";
import StarRating from "./StarRating";

type RatingModalProps = {
  name: string;
  onSave: (rating: number | null, comment: string | null) => void;
  onClose: () => void;
};

function RatingModal({ name, onSave, onClose }: RatingModalProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  function handleSave() {
    onSave(rating > 0 ? rating : null, comment.trim() === "" ? null : comment.trim());
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-lg bg-(--bg) p-6 shadow-md"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2 className="text-lg">{name}</h2>
          <button type="button" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>
        <p className="mb-4 border-b border-(--border) pb-4 text-sm opacity-70">
          어떠셨나요? 감상평을 남겨주세요. 감상평은 시청할 때마다 새롭게 남길 수 있어요.
        </p>

        <div className="mt-3 mb-4 flex flex-col gap-2">
          <p className="text-sm opacity-70">평점 (선택, 드래그하면 0.1 단위로 조절돼요)</p>
          <StarRating value={rating} onChange={setRating} />
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="mb-2 text-sm opacity-70">코멘트 (선택)</p>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={3}
            className="mb-4 w-full rounded border border-(--border) p-2 text-sm"
          />
        </div>

        <div className="flex justify-end gap-1.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded px-3 py-1.5 text-sm opacity-70"
          >
            건너뛰기
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded bg-(--accent) px-3 py-1.5 text-sm text-white"
          >
            저장
          </button>
        </div>
      </div>
    </div>
  );
}

export default RatingModal;
