import { createClient } from '@supabase/supabase-js';

import type { Database } from '@app-types';

export const supabase = createClient<Database, 'clinic'>(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, {
  // The Supabase project is shared by the portfolio's apps; each keeps to its own schema.
  db: { schema: 'clinic' },
});
