'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { initialProjects, initialTrades, TODAY, USER_EMAIL } from '@/lib/mock-data'
import type { Direction, ImageKind, Project, Trade, TradeResult } from '@/lib/types'

interface NewTradeInput {
  projectId: string
  symbol: string
  direction: Direction
  entryDate: string
  note: string | null
  entryImage: string
}

interface CloseTradeInput {
  exitDate: string
  result: TradeResult
  resultR: number
  exitImage: string
}

interface JournalContextValue {
  email: string
  projects: Project[]
  trades: Trade[]
  tradeCount: (projectId: string) => number
  projectName: (projectId: string) => string
  createProject: (name: string, description: string | null) => void
  updateProject: (id: string, name: string, description: string | null) => void
  deleteProject: (id: string) => void
  createTrade: (input: NewTradeInput) => Trade
  closeTrade: (id: string, input: CloseTradeInput) => void
  deleteTrade: (id: string) => void
  setImage: (id: string, kind: ImageKind, url: string | null) => void
  pendingCleanups: number
  retryCleanup: () => Promise<void>
}

const JournalContext = createContext<JournalContextValue | null>(null)

export const wait = (ms = 650) => new Promise((r) => setTimeout(r, ms))

export function JournalProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [trades, setTrades] = useState<Trade[]>(initialTrades)
  // Seeded so the storage-cleanup retry flow is visible in the prototype.
  const [pendingCleanups, setPendingCleanups] = useState(2)

  const retryCleanup = useCallback(async () => {
    await wait(900)
    setPendingCleanups(0)
  }, [])

  const tradeCount = useCallback((pid: string) => trades.filter((t) => t.projectId === pid).length, [trades])
  const projectName = useCallback(
    (pid: string) => projects.find((p) => p.id === pid)?.name ?? 'Unknown project',
    [projects],
  )

  const createProject = useCallback((name: string, description: string | null) => {
    setProjects((prev) => [
      { id: `p-${Date.now()}`, name, description, createdAt: new Date().toISOString() },
      ...prev,
    ])
  }, [])

  const updateProject = useCallback((id: string, name: string, description: string | null) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, name, description } : p)))
  }, [])

  const deleteProject = useCallback((id: string) => {
    setTrades((prev) => prev.filter((t) => t.projectId !== id))
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const createTrade = useCallback(
    (input: NewTradeInput) => {
      const seq = Math.max(...trades.map((t) => Number(t.code.slice(-6))), 0) + 1
      const stamp = TODAY.toISOString().slice(0, 10).replaceAll('-', '')
      const trade: Trade = {
        id: `t-${seq}-${Date.now()}`,
        code: `TRD-${stamp}-${String(seq).padStart(6, '0')}`,
        projectId: input.projectId,
        symbol: input.symbol.toUpperCase(),
        direction: input.direction,
        status: 'OPEN',
        entryDate: input.entryDate,
        exitDate: null,
        result: null,
        resultR: null,
        note: input.note,
        createdAt: new Date().toISOString(),
        images: { entry: input.entryImage, exit: null, review: null },
      }
      setTrades((prev) => [trade, ...prev])
      return trade
    },
    [trades],
  )

  const closeTrade = useCallback((id: string, input: CloseTradeInput) => {
    setTrades((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: 'CLOSED',
              exitDate: input.exitDate,
              result: input.result,
              resultR: input.resultR,
              images: { ...t.images, exit: input.exitImage },
            }
          : t,
      ),
    )
  }, [])

  const deleteTrade = useCallback((id: string) => {
    setTrades((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const setImage = useCallback((id: string, kind: ImageKind, url: string | null) => {
    setTrades((prev) => prev.map((t) => (t.id === id ? { ...t, images: { ...t.images, [kind]: url } } : t)))
  }, [])

  const value = useMemo(
    () => ({
      email: USER_EMAIL,
      projects,
      trades,
      tradeCount,
      projectName,
      createProject,
      updateProject,
      deleteProject,
      createTrade,
      closeTrade,
      deleteTrade,
      setImage,
      pendingCleanups,
      retryCleanup,
    }),
    [projects, trades, tradeCount, projectName, createProject, updateProject, deleteProject, createTrade, closeTrade, deleteTrade, setImage, pendingCleanups, retryCleanup],
  )

  return <JournalContext.Provider value={value}>{children}</JournalContext.Provider>
}

export function useJournal() {
  const ctx = useContext(JournalContext)
  if (!ctx) throw new Error('useJournal must be used inside JournalProvider')
  return ctx
}
