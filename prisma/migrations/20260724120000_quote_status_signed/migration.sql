-- Lifecycle: Proposal (DRAFT) → SIGNED → (payment processing) → ACCEPTED
ALTER TYPE "QuoteStatus" ADD VALUE IF NOT EXISTS 'SIGNED';
