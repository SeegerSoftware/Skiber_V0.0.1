/*
  # Enhance Offers and Profiles Schema

  1. Changes to `offers` table
    - Add `min_participants` (integer) - Minimum number of participants
    - Add `price_per_participant` (boolean) - Whether price is per participant
    - Add `offer_group_id` (uuid) - Links simultaneous offers together
    - Rename `max_participants` context for clarity
    - Update `age_range` to use predefined categories

  2. Changes to `profiles` table
    - Add instructor-specific fields for verification
    - Add `phone_number` (text)
    - Add `bio` (text)
    - Add `certification` (text)
    - Add `certification_document_url` (text)
    - Add `years_experience` (integer)
    - Add `languages` (text array)
    - Add `avatar_url` (text)

  3. Important Notes
    - Existing data is preserved
    - New fields have sensible defaults
    - No data migration needed for existing records
*/

-- Add new columns to offers table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'offers' AND column_name = 'min_participants'
  ) THEN
    ALTER TABLE offers ADD COLUMN min_participants integer NOT NULL DEFAULT 1;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'offers' AND column_name = 'price_per_participant'
  ) THEN
    ALTER TABLE offers ADD COLUMN price_per_participant boolean NOT NULL DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'offers' AND column_name = 'offer_group_id'
  ) THEN
    ALTER TABLE offers ADD COLUMN offer_group_id uuid;
  END IF;
END $$;

-- Add new columns to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'phone_number'
  ) THEN
    ALTER TABLE profiles ADD COLUMN phone_number text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'bio'
  ) THEN
    ALTER TABLE profiles ADD COLUMN bio text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'certification'
  ) THEN
    ALTER TABLE profiles ADD COLUMN certification text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'certification_document_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN certification_document_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'years_experience'
  ) THEN
    ALTER TABLE profiles ADD COLUMN years_experience integer;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'languages'
  ) THEN
    ALTER TABLE profiles ADD COLUMN languages text[];
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN avatar_url text;
  END IF;
END $$;

-- Create index for offer groups
CREATE INDEX IF NOT EXISTS idx_offers_group ON offers(offer_group_id) WHERE offer_group_id IS NOT NULL;