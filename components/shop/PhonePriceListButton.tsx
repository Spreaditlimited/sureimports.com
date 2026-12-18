'use client';
import {
  CommerceCopy,
  CommerceLiteral,
} from '@/components/commerce/CommerceContent';
import { useRef, useState } from 'react';
import { Download, Loader2, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { phoneBrands } from '@/lib/shop/phone-brands.mjs';
import styles from './PhonePriceListButton.module.css';
export default function PhonePriceListButton({
  className = '',
}: {
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);
  async function download(brand: keyof typeof phoneBrands) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(
        `/api/shop/phone-price-list?brand=${brand}`,
        {
          cache: 'no-store',
        },
      );
      if (
        !response.ok ||
        !response.headers.get('content-type')?.includes('application/pdf')
      ) {
        const data = await response.json().catch(() => null);
        throw new Error(
          data?.message ||
            'Could not prepare the price list. Please try again.',
        );
      }
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = `Sure-Imports-${phoneBrands[brand].replace(/ /g, '-')}-Price-List.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Could not download the price list. Please try again.',
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <div className={`${styles.wrap} ${className}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={styles.button}
            disabled={busy}
            aria-busy={busy}
          >
            {busy ? (
              <Loader2
                size={18}
                className={styles.spinner}
                aria-hidden="true"
              />
            ) : (
              <Download size={18} aria-hidden="true" />
            )}
            <span>
              {busy ? 'Preparing price list…' : 'Download phone price list'}
            </span>
            <span className={styles.format}>
              <CommerceCopy
                document="ui.components.shop.PhonePriceListButton"
                field="text_ae047875"
                fallback="PDF"
              />
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className={styles.menu}>
          {Object.entries(phoneBrands).map(([brand, label]) => (
            <DropdownMenuItem
              key={brand}
              disabled={busy}
              className={styles.menuItem}
              onSelect={() => void download(brand as keyof typeof phoneBrands)}
            >
              <Download size={16} aria-hidden="true" />
              <span>
                <CommerceCopy
                  document="ui.components.shop.PhonePriceListButton"
                  field="text_b9bbbd93"
                  fallback="{s0} price list"
                  slots={{
                    s0: label,
                  }}
                />
              </span>
              <span className={styles.format}>
                <CommerceCopy
                  document="ui.components.shop.PhonePriceListButton"
                  field="text_ae047875"
                  fallback="PDF"
                />
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {error && (
        <p className={styles.error} role="alert">
          {
            <CommerceLiteral
              document="ui.components.shop.PhonePriceListButton"
              value={error}
            />
          }
        </p>
      )}
    </div>
  );
}
