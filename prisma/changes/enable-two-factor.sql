-- Apply once before deploying the matching Prisma client. No existing rows removed.
BEGIN;
ALTER TABLE public.customer ADD COLUMN IF NOT EXISTS "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS public."TwoFactor" (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER NOT NULL UNIQUE REFERENCES public.customer(id) ON DELETE CASCADE ON UPDATE CASCADE,
  secret TEXT NOT NULL,
  "backupCodes" TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT false,
  "failedVerificationCount" INTEGER NOT NULL DEFAULT 0,
  "lockedUntil" TIMESTAMP(3)
);
ALTER TABLE public."TwoFactor" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."TwoFactor" FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE public."TwoFactor" FROM anon;
  END IF;
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE public."TwoFactor" FROM authenticated;
  END IF;
END $$;
COMMIT;
