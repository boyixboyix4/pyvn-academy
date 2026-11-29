import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import type { BackupSyncController } from '../hooks/useBackupSync';
import type { RestoreMode } from '../utils/backupManager';
import {
  getSwPrecacheState,
  isOfflinePackReady,
  refreshOfflinePack,
  subscribeSwPrecache,
  type SwPrecacheState,
} from '../utils/serviceWorker';

export interface BackupSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  backup: BackupSyncController;
}

type BackupTab = 'json' | 'local_file' | 'github_gist';

export function BackupSyncModal({
  isOpen,
  onClose,
  backup,
}: BackupSyncModalProps) {
  const [activeTab, setActiveTab] = useState<BackupTab>('json');
  const [restoreMode, setRestoreMode] = useState<RestoreMode>('merge');
  const [pastedJson, setPastedJson] = useState('');
  const [pendingOverwriteJson, setPendingOverwriteJson] = useState<
    string | null
  >(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    messageVi: string;
  } | null>(null);
  const [showPat, setShowPat] = useState(false);
  const [patDraft, setPatDraft] = useState(backup.githubPat);
  const [cacheState, setCacheState] = useState<SwPrecacheState>(() =>
    getSwPrecacheState(),
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return subscribeSwPrecache(setCacheState);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setPatDraft(backup.githubPat);
    setFeedback(null);
    setPendingOverwriteJson(null);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [backup.githubPat, isOpen, onClose]);

  if (!isOpen) return null;

  const offlineReady = isOfflinePackReady(cacheState);
  const cachePercent =
    cacheState.total > 0
      ? Math.min(100, Math.round((cacheState.loaded / cacheState.total) * 100))
      : 0;

  const executeImport = async (rawText: string, mode: RestoreMode) => {
    setFeedback(null);
    try {
      const summary = await backup.importManualJson(rawText, mode);
      setFeedback({
        ok: true,
        messageVi:
          mode === 'overwrite'
            ? `Đã ghi đè hoàn toàn: khôi phục ${summary.totalLessonsAfter} bài học và ${summary.restoredIdbfsCount} tệp IDBFS.`
            : `Gộp thông minh thành công: xử lý ${summary.importedLessonsCount} bài (+${summary.newlyPassedCount} bài đạt mới, ${summary.restoredIdbfsCount} tệp IDBFS).`,
      });
      setPendingOverwriteJson(null);
      setPastedJson('');
    } catch (err) {
      setFeedback({
        ok: false,
        messageVi:
          err instanceof Error
            ? err.message
            : 'Không thể nhập tệp sao lưu JSON.',
      });
    }
  };

  const handleImportRequest = (rawText: string) => {
    if (!rawText.trim()) {
      setFeedback({
        ok: false,
        messageVi: 'Vui lòng chọn tệp .json hoặc dán nội dung sao lưu.',
      });
      return;
    }
    if (restoreMode === 'overwrite') {
      setPendingOverwriteJson(rawText);
      return;
    }
    void executeImport(rawText, 'merge');
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    event.target.value = '';
    handleImportRequest(text);
  };

  return (
    <div
      data-testid="backup-sync-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Sao lưu và Đồng bộ Đa lớp"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Sao lưu &amp; Đồng bộ Đa lớp (Không cần máy chủ)
            </h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Bảo vệ tiến độ 76 bài học, mã nguồn cá nhân và tệp IDBFS của bạn
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng hộp thoại Sao lưu & Đồng bộ"
            onClick={onClose}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Phương thức sao lưu và đồng bộ"
          className="flex border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'json'}
            data-testid="backup-tab-json"
            onClick={() => setActiveTab('json')}
            className={`relative px-3 py-2.5 font-semibold transition ${
              activeTab === 'json'
                ? 'text-[var(--accent-primary)] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Xuất / Nhập JSON
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'local_file'}
            data-testid="backup-tab-local"
            onClick={() => setActiveTab('local_file')}
            className={`relative px-3 py-2.5 font-semibold transition ${
              activeTab === 'local_file'
                ? 'text-[var(--accent-primary)] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Tệp tự lưu (Máy tính)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'github_gist'}
            data-testid="backup-tab-gist"
            onClick={() => setActiveTab('github_gist')}
            className={`relative px-3 py-2.5 font-semibold transition ${
              activeTab === 'github_gist'
                ? 'text-[var(--accent-primary)] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            GitHub Gist Sync
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
          {/* Compact 100% Offline Pack Status Bar */}
          <div
            data-testid="backup-offline-pack-card"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  offlineReady
                    ? 'bg-[var(--accent-success)]'
                    : cacheState.phase === 'error'
                      ? 'bg-[var(--accent-danger)]'
                      : 'bg-[var(--accent-amber)]'
                }`}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    data-testid="backup-offline-status-text"
                    className="font-semibold text-[var(--text-primary)]"
                  >
                    {offlineReady
                      ? 'Gói học Offline: Sẵn sàng 100%'
                      : cacheState.phase === 'caching'
                        ? `Gói học Offline: Đang tải ${cachePercent}%`
                        : cacheState.phase === 'error'
                          ? `Gói học Offline: Chưa đủ (${cachePercent}%)`
                          : cacheState.phase === 'unsupported'
                            ? 'Gói học Offline: Không hỗ trợ'
                            : 'Gói học Offline: Đang kiểm tra...'}
                  </span>
                  {!backup.isOnline && (
                    <span
                      data-testid="backup-offline-badge"
                      className="rounded bg-[var(--accent-amber-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-amber)]"
                    >
                      Offline
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {typeof cacheState.appTotal === 'number' &&
                  cacheState.appTotal > 0
                    ? `${cacheState.appLoaded ?? 0}/${cacheState.appTotal} tài nguyên (M1..M11 & Tiến hóa) • ${cacheState.pyodideLoaded ?? 0}/${cacheState.pyodideTotal ?? 5} lõi Python 3.14`
                    : 'Đảm bảo mở được 76/76 bài, mục Tiến hóa và chạy Python khi mất mạng.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              data-testid="backup-refresh-offline-btn"
              disabled={cacheState.phase === 'caching'}
              onClick={() => void refreshOfflinePack()}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-50"
            >
              {cacheState.phase === 'caching'
                ? `Đang kiểm tra (${cachePercent}%)...`
                : 'Kiểm tra / Tải lại gói Offline'}
            </button>
          </div>

          {(backup.syncErrorVi || feedback || backup.statusNoticeVi) && (
            <div
              data-testid="backup-feedback-banner"
              className={`rounded-xl border px-3 py-2.5 leading-relaxed ${
                backup.syncErrorVi || (feedback && !feedback.ok)
                  ? 'border-[var(--accent-danger)]/45 bg-[var(--accent-danger-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)] text-[var(--text-primary)]'
              }`}
            >
              {backup.syncErrorVi ?? feedback?.messageVi ?? backup.statusNoticeVi}
            </div>
          )}

          {activeTab === 'json' && (
            <div className="space-y-4">
              {/* Export Card */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Xuất toàn bộ bản sao lưu (.json)
                    </h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Gồm tiến độ 76 bài, mã nguồn đã chỉnh sửa, tệp IDBFS và
                      tùy chọn Sáng/Tối (không bao gồm GitHub Token).
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="backup-export-json-btn"
                    onClick={() => void backup.exportManualJson()}
                    className="rounded-lg bg-[var(--accent-primary-solid)] px-3.5 py-2 font-semibold text-white transition hover:opacity-90"
                  >
                    Xuất bản sao lưu (.json)
                  </button>
                </div>
              </div>

              {/* Import Card */}
              <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Khôi phục từ tệp (.json)
                </h3>

                <div className="grid gap-2 sm:grid-cols-2">
                  <label
                    className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 transition ${
                      restoreMode === 'merge'
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="restore-mode"
                      checked={restoreMode === 'merge'}
                      onChange={() => {
                        setRestoreMode('merge');
                        setPendingOverwriteJson(null);
                      }}
                      className="mt-0.5 accent-[var(--accent-primary-solid)]"
                    />
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">
                        Gộp thông minh (Mặc định)
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        Giữ bài đã Pass ở cả 2 bên, ưu tiên mã nguồn mới hơn.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 transition ${
                      restoreMode === 'overwrite'
                        ? 'border-[var(--accent-danger)] bg-[var(--accent-danger-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="restore-mode"
                      checked={restoreMode === 'overwrite'}
                      onChange={() => setRestoreMode('overwrite')}
                      className="mt-0.5 accent-[var(--accent-danger-solid)]"
                    />
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">
                        Ghi đè toàn bộ
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        Khôi phục nguyên trạng đúng theo tệp JSON đã chọn.
                      </p>
                    </div>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    data-testid="backup-import-file-input"
                    onChange={(e) => void handleFileChange(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    data-testid="backup-import-json-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-primary)]"
                  >
                    Chọn tệp .json từ máy...
                  </button>
                </div>

                <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                  <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                    Hoặc dán trực tiếp nội dung JSON sao lưu vào đây:
                  </label>
                  <textarea
                    data-testid="backup-paste-json-textarea"
                    rows={3}
                    value={pastedJson}
                    onChange={(e) => setPastedJson(e.target.value)}
                    placeholder='{"schemaVersion": 1, "progress": {...}}'
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 font-mono text-[11px] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  <button
                    type="button"
                    data-testid="backup-apply-pasted-btn"
                    disabled={!pastedJson.trim()}
                    onClick={() => handleImportRequest(pastedJson)}
                    className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-primary)] disabled:opacity-40"
                  >
                    Khôi phục từ JSON đã dán
                  </button>
                </div>

                {pendingOverwriteJson !== null && (
                  <div
                    data-testid="backup-overwrite-confirm"
                    className="space-y-2 rounded-lg border border-[var(--accent-danger)]/50 bg-[var(--accent-danger-soft)] p-3"
                  >
                    <p className="font-semibold text-[var(--accent-danger)]">
                      Xác nhận ghi đè toàn bộ?
                    </p>
                    <p className="text-[11px] text-[var(--text-primary)]">
                      Toàn bộ tiến độ và mã nguồn hiện tại trên máy này sẽ bị
                      thay thế hoàn toàn bằng nội dung từ tệp sao lưu.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="backup-confirm-overwrite-btn"
                        onClick={() =>
                          void executeImport(pendingOverwriteJson, 'overwrite')
                        }
                        className="rounded-md bg-[var(--accent-danger-solid)] px-3 py-1 font-semibold text-white"
                      >
                        Xác nhận ghi đè
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingOverwriteJson(null)}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-[var(--text-secondary)]"
                      >
                        Hủy bỏ
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'local_file' && (
            <div className="space-y-4">
              {/* Layer 1: File System Access API */}
              <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Lớp 1 — Tự động lưu vào 1 tệp cố định trên máy
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                      Chọn 1 tệp <code>pyvn-academy-backup.json</code> (có thể
                      đặt trong Google Drive / OneDrive). Hệ thống tự ghi đè
                      ngầm sau 2 giây mỗi khi bạn Pass bài hoặc lưu tệp IDBFS.
                    </p>
                  </div>
                  {backup.lastLocalSaveTime && (
                    <span className="rounded-full bg-[var(--accent-success-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-success)]">
                      Đã tự lưu lúc {backup.lastLocalSaveTime}
                    </span>
                  )}
                </div>

                {!backup.fsSupported ? (
                  <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-[11px] text-[var(--text-secondary)]">
                    Trình duyệt hoặc thiết bị hiện tại (Safari / Điện thoại)
                    chưa hỗ trợ <code>File System Access API</code>. Hãy dùng
                    tùy chọn <strong>Tự tải theo mốc</strong> bên dưới hoặc{' '}
                    <strong>GitHub Gist Sync</strong>.
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="backup-link-file-btn"
                      onClick={() => void backup.linkLocalFile()}
                      className="rounded-lg bg-[var(--accent-primary-solid)] px-3.5 py-1.5 font-semibold text-white transition hover:opacity-90"
                    >
                      {backup.linkedFileName
                        ? `Đổi tệp (${backup.linkedFileName})`
                        : 'Chọn tệp sao lưu cố định...'}
                    </button>

                    {backup.localFileState === 'needs-permission' && (
                      <button
                        type="button"
                        data-testid="backup-regrant-btn"
                        onClick={() => void backup.regrantLocalFilePermission()}
                        className="rounded-lg border border-[var(--accent-colab)] bg-[var(--accent-colab-soft)] px-3 py-1.5 font-semibold text-[var(--accent-colab)]"
                      >
                        Cấp lại quyền tự lưu
                      </button>
                    )}

                    {backup.linkedFileName && (
                      <button
                        type="button"
                        onClick={() => void backup.unlinkLocalFile()}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        Hủy liên kết
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Fallback: Milestone Auto-Download */}
              <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                      Dự phòng: Tự tải JSON sau mỗi N bài Pass
                    </h4>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Kích hoạt tải ngay trong luồng bấm Chấm bài để không bị
                      trình duyệt chặn pop-up (rất hữu ích trên điện thoại).
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    aria-label="Bật tự tải JSON theo mốc bài Pass"
                    data-testid="backup-milestone-toggle"
                    checked={backup.settings.milestoneAutoDownloadEnabled}
                    onChange={(e) =>
                      backup.updateSettings((prev) => ({
                        ...prev,
                        milestoneAutoDownloadEnabled: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[var(--accent-primary-solid)]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    Chu kỳ tự tải:
                  </span>
                  {([3, 5, 10] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() =>
                        backup.updateSettings((prev) => ({
                          ...prev,
                          milestoneInterval: n,
                        }))
                      }
                      className={`rounded-md border px-2.5 py-1 font-mono text-xs transition ${
                        backup.settings.milestoneInterval === n
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {n} bài
                    </button>
                  ))}
                  <span className="ml-auto font-mono text-[11px] text-[var(--text-muted)]">
                    Đếm hiện tại: {backup.passedSinceMilestone}/
                    {backup.settings.milestoneInterval}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'github_gist' && (
            <div className="space-y-4">
              {!backup.isOnline && (
                <div
                  data-testid="gist-offline-notice"
                  className="rounded-xl border border-[var(--accent-amber)]/45 bg-[var(--accent-amber-soft)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--text-primary)]"
                >
                  Đang ngoại tuyến (<strong>Offline</strong>) — GitHub Gist Sync
                  tạm hoãn để không ảnh hưởng việc học. Mọi thay đổi sẽ tự động
                  đồng bộ bù ngay khi có mạng trở lại.
                </div>
              )}
              <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Lớp 2 — Đồng bộ đa thiết bị qua GitHub Secret Gist
                    </h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Token chỉ lưu riêng trên máy này (localStorage), KHÔNG BAO
                      GIỜ xuất ra tệp sao lưu hay gửi lên Gist.
                    </p>
                  </div>
                  {backup.lastGistSyncTime && (
                    <span className="rounded-full bg-[var(--accent-success-soft)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent-success)]">
                      Gist lúc {backup.lastGistSyncTime}
                    </span>
                  )}
                </div>

                {/* 3-line guide */}
                <ol className="list-decimal space-y-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 pl-7 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  <li>
                    Mở GitHub → <strong>Settings → Developer settings → Personal access tokens (classic)</strong>.
                  </li>
                  <li>
                    Chọn <strong>Generate new token</strong> và chỉ tích duy nhất quyền{' '}
                    <code className="text-[var(--accent-colab)]">gist</code>.
                  </li>
                  <li>
                    Dán token vào ô dưới rồi bấm <strong>Tạo Secret Gist mới</strong> (hoặc dán Gist ID có sẵn từ máy khác).
                  </li>
                </ol>

                <div className="space-y-2">
                  <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                    GitHub Personal Access Token (chỉ lưu cục bộ):
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type={showPat ? 'text' : 'password'}
                      data-testid="backup-pat-input"
                      value={patDraft}
                      onChange={(e) => {
                        setPatDraft(e.target.value);
                        backup.updateGitHubPat(e.target.value);
                      }}
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                      className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPat((p) => !p)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)]"
                    >
                      {showPat ? 'Ẩn' : 'Hiện'}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
                    Secret Gist ID:
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      data-testid="backup-gist-id-input"
                      value={backup.settings.gistId}
                      onChange={(e) =>
                        backup.updateSettings((prev) => ({
                          ...prev,
                          gistId: e.target.value,
                        }))
                      }
                      placeholder="Dán Gist ID có sẵn hoặc bấm Tạo mới..."
                      className="min-w-[200px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    <button
                      type="button"
                      data-testid="backup-create-gist-btn"
                      disabled={backup.isSyncingGist || !patDraft.trim()}
                      onClick={() => void backup.createNewSecretGist()}
                      className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-colab)] disabled:opacity-40"
                    >
                      Tạo Secret Gist mới
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 pt-1 text-xs text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={backup.settings.gistAutoSyncEnabled}
                    onChange={(e) =>
                      backup.updateSettings((prev) => ({
                        ...prev,
                        gistAutoSyncEnabled: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[var(--accent-primary-solid)]"
                  />
                  <span>
                    Tự động đẩy lên Secret Gist (sau 3 giây) mỗi khi Pass bài mới
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    data-testid="backup-push-gist-btn"
                    disabled={
                      backup.isSyncingGist ||
                      !patDraft.trim() ||
                      !backup.settings.gistId.trim()
                    }
                    onClick={() => void backup.pushGistNow()}
                    className="rounded-lg bg-[var(--accent-primary-solid)] px-3.5 py-1.5 font-semibold text-white transition hover:opacity-90 disabled:opacity-40"
                  >
                    {backup.isSyncingGist ? 'Đang đồng bộ...' : 'Đẩy lên ngay'}
                  </button>
                  <button
                    type="button"
                    data-testid="backup-pull-gist-btn"
                    disabled={
                      backup.isSyncingGist || !backup.settings.gistId.trim()
                    }
                    onClick={() => void backup.pullAndMergeFromGist()}
                    className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-1.5 font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-success)] disabled:opacity-40"
                  >
                    Kéo về &amp; Gộp thông minh
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
