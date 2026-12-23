import { RequireAuth } from './RequireAuth'
import { useAuth } from '../../hooks/useAuth'
import { FormAlert } from '../ui/FormAlert'

function AgentContent({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  return user?.role === 'agent' ? <>{children}</> : <div className="container-page py-10"><FormAlert message="Această pagină este disponibilă conturilor de agent." /></div>
}

export function RequireAgent({ children }: { children: React.ReactNode }) {
  return <RequireAuth><AgentContent>{children}</AgentContent></RequireAuth>
}
