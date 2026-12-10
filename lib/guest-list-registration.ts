export const guestListRegistrationSql = `
  INSERT INTO guest_list_entries (
    show_id, name, email, phone, party_size, status, created_at, updated_at
  )
  SELECT ?, ?, ?, ?, ?, 'confirmed', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
  WHERE (
    ? IS NULL OR
    COALESCE((SELECT SUM(party_size) FROM guest_list_entries WHERE show_id = ? AND status IN ('confirmed', 'checked_in')), 0)
      - COALESCE((SELECT party_size FROM guest_list_entries WHERE show_id = ? AND email = ? AND status IN ('confirmed', 'checked_in')), 0)
      + ? <= ?
  )
  AND EXISTS (
    SELECT 1 FROM shows WHERE id = ? AND guest_list_enabled = 1
      AND status = 'scheduled' AND julianday(starts_at) > julianday(?)
  )
  ON CONFLICT(show_id, email) DO UPDATE SET
    name = excluded.name,
    phone = COALESCE(excluded.phone, guest_list_entries.phone),
    party_size = excluded.party_size,
    status = CASE WHEN guest_list_entries.status = 'checked_in' THEN 'checked_in' ELSE 'confirmed' END,
    updated_at = CURRENT_TIMESTAMP
  RETURNING id
`;

export function guestListRegistrationParams(input: {
  showId: number;
  name: string;
  email: string;
  phone: string | null;
  partySize: number;
  capacity: number | null;
  now: string;
}): Array<string | number | null> {
  return [
    input.showId,
    input.name,
    input.email,
    input.phone,
    input.partySize,
    input.capacity,
    input.showId,
    input.showId,
    input.email,
    input.partySize,
    input.capacity,
    input.showId,
    input.now,
  ];
}
