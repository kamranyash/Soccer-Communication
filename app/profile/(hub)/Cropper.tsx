'use client';

import { useEffect, useRef, useState } from 'react';
import Notice from '@/components/Notice';

/** The size of the square on screen, and of the photo that gets saved. */
const BOX = 280;
const SAVED = 512;
const MAX_ZOOM = 4;

/** Drag and zoom a photo until the face sits in the circle. */
export default function Cropper({
  file,
  busy,
  error,
  onSave,
  onCancel,
}: {
  file: File;
  busy: boolean;
  error: string;
  onSave: (photo: Blob) => void;
  onCancel: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [url, setUrl] = useState('');
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });

  useEffect(() => {
    const made = URL.createObjectURL(file);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [file]);
  useEffect(() => dialog.current!.showModal(), []);

  const fit = size ? BOX / Math.min(size.w, size.h) : 1;

  /** Never lets an edge of the photo into the circle. */
  const move = (next: { x: number; y: number; zoom: number }) => {
    if (!size) return;
    const zoom = Math.min(Math.max(next.zoom, 1), MAX_ZOOM);
    const roomX = (size.w * fit * zoom - BOX) / 2;
    const roomY = (size.h * fit * zoom - BOX) / 2;
    setView({ zoom, x: Math.min(Math.max(next.x, -roomX), roomX), y: Math.min(Math.max(next.y, -roomY), roomY) });
  };
  /** Zooms on the middle of the circle, not the middle of the photo. */
  const zoomTo = (zoom: number) => move({ zoom, x: (view.x * zoom) / view.zoom, y: (view.y * zoom) / view.zoom });

  const save = () => {
    const scale = fit * view.zoom;
    const side = BOX / scale;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SAVED;
    const context = canvas.getContext('2d')!;
    context.imageSmoothingQuality = 'high';
    context.fillStyle = '#fff';
    context.fillRect(0, 0, SAVED, SAVED);
    context.drawImage(
      img.current!,
      size!.w / 2 - view.x / scale - side / 2,
      size!.h / 2 - view.y / scale - side / 2,
      side,
      side,
      0,
      0,
      SAVED,
      SAVED
    );
    canvas.toBlob((blob) => (blob ? onSave(blob) : setFailed(true)), 'image/jpeg', 0.88);
  };

  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      aria-labelledby="crop-title"
      className="w-[calc(100%-2rem)] max-w-[23rem] rounded-2xl p-6 text-socal-ink backdrop:bg-socal-night/75"
    >
      <h2 id="crop-title" className="text-heading">Fit your face in the circle</h2>
      {failed ? (
        <div className="mt-4">
          <Notice tone="error">This browser can’t open that photo. Try a JPG or PNG.</Notice>
        </div>
      ) : (
        <>
          <div
            role="group"
            tabIndex={0}
            aria-label="Photo. Drag it, or use the arrow keys, to move it."
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX - view.x, y: e.clientY - view.y };
            }}
            onPointerMove={(e) => drag.current && move({ ...view, x: e.clientX - drag.current.x, y: e.clientY - drag.current.y })}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={(e) => {
              const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
              if (!step) return;
              e.preventDefault();
              move({ ...view, x: view.x + step[0], y: view.y + step[1] });
            }}
            className="relative mx-auto mt-5 cursor-grab touch-none select-none overflow-hidden rounded-xl bg-socal-night active:cursor-grabbing"
            style={{ width: BOX, height: BOX }}
          >
            {url && (
              <img
                ref={img}
                src={url}
                alt=""
                draggable={false}
                onLoad={(e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                onError={() => setFailed(true)}
                className="absolute left-1/2 top-1/2 max-w-none"
                style={{
                  width: size ? size.w * fit * view.zoom : 'auto',
                  transform: `translate(-50%, -50%) translate(${view.x}px, ${view.y}px)`,
                  opacity: size ? 1 : 0,
                }}
              />
            )}
            <span className="pointer-events-none absolute inset-0 rounded-full border-2 border-white shadow-[0_0_0_10rem_rgb(11_22_54/0.6)]" />
          </div>
          <label className="mt-5 block">
            <span className="field-label">Zoom</span>
            <input
              type="range"
              min={1}
              max={MAX_ZOOM}
              step={0.01}
              value={view.zoom}
              onChange={(e) => zoomTo(Number(e.target.value))}
              className="block w-full accent-socal-blue"
            />
          </label>
        </>
      )}
      {error && (
        <div className="mt-4">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      <div className="mt-5 flex gap-3">
        {!failed && (
          <button type="button" onClick={save} disabled={!size || busy} className="btn-primary flex-1">
            {busy ? 'Saving' : 'Use this photo'}
          </button>
        )}
        <button type="button" onClick={onCancel} disabled={busy} className={`btn-outline ${failed ? 'flex-1' : ''}`}>
          Cancel
        </button>
      </div>
    </dialog>
  );
}
