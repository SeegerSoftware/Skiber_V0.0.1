export type UserRole = 'client' | 'moniteur';

export type Sport = 'ski' | 'snowboard';

export type OfferType = 'prive' | 'collectif';

export type SkillLevel = 'debutant' | 'intermediaire' | 'avance' | 'expert';

export type OfferStatus = 'libre' | 'reserve' | 'annule';

export type BookingStatus = 'en_attente' | 'confirmee' | 'annulee' | 'remboursee';

export type TransactionStatus = 'en_attente' | 'complete' | 'rembourse';

export interface Profile {
  id: string;
  role: UserRole;
  first_name: string;
  last_name: string;
  phone_number?: string;
  bio?: string;
  certification?: string;
  certification_document_url?: string;
  years_experience?: number;
  languages?: string[];
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Offer {
  id: string;
  instructor_id: string;
  sport: Sport;
  type: OfferType;
  station: string;
  date: string;
  start_time: string;
  end_time: string;
  level: SkillLevel;
  age_range: string;
  min_participants: number;
  max_participants: number;
  price: number;
  price_per_participant: boolean;
  offer_group_id?: string;
  status: OfferStatus;
  created_at: string;
  updated_at: string;
}

export interface OfferWithInstructor extends Offer {
  instructor: Profile;
}

export interface Booking {
  id: string;
  client_id: string;
  instructor_id: string;
  offer_id: string;
  participants_count: number;
  total_amount: number;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
}

export interface BookingWithDetails extends Booking {
  offer: Offer;
  instructor: Profile;
  client: Profile;
}

export interface Transaction {
  id: string;
  booking_id: string;
  instructor_id: string;
  total_amount: number;
  commission_rate: number;
  commission_amount: number;
  instructor_amount: number;
  status: TransactionStatus;
  created_at: string;
}

export interface TransactionWithBooking extends Transaction {
  booking: BookingWithDetails;
}
