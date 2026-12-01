import React, { useEffect, useRef, useState } from 'react';
import { Camera, Crop, ImagePlus, Link2, Minus, Plus, Trash2 } from 'lucide-react';
import { useWindowWidthClass } from '@expressive-kit/adaptive';
import {
  Button,
  Chip,
  Dialog,
  ExpressiveBottomSheet,
  ExpressiveCtaButton,
  Switch,
  TextField,
} from '@expressive-kit/components';
import { CATEGORIES, type ExpenseCategory, type ExpenseItem } from '../types';
import { formatCurrency, formatNumber, parseFrenchNumber, readFileAsDataUrl } from '../utils';
import { CategoryIcon } from './CategoryIcon';
import { ImageCropDialog } from './ImageCropDialog';

interface ItemFormSheetProps {
  open: boolean;
  editingItem: ExpenseItem | null;
  onClose: () => void;
  onSave: (data: Omit<ExpenseItem, 'id' | 'createdAt'>) => void;
}

export function ItemFormSheet({ open, editingItem, onClose, onSave }: ItemFormSheetProps) {
  const { isCompact } = useWindowWidthClass();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [unitPriceRaw, setUnitPriceRaw] = useState('');
  const [quantityRaw, setQuantityRaw] = useState('1');
  const [hasPack, setHasPack] = useState(false);
  const [unitsPerPackRaw, setUnitsPerPackRaw] = useState('6');
  const [category, setCategory] = useState<ExpenseCategory>('maison');
  const [note, setNote] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      setName(editingItem.name);
      setUnitPriceRaw(editingItem.unitPrice ? String(editingItem.unitPrice).replace('.', ',') : '');
      setQuantityRaw(String(editingItem.quantity));
      setHasPack(editingItem.unitsPerPack > 1);
      setUnitsPerPackRaw(String(editingItem.unitsPerPack > 1 ? editingItem.unitsPerPack : 6));
      setCategory(editingItem.category);
      setNote(editingItem.note ?? '');
      setImageUrl(editingItem.imageUrl);
      setUrlDraft(editingItem.imageUrl?.startsWith('http') ? editingItem.imageUrl : '');
    } else {
      setName('');
      setUnitPriceRaw('');
      setQuantityRaw('1');
      setHasPack(false);
      setUnitsPerPackRaw('6');
      setCategory('maison');
      setNote('');
      setImageUrl(undefined);
      setUrlDraft('');
    }
    setShowUrlInput(false);
    setPhotoError(null);
    setNameError(null);
    setCropSource(null);
  }, [open, editingItem]);

  const unitPrice = parseFrenchNumber(unitPriceRaw);
  const quantity = Math.max(0, Math.round(parseFrenchNumber(quantityRaw)));
  const unitsPerPack = hasPack ? Math.max(1, Math.round(parseFrenchNumber(unitsPerPackRaw) || 1)) : 1;
  const totalQty = quantity * unitsPerPack;
  const totalPrice = unitPrice * quantity;

  const processFile = async (file: File) => {
    setPhotoError(null);
    if (!file.type.startsWith('image/')) {
      setPhotoError('Merci de choisir un fichier image (JPG, PNG, WebP...).');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setCropSource(dataUrl);
      setShowUrlInput(false);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Erreur lors du chargement de la photo.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError('Donne un petit nom à cet objet.');
      return;
    }
    onSave({
      name: trimmed,
      unitPrice,
      quantity,
      unitsPerPack,
      category,
      imageUrl: imageUrl?.trim() || undefined,
      note: note.trim() || undefined,
    });
    onClose();
  };

  const formId = 'expense-item-form';

  const formBody = (
    <form
      id={formId}
      onSubmit={handleSubmit}
      style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingBottom: 8 }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) void processFile(f);
        }}
      />

      {/* Photo Upload Zone */}
      <div>
        {imageUrl ? (
          <div className="photo-preview-wrapper">
            <img src={imageUrl} alt="Aperçu de l'objet" />
            <div
              style={{
                position: 'absolute',
                bottom: 10,
                right: 10,
                display: 'flex',
                gap: 8,
              }}
            >
              <Button
                type="button"
                variant="tonal"
                size="sm"
                leadingIcon={<Crop size={15} />}
                onClick={() => setCropSource(imageUrl)}
              >
                Recadrer
              </Button>
              <Button
                type="button"
                variant="tonal"
                size="sm"
                leadingIcon={<Camera size={15} />}
                onClick={() => fileInputRef.current?.click()}
              >
                Changer
              </Button>
              <Button
                type="button"
                variant="filled"
                size="sm"
                leadingIcon={<Trash2 size={15} />}
                onClick={() => {
                  setImageUrl(undefined);
                  setUrlDraft('');
                }}
              >
                Retirer
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="photo-dropzone"
            data-dragging={isDragging}
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void processFile(f);
            }}
          >
            <ImagePlus size={28} style={{ color: 'var(--ek-color-primary)' }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ek-color-on-surface)' }}>
                Ajouter une photo d’illustration
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--ek-color-on-surface-variant)' }}>
                Clique ou glisse une image ici (compressée automatiquement)
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
          <Button
            type="button"
            variant="text"
            size="xs"
            leadingIcon={<Link2 size={14} />}
            onClick={() => setShowUrlInput((prev) => !prev)}
          >
            {showUrlInput ? 'Masquer le lien image' : 'Ou coller un lien d’image'}
          </Button>
          {photoError ? (
            <span style={{ fontSize: '0.8rem', color: 'var(--ek-color-error)', fontWeight: 600 }}>
              {photoError}
            </span>
          ) : null}
        </div>

        {showUrlInput ? (
          <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <TextField
                label="Lien de l'image (https://...)"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="https://exemple.com/photo.jpg"
              />
            </div>
            <Button
              type="button"
              variant="tonal"
              onClick={() => {
                if (urlDraft.trim()) {
                  setImageUrl(urlDraft.trim());
                  setShowUrlInput(false);
                }
              }}
            >
              Appliquer
            </Button>
          </div>
        ) : null}
      </div>

      {/* Item Name */}
      <TextField
        label="Nom de l'objet"
        placeholder="Ex : Bougie parfumée, Billets de train..."
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (nameError) setNameError(null);
        }}
        errorText={nameError ?? undefined}
        required
      />

      {/* Price & Quantity */}
      <div className="form-grid-2">
        <TextField
          label="Prix unitaire (€)"
          placeholder="0,00"
          inputMode="decimal"
          value={unitPriceRaw}
          onChange={(e) => setUnitPriceRaw(e.target.value)}
          helperText="Virgule ou point accepté"
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--ek-color-on-surface-variant)',
              paddingLeft: 4,
            }}
          >
            Quantité {hasPack ? '(nb de lots)' : ''}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="qty-stepper-btn"
              onClick={() => setQuantityRaw(String(Math.max(0, quantity - 1)))}
              aria-label="Diminuer la quantité"
            >
              <Minus size={16} />
            </button>
            <input
              type="number"
              min={0}
              step={1}
              value={quantityRaw}
              onChange={(e) => setQuantityRaw(e.target.value)}
              aria-label="Quantité"
              style={{
                width: '100%',
                minHeight: 44,
                textAlign: 'center',
                fontSize: '1.05rem',
                fontWeight: 700,
                borderRadius: 14,
                border: '1px solid var(--ek-color-outline-variant)',
                backgroundColor: 'var(--ek-color-surface-container-highest)',
                color: 'var(--ek-color-on-surface)',
                fontFamily: 'inherit',
              }}
            />
            <button
              type="button"
              className="qty-stepper-btn"
              onClick={() => setQuantityRaw(String(quantity + 1))}
              aria-label="Augmenter la quantité"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Optional Pack / Units per lot */}
      <div
        style={{
          padding: '12px 14px',
          borderRadius: 18,
          backgroundColor: 'var(--ek-color-surface-container-low)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <Switch
          checked={hasPack}
          onChange={setHasPack}
          label="Vendu par lot / pack ? (ex : pack de 6)"
        />
        {hasPack ? (
          <TextField
            label="Nombre d'unités dans 1 lot"
            type="number"
            min={1}
            value={unitsPerPackRaw}
            onChange={(e) => setUnitsPerPackRaw(e.target.value)}
            helperText={`Quantité totale calculée : ${formatNumber(quantity)} × ${formatNumber(unitsPerPack)} = ${formatNumber(totalQty)} unités`}
          />
        ) : null}
      </div>

      {/* Category selection */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ek-color-on-surface-variant)' }}>
          Catégorie
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {CATEGORIES.map((cat) => (
            <Chip
              key={cat.id}
              label={cat.label}
              selected={category === cat.id}
              icon={<CategoryIcon category={cat.id} size={15} />}
              onClick={() => setCategory(cat.id)}
            />
          ))}
        </div>
      </div>

      {/* Optional Note */}
      <TextField
        label="Petite note (optionnel)"
        placeholder="Magasin, couleur, taille..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      {/* Live automatic total preview */}
      <div className="live-preview-banner">
        <div>
          <div style={{ fontSize: '0.78rem', opacity: 0.85, fontWeight: 600 }}>
            Quantité totale pour cet objet
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>
            {formatNumber(totalQty)} {totalQty > 1 ? 'unités' : 'unité'}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.78rem', opacity: 0.85, fontWeight: 600 }}>
            Prix total objet
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
            {formatCurrency(totalPrice)}
          </div>
        </div>
      </div>

      {/* Submit actions (shown inline in mobile bottom sheet; pinned in Dialog footer on desktop) */}
      {isCompact ? (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 4 }}>
          <Button type="button" variant="text" onClick={onClose}>
            Annuler
          </Button>
          <ExpressiveCtaButton type="submit">
            {editingItem ? 'Enregistrer les modifications' : 'Ajouter à ma liste'}
          </ExpressiveCtaButton>
        </div>
      ) : null}
    </form>
  );

  const title = editingItem ? 'Modifier cet objet' : 'Nouvel objet de dépense';

  if (isCompact) {
    return (
      <>
        <ExpressiveBottomSheet open={open} onClose={onClose} title={title}>
          {formBody}
        </ExpressiveBottomSheet>
        <ImageCropDialog
          open={Boolean(cropSource)}
          imageSrc={cropSource}
          onCancel={() => setCropSource(null)}
          onConfirm={(cropped) => {
            setImageUrl(cropped);
            setCropSource(null);
          }}
        />
      </>
    );
  }

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        title={title}
        actions={
          <>
            <Button type="button" variant="text" onClick={onClose}>
              Annuler
            </Button>
            <ExpressiveCtaButton type="submit" form={formId}>
              {editingItem ? 'Enregistrer les modifications' : 'Ajouter à ma liste'}
            </ExpressiveCtaButton>
          </>
        }
      >
        <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: 4 }}>{formBody}</div>
      </Dialog>
      <ImageCropDialog
        open={Boolean(cropSource)}
        imageSrc={cropSource}
        onCancel={() => setCropSource(null)}
        onConfirm={(cropped) => {
          setImageUrl(cropped);
          setCropSource(null);
        }}
      />
    </>
  );
}
