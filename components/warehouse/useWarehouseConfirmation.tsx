'use client';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';

export type WarehouseConfirmation = {
  title: string;
  description: string;
  confirmLabel: string;
  details?: Array<{ label: string; value: string }>;
};

export function useWarehouseConfirmation() {
  const [request, setRequest] = useState<WarehouseConfirmation | null>(null);
  const resolver = useRef<((confirmed: boolean) => void) | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const titleId = useId(),
    descriptionId = useId();
  const finish = useCallback((accepted: boolean) => {
    const resolve = resolver.current;
    resolver.current = null;
    setRequest(null);
    dialog.current?.close();
    resolve?.(accepted);
  }, []);
  const confirm = useCallback((next: WarehouseConfirmation) => {
    if (resolver.current) return Promise.resolve(false);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setRequest(next);
    });
  }, []);
  useEffect(() => {
    if (!request) return;
    dialog.current?.showModal();
    cancel.current?.focus();
  }, [request]);
  useEffect(
    () => () => {
      resolver.current?.(false);
      resolver.current = null;
    },
    [],
  );
  const confirmationDialog = request ? (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-2xl bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/60"
      onCancel={(event) => {
        event.preventDefault();
        finish(false);
      }}
      onClose={() => finish(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          )
            finish(false);
        }
      }}
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="inline-flex shrink-0 rounded-xl bg-primary/10 p-2.5 text-primary">
            <ShieldCheck size={20} aria-hidden="true" />
          </span>
          <h2
            id={titleId}
            className="min-w-0 self-center text-xl font-semibold leading-7 tracking-tight"
          >
            {request.title}
          </h2>
        </div>
        <p
          id={descriptionId}
          className="mt-3 text-sm leading-6 text-muted-foreground"
        >
          {request.description}
        </p>
        {!!request.details?.length && (
          <dl className="mt-5 divide-y divide-border rounded-xl bg-muted/50 px-4 text-sm">
            {request.details.map((detail, index) => (
              <div
                key={index}
                className="grid min-w-0 gap-1 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4"
              >
                <dt className="text-xs font-medium leading-5 text-muted-foreground">
                  {detail.label}
                </dt>
                <dd className="min-w-0 whitespace-pre-line font-semibold leading-5 [overflow-wrap:anywhere] sm:text-right">
                  {detail.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancel}
            type="button"
            className="si-button si-button-default si-button-outline inline-flex items-center justify-center px-4 py-2.5 no-underline"
            onClick={() => finish(false)}
          >
            Go back
          </button>
          <button
            type="button"
            className="si-button si-button-default si-button-primary inline-flex items-center justify-center gap-2 px-4 py-2.5"
            onClick={() => finish(true)}
          >
            <Check size={16} aria-hidden="true" />
            {request.confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  ) : null;
  return { confirm, confirmationDialog, confirmationPending: !!request };
}
