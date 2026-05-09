"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";

const HIGHLIGHT_COLORS = [
  { label: "Yellow", value: "#ffff00" },
  { label: "Green", value: "#bbf7d0" },
  { label: "Blue", value: "#bfdbfe" },
  { label: "Pink", value: "#fbcfe8" },
  { label: "Orange", value: "#fed7aa" },
  { label: "No Highlight", value: "none" },
];

export default function EditNotePage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [tags, setTags] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [saving, setSaving] = useState(false);
  const [hlColor, setHlColor] = useState("#ffff00");

  const editorRef = useRef(null);
  const savedSelectionRef = useRef(null);

  useEffect(() => {
    if (id) fetchNote();
    fetchSubjects();
  }, [id]);

  async function fetchNote() {
    const res = await fetch(`/api/notes/${id}`);
    const data = await res.json();

    setTitle(data.title);
    setSubject(data.subject || "");
    setTags(data.tags ? data.tags.split(",").map(t => t.trim()) : []);

    if (editorRef.current) {
      editorRef.current.innerHTML = data.content || "";
    }
  }

  async function fetchSubjects() {
    const res = await fetch("/api/subjects");
    const data = await res.json();
    if (Array.isArray(data)) setSubjects(data);
  }

  function isValidSelection() {
    const sel = window.getSelection();
    return sel && sel.rangeCount > 0 && !sel.isCollapsed &&
      editorRef.current?.contains(sel.getRangeAt(0).commonAncestorContainer);
  }

  function saveSelection() {
    if (!isValidSelection()) return;
    const sel = window.getSelection();
    savedSelectionRef.current = sel.getRangeAt(0).cloneRange();
  }

  function restoreSelection() {
    const sel = window.getSelection();
    if (savedSelectionRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedSelectionRef.current);
    }
  }

  function applyHighlight(value) {
    restoreSelection();
    if (!isValidSelection()) return;

    if (value === "none") {
      removeHighlight();
      return;
    }

    document.execCommand("hiliteColor", false, value);
    saveSelection();
  }

  function removeHighlight() {
    restoreSelection();
    if (!isValidSelection()) return;

    const sel = window.getSelection();
    const range = sel.getRangeAt(0);

    const fragment = range.extractContents();

    function clean(node) {
      if (node.nodeType === 1) {
        node.style.backgroundColor = "";
        node.style.removeProperty("background-color");
        node.removeAttribute("bgcolor");
        Array.from(node.childNodes).forEach(clean);
      }
      return node;
    }

    clean(fragment);
    range.insertNode(fragment);
    sel.removeAllRanges();
  }

  async function handleSave() {
    setSaving(true);

    const content = editorRef.current.innerHTML;

    const res = await fetch(`/api/notes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        content,
        subject,
        tags: tags.join(", "),
      }),
    });

    if (res.ok) router.push(`/notes/${id}`);
    else alert("Failed to save");

    setSaving(false);
  }

  return (
    <div style={{ padding: "2rem", maxWidth: "900px", margin: "0 auto" }}>
      <h1>Edit Note</h1>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Note Title"
        style={{
          width: "100%",
          fontSize: "1.5rem",
          marginBottom: "1rem",
          borderBottom: "2px solid #1a5c38",
          outline: "none",
        }}
      />

      {/* Highlight Toolbar */}
      <div style={{ marginBottom: "10px" }}>
        <select
          value={hlColor}
          onMouseDown={saveSelection}
          onChange={(e) => {
            setHlColor(e.target.value);
            applyHighlight(e.target.value);
          }}
        >
          {HIGHLIGHT_COLORS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onMouseUp={saveSelection}
        onKeyUp={saveSelection}
        style={{
          minHeight: "300px",
          border: "1px solid #ccc",
          padding: "1rem",
          borderRadius: "8px",
        }}
      />

      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          marginTop: "1rem",
          background: "#1a5c38",
          color: "white",
          padding: "0.5rem 1rem",
          borderRadius: "6px",
        }}
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </div>
  );
}