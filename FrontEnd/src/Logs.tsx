import { useEffect, useState } from "react";

interface LogEntry {
  key: string;
  lastModified: string;
  size: string;
}

export default function LogsTab({ username }: { username: string }) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [selected, setSelected] = useState<LogEntry | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingContent, setLoadingContent] = useState(false);

  useEffect(() => {
    fetch(`http://localhost:8080/api/logs?prefix=${username}/`)
      .then((r) => r.json())
      .then((data) => {
        setLogs(data);
        setLoadingList(false);
      })
      .catch(() => setLoadingList(false));
  }, [username]);

  function selectLog(log: LogEntry) {
    setSelected(log);
    setContent(null);
    if (parseInt(log.size) === 0) return;
    setLoadingContent(true);
    fetch(
      `http://localhost:8080/api/logs/content?key=${encodeURIComponent(log.key)}`,
    )
      .then((r) => r.text())
      .then((text) => {
        setContent(text);
        setLoadingContent(false);
      })
      .catch(() => setLoadingContent(false));
  }

  const commandId = (key: string) =>
    key.split("/").pop()?.replace("_output.txt", "") ?? key;

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-[11px] text-(--color-text-muted) uppercase tracking-widest m-0">
        Execution Logs
      </p>

      {loadingList && (
        <p className="font-mono text-[12px] text-(--color-text-muted)">
          loading…
        </p>
      )}

      {!loadingList && logs.length === 0 && (
        <p className="font-mono text-[12px] text-(--color-text-muted)">
          no logs found
        </p>
      )}

      {/* Log list */}
      <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
        {logs.map((log) => {
          const isEmpty = parseInt(log.size) === 0;
          const isActive = selected?.key === log.key;
          return (
            <button
              key={log.key}
              onClick={() => selectLog(log)}
              className={`font-mono flex items-center justify-between w-full px-3 py-2 text-left rounded-lg border transition text-[12px] ${
                isActive
                  ? "bg-(--color-primary-light) border-(--color-border-accent) text-(--color-primary)"
                  : "bg-(--color-bg-muted) border-(--color-border) text-(--color-text-main) hover:border-(--color-border-accent)"
              }`}
            >
              <span className="truncate">
                {commandId(log.key).substring(0, 20)}…
              </span>
              <span className="flex items-center gap-2 shrink-0 ml-2">
                <span className="text-(--color-text-muted)">
                  {formatDate(log.lastModified)}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] ${
                    isEmpty
                      ? "bg-(--color-bg-main) text-(--color-text-muted) border border-(--color-border)"
                      : "bg-(--color-primary-light) text-(--color-primary)"
                  }`}
                >
                  {isEmpty ? "empty" : `${log.size}B`}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Content pane */}
      {selected && (
        <div className="flex flex-col gap-1.5">
          <label className="font-mono text-[11px] text-(--color-text-muted) uppercase tracking-widest">
            Output
          </label>
          <div className="font-mono w-full h-40 p-3 rounded-lg text-[12px] leading-relaxed overflow-y-auto bg-[#050810] border border-[rgba(0,212,255,0.1)] text-[#00d4ff]">
            {parseInt(selected.size) === 0 && (
              <span className="text-(--color-text-muted)">empty output</span>
            )}
            {loadingContent && (
              <span className="text-(--color-text-muted)">loading…</span>
            )}
            {content && (
              <pre className="whitespace-pre-wrap break-all m-0">{content}</pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
