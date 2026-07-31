-- Unpaid / in-flight "ACCEPTED" quotes become SIGNED (Accepted now means deposit paid).
UPDATE "Quote" AS q
SET
  status = 'SIGNED',
  "acceptedAt" = NULL
WHERE q.status = 'ACCEPTED'
  AND NOT EXISTS (
    SELECT 1
    FROM "Payment" AS p
    WHERE p."quoteId" = q.id
      AND p.status = 'SUCCEEDED'
  );
