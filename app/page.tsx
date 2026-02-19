import { createClient } from '@/utils/supabase/server'
import BookmarkForm from '@/components/bookmark-form'
import BookmarkList from '@/components/bookmark-list'
import { redirect } from 'next/navigation'
import { signout } from '@/actions/signout'
import { LogOut, Bookmark } from 'lucide-react'

import { ModeToggle } from '@/components/mode-toggle'

export default async function Home() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: bookmarks } = await supabase
    .from('bookmarks')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-cyan-950/30 transition-colors duration-500">
      <header className="sticky top-0 z-10 border-b border-white/20 bg-white/70 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 dark:bg-slate-900/70 dark:border-slate-800/50">
        <div className="container mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/20">
              <Bookmark className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Livemark
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden text-sm font-medium text-slate-600 dark:text-slate-400 sm:block">
               {user.email}
             </div>
             <ModeToggle />
             <form action={signout}>
               <button 
                 className="group inline-flex items-center justify-center rounded-full border border-slate-200 bg-white p-2 text-slate-500 transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                 title="Sign out"
               >
                 <LogOut className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                 <span className="sr-only">Sign out</span>
               </button>
            </form>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-8">
          <section className="transform transition-all duration-500 hover:translate-y-[-2px]">
            <BookmarkForm />
          </section>

          <section>
            <div className="mb-6 flex items-end justify-between">
              <div>
                 <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Your Collection</h2>
                 <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage and organize your favorite links</p>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-600 shadow-sm ring-1 ring-indigo-100 dark:bg-slate-800 dark:ring-indigo-900 dark:text-indigo-400">
                {bookmarks?.length || 0} bookmarks
              </span>
            </div>
            <BookmarkList initialBookmarks={bookmarks || []} />
          </section>
        </div>
      </main>
    </div>
  )
}
