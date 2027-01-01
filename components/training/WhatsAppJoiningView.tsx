'use client';
import { useEffect } from 'react';
export default function WhatsAppJoiningView({
  token,
  noticeId,
}: {
  token: string;
  noticeId: string;
}) {
  useEffect(() => {
    let recorded = false;
    function record() {
      if (recorded || document.visibilityState !== 'visible') return;
      recorded = true;
      void fetch('/api/training/whatsapp-interaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, noticeId }),
        keepalive: true,
      }).catch(() => {});
    }
    record();
    document.addEventListener('visibilitychange', record);
    return () => document.removeEventListener('visibilitychange', record);
  }, [token, noticeId]);
  return null;
}
