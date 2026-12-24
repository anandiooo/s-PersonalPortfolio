/**
 * Mockups are for previews only. A live build leaves out every piece that has
 * no real asset yet, so nothing invented can reach a visitor.
 */
export const showMocks = !(
  process.env.VERCEL_ENV === "production" || process.env.LAUNCH_CHECK === "1"
);
