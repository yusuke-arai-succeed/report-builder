import { useState } from 'react'

const VALID_ID = 'chiyoda'
const VALID_PASSWORD = 'enamel2026'

export function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (id === VALID_ID && password === VALID_PASSWORD) {
      onSuccess()
    } else {
      setError(true)
    }
  }

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>報告書作成ツール</h1>
        <p className="login-subtitle">IDとパスワードを入力してください</p>
        <label className="login-field">
          ID
          <input
            value={id}
            onChange={(e) => {
              setId(e.target.value)
              setError(false)
            }}
            autoFocus
            autoComplete="username"
          />
        </label>
        <label className="login-field">
          パスワード
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError(false)
            }}
            autoComplete="current-password"
          />
        </label>
        {error && <p className="login-error">IDまたはパスワードが違います</p>}
        <button type="submit" className="login-submit">
          ログイン
        </button>
      </form>
    </div>
  )
}
