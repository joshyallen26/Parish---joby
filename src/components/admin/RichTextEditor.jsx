'use client';

import { useRef, useEffect, useState } from 'react';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Pilcrow,
  List,
  ListOrdered,
  Link as LinkIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Image as ImageIcon,
} from 'lucide-react';
import MediaPickerModal from './MediaPickerModal';

export default function RichTextEditor({ label, value = '', onChange, minHeight = '160px' }) {
  const editorRef = useRef(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (value || '')) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const addLink = () => {
    const url = window.prompt('Enter destination URL (e.g. /about or https://...)');
    if (url) exec('createLink', url);
  };

  const insertImageUrl = (url) => {
    if (!url) return;
    exec('insertImage', url);
  };

  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-medium text-[#263746]">{label}</label>}
      <div className="border border-gray-300 rounded-lg overflow-hidden bg-white">
        <div className="flex flex-wrap items-center gap-1 p-1.5 bg-[#FAFAF8] border-b border-gray-200">
          <ToolbarBtn onClick={() => exec('bold')} title="Bold">
            <Bold className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => exec('italic')} title="Italic">
            <Italic className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <span className="w-px h-4 bg-gray-300 mx-0.5" />
          <ToolbarBtn onClick={() => exec('formatBlock', 'h2')} title="Heading 2">
            <Heading2 className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => exec('formatBlock', 'h3')} title="Heading 3">
            <Heading3 className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => exec('formatBlock', 'p')} title="Paragraph">
            <Pilcrow className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <span className="w-px h-4 bg-gray-300 mx-0.5" />
          <ToolbarBtn onClick={() => exec('insertUnorderedList')} title="Bullet List">
            <List className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => exec('insertOrderedList')} title="Numbered List">
            <ListOrdered className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <span className="w-px h-4 bg-gray-300 mx-0.5" />
          <ToolbarBtn onClick={() => exec('justifyLeft')} title="Align Left">
            <AlignLeft className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => exec('justifyCenter')} title="Align Center">
            <AlignCenter className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => exec('justifyRight')} title="Align Right">
            <AlignRight className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <span className="w-px h-4 bg-gray-300 mx-0.5" />
          <ToolbarBtn onClick={addLink} title="Insert Link">
            <LinkIcon className="w-3.5 h-3.5" />
          </ToolbarBtn>
          <ToolbarBtn onClick={() => setPickerOpen(true)} title="Insert Image from Media Library">
            <ImageIcon className="w-3.5 h-3.5" />
          </ToolbarBtn>
        </div>

        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          style={{ minHeight }}
          className="p-3 text-sm text-[#263746] focus:outline-none prose prose-sm max-w-none"
        />
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        resourceType="image"
        onSelect={(item) => insertImageUrl(item.url)}
      />
    </div>
  );
}

function ToolbarBtn({ onClick, title, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="p-1.5 rounded hover:bg-gray-200/70 text-[#263746] transition-colors"
    >
      {children}
    </button>
  );
}
