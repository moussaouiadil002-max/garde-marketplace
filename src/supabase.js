import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://iaoqraphlpeszqxbdjkg.supabase.co'
const supabaseKey = 'sb_publishable_jb9xAZDyQctdQuysM3v1Qg_ps9oVFP8'

export const supabase = createClient(supabaseUrl, supabaseKey)
