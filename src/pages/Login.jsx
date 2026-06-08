import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../store/auth'
import { isSupabaseConfigured } from '../lib/supabase'
import { Button, Input, Field } from '../components/ui'

export default function Login() {
  const { user, login, loginDemoAs, error } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  if (user) return <Navigate to="/" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    const ok = await login(email, password)
    setSubmitting(false)
    if (ok) navigate('/')
  }

  function quick(role) {
    loginDemoAs(role)
    navigate('/')
  }

  return (
    <div className="min-h-screen grid place-items-center bg-rosebg px-4 py-10">
      <div className="w-full max-w-sm animate-fadeup">
        <div className="flex flex-col items-center text-center">
          <img
            src="/logo-studio-j.png"
            alt="Studio J"
            className="h-40 w-auto object-contain drop-shadow-sm"
          />
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 rounded-3xl bg-white p-6 shadow-sm border border-black/5"
        >
          <Field label="E-mail">
            <Input
              type="email"
              autoComplete="username"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>
          <Field label="Senha">
            <Input
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? 'Entrando…' : 'Entrar'}
          </Button>
        </form>

        {!isSupabaseConfigured && (
          <div className="mt-5 rounded-2xl border border-primary/15 bg-primary-light/50 p-4 text-center">
            <p className="text-xs font-medium text-primary-dark">
              Acesso rápido (demonstração)
            </p>
            <div className="mt-3 flex gap-2">
              <Button
                variant="soft"
                className="flex-1"
                onClick={() => quick('admin')}
              >
                👑 Juliana (Admin)
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => quick('recepcionista')}
              >
                💁 Recepção
              </Button>
            </div>
            <p className="mt-3 text-[11px] text-ink/45">
              Login manual: <strong>juliana@studioj.com</strong> • senha{' '}
              <strong>studioj</strong>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
