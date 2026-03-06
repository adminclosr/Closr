import { useEffect } from 'react';
import { useUser } from '@clerk/react';
import { supabase } from './supabase';

export function useUserSync() {
    const { user, isLoaded } = useUser();

    useEffect(() => {
        async function syncUser() {
            if (!isLoaded || !user) return;

            const userData = {
                id: user.id,
                email: user.primaryEmailAddress?.emailAddress || '',
                name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Usuário CLOSR',
                avatar_url: user.imageUrl || ''
            };

            try {
                // 1. Upsert na tabela users
                const { error: userError } = await supabase
                    .from('users')
                    .upsert(userData, { onConflict: 'id' });

                if (userError) throw userError;

                // 2. Tentar criar profile se não existir
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('id')
                    .eq('user_id', user.id)
                    .single();

                if (!profile) {
                    await supabase
                        .from('profiles')
                        .insert({
                            user_id: user.id,
                            nome: userData.name
                        });
                }
            } catch (err) {
                console.error('Erro na sincronização automática do usuário:', err.message);
            }
        }

        syncUser();
    }, [user, isLoaded]);
}
