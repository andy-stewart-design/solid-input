import { createSignal, createEffect, For, Show, type JSX } from "solid-js";

/* ─── Types ─── */

interface AutosizeInputProps {
  value: string;
  onInput: JSX.EventHandler<HTMLInputElement, InputEvent>;
  onKeyDown?: JSX.EventHandler<HTMLInputElement, KeyboardEvent>;
  class?: string;
  placeholder?: string;
  id?: string;
  "aria-label"?: string;
}

/* ─── Reusable AutosizeInput ─── */

function AutosizeInput(props: AutosizeInputProps) {
  let inputEl: HTMLInputElement | undefined;
  let mirrorEl: HTMLSpanElement | undefined;

  // Solid infers the signal dependency from props.value being read inside here —
  // no dependency array needed.
  createEffect(() => {
    if (!mirrorEl || !inputEl) return;
    const text = props.value || props.placeholder || "";
    mirrorEl.textContent = text;
    inputEl.style.width =
      Math.ceil(mirrorEl.getBoundingClientRect().width) + 1 + "px";
  });

  const mirrorStyle: JSX.CSSProperties = {
    "font-family": "inherit",
    "font-size": "inherit",
    "font-weight": "inherit",
    "letter-spacing": "inherit",
    padding: "0",
    border: "none",
  };

  return (
    <div class="autosize-input-wrapper">
      <span
        ref={mirrorEl}
        class="mirror"
        style={mirrorStyle}
        aria-hidden="true"
      />
      <input
        ref={inputEl}
        class={`autosize-input ${props.class ?? ""}`}
        value={props.value}
        placeholder={props.placeholder}
        onInput={props.onInput}
        onKeyDown={props.onKeyDown}
        id={props.id}
        aria-label={props["aria-label"]}
      />
    </div>
  );
}

/* ─── Tag input ─── */

function Tags() {
  const [tags, setTags] = createSignal<string[]>(["solid", "reactive"]);
  const [input, setInput] = createSignal("");

  const handleKeyDown: JSX.EventHandler<HTMLInputElement, KeyboardEvent> = (
    e,
  ) => {
    if ((e.key === "Enter" || e.key === ",") && input().trim()) {
      e.preventDefault();
      setTags((t) => [...t, input().trim()]);
      setInput("");
    } else if (e.key === "Backspace" && !input()) {
      setTags((t) => t.slice(0, -1));
    }
  };

  return (
    <div>
      <div
        class="tags-demo"
        onClick={() => document.getElementById("tag-input")?.focus()}
      >
        <For each={tags()}>
          {(tag, i) => (
            <span class="tag">
              {tag}
              <button
                class="tag-remove"
                onClick={() => setTags((t) => t.filter((_, j) => j !== i()))}
                aria-label={`Remove ${tag}`}
              >
                ×
              </button>
            </span>
          )}
        </For>
        <AutosizeInput
          id="tag-input"
          class="tag-input"
          value={input()}
          onInput={(e) => setInput(e.currentTarget.value)}
          onKeyDown={handleKeyDown}
          placeholder="add tag…"
        />
      </div>
      <div class="tags-hint">
        Press Enter or comma to add · Backspace to remove
      </div>
    </div>
  );
}

/* ─── Main app ─── */

export default function App() {
  const [name, setName] = createSignal("world");
  const [query, setQuery] = createSignal("");

  // Derived signals are plain functions in Solid — reading name() or query()
  // inside them makes them reactive automatically.
  const resultCount = (): number =>
    query().length > 0 ? Math.floor(query().length * 137 + 42) : 0;

  return (
    <>
      <div class="page">
        <div class="header">
          <h1>autosize input</h1>
          <p>width hugs content · no field-sizing · mirror technique</p>
        </div>

        <div class="demos">
          {/* 1 — Inline sentence editing */}
          <div class="demo-section">
            <div class="demo-label">01 — Inline sentence editing</div>
            <div class="inline-demo">
              <span>Hello,</span>
              <AutosizeInput
                class="inline-input"
                value={name()}
                onInput={(e) => setName(e.currentTarget.value)}
                placeholder="name"
                aria-label="name"
              />
              <span>— nice to meet you.</span>
            </div>
            <div class="width-badge">
              input width:{" "}
              <span>
                {name().length > 0 ? `~${name().length}ch` : "placeholder"}
              </span>
            </div>
          </div>

          {/* 2 — Tag input */}
          <div class="demo-section">
            <div class="demo-label">02 — Tag / token input</div>
            <Tags />
          </div>

          {/* 3 — Search pill */}
          <div class="demo-section">
            <div class="demo-label">03 — Expanding search bar</div>
            <div class="search-demo">
              <svg
                class="search-icon"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
              >
                <circle
                  cx="7"
                  cy="7"
                  r="5"
                  stroke="currentColor"
                  stroke-width="1.5"
                />
                <path
                  d="M11 11L14 14"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                />
              </svg>
              <AutosizeInput
                class="search-input"
                value={query()}
                onInput={(e) => setQuery(e.currentTarget.value)}
                placeholder="search anything…"
                aria-label="search"
              />
              <Show when={query()}>
                <span class="search-count">
                  {resultCount().toLocaleString()} results
                </span>
              </Show>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
