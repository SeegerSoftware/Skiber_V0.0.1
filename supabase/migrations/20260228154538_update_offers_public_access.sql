/*
  # Update Offers RLS Policies for Public Access

  1. Security Changes
    - Allow anonymous users to view libre offers
    - Keep existing policies for authenticated users
    - Maintain strict control over offer creation/updates

  2. Updated Policies
    - Add new policy for anonymous SELECT on libre offers
    - Keep authenticated user policies unchanged
*/

-- Drop existing "Anyone can view libre offers" policy if it exists
DROP POLICY IF EXISTS "Anyone can view libre offers" ON offers;

-- Create new policy that allows anonymous users to view libre offers
CREATE POLICY "Public can view libre offers"
  ON offers FOR SELECT
  TO anon
  USING (status = 'libre');

-- Ensure authenticated users can still see all offers (existing policy already exists)
-- The "Instructors can view own offers" policy remains unchanged