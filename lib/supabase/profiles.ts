import { createClient } from '@/lib/supabase/client';

export async function getProfile(userId: string) {
    const supabase = createClient();

    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

    if (error) throw error;
    return data;
}

export async function updateProfile(userId: string, updates: {
    username?: string;
    display_name?: string;
}) {
    const supabase = createClient();

    const { data, error } = await supabase
        .from('profiles')
        .update({
            ...updates,
            updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function checkUsernameAvailable(username: string, currentUserId?: string) {
    const supabase = createClient();

    let query = supabase
        .from('profiles')
        .select('username')
        .eq('username', username);

    if (currentUserId) {
        query = query.neq('user_id', currentUserId);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data.length === 0; // true if username is available
}