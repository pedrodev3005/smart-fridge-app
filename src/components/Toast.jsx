import { useEffect } from 'react'

function Toast({ mensagem, tipo = 'sucesso', onClose }) {
  useEffect(() => {
    if (!mensagem) return

    const timer = setTimeout(() => {
      onClose()
    }, 3000)

    return () => clearTimeout(timer)
  }, [mensagem, onClose])

  if (!mensagem) return null

  return (
    <div className={`toast toast-${tipo}`}>
      <div className="toast-icon">
        {tipo === 'erro' ? '!' : '✓'}
      </div>

      <span>{mensagem}</span>
    </div>
  )
}

export default Toast