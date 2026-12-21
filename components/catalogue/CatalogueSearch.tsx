'use client';

import { useId, type FormEvent } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import styles from './CatalogueSearch.module.css';

export default function CatalogueSearch({
  label,
  placeholder,
  value,
  onChange,
  onSubmit,
  onClear,
  helper,
  action,
  compact = false,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClear?: () => void;
  helper?: string;
  action?: string;
  compact?: boolean;
}) {
  const id = useId();
  return (
    <div className={`${styles.wrapper} ${compact ? styles.compact : ''}`}>
      <form
        data-si-focus-container
        role="search"
        aria-label={label}
        action={action}
        onSubmit={onSubmit}
        className={styles.field}
      >
        <Search size={20} className={styles.icon} aria-hidden="true" />
        <label className="sr-only" htmlFor={id}>
          {label}
        </label>
        <input
          id={id}
          data-si-unstyled
          className={styles.input}
          type="search"
          name="q"
          maxLength={200}
          minLength={compact ? 2 : undefined}
          required={compact}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-describedby={helper ? `${id}-help` : undefined}
        />
        {compact && value && (
          <button
            type="button"
            className={styles.inlineClear}
            onClick={() => (onClear ? onClear() : onChange(''))}
            aria-label={`Clear ${label.toLowerCase()}`}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
        <button
          className={styles.submit}
          type="submit"
          aria-label={compact ? label : undefined}
          title={compact ? label : undefined}
        >
          {compact ? <ArrowRight size={18} aria-hidden="true" /> : 'Search'}
        </button>
      </form>
      {!compact && (helper || value) && (
        <div className={styles.helpRow}>
          {helper && (
            <p id={`${id}-help`} className={styles.help}>
              {helper}
            </p>
          )}
          {value && (
            <button
              type="button"
              className={styles.clear}
              onClick={() => (onClear ? onClear() : onChange(''))}
              aria-label={`Clear ${label.toLowerCase()}`}
            >
              Clear
            </button>
          )}
        </div>
      )}
    </div>
  );
}
