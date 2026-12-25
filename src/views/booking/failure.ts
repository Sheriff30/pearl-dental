const KNOWN = ['taken', 'too_many', 'too_late', 'busy'] as const;

/** Why the database said no, as a key in `booking.json`. */
export const failureOf = (error: unknown): (typeof KNOWN)[number] | 'failed' => {
  const message = (error as { message?: string } | null)?.message;
  return KNOWN.find((reason) => reason === message) ?? 'failed';
};
