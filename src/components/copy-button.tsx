"use client";

import { useEffect, useState } from "react";

import { CheckIcon, CopyIcon } from "./icons";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
}

/** Кнопка копирования с состоянием «Скопировано» на 2 секунды. */
export function CopyButton({ value, label = "Копировать", className = "" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard может быть недоступен (http, старый браузер) — просто игнорируем.
    }
  }

  return (
    <button type="button" onClick={handleCopy} className={`btn ${className}`}>
      {copied ? <CheckIcon className="size-4 text-ok" /> : <CopyIcon className="size-4" />}
      {copied ? "Скопировано" : label}
    </button>
  );
}
