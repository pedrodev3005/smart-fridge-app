import { useEffect, useState } from 'react'
import { getHealth } from '../services/api'

function System() {
  const [status, setStatus] = useState('carregando')
  const [ultimaVerificacao, setUltimaVerificacao] = useState(null)
  const [verificacao, setVerificacao] = useState(0)

  useEffect(() => {
    let ativo = true

    async function verificarSistema() {
      setStatus('carregando')

      try {
        const data = await getHealth()

        if (ativo) {
          setStatus(
            data.status === 'ok'
              ? 'online'
              : 'indisponivel'
          )
        }
      } catch {
        if (ativo) {
          setStatus('indisponivel')
        }
      } finally {
        if (ativo) {
          setUltimaVerificacao(new Date())
        }
      }
    }

    verificarSistema()

    return () => {
      ativo = false
    }
  }, [verificacao])

  return (
    <main className="content">
      <section className="card">
        <div className="card-title">
          <div>
            <h2>Status do sistema</h2>
            <p>Informações sobre a conexão com o backend.</p>
          </div>

          <span className="inventory-count">
            {status === 'carregando'
              ? 'Verificando...'
              : status === 'online'
                ? 'Online'
                : 'Indisponível'}
          </span>
        </div>

        <div className="inventory-list">
          <div className="inventory-item">
            <div className="inventory-info">
              <strong>Backend</strong>

              <span>
                {status === 'carregando'
                  ? 'Verificando conexão com a API.'
                  : status === 'online'
                    ? 'Comunicação com a API funcionando.'
                    : 'Não foi possível confirmar a conexão.'}
              </span>
            </div>
          </div>

          <div className="inventory-item">
            <div className="inventory-info">
              <strong>Atualização do inventário</strong>
              <span>
                Consultas automáticas a cada 10 segundos.
              </span>
            </div>
          </div>

          <div className="inventory-item">
            <div className="inventory-info">
              <strong>Modo de operação</strong>
              <span>Protótipo acadêmico computacional.</span>
            </div>
          </div>

          <div className="inventory-item">
            <div className="inventory-info">
              <strong>Última verificação</strong>

              <span>
                {ultimaVerificacao
                  ? ultimaVerificacao.toLocaleString('pt-BR')
                  : 'Aguardando verificação.'}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={status === 'carregando'}
          onClick={() =>
            setVerificacao((anterior) => anterior + 1)
          }
        >
          {status === 'carregando'
            ? 'Verificando...'
            : 'Verificar conexão'}
        </button>
      </section>

      <section className="card">
        <h2>Sobre o projeto</h2>

        <p>
          A Smart Fridge é um protótipo acadêmico de
          gerenciamento inteligente de alimentos, utilizando
          visão computacional para identificar movimentações
          e controlar o inventário.
        </p>

        <p>
          O sistema permite consultar produtos, acompanhar
          movimentações, revisar detecções e receber sugestões
          de receitas com base no estoque disponível.
        </p>
      </section>
    </main>
  )
}

export default System