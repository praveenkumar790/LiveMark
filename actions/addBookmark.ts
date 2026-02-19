'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addBookmark(formData: FormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Unauthorized' }
    }

    const title = formData.get('title') as string
    const url = formData.get('url') as string

    if (!title || !url) {
        return { error: 'Title and URL are required' }
    }

    const { error } = await supabase.from('bookmarks').insert({
        title,
        url,
        user_id: user.id,
    })

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/')
    return { success: true }
}
