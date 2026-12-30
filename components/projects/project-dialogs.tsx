'use client'

import { useEffect, useState } from 'react'
import { useJournal, wait } from '@/components/journal-provider'
import { Button } from '@/components/ds/button'
import { Field, Input, Textarea } from '@/components/ds/field'
import { Modal } from '@/components/ds/modal'
import { Notice } from '@/components/ds/feedback'
import { pluralTrades } from '@/lib/format'
import type { Project } from '@/lib/types'

export function ProjectFormDialog({
  open,
  project,
  onClose,
  onSaved,
}: {
  open: boolean
  project: Project | null
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const { projects, createProject, updateProject } = useJournal()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<{ name?: string; description?: string }>({})
  const [saving, setSaving] = useState(false)
  const editing = !!project

  useEffect(() => {
    if (open) {
      setName(project?.name ?? '')
      setDescription(project?.description ?? '')
      setError({})
    }
  }, [open, project])

  async function submit(e?: React.FormEvent) {
    e?.preventDefault()
    const n = name.trim()
    const next: typeof error = {}
    if (!n) next.name = 'Project name is required.'
    else if (n.length > 100) next.name = 'Project name must be 100 characters or fewer.'
    else if (projects.some((p) => p.id !== project?.id && p.name.toLowerCase() === n.toLowerCase()))
      next.name = 'A project with this name already exists.'
    if (description.length > 500) next.description = 'Description must be 500 characters or fewer.'
    setError(next)
    if (Object.keys(next).length) return
    setSaving(true)
    await wait()
    const d = description.trim() || null
    if (project) updateProject(project.id, n, d)
    else createProject(n, d)
    setSaving(false)
    onSaved(editing ? 'Project updated.' : `Project “${n}” created.`)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeDisabled={saving}
      title={editing ? 'Edit project' : 'New project'}
      description={editing ? undefined : 'Group trades by strategy, account, or test period.'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={() => submit()} loading={saving}>
            {saving ? 'Saving...' : editing ? 'Save changes' : 'Create project'}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-5">
        <Field label="Name" htmlFor="pj-name" error={error.name} required>
          <Input
            id="pj-name"
            autoFocus
            placeholder="e.g. Main Strategy — Q1 2026"
            value={name}
            maxLength={120}
            disabled={saving}
            aria-invalid={!!error.name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="Description" htmlFor="pj-desc" error={error.description} hint={`${description.length}/500 · optional`}>
          <Textarea id="pj-desc" value={description} disabled={saving} onChange={(e) => setDescription(e.target.value)} placeholder="What is this project testing?" />
        </Field>
        <button type="submit" className="sr-only" tabIndex={-1}>
          Submit
        </button>
      </form>
    </Modal>
  )
}

export function DeleteProjectDialog({
  project,
  onClose,
  onDeleted,
}: {
  project: Project | null
  onClose: () => void
  onDeleted: (message: string) => void
}) {
  const { tradeCount, deleteProject } = useJournal()
  const [confirm, setConfirm] = useState('')
  const [deleting, setDeleting] = useState(false)
  const count = project ? tradeCount(project.id) : 0
  const needsConfirm = count > 0
  const ok = !needsConfirm || confirm === project?.name

  useEffect(() => {
    if (project) setConfirm('')
  }, [project])

  return (
    <Modal
      open={!!project}
      onClose={onClose}
      closeDisabled={deleting}
      title="Delete project?"
      description={
        project && (
          <>
            <span className="font-medium text-foreground">{project.name}</span> will be permanently deleted.
          </>
        )
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={!ok}
            loading={deleting}
            onClick={async () => {
              if (!project || !ok) return
              setDeleting(true)
              await wait(900)
              deleteProject(project.id)
              setDeleting(false)
              onDeleted(`Project “${project.name}” deleted.`)
              onClose()
            }}
          >
            {deleting ? 'Deleting...' : 'Delete project'}
          </Button>
        </>
      }
    >
      {needsConfirm ? (
        <>
          <Notice tone="error">
            This also deletes {pluralTrades(count)} and every screenshot attached to them. This cannot be undone.
          </Notice>
          <Field label={`Type “${project?.name}” to confirm`} htmlFor="pj-confirm">
            <Input id="pj-confirm" value={confirm} autoComplete="off" disabled={deleting} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
        </>
      ) : (
        <p className="pb-2 text-sm text-muted-foreground">This project has no trades.</p>
      )}
    </Modal>
  )
}
