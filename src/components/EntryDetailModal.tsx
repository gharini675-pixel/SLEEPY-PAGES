import React, { useState } from 'react';
import { JournalEntry } from '../types';
import { MOOD_OPTIONS } from '../data/initialData';

interface EntryDetailModalProps {
  entry: JournalEntry | null;
  onClose: () => void;
  onEdit: (entry: JournalEntry) => void;
  onDelete: (entryId: string) => void;
}

export const EntryDetailModal: React.FC<EntryDetailModalProps> = ({
  entry,
  onClose,
  onEdit,
  onDelete,
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!entry) return null;

  const moodOption = MOOD_OPTIONS.find(
    (m) => m.label.toLowerCase() === entry.mood?.toLowerCase()
  );

  return (
    <div
      id="entry-detail-backdrop"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 md:p-6 overflow-y-auto animate-[fadeIn_0.2s_ease-out]"
      onClick={onClose}
    >
      <div
        id="entry-detail-modal"
        className="bg-surface dark:bg-surface-container-high text-on-surface rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl relative flex flex-col gap-5 border border-surface-variant/40 my-auto max-h-[90vh] overflow-y-auto animate-[scaleUp_0.2s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with close, edit, and delete */}
        <div className="flex justify-between items-center border-b border-surface-variant/40 pb-4">
          <div className="flex items-center gap-2 text-on-surface-variant">
            <span className="material-symbols-outlined text-[20px]">nights_stay</span>
            <span className="font-label-md text-sm font-semibold">{entry.displayDate}</span>
            {entry.displayTime && (
              <span className="text-xs text-outline opacity-80">· {entry.displayTime}</span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              id="btn-edit-entry-detail"
              onClick={() => onEdit(entry)}
              title="Edit Page"
              className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1 text-xs"
            >
              <span className="material-symbols-outlined text-[18px]">edit</span>
              <span className="hidden sm:inline">Edit</span>
            </button>
            <button
              id="btn-delete-entry-detail"
              onClick={() => setShowDeleteConfirm(true)}
              title="Delete Page"
              className="p-2 rounded-full hover:bg-error-container/30 text-on-surface-variant hover:text-error transition-colors flex items-center gap-1 text-xs"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
              <span className="hidden sm:inline">Delete</span>
            </button>
            <button
              id="btn-close-entry-detail"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant transition-colors ml-1"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>
        </div>

        {/* Mood & Tags */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {entry.mood && (
              <div
                className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                  moodOption ? moodOption.bgClass : 'bg-primary-container/30 text-on-primary-container'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {moodOption?.icon || 'spa'}
                </span>
                <span>{entry.mood}</span>
              </div>
            )}
          </div>

          {entry.tags && entry.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {entry.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full text-[11px] bg-surface-container text-on-surface-variant"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Title */}
        {entry.title && (
          <h2 className="font-headline-lg text-2xl md:text-3xl text-on-surface font-semibold leading-tight">
            {entry.title}
          </h2>
        )}

        {/* Reflection Box if available */}
        {entry.reflectionPrompt && (
          <div className="bg-surface-container-low dark:bg-surface-container-lowest/50 p-4 rounded-2xl border-l-3 border-primary flex flex-col gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-primary dark:text-primary-fixed">
              Reflection
            </span>
            <p className="font-headline-md text-sm md:text-base italic text-on-surface opacity-90">
              "{entry.reflectionPrompt}"
            </p>
            {entry.reflectionAnswer && (
              <p className="font-body-md text-sm text-on-surface-variant mt-1">
                {entry.reflectionAnswer}
              </p>
            )}
          </div>
        )}

        {/* Main Content */}
        <div className="font-body-lg text-base md:text-lg text-on-surface whitespace-pre-wrap leading-relaxed py-2">
          {entry.content}
        </div>

        {/* Decorative watermark icon */}
        {entry.decorativeIcon && (
          <div className="flex justify-end pt-2 opacity-15 pointer-events-none select-none">
            <span className="material-symbols-outlined text-6xl text-primary">
              {entry.decorativeIcon}
            </span>
          </div>
        )}

        {/* Delete Confirmation Alert */}
        {showDeleteConfirm && (
          <div
            id="delete-confirm-dialog"
            className="mt-4 p-4 rounded-2xl bg-error-container/30 border border-error/30 flex flex-col gap-3 animate-[fadeIn_0.15s_ease-out]"
          >
            <div className="flex items-center gap-2 text-error font-medium text-sm">
              <span className="material-symbols-outlined text-[20px]">warning</span>
              <span>Are you sure you want to let go of this page?</span>
            </div>
            <p className="text-xs text-on-surface-variant">
              This reflection will be permanently removed and your statistics will update.
            </p>
            <div className="flex gap-2 justify-end mt-1">
              <button
                id="btn-cancel-delete"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-1.5 rounded-full text-xs bg-surface hover:bg-surface-container text-on-surface transition-colors"
              >
                Keep Page
              </button>
              <button
                id="btn-confirm-delete"
                onClick={() => {
                  onDelete(entry.id);
                  onClose();
                }}
                className="px-4 py-1.5 rounded-full text-xs bg-error text-on-error font-semibold hover:bg-error/90 transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
