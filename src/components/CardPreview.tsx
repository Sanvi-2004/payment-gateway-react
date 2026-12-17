import type { CardType } from '../types/payment';
import { formatCardPreviewNumber, getCardTypeLabel } from '../utils/card';

interface CardPreviewProps {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cardType: CardType;
}

export function CardPreview({
  cardholderName,
  cardNumber,
  expiry,
  cardType,
}: CardPreviewProps) {
  const displayNumber = formatCardPreviewNumber(cardNumber);
  const displayName = cardholderName.trim() || 'CARDHOLDER NAME';
  const displayExpiry = expiry.trim() || 'MM/YY';
  const brandLabel = getCardTypeLabel(cardType);

  return (
    <div
      className={`card-preview card-preview--${cardType}`}
      aria-label="Live payment card preview"
    >
      <div className="card-preview__top">
        <div className="card-preview__chip" aria-hidden="true" />
        <span className="card-preview__brand">{brandLabel}</span>
      </div>

      <div className="card-preview__number" aria-live="polite">
        {displayNumber}
      </div>

      <div className="card-preview__bottom">
        <div className="card-preview__meta">
          <span className="card-preview__caption">Cardholder</span>
          <span className="card-preview__value">{displayName.toUpperCase()}</span>
        </div>
        <div className="card-preview__meta card-preview__meta--right">
          <span className="card-preview__caption">Expires</span>
          <span className="card-preview__value">{displayExpiry}</span>
        </div>
      </div>
    </div>
  );
}
