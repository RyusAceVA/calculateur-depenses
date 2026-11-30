import React, { useRef } from 'react';
import { Camera, Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import { Card, IconButton, TonalIconBadge, Tooltip } from '@expressive-kit/components';
import { useExpressiveTheme } from '@expressive-kit/theme';
import { CATEGORIES, type ExpenseItem } from '../types';
import {
  compressImageFile,
  formatCurrency,
  formatNumber,
  getItemTotalPrice,
  getItemTotalQuantity,
} from '../utils';
import { CategoryIcon } from './CategoryIcon';

interface ExpenseItemCardProps {
  item: ExpenseItem;
  onQuantityChange: (id: string, nextQty: number) => void;
  onQuickPhotoChange: (id: string, dataUrl: string) => void;
  onEdit: (item: ExpenseItem) => void;
  onDelete: (item: ExpenseItem) => void;
  onPreviewImage: (item: ExpenseItem) => void;
}

export function ExpenseItemCard({
  item,
  onQuantityChange,
  onQuickPhotoChange,
  onEdit,
  onDelete,
  onPreviewImage,
}: ExpenseItemCardProps) {
  const { scheme } = useExpressiveTheme();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const categoryMeta = CATEGORIES.find((c) => c.id === item.category) ?? CATEGORIES[CATEGORIES.length - 1];
  const totalQty = getItemTotalQuantity(item);
  const totalPrice = getItemTotalPrice(item);

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      onQuickPhotoChange(item.id, compressed);
    } catch {
      // Handled gracefully if user picks an invalid file
    }
  };

  return (
    <Card variant="filled" padding={14} className="expense-card">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFilePicked}
        aria-label={`Choisir une photo pour ${item.name}`}
      />

      {/* Illustration photo area */}
      <div className="expense-card-media">
        {item.imageUrl ? (
          <>
            <img
              src={item.imageUrl}
              alt={item.name}
              onClick={() => onPreviewImage(item)}
              loading="lazy"
            />
            <div className="expense-card-photo-btn">
              <Tooltip content="Changer la photo">
                <IconButton
                  variant="tonal"
                  size="sm"
                  label={`Changer la photo de ${item.name}`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera size={16} />
                </IconButton>
              </Tooltip>
            </div>
          </>
        ) : (
          <button
            type="button"
            className="expense-card-media-placeholder"
            onClick={() => fileInputRef.current?.click()}
            aria-label={`Ajouter une photo pour ${item.name}`}
          >
            <TonalIconBadge
              icon={<CategoryIcon category={item.category} size={24} />}
              accentColor={scheme[categoryMeta.accentRole]}
              size={54}
              shape={categoryMeta.shape}
            />
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
            >
              <Camera size={14} /> Ajouter une photo
            </span>
          </button>
        )}

        <span className="expense-card-category-tag">{categoryMeta.label}</span>
      </div>

      {/* Title, note & action icons */}
      <div className="expense-card-header">
        <div style={{ minWidth: 0 }}>
          <h3 className="expense-card-title">{item.name}</h3>
          {item.note ? <p className="expense-card-note">{item.note}</p> : null}
        </div>
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <Tooltip content="Modifier">
            <IconButton
              variant="standard"
              size="sm"
              label={`Modifier ${item.name}`}
              onClick={() => onEdit(item)}
            >
              <Pencil size={16} />
            </IconButton>
          </Tooltip>
          <Tooltip content="Supprimer">
            <IconButton
              variant="standard"
              size="sm"
              label={`Supprimer ${item.name}`}
              onClick={() => onDelete(item)}
            >
              <Trash2 size={16} />
            </IconButton>
          </Tooltip>
        </div>
      </div>

      {/* Unit price & tactile quantity stepper */}
      <div className="expense-calc-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--ek-color-on-surface-variant)', fontWeight: 600 }}>
            Prix unitaire
          </span>
          <span
            style={{
              fontSize: '1.05rem',
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              color: 'var(--ek-color-on-surface)',
            }}
          >
            {formatCurrency(item.unitPrice)}
          </span>
          {item.unitsPerPack > 1 ? (
            <span style={{ fontSize: '0.74rem', color: 'var(--ek-color-tertiary)', fontWeight: 600 }}>
              Lot de {formatNumber(item.unitsPerPack)} unités
            </span>
          ) : null}
        </div>

        <div className="qty-stepper" aria-label={`Quantité pour ${item.name}`}>
          <button
            type="button"
            className="qty-stepper-btn"
            onClick={() => onQuantityChange(item.id, Math.max(0, item.quantity - 1))}
            disabled={item.quantity <= 0}
            aria-label="Diminuer la quantité"
          >
            <Minus size={16} />
          </button>
          <span className="qty-stepper-value">{formatNumber(item.quantity)}</span>
          <button
            type="button"
            className="qty-stepper-btn"
            onClick={() => onQuantityChange(item.id, item.quantity + 1)}
            aria-label="Augmenter la quantité"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* Clear totals per item: Total Quantity + Total Price */}
      <div className="expense-totals-footer">
        <div className="expense-total-qty-badge">
          <span style={{ fontSize: '0.74rem', color: 'var(--ek-color-on-surface-variant)', fontWeight: 600 }}>
            Quantité totale
          </span>
          <span style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--ek-color-on-surface)' }}>
            {item.unitsPerPack > 1
              ? `${formatNumber(item.quantity)} × ${formatNumber(item.unitsPerPack)} = ${formatNumber(totalQty)}`
              : `${formatNumber(totalQty)} ${totalQty > 1 ? 'unités' : 'unité'}`}
          </span>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.74rem', color: 'var(--ek-color-on-surface-variant)', fontWeight: 600 }}>
            Total objet
          </div>
          <div className="expense-total-price">{formatCurrency(totalPrice)}</div>
        </div>
      </div>
    </Card>
  );
}
