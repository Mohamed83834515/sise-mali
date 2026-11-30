import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_authenticated/projet-programme/parametrage-financement/'
)({
  beforeLoad: () => {
    throw redirect({ to: '/parametrage/financement' })
  },
})
