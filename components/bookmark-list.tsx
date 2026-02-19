'use client'

import { deleteBookmark } from '@/actions/deleteBookmark'
import { Trash2, Search, ExternalLink } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

type Bookmark = {
  id: string
  title: string
  url: string
  created_at: string
}

export default function BookmarkList({ initialBookmarks }: { initialBookmarks: Bookmark[] }) {
  const router = useRouter()
  const [supabase] = useState(() => createClient())
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const channel = supabase
      .channel('realtime bookmarks')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookmarks',
        },
        () => {
          router.refresh()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, router])

  const filteredBookmarks = useMemo(() => {
    return initialBookmarks.filter((bookmark) =>
      bookmark.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bookmark.url.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [initialBookmarks, searchQuery])

  const handleDelete = async (id: string) => {
    const result = await deleteBookmark(id)
    if (result?.error) {
       toast.error(result.error)
    } else {
       toast.success('Bookmark deleted')
    }
  }

  // Helper to get favicon
  const getFavicon = (url: string) => {
    try {
      const domain = new URL(url).hostname
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
    } catch {
      return '/globe.svg' // Fallback (though ideally we should have a local fallback)
    }
  }

  return (
    <div className="space-y-6">
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
          <Search className="h-4 w-4 text-slate-400" />
        </div>
        <input
          type="text"
          placeholder="Search bookmarks..."
          className="w-full rounded-xl border border-slate-200 bg-white/50 pl-11 pr-4 py-3 text-sm text-slate-800 backdrop-blur-sm transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 outline-none dark:bg-slate-900/50 dark:border-slate-800 dark:text-slate-100 dark:focus:bg-slate-900"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {filteredBookmarks.map((bookmark) => (
        <li
          key={bookmark.id}
          className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur-sm transition-all hover:border-indigo-300 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 dark:bg-slate-900/50 dark:border-slate-800 dark:hover:bg-slate-800 dark:hover:border-indigo-700"
        >
          <div className="mb-4">
            <div className="mb-3 flex items-start justify-between">
               <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 ring-1 ring-slate-100 group-hover:bg-indigo-50 group-hover:ring-indigo-100 transition-colors dark:bg-slate-800 dark:ring-slate-700 dark:group-hover:bg-indigo-900/30 dark:group-hover:ring-indigo-500/30">
                 <img 
                   src={getFavicon(bookmark.url)} 
                   alt="" 
                   className="h-5 w-5 rounded-sm object-contain"
                   onError={(e) => {
                     (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${bookmark.title}&background=random`
                   }}
                 />
               </div>
               <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-700 dark:hover:text-indigo-400"
               >
                 <ExternalLink className="h-4 w-4" />
               </a>
            </div>
            
            <h4 className="mb-1 line-clamp-1 text-base font-bold text-slate-800 group-hover:text-indigo-600 transition-colors dark:text-slate-200 dark:group-hover:text-indigo-400" title={bookmark.title}>
              {bookmark.title}
            </h4>
            <div className="line-clamp-1 text-xs font-medium text-slate-400 group-hover:text-slate-500 dark:text-slate-500 dark:group-hover:text-slate-400" title={bookmark.url}>
              {new URL(bookmark.url).hostname}
            </div>
          </div>
          
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
              {new Date(bookmark.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <button
              onClick={() => handleDelete(bookmark.id)}
              className="rounded-full p-2 text-slate-400 transition-all hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:text-slate-500 dark:hover:bg-red-900/20 dark:hover:text-red-400"
              title="Delete bookmark"
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete</span>
            </button>
          </div>
        </li>
      ))}
      {filteredBookmarks.length === 0 && (
        <li className="col-span-full flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-16 text-center dark:border-slate-800 dark:bg-slate-900/30">
          <div className="mb-4 rounded-full bg-white p-4 shadow-sm ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
            <Search className="h-6 w-6 text-slate-400" />
          </div>
          <p className="text-base font-semibold text-slate-900 dark:text-slate-200">No bookmarks found</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {searchQuery ? "Try checking your spelling or clear the filter." : "Add a new bookmark above to get started."}
          </p>
        </li>
      )}
    </ul>
    </div>
  )
}
