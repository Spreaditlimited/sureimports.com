'use client';

import ShareInvitation from '@/app/dashboard/training/ShareInvitation';
import { Check, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import styles from './register.module.css';

export default function RegistrationConfirmation({
  inviteUrl,
  open,
  onOpenChange,
  email,
  preview,
  onCloseFocus,
}: {
  inviteUrl?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  preview: boolean;
  onCloseFocus?: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={styles.confirmationModal}
        onCloseAutoFocus={(event) => {
          if (onCloseFocus) {
            event.preventDefault();
            onCloseFocus();
          }
        }}
      >
        <span className={styles.confirmationIcon} aria-hidden="true">
          <Check size={28} strokeWidth={1.8} />
        </span>
        <p className={styles.confirmationKicker}>Free live import training</p>
        <DialogTitle className={styles.confirmationTitle}>
          {preview ? 'Registration saved.' : 'Registration received.'}
        </DialogTitle>
        <DialogDescription className={styles.confirmationDescription}>
          {preview
            ? 'Your local registration is saved. Emails are held for review and have not been sent.'
            : 'Check your email for your training details and joining instructions.'}
        </DialogDescription>
        <div className={styles.confirmationEmail}>
          <Mail size={17} aria-hidden="true" />
          <span>{email}</span>
        </div>
        <p className={styles.confirmationHelp}>
          {preview
            ? 'You can review the registration in the local admin.'
            : 'Please check Spam or Promotions if you don’t see it. Already registered? Your original booking stays the same.'}
        </p>
        {inviteUrl && (
          <div className="my-3 text-left">
            <p className="mb-3 text-sm font-medium">
              Know someone who would find this useful?
            </p>
            <ShareInvitation url={inviteUrl} compact />
          </div>
        )}
        <Button
          type="button"
          className={styles.confirmationDone}
          onClick={() => onOpenChange(false)}
        >
          Got it
        </Button>
      </DialogContent>
    </Dialog>
  );
}
