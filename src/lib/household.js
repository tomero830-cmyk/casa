import { isDemoMode } from "@/api/demoClient";

const DEFAULT_NAME = "הבית שלנו";

// Household-level display settings, configured per deployment.
// The public demo always shows the generic name. Entering or leaving it reloads the page,
// so a constant is enough.
export const HOUSEHOLD_NAME = isDemoMode() ? DEFAULT_NAME : import.meta.env.VITE_HOUSEHOLD_NAME || DEFAULT_NAME;
