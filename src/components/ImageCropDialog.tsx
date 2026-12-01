import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Crop, RotateCw } from 'lucide-react';
import {
  Button,
  Dialog,
  ExpressiveCtaButton,
  SegmentedControl,
  Slider,
} from '@expressive-kit/components';

type AspectOption = '16:10' | '1:1' | '4:3';

const ASPECT_RATIOS: Record<AspectOption, number> = {
  '16:10': 16 / 10,
  '1:1': 1,
  '4:3': 4 / 3,
};

interface ImageCropDialogProps {
  open: boolean;
  imageSrc: string | null;
  onCancel: () => void;
  onConfirm: (croppedDataUrl: string) => void;
}

export function ImageCropDialog({
  open,
  imageSrc,
  onCancel,
  onConfirm,
}: ImageCropDialogProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const [aspect, setAspect] = useState<AspectOption>('16:10');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [frameSize, setFrameSize] = useState({ width: 360, height: 225 });
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);

  const ratio = ASPECT_RATIOS[aspect];

  useEffect(() => {
    if (!open) return;
    setAspect('16:10');
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    setNaturalSize(null);
  }, [open, imageSrc]);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || !open) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrameSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, aspect]);

  const getClampedOffset = useCallback(
    (nextX: number, nextY: number, z: number, rot: number) => {
      if (!naturalSize) return { x: 0, y: 0 };
      const swapped = rot % 180 !== 0;
      const effW = swapped ? naturalSize.height : naturalSize.width;
      const effH = swapped ? naturalSize.width : naturalSize.height;
      const baseScale = Math.max(frameSize.width / effW, frameSize.height / effH);
      const scale = baseScale * z;
      const maxX = Math.max(0, (effW * scale - frameSize.width) / 2);
      const maxY = Math.max(0, (effH * scale - frameSize.height) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, nextX)),
        y: Math.max(-maxY, Math.min(maxY, nextY)),
      };
    },
    [naturalSize, frameSize],
  );

  useEffect(() => {
    setOffset((prev) => getClampedOffset(prev.x, prev.y, zoom, rotation));
  }, [zoom, rotation, aspect, frameSize, getClampedOffset]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setOffset(getClampedOffset(drag.originX + dx, drag.originY + dy, zoom, rotation));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current?.pointerId === e.pointerId) {
      dragStateRef.current = null;
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    setZoom((prev) => Math.max(1, Math.min(3, Number((prev + delta).toFixed(2)))));
  };

  const handleConfirm = () => {
    const img = imgRef.current;
    if (!img || !naturalSize) return;

    const outW = 720;
    const outH = Math.round(outW / ratio);
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const swapped = rotation % 180 !== 0;
    const effW = swapped ? naturalSize.height : naturalSize.width;
    const effH = swapped ? naturalSize.width : naturalSize.height;
    const baseScale = Math.max(frameSize.width / effW, frameSize.height / effH);
    const displayScale = baseScale * zoom;
    const k = outW / frameSize.width;
    const imgScale = displayScale * k;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, outW, outH);
    ctx.save();
    ctx.translate(outW / 2 + offset.x * k, outH / 2 + offset.y * k);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(
      img,
      (-naturalSize.width * imgScale) / 2,
      (-naturalSize.height * imgScale) / 2,
      naturalSize.width * imgScale,
      naturalSize.height * imgScale,
    );
    ctx.restore();

    onConfirm(canvas.toDataURL('image/jpeg', 0.85));
  };

  const swapped = rotation % 180 !== 0;
  const effW = naturalSize ? (swapped ? naturalSize.height : naturalSize.width) : 1;
  const effH = naturalSize ? (swapped ? naturalSize.width : naturalSize.height) : 1;
  const baseScale = naturalSize
    ? Math.max(frameSize.width / effW, frameSize.height / effH)
    : 1;
  const displayScale = baseScale * zoom;

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title="Recadrer la photo"
      description="Glisse l’image pour la centrer et ajuste le zoom avant d’enregistrer."
      actions={
        <>
          <Button type="button" variant="text" onClick={onCancel}>
            Annuler
          </Button>
          <ExpressiveCtaButton
            type="button"
            icon={<Check size={16} />}
            onClick={handleConfirm}
            disabled={!naturalSize}
          >
            Valider le recadrage
          </ExpressiveCtaButton>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Interactive crop viewport */}
        <div
          ref={frameRef}
          className="crop-viewport"
          style={{ aspectRatio: `${ratio}` }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
        >
          {imageSrc ? (
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Aperçu à recadrer"
              draggable={false}
              onLoad={(e) => {
                const target = e.currentTarget;
                setNaturalSize({ width: target.naturalWidth, height: target.naturalHeight });
              }}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: naturalSize ? naturalSize.width * displayScale : '100%',
                height: naturalSize ? naturalSize.height * displayScale : '100%',
                maxWidth: 'none',
                maxHeight: 'none',
                transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg)`,
                transformOrigin: 'center center',
                userSelect: 'none',
                pointerEvents: 'none',
              }}
            />
          ) : null}

          {/* Rule-of-thirds overlay */}
          <div className="crop-grid-overlay" aria-hidden="true">
            <span className="crop-grid-v1" />
            <span className="crop-grid-v2" />
            <span className="crop-grid-h1" />
            <span className="crop-grid-h2" />
          </div>
        </div>

        {/* Zoom + Rotate */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <Slider
              label="Zoom"
              value={zoom}
              min={1}
              max={3}
              step={0.05}
              onChange={setZoom}
              formatValue={(v) => `${Math.round(v * 100)}%`}
            />
          </div>
          <Button
            type="button"
            variant="tonal"
            size="sm"
            leadingIcon={<RotateCw size={15} />}
            onClick={() => setRotation((prev) => (prev + 90) % 360)}
          >
            Pivoter
          </Button>
        </div>

        {/* Aspect ratio selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              color: 'var(--ek-color-on-surface-variant)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Crop size={14} /> Format du cadre
          </span>
          <SegmentedControl<AspectOption>
            ariaLabel="Format de recadrage"
            value={aspect}
            onChange={setAspect}
            options={[
              { value: '16:10', label: 'Carte (16:10)' },
              { value: '1:1', label: 'Carré (1:1)' },
              { value: '4:3', label: 'Classique (4:3)' },
            ]}
          />
        </div>
      </div>
    </Dialog>
  );
}
