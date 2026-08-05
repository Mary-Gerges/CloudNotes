import { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import ReactQuill from 'react-quill';
import { FiX, FiTrash2 } from 'react-icons/fi';
import { uploadsApi } from '../../api/uploads';
import { assetUrl } from '../../utils/helpers';
import 'react-quill/dist/quill.snow.css';

const FORMATS = [
  'header',
  'bold',
  'italic',
  'underline',
  'strike',
  'color',
  'background',
  'blockquote',
  'list',
  'bullet',
  'indent',
  'link',
  'image',
  'width',
  'height',
  'code-block',
];

const TEXT_COLORS = [
  '#000000', '#ffffff', '#94a3b8', '#e11d48', '#ef4444', '#f97316',
  '#f59e0b', '#84cc16', '#10b981', '#0ea5e9', '#3b82f6', '#6366f1',
  '#8b5cf6', '#d946ef', '#ec4899',
];

const BG_COLORS = [
  '#ffffff', '#ffff00', '#86efac', '#67e8f9', '#93c5fd', '#c4b5fd',
  '#f0abfc', '#fda4af', '#fdba74', '#fcd34d', '#fca5a5', '#a7f3d0',
];

const SWATCH_CLASS =
  'w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0 ' +
  'transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-500';

const MIN_IMG_WIDTH = 40;

const TOOL_BUTTON_CLASS =
  'px-1.5 py-0.5 rounded text-[11px] font-medium text-white/90 hover:bg-white/15 ' +
  'focus:outline-none focus:ring-1 focus:ring-white/40 transition-colors';

const nodeAt = (editor, index) => {
  const leaf = editor.getLeaf(index);
  const blot = Array.isArray(leaf) ? leaf[0] : null;
  return blot?.domNode && blot.domNode.tagName === 'IMG' ? blot.domNode : null;
};

export default function RichTextEditor({ value, onChange, placeholder = 'Start writing…' }) {
  const quillRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const [activeColor, setActiveColor] = useState('#000000');
  const [activeBg, setActiveBg] = useState('');
  const [imageTool, setImageTool] = useState(null);
  const [widthInput, setWidthInput] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
          ['blockquote', 'code-block'],
          ['link', 'image'],
          ['clean'],
        ],
        handlers: {
          image: () => {
            const editor = quillRef.current?.getEditor?.();
            if (!editor) return;
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.onchange = async () => {
              const file = input.files && input.files[0];
              if (!file) return;
              const range = editor.getSelection(true);
              const index = range ? range.index : editor.getLength() - 1;
              setUploading(true);
              try {
                const { data } = await uploadsApi.uploadImage(file);
                editor.insertEmbed(index, 'image', assetUrl(data.data.url));
              } catch {
                const reader = new FileReader();
                reader.onload = () => editor.insertEmbed(index, 'image', reader.result);
                reader.readAsDataURL(file);
              } finally {
                setUploading(false);
                editor.setSelection(index + 1, 0);
              }
            };
            input.click();
          },
        },
      },
      clipboard: { matchVisual: false },
    }),
    []
  );

  useEffect(() => {
    const editor = quillRef.current?.getEditor?.();
    if (!editor) return;

    const sync = () => {
      const range = editor.getSelection();
      if (!range) return;
      const fmt = editor.getFormat(range.index, range.length);
      setActiveColor(fmt.color || '#000000');
      setActiveBg(fmt.background || '');
    };
    editor.on('selection-change', sync);
    editor.on('text-change', sync);
    return () => {
      editor.off('selection-change', sync);
      editor.off('text-change', sync);
    };
  }, []);

  useEffect(() => {
    const editor = quillRef.current?.getEditor?.();
    if (!editor) return;
    const root = editor.root;

    const onRootClick = (e) => {
      const img = e.target.closest('img');
      if (!img) {
        setImageTool(null);
        return;
      }
      const editor = quillRef.current?.getEditor?.();
      if (!editor) return;
      const blot = editor.scroll.find(img);
      if (!blot) return;
      const rect = img.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      setImageTool({
        index: editor.getIndex(blot),
        left: rect.left + rect.width / 2,
        top: rect.top,
        natural: img.naturalWidth,
      });
      setWidthInput(img.getAttribute('width') || img.naturalWidth || '');
    };

    const onDocClick = (e) => {
      if (e.target.closest('.cn-image-toolbar')) return;
      if (e.target.closest('.ql-editor')) return;
      setImageTool(null);
    };

    const onScroll = () => setImageTool(null);

    root.addEventListener('click', onRootClick);
    document.addEventListener('click', onDocClick);
    document.addEventListener('scroll', onScroll, true);

    return () => {
      root.removeEventListener('click', onRootClick);
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('scroll', onScroll, true);
    };
  }, []);

  const applyFormat = useCallback((format, colorValue) => {
    const editor = quillRef.current?.getEditor?.();
    if (!editor) return;
    editor.focus();
    const range = editor.getSelection(true);
    if (!range) return;
    editor.format(format, colorValue ? colorValue : false);
    if (format === 'color') setActiveColor(colorValue || '#000000');
    if (format === 'background') setActiveBg(colorValue || '');
  }, []);

  const applySize = useCallback(
    (widthOrOriginal) => {
      if (!imageTool) return;
      const editor = quillRef.current?.getEditor?.();
      if (!editor) return;
      const img = nodeAt(editor, imageTool.index);
      if (!img) return;
      const blot = editor.scroll.find(img);
      if (!blot) return;

      let next = '';
      if (widthOrOriginal === 'original') {
        blot.format('width', null);
        blot.format('height', null);
        next = String(img.naturalWidth || '');
      } else {
        const w = Math.max(MIN_IMG_WIDTH, Math.round(widthOrOriginal));
        blot.format('width', String(w));
        blot.format('height', null);
        next = String(w);
      }
      setWidthInput(next);
      onChangeRef.current?.(editor.root.innerHTML);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const node = nodeAt(editor, imageTool.index);
          if (!node) return;
          const rect = node.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) return;
          setImageTool((t) =>
            t ? { ...t, left: rect.left + rect.width / 2, top: rect.top, width: next } : t
          );
        });
      });
    },
    [imageTool]
  );

  const commitWidthInput = useCallback(() => {
    if (!imageTool) return;
    const w = parseInt(widthInput, 10);
    if (Number.isNaN(w) || w < MIN_IMG_WIDTH) {
      const editor = quillRef.current?.getEditor?.();
      const node = editor ? nodeAt(editor, imageTool.index) : null;
      setWidthInput((node && node.getAttribute('width')) || (node && node.naturalWidth) || '');
      return;
    }
    applySize(w);
  }, [imageTool, widthInput, applySize]);

  const handleDeleteImage = useCallback(() => {
    if (!imageTool) return;
    const editor = quillRef.current?.getEditor?.();
    const index = imageTool.index;
    if (editor) {
      const node = nodeAt(editor, index);
      const blot = node ? editor.scroll.find(node) : null;
      if (blot) {
        editor.deleteText(index, 1);
        setImageTool(null);
        return;
      }
    }
    const node = editor ? nodeAt(editor, index) : null;
    if (node) node.remove();
    if (editor) onChangeRef.current?.(editor.root.innerHTML);
    setImageTool(null);
  }, [imageTool]);

  const presetTarget = useCallback(
    (pct) => {
      const base = (imageTool?.natural && imageTool.natural > 0 ? imageTool.natural : imageTool?.width) || 0;
      return base ? Math.round(base * pct) : null;
    },
    [imageTool]
  );

  const activeSwatch = (current, preset) =>
    current && current.toLowerCase() === preset.toLowerCase();

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 mr-1">
            Text color
          </span>
          {TEXT_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              title={c}
              onClick={() => applyFormat('color', c)}
              className={`${SWATCH_CLASS} ${
                activeSwatch(activeColor, c) ? 'ring-2 ring-brand-500 ring-offset-1 dark:ring-offset-slate-800' : ''
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <label
            title="Custom text color"
            className={`${SWATCH_CLASS} relative overflow-hidden cursor-pointer bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]`}
          >
            <input
              type="color"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => applyFormat('color', e.target.value)}
            />
          </label>
          <button
            type="button"
            title="Remove text color"
            onClick={() => applyFormat('color', '')}
            className={`${SWATCH_CLASS} flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200`}
          >
            <FiX className="text-xs" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 mr-1">
            Highlight
          </span>
          {BG_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              title={c}
              onClick={() => applyFormat('background', c)}
              className={`${SWATCH_CLASS} ${
                activeSwatch(activeBg, c) ? 'ring-2 ring-brand-500 ring-offset-1 dark:ring-offset-slate-800' : ''
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
          <label
            title="Custom highlight"
            className={`${SWATCH_CLASS} relative overflow-hidden cursor-pointer bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]`}
          >
            <input
              type="color"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={(e) => applyFormat('background', e.target.value)}
            />
          </label>
          <button
            type="button"
            title="Remove highlight"
            onClick={() => applyFormat('background', '')}
            className={`${SWATCH_CLASS} flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200`}
          >
            <FiX className="text-xs" />
          </button>
        </div>
      </div>

      <div className="ql-editor-shell relative">
        {uploading && (
          <span className="absolute top-2 right-2 z-20 inline-flex items-center gap-1.5 text-xs text-white bg-brand-600/90 rounded-full px-2.5 py-1 shadow">
            <span className="w-3 h-3 rounded-full border-2 border-white/40 border-t-white animate-spin" />
            Uploading image…
          </span>
        )}
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={value}
          onChange={onChange}
          modules={modules}
          formats={FORMATS}
          placeholder={placeholder}
        />
      </div>

      {imageTool && (
        <div
          className="cn-image-toolbar fixed z-50 flex items-center gap-0.5 rounded-lg bg-slate-900/95 dark:bg-slate-950/95 text-white text-xs shadow-xl px-1.5 py-1 border border-white/10"
          style={{ left: imageTool.left, top: imageTool.top, transform: 'translate(-50%, -130%)' }}
          onMouseDown={(e) => e.preventDefault()}
        >
          <button
            type="button"
            className={TOOL_BUTTON_CLASS}
            onClick={() => applySize('original')}
            title="Reset to natural size"
          >
            Original
          </button>
          {[
            [0.25, '25%'],
            [0.5, '50%'],
            [0.75, '75%'],
            [1, '100%'],
          ].map(([pct, label]) => {
            const target = presetTarget(pct);
            return (
              <button
                key={label}
                type="button"
                className={TOOL_BUTTON_CLASS}
                onClick={() => target && applySize(target)}
                title={`${label} of natural width`}
              >
                {label}
              </button>
            );
          })}
          <span className="flex items-center gap-1 mx-1 px-1.5 border-l border-white/15">
            <input
              type="number"
              min={MIN_IMG_WIDTH}
              value={widthInput}
              onChange={(e) => setWidthInput(e.target.value)}
              onBlur={commitWidthInput}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitWidthInput();
              }}
              className="w-16 bg-white/10 text-white text-[11px] rounded px-1 py-0.5 text-center outline-none focus:bg-white/20"
              aria-label="Image width in pixels"
            />
            <span className="text-white/60">px</span>
          </span>
          <button
            type="button"
            className={`${TOOL_BUTTON_CLASS} text-red-300 hover:bg-red-500/30 hover:text-red-200`}
            onClick={handleDeleteImage}
            title="Delete image"
          >
            <FiTrash2 className="text-sm" />
          </button>
        </div>
      )}
    </div>
  );
}
