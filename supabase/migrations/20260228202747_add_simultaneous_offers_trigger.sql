/*
  # Add Trigger for Simultaneous Offers

  1. New Function
    - `handle_simultaneous_offer_booking` - Deletes other offers in the same group when one is booked

  2. Trigger
    - Fires when an offer status changes to 'reserve'
    - Automatically cancels all other offers with the same offer_group_id
*/

-- Create function to handle simultaneous offer booking
CREATE OR REPLACE FUNCTION handle_simultaneous_offer_booking()
RETURNS TRIGGER AS $$
BEGIN
  -- If the offer was just reserved and belongs to a group
  IF NEW.status = 'reserve' AND NEW.offer_group_id IS NOT NULL THEN
    -- Cancel all other offers in the same group
    UPDATE offers
    SET status = 'annule'
    WHERE offer_group_id = NEW.offer_group_id
      AND id != NEW.id
      AND status = 'libre';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trigger_handle_simultaneous_offers ON offers;

CREATE TRIGGER trigger_handle_simultaneous_offers
  AFTER UPDATE OF status ON offers
  FOR EACH ROW
  WHEN (NEW.status = 'reserve')
  EXECUTE FUNCTION handle_simultaneous_offer_booking();