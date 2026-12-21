"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Heading2,
  Heading3,
  Pilcrow,
  List,
  ListOrdered,
  Quote,
  Link2,
  ImagePlus,
  Table2,
  Code2,
  Unlink,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  id?: string;
}

export function RichTextEditor({ value, onChange, placeholder, id }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Sync external value only when switching documents or entering non-focused state
  useEffect(() => {
    const el = editorRef.current;
    if (!el || sourceMode) return;
    if (document.activeElement !== el && el.innerHTML !== value) {
      el.innerHTML = value || "";
    }
  }, [value, sourceMode]);

  const emitChange = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const runCmd = (command: string, cmdValue?: string) => {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, cmdValue);
    emitChange();
  };

  const insertLink = () => {
    if (sourceMode) return;
    const url = window.prompt("Enter destination URL (e.g. https://... or /en/hajj):", "https://");
    if (!url) return;
    runCmd("createLink", url.trim());
  };

  const insertHtmlSnippet = (snippet: string) => {
    if (sourceMode) {
      onChange(`${value || ""}\n${snippet}`);
      return;
    }
    editorRef.current?.focus();
    document.execCommand("insertHTML", false, snippet);
    emitChange();
  };

  const insertTable = () => {
    insertHtmlSnippet(
      `<table><thead><tr><th>Topic</th><th>Details</th></tr></thead><tbody><tr><td>Item 1</td><td>Description</td></tr><tr><td>Item 2</td><td>Description</td></tr></tbody></table><p></p>`
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2">
        <button
          type="button"
          onClick={() => runCmd("formatBlock", "p")}
          title="Paragraph"
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <Pilcrow className="h-3.5 w-3.5" />
          <span>P</span>
        </button>
        <button
          type="button"
          onClick={() => runCmd("formatBlock", "h2")}
          title="Heading 2"
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <Heading2 className="h-3.5 w-3.5" />
          <span>H2</span>
        </button>
        <button
          type="button"
          onClick={() => runCmd("formatBlock", "h3")}
          title="Heading 3"
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <Heading3 className="h-3.5 w-3.5" />
          <span>H3</span>
        </button>

        <span className="mx-1 h-5 w-px bg-[#E2E8F0]" />

        <button
          type="button"
          onClick={() => runCmd("bold")}
          title="Bold"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => runCmd("italic")}
          title="Italic"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => runCmd("underline")}
          title="Underline"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <Underline className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-5 w-px bg-[#E2E8F0]" />

        <button
          type="button"
          onClick={() => runCmd("insertUnorderedList")}
          title="Bulleted List"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => runCmd("insertOrderedList")}
          title="Numbered List"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => runCmd("formatBlock", "blockquote")}
          title="Quotation"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <Quote className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-5 w-px bg-[#E2E8F0]" />

        <button
          type="button"
          onClick={insertLink}
          title="Insert Hyperlink"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <Link2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => runCmd("unlink")}
          title="Remove Hyperlink"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <Unlink className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          title="Insert Image from Media Library"
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Image</span>
        </button>
        <button
          type="button"
          onClick={insertTable}
          title="Insert Table"
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]"
        >
          <Table2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Table</span>
        </button>

        <div className="ml-auto">
          <button
            type="button"
            onClick={() => setSourceMode((s) => !s)}
            className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition-colors ${
              sourceMode
                ? "bg-[#0057D9] text-white"
                : "border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0057D9]"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>{sourceMode ? "Visual" : "HTML"}</span>
          </button>
        </div>
      </div>

      {/* Editor Surface */}
      {sourceMode ? (
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || "<h2>Heading</h2><p>Write article HTML here...</p>"}
          rows={12}
          className="w-full resize-y bg-[#0F172A] p-3.5 font-mono text-xs text-slate-100 outline-none"
        />
      ) : (
        <div
          id={id}
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          data-placeholder={placeholder || "Write your article content here..."}
          className="blog-prose min-h-[260px] max-h-[540px] overflow-y-auto p-4 text-sm text-[#0F172A] outline-none empty:before:text-[#94A3B8] empty:before:content-[attr(data-placeholder)]"
        />
      )}

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => {
          insertHtmlSnippet(`<p><img src="${url}" alt="Travel editorial image" /></p>`);
        }}
      />
    </div>
  );
}
