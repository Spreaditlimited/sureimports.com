CREATE INDEX payments_gadget_affiliate_queue_idx
ON payments(serviceName, affiliatePayStatus, createdAt);
