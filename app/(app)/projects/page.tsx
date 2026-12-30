import type { Metadata } from 'next'
import { ProjectsView } from '@/components/projects/projects-view'

export const metadata: Metadata = { title: 'Projects · Forex Trading Journal' }

export default function Page() {
  return <ProjectsView />
}
