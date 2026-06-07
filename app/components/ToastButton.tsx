"use client";

import { useRef, useState } from "react";

const VISIBLE_MS = 3000;
const TRANSITION_MS = 300;

type ToastPhase = "entering" | "visible" | "leaving" | "hidden";

export default function ToastButton() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [phase, setPhase] = useState<ToastPhase>("hidden");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clearTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  async function handleClick() {
    const res = await fetch("/api/toast-message");
    const data: { message: string } = await res.json();

    clearTimers();
    setToastMessage(data.message);
    setPhase("entering");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => setPhase("visible"));
    });

    timers.current.push(
      setTimeout(() => setPhase("leaving"), VISIBLE_MS),
      setTimeout(() => {
        setPhase("hidden");
        setToastMessage(null);
      }, VISIBLE_MS + TRANSITION_MS)
    );
  }

  return (
    <>
      <button
        onClick={handleClick}
        className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[158px]"
      >
        toast
      </button>

      {toastMessage && (
        <div
          className={`fixed top-6 right-6 rounded-full bg-black px-5 py-3 text-sm font-medium text-white shadow-lg transition-all duration-300 ease-out dark:bg-white dark:text-black ${
            phase === "visible"
              ? "translate-x-0 opacity-100"
              : "translate-x-full opacity-0"
          }`}
        >
          {toastMessage}
        </div>
      )}
    </>
  );
}
