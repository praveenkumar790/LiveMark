'use client'

import { addBookmark } from '@/actions/addBookmark'
import { useRef } from 'react'
import { Plus, Link as LinkIcon, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useFormStatus } from 'react-dom'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-[1.02] hover:shadow-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 sm:w-auto"
    >
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Plus className="mr-2 h-4 w-4" />
      )}
      {pending ? 'Adding...' : 'Add'}
    </button>
  )
}

export default function BookmarkForm() {
  const ref = useRef<HTMLFormElement>(null)

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-xl shadow-slate-200/50 ring-1 ring-slate-100 dark:bg-slate-900 dark:shadow-slate-900/50 dark:ring-slate-800">
      <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-gradient-to-br from-indigo-50 to-violet-50 blur-2xl dark:from-indigo-900/20 dark:to-violet-900/20"></div>
      
      <h3 className="relative mb-5 flex items-center gap-2 text-lg font-semibold text-slate-800 dark:text-slate-100">
        <div className="h-1.5 w-1.5 rounded-full bg-indigo-500"></div>
        Add New Bookmark
      </h3>
      <form
        ref={ref}
        action={async (formData) => {
          const result = await addBookmark(formData)
          if (result?.error) {
            toast.error(result.error)
          } else {
            toast.success('Bookmark added successfully!')
            ref.current?.reset()
          }
        }}
        className="relative flex flex-col gap-4 sm:flex-row"
      >
        <div className="flex-1">
          <label htmlFor="title" className="sr-only">Title</label>
          <input
            type="text"
            name="title"
            id="title"
            placeholder="Bookmark Title"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all dark:bg-slate-800/50 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800 dark:placeholder:text-slate-500"
            required
          />
        </div>
        <div className="flex-[2]">
          <label htmlFor="url" className="sr-only">URL</label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <LinkIcon className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="url"
              name="url"
              id="url"
              placeholder="https://example.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 py-3 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all dark:bg-slate-800/50 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800 dark:placeholder:text-slate-500"
              required
            />
          </div>
        </div>
        <SubmitButton />
      </form>
    </div>
  )
}
