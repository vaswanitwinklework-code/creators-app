"use client";

import { Image as ImageIcon, TriangleAlert } from "lucide-react";
import { Dialog } from "radix-ui";
import { useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";

const STAGE = 376;
const CIRCLE = 279;

export type PhotoState = { kind: "crop"; src: string; file: File } | { kind: "failed"; file: File } | null;

type Props = {
  state: PhotoState;
  onCancel: () => void;
  onSave: (dataUrl: string) => void;
  onFail: () => void;
  onRetry: (file: File) => void;
};

export function PhotoDialog({ state, onCancel, onSave, onFail, onRetry }: Props) {
  return (
    <Dialog.Root open={!!state} onOpenChange={(open) => !open && onCancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-32px)] w-[440px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-[20px] bg-white p-8 font-inter shadow-modal outline-none [@media(min-height:900px)]:top-[161px] [@media(min-height:900px)]:translate-y-0">
          <Dialog.Title className="text-center text-[22px] leading-7 font-bold">
            {state?.kind === "failed" ? "Upload failed" : "Crop your photo"}
          </Dialog.Title>
          <Dialog.Description className="mt-4 text-center text-[13px] leading-4 text-muted-ink">
            {state?.kind === "failed"
              ? "Check your connection and try again."
              : "For best results, use a PNG or JPG image at least 300 × 300px."}
          </Dialog.Description>
          {state?.kind === "crop" && (
            <Cropper key={state.src} src={state.src} onCancel={onCancel} onSave={onSave} onFail={onFail} />
          )}
          {state?.kind === "failed" && (
            <>
              <div className="mt-[23px] flex aspect-square flex-col items-center justify-center gap-4 rounded-xl bg-chip">
                <span className="grid size-14 place-items-center rounded-full bg-white">
                  <TriangleAlert className="size-6" strokeWidth={1.5} />
                </span>
                <span className="text-sm font-medium">Upload failed</span>
              </div>
              <Actions onCancel={onCancel} label="Try Again" onConfirm={() => onRetry(state.file)} />
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Actions({ onCancel, onConfirm, label }: { onCancel: () => void; onConfirm: () => void; label: string }) {
  return (
    <div className="mt-5 grid grid-cols-[1fr_206px] gap-3">
      <Button variant="ghost" onClick={onCancel} className="text-sm font-medium text-[#5f5f69]">
        Cancel
      </Button>
      <Button onClick={onConfirm}>{label}</Button>
    </div>
  );
}

function Cropper({ src, onCancel, onSave, onFail }: { src: string } & Pick<Props, "onCancel" | "onSave" | "onFail">) {
  const image = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [natural, setNatural] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1.25);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const scale = natural.w ? (STAGE / Math.min(natural.w, natural.h)) * zoom : 0;
  const width = natural.w * scale;
  const height = natural.h * scale;
  // Keep the image covering the circle however it is dragged or zoomed.
  const clamp = (v: number, size: number) => {
    const limit = Math.max(0, (size - CIRCLE) / 2);
    return Math.min(limit, Math.max(-limit, v));
  };
  const x = clamp(offset.x, width);
  const y = clamp(offset.y, height);

  function move(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const ratio = STAGE / e.currentTarget.clientWidth;
    setOffset({
      x: x + (e.clientX - drag.current.x) * ratio,
      y: y + (e.clientY - drag.current.y) * ratio,
    });
    drag.current = { x: e.clientX, y: e.clientY };
  }

  function save() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 300;
    const context = canvas.getContext("2d");
    if (!context || !image.current || !scale || !navigator.onLine) return onFail();
    const side = CIRCLE / scale;
    const sx = (width / 2 - x - CIRCLE / 2) / scale;
    const sy = (height / 2 - y - CIRCLE / 2) / scale;
    context.drawImage(image.current, sx, sy, side, side, 0, 0, 300, 300);
    onSave(canvas.toDataURL("image/jpeg", 0.9));
  }

  const pct = (v: number) => `${(v / STAGE) * 100}%`;

  return (
    <>
      <div
        className="relative mt-[23px] aspect-square cursor-grab touch-none overflow-hidden rounded-xl bg-chip active:cursor-grabbing"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
      >
        {/* A local data URL being cropped on a canvas, so next/image does not apply. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={image}
          src={src}
          alt="Selected photo"
          draggable={false}
          onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          onError={onFail}
          className="absolute max-w-none -translate-x-1/2 -translate-y-1/2"
          style={{ width: pct(width), height: pct(height), left: pct(STAGE / 2 + x), top: pct(STAGE / 2 + y) }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_999px_rgb(0_0_0/0.3)]"
          style={{ width: pct(CIRCLE), height: pct(CIRCLE) }}
        />
      </div>
      <div className="mt-[21px] flex items-center gap-4">
        <ImageIcon className="size-3.5" strokeWidth={1.5} aria-hidden />
        <input
          type="range"
          aria-label="Zoom"
          min={1}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="h-1 flex-1 appearance-none rounded-full bg-disabled [&::-moz-range-thumb]:size-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#d4d3d7] [&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#d4d3d7]"
        />
        <ImageIcon className="size-[18px]" strokeWidth={1.5} aria-hidden />
      </div>
      <Actions onCancel={onCancel} onConfirm={save} label="Save Photo" />
    </>
  );
}
