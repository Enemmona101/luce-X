import { useState } from 'react'
import { useApp } from '../store/AppContext'
import { formatDate } from '../lib/loan'

export default function Notes() {
  const { notes, addNote } = useApp()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tag, setTag] = useState('')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Business notes</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Anything about the business that isn't tied to one specific loan.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!title.trim() || !body.trim()) return
          addNote({ title: title.trim(), body: body.trim(), tag: tag.trim() || undefined })
          setTitle('')
          setBody('')
          setTag('')
        }}
        className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="Tag (optional)"
            className="w-40 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Details..."
          rows={2}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <button type="submit" className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-700">
          Add note
        </button>
      </form>

      <ul className="space-y-3">
        {notes.map((note) => (
          <li key={note.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{note.title}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{note.body}</p>
              </div>
              <div className="text-right">
                {note.tag && (
                  <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {note.tag}
                  </span>
                )}
                <p className="mt-1 text-xs text-slate-400">{formatDate(note.createdAt)}</p>
              </div>
            </div>
          </li>
        ))}
        {notes.length === 0 && <p className="text-sm text-slate-500">No notes yet.</p>}
      </ul>
    </div>
  )
}
