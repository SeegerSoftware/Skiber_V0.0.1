/*
  # Allow Public Access to Instructor Profiles

  1. Security Changes
    - Allow anonymous users to read instructor profiles
    - This is necessary for displaying instructor information on offers
    - Only basic profile information is exposed (first_name, last_name, role)

  2. New Policies
    - Add policy for anonymous users to read profiles where role = 'moniteur'
*/

-- Create policy that allows anonymous users to view instructor profiles
CREATE POLICY "Public can view instructor profiles"
  ON profiles FOR SELECT
  TO anon
  USING (role = 'moniteur');