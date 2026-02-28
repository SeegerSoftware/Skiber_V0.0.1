/*
  # Skiber Platform Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, references auth.users)
      - `role` (text) - 'client' or 'moniteur'
      - `first_name` (text)
      - `last_name` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `offers`
      - `id` (uuid, primary key)
      - `instructor_id` (uuid, references profiles)
      - `sport` (text) - 'ski' or 'snowboard'
      - `type` (text) - 'prive' or 'collectif'
      - `station` (text)
      - `date` (date)
      - `start_time` (time)
      - `end_time` (time)
      - `level` (text) - 'debutant', 'intermediaire', 'avance', 'expert'
      - `age_range` (text)
      - `max_participants` (integer)
      - `price` (decimal)
      - `status` (text) - 'libre', 'reserve', 'annule'
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `bookings`
      - `id` (uuid, primary key)
      - `client_id` (uuid, references profiles)
      - `instructor_id` (uuid, references profiles)
      - `offer_id` (uuid, references offers)
      - `participants_count` (integer)
      - `total_amount` (decimal)
      - `status` (text) - 'en_attente', 'confirmee', 'annulee', 'remboursee'
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `transactions`
      - `id` (uuid, primary key)
      - `booking_id` (uuid, references bookings)
      - `instructor_id` (uuid, references profiles)
      - `total_amount` (decimal)
      - `commission_rate` (decimal) - Default 0.15
      - `commission_amount` (decimal)
      - `instructor_amount` (decimal)
      - `status` (text) - 'en_attente', 'complete', 'rembourse'
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users based on roles
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('client', 'moniteur')),
  first_name text NOT NULL,
  last_name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create offers table
CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sport text NOT NULL CHECK (sport IN ('ski', 'snowboard')),
  type text NOT NULL CHECK (type IN ('prive', 'collectif')),
  station text NOT NULL,
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  level text NOT NULL CHECK (level IN ('debutant', 'intermediaire', 'avance', 'expert')),
  age_range text NOT NULL,
  max_participants integer NOT NULL DEFAULT 1,
  price decimal(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'libre' CHECK (status IN ('libre', 'reserve', 'annule')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  instructor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  offer_id uuid NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  participants_count integer NOT NULL DEFAULT 1,
  total_amount decimal(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'en_attente' CHECK (status IN ('en_attente', 'confirmee', 'annulee', 'remboursee')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  instructor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  total_amount decimal(10,2) NOT NULL,
  commission_rate decimal(3,2) NOT NULL DEFAULT 0.15,
  commission_amount decimal(10,2) NOT NULL,
  instructor_amount decimal(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'en_attente' CHECK (status IN ('en_attente', 'complete', 'rembourse')),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Offers policies
CREATE POLICY "Anyone can view libre offers"
  ON offers FOR SELECT
  TO authenticated
  USING (status = 'libre' OR instructor_id = auth.uid());

CREATE POLICY "Instructors can view own offers"
  ON offers FOR SELECT
  TO authenticated
  USING (instructor_id = auth.uid());

CREATE POLICY "Instructors can create offers"
  ON offers FOR INSERT
  TO authenticated
  WITH CHECK (
    instructor_id = auth.uid() AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'moniteur')
  );

CREATE POLICY "Instructors can update own offers"
  ON offers FOR UPDATE
  TO authenticated
  USING (instructor_id = auth.uid())
  WITH CHECK (instructor_id = auth.uid());

CREATE POLICY "Instructors can delete own offers"
  ON offers FOR DELETE
  TO authenticated
  USING (instructor_id = auth.uid());

-- Bookings policies
CREATE POLICY "Clients can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (client_id = auth.uid() OR instructor_id = auth.uid());

CREATE POLICY "Clients can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (
    client_id = auth.uid() AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'client')
  );

CREATE POLICY "Clients can update own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (client_id = auth.uid())
  WITH CHECK (client_id = auth.uid());

-- Transactions policies
CREATE POLICY "Instructors can view own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (instructor_id = auth.uid());

CREATE POLICY "System can create transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_offers_instructor ON offers(instructor_id);
CREATE INDEX IF NOT EXISTS idx_offers_date ON offers(date);
CREATE INDEX IF NOT EXISTS idx_offers_status ON offers(status);
CREATE INDEX IF NOT EXISTS idx_bookings_client ON bookings(client_id);
CREATE INDEX IF NOT EXISTS idx_bookings_instructor ON bookings(instructor_id);
CREATE INDEX IF NOT EXISTS idx_transactions_instructor ON transactions(instructor_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_offers_updated_at BEFORE UPDATE ON offers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();