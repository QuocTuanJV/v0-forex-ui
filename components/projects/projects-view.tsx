'use client'

import Link from 'next/link'
import { useState } from 'react'
import { FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react'
import { useJournal } from '@/components/journal-provider'
import { Button } from '@/components/ds/button'
import { EmptyState, Notice, PageHeader, type NoticeState } from '@/components/ds/feedback'
import { RValue } from '@/components/ds/badge'
import { computeMetrics } from '@/lib/metrics'
import { formatDate, pluralTrades } from '@/lib/format'
import type { Project } from '@/lib/types'
import { DeleteProjectDialog, ProjectFormDialog } from './project-dialogs'

export function ProjectsView() {
  const { projects, trades } = useJournal()
  const [form, setForm] = useState<{ open: boolean; project: Project | null }>({ open: false, project: null })
  const [deleting, setDeleting] = useState<Project | null>(null)
  const [notice, setNotice] = useState<NoticeState | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Projects"
        actions={
          <Button onClick={() => setForm({ open: true, project: null })}>
            <Plus />
            New project
          </Button>
        }
      >
        <p className="text-sm text-muted-foreground">Organize trades by strategy or test.</p>
      </PageHeader>

      {notice && (
        <Notice tone={notice.tone} onDismiss={() => setNotice(null)}>
          {notice.message}
        </Notice>
      )}

      {projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects yet" description="Create a project to start journaling trades.">
          <Button size="sm" onClick={() => setForm({ open: true, project: null })}>
            <Plus />
            New project
          </Button>
        </EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => {
            const pt = trades.filter((t) => t.projectId === p.id)
            const closed = pt.filter((t) => t.status === 'CLOSED')
            const open = pt.length - closed.length
            const m = computeMetrics(closed)
            return (
              <li key={p.id} className="group relative flex flex-col rounded-xl border border-border bg-card shadow-soft transition-colors hover:border-input">
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="min-w-0 text-[15px] font-semibold leading-snug text-pretty">
                      <Link href={`/trade-history?project=${p.id}`} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring">
                        {p.name}
                      </Link>
                    </h2>
                    <div className="relative z-10 -mr-2 -mt-1 flex shrink-0">
                      <Button variant="ghost" size="icon-sm" aria-label={`Edit ${p.name}`} onClick={() => setForm({ open: true, project: p })}>
                        <Pencil />
                      </Button>
                      <Button variant="ghost-destructive" size="icon-sm" aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)}>
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                  <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {p.description ?? <span className="italic text-subtle">No description</span>}
                  </p>
                </div>
                <dl className="grid grid-cols-3 border-t border-border text-sm">
                  <div className="flex flex-col gap-0.5 px-5 py-3">
                    <dt className="text-xs text-muted-foreground">Trades</dt>
                    <dd className="font-semibold tabular-nums">{pt.length}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5 border-l border-border px-5 py-3">
                    <dt className="text-xs text-muted-foreground">Open</dt>
                    <dd className="font-semibold tabular-nums">{open}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5 border-l border-border px-5 py-3">
                    <dt className="text-xs text-muted-foreground">Net R</dt>
                    <dd>
                      <RValue value={m.netR} className="font-semibold" />
                    </dd>
                  </div>
                </dl>
                <p className="border-t border-border px-5 py-2.5 text-xs text-muted-foreground">
                  Created {formatDate(p.createdAt)} · {pluralTrades(pt.length)}
                </p>
              </li>
            )
          })}
        </ul>
      )}

      <ProjectFormDialog
        open={form.open}
        project={form.project}
        onClose={() => setForm({ open: false, project: null })}
        onSaved={(message) => setNotice({ tone: 'success', message })}
      />
      <DeleteProjectDialog project={deleting} onClose={() => setDeleting(null)} onDeleted={(message) => setNotice({ tone: 'success', message })} />
    </div>
  )
}
