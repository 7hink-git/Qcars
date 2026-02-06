
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jdtjdgutblhoqnkmkhbx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpkdGpkZ3V0Ymxob3Fua21raGJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAzNjY1NDksImV4cCI6MjA4NTk0MjU0OX0.tahBby1M3EkORcrq3iwWnZQQCUfjZ9-NHpuJciJHYdI';

export const supabase = createClient(supabaseUrl, supabaseKey);
