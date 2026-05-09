"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const HIGHLIGHT_COLORS = [
  { label: "Yellow", value: "#ffff00" },
  { label: "Green", value: "#bbf7d0" },
  { label: "Blue", value: "#bfdbfe" },
  { label: "Pink", value: "#fbcfe8" },
  { label: "Orange", value: "#fed7aa" },
  { label: "No Highlight", value: "none" },
];

export default function NewNotePage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [saving, setSaving] = useState(false);
  const [activeFormats, setActiveFormats] = useState({});
  const [textColor, setTextColor] = useState("#000000");
  const [hlColor, setHlColor] = useState("#ffff00");

  const savedSelectionRef = useRef(null);
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetch("/api/subjects")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) setSubjects(d);
      });
  }, []);

  function isSelectionInsideEditor() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return false;

    const range = sel.getRangeAt(0);
    return editorRef.current?.contains(range.commonAncestorContainer);
  }

  function saveSelection() {
    const sel = window.getSelection();

    if (
      sel &&
      sel.rangeCount > 0 &&
      !sel.isCollapsed &&
      editorRef.current?.contains(sel.getRangeAt(0).commonAncestorContainer)
    ) {
      savedSelectionRef.current = sel.getRangeAt(0).cloneRange();
    }
  }

  function restoreSelection() {
    const sel = window.getSelection();

    if (savedSelectionRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedSelectionRef.current);
    }
  }

  function exec(cmd, value = null) {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    updateActiveFormats();
    saveSelection();
  }

  function applyTextColor(color) {
    restoreSelection();
    if (!isSelectionInsideEditor()) return;

    document.execCommand("foreColor", false, color);
    updateActiveFormats();
    saveSelection();
  }

  function applyHighlight(value) {
    restoreSelection();

    if (!isSelectionInsideEditor()) return;

    if (value === "none") {
      removeHighlight();
      return;
    }

    document.execCommand("hiliteColor", false, value);
    updateActiveFormats();
    saveSelection();
  }

  function removeHighlight() {
    restoreSelection();

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;

    const range = sel.getRangeAt(0);
    if (!editorRef.current?.contains(range.commonAncestorContainer)) return;

    const fragment = range.extractContents();

    function cleanHighlight(node) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        node.style.backgroundColor = "";
        node.style.removeProperty("background-color");
        node.removeAttribute("bgcolor");

        Array.from(node.childNodes).forEach(cleanHighlight);

        if (node.getAttribute("style") === "") {
          node.removeAttribute("style");
        }
      } else {
        Array.from(node.childNodes || []).forEach(cleanHighlight);
      }

      return node;
    }

    cleanHighlight(fragment);
    range.insertNode(fragment);

    sel.removeAllRanges();
    updateActiveFormats();
  }

  function updateActiveFormats() {
    setActiveFormats({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikeThrough: document.queryCommandState("strikeThrough"),
      justifyLeft: document.queryCommandState("justifyLeft"),
      justifyCenter: document.queryCommandState("justifyCenter"),
      justifyRight: document.queryCommandState("justifyRight"),
      insertUnorderedList: document.queryCommandState("insertUnorderedList"),
      insertOrderedList: document.queryCommandState("insertOrderedList"),
    });
  }

  function addTag(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();

      const t = tagInput.trim().replace(",", "");

      if (t && !tags.includes(t)) {
        setTags([...tags, t]);
      }

      setTagInput("");
    }
  }

  function handleImageUpload(e) {
    Array.from(e.target.files).forEach((file) => {
      const reader = new FileReader();

      reader.onload = (ev) => {
        editorRef.current?.focus();

        document.execCommand(
          "insertHTML",
          false,
          `<img src="${ev.target.result}" style="max-width:100%;max-height:300px;border-radius:8px;margin:4px 0;display:block;" />`
        );
      };

      reader.readAsDataURL(file);
    });
  }

  function handleDrop(e) {
    e.preventDefault();

    Array.from(e.dataTransfer.files)
      .filter((f) => f.type.startsWith("image/"))
      .forEach((file) => {
        const reader = new FileReader();

        reader.onload = (ev) => {
          document.execCommand(
            "insertHTML",
            false,
            `<img src="${ev.target.result}" style="max-width:100%;max-height:300px;border-radius:8px;margin:4px 0;display:block;" />`
          );
        };

        reader.readAsDataURL(file);
      });
  }

  async function handleSave() {
    if (!title.trim()) {
      alert("Please add a title!");
      return;
    }

    setSaving(true);

    const content = editorRef.current?.innerHTML || "";

    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        content,
        subject,
        tags: tags.join(", "),
      }),
    });

    if (res.ok) {
      const data = await res.json();
      router.push(`/notes/${data.id}`);
    } else {
      alert("Failed to save note.");
      setSaving(false);
    }
  }

  const TB = ({ label, cmd, value, active, title: tip }) => (
    <button
      onMouseDown={(e) => {
        e.preventDefault();
        exec(cmd, value);
      }}
      title={tip}
      style={{
        padding: "0.28rem 0.55rem",
        borderRadius: "5px",
        cursor: "pointer",
        fontSize: "0.82rem",
        fontFamily: "inherit",
        transition: "all 0.15s",
        border: active ? "1.5px solid #1a5c38" : "1px solid transparent",
        background: active ? "#e8f5ee" : "transparent",
        color: active ? "#1a5c38" : "#1a202c",
        fontWeight: cmd === "bold" ? 800 : 500,
        fontStyle: cmd === "italic" ? "italic" : "normal",
        textDecoration:
          cmd === "underline"
            ? "underline"
            : cmd === "strikeThrough"
            ? "line-through"
            : "none",
      }}
    >
      {label}
    </button>
  );

  const Div = () => (
    <div
      style={{
        width: "1px",
        background: "#e2e8f0",
        margin: "0 3px",
        alignSelf: "stretch",
      }}
    />
  );

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.7rem 2rem",
          background: "white",
          borderBottom: "1px solid #e2e8f0",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            onClick={() => router.push("/notes")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "1.1rem",
              color: "#64748b",
            }}
          >
            ✕
          </button>
          <span style={{ fontWeight: 700 }}>New Note</span>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            background: "#1a5c38",
            color: "white",
            border: "none",
            borderRadius: "8px",
            padding: "0.55rem 1.25rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {saving ? "Saving..." : "💾 Save Note"}
        </button>
      </div>

      <div style={{ maxWidth: "860px", margin: "0 auto", padding: "2rem 1.5rem" }}>
        <input
          placeholder="Note Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            width: "100%",
            fontSize: "1.7rem",
            fontWeight: 800,
            border: "none",
            borderBottom: "2px solid #1a5c38",
            outline: "none",
            background: "transparent",
            marginBottom: "1.25rem",
            padding: "0.25rem 0",
          }}
        />

        <div
          style={{
            display: "flex",
            gap: "1.5rem",
            marginBottom: "1.25rem",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span>📚</span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "6px",
                padding: "0.3rem 0.6rem",
                background: "white",
              }}
            >
              <option value="">Select a subject...</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flex: 1 }}>
            <span>🏷️</span>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              {tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    background: "#e8f5ee",
                    color: "#1a5c38",
                    borderRadius: "999px",
                    padding: "0.15rem 0.6rem",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                  }}
                >
                  {tag}{" "}
                  <span
                    onClick={() => setTags(tags.filter((t) => t !== tag))}
                    style={{ cursor: "pointer", fontWeight: 800 }}
                  >
                    ×
                  </span>
                </span>
              ))}

              <input
                placeholder="Add tag, press Enter..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={addTag}
                style={{
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: "0.85rem",
                  minWidth: "120px",
                }}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "2px",
            padding: "0.45rem 0.6rem",
            background: "white",
            borderRadius: "8px 8px 0 0",
            border: "1px solid #e2e8f0",
            borderBottom: "none",
            flexWrap: "wrap",
          }}
          onMouseUp={updateActiveFormats}
        >
          <select
            onChange={(e) => exec("formatBlock", e.target.value)}
            style={{ padding: "0.25rem 0.4rem" }}
          >
            <option value="p">Normal</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
          </select>

          <select
            defaultValue="3"
            onChange={(e) => exec("fontSize", e.target.value)}
            style={{ padding: "0.25rem 0.4rem" }}
          >
            <option value="2">Small</option>
            <option value="3">Normal</option>
            <option value="4">Large</option>
            <option value="5">Larger</option>
            <option value="6">Huge</option>
          </select>

          <Div />

          <TB label="B" cmd="bold" active={activeFormats.bold} title="Bold" />
          <TB label="I" cmd="italic" active={activeFormats.italic} title="Italic" />
          <TB label="U" cmd="underline" active={activeFormats.underline} title="Underline" />
          <TB label="S" cmd="strikeThrough" active={activeFormats.strikeThrough} title="Strikethrough" />

          <Div />

          <TB label="≡L" cmd="justifyLeft" active={activeFormats.justifyLeft} title="Left" />
          <TB label="≡C" cmd="justifyCenter" active={activeFormats.justifyCenter} title="Center" />
          <TB label="≡R" cmd="justifyRight" active={activeFormats.justifyRight} title="Right" />

          <Div />

          <TB label="• List" cmd="insertUnorderedList" active={activeFormats.insertUnorderedList} title="Bullet List" />
          <TB label="1. List" cmd="insertOrderedList" active={activeFormats.insertOrderedList} title="Numbered List" />

          <Div />

          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ fontWeight: 700 }}>A</span>
            <input
              type="color"
              value={textColor}
              onMouseDown={saveSelection}
              onChange={(e) => {
                setTextColor(e.target.value);
                applyTextColor(e.target.value);
              }}
              style={{ width: "28px", height: "28px", border: "none", cursor: "pointer" }}
            />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "5px",
              padding: "0.15rem 0.35rem",
              border: "1px solid #e2e8f0",
              borderRadius: "6px",
              background: "#f8fafc",
            }}
          >
            <span>🖍️</span>

            <select
              value={hlColor}
              onMouseDown={saveSelection}
              onChange={(e) => {
                setHlColor(e.target.value);
                applyHighlight(e.target.value);
              }}
              style={{
                border: "none",
                background: "transparent",
                outline: "none",
                cursor: "pointer",
                fontSize: "0.8rem",
              }}
            >
              {HIGHLIGHT_COLORS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            <span
              style={{
                width: "22px",
                height: "22px",
                borderRadius: "4px",
                border: "1px solid #cbd5e1",
                background: hlColor === "none" ? "white" : hlColor,
                display: "inline-block",
              }}
            />
          </div>

          <Div />

          <button
            onMouseDown={(e) => {
              e.preventDefault();
              fileInputRef.current?.click();
            }}
            style={{
              padding: "0.28rem 0.55rem",
              border: "1px solid transparent",
              background: "transparent",
              cursor: "pointer",
            }}
          >
            🖼️ Image
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            style={{ display: "none" }}
          />

          <Div />

          <button onMouseDown={(e) => { e.preventDefault(); exec("undo"); }}>
            ↩ Undo
          </button>
          <button onMouseDown={(e) => { e.preventDefault(); exec("redo"); }}>
            ↪ Redo
          </button>
        </div>

        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onKeyUp={() => {
            updateActiveFormats();
            saveSelection();
          }}
          onMouseUp={() => {
            updateActiveFormats();
            saveSelection();
          }}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          data-placeholder="Start typing your notes here..."
          style={{
            minHeight: "420px",
            maxHeight: "600px",
            overflowY: "auto",
            padding: "1.25rem",
            border: "1px solid #e2e8f0",
            borderRadius: "0 0 8px 8px",
            fontSize: "0.95rem",
            lineHeight: 1.8,
            background: "white",
            outline: "none",
          }}
        />

        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          style={{
            marginTop: "1rem",
            border: "2px dashed #e2e8f0",
            borderRadius: "10px",
            padding: "1rem",
            textAlign: "center",
            color: "#94a3b8",
            cursor: "pointer",
          }}
        >
          🖼️ Drag & drop images or click to browse
        </div>
      </div>

      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #94a3b8;
          pointer-events: none;
        }

        [contenteditable] img {
          max-width: 100%;
          max-height: 300px;
          border-radius: 8px;
          margin: 4px 0;
          display: block;
          object-fit: contain;
        }

        [contenteditable] h1 {
          font-size: 1.7rem;
          font-weight: 800;
          margin: 0.8rem 0 0.4rem;
        }

        [contenteditable] h2 {
          font-size: 1.3rem;
          font-weight: 700;
          margin: 0.7rem 0 0.35rem;
        }

        [contenteditable] h3 {
          font-size: 1.05rem;
          font-weight: 600;
          margin: 0.6rem 0 0.3rem;
        }

        [contenteditable] ul,
        [contenteditable] ol {
          padding-left: 1.5rem;
          margin: 0.4rem 0;
        }

        [contenteditable] li {
          margin-bottom: 0.2rem;
        }

        [contenteditable] p {
          margin: 0.3rem 0;
        }
      `}</style>
    </div>
  );
}