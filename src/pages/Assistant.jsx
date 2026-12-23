import { useEffect, useRef, useState } from 'react'
import { useCrm } from '../context/CrmContext'
import { askGemini, localAnswer } from '../utils/ai'

const quickQuestions = [
  'Скільки відкласти на податки?',
  'Хто мені винен гроші?',
  'Хто мої найкращі клієнти?',
  'Як збільшити дохід?',
]

function Assistant() {
  const data = useCrm()
  const { messages, setMessages, apiKey, serverKey, settings } = data
  const [input, setInput] = useState('')
  const chatEnd = useRef(null)
  const hasKey = apiKey || (serverKey && settings.useServerKey !== false)
  const loading = messages.at(-1)?.pending === true

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(text) {
    const question = text.trim()
    if (!question || loading) return

    const user = { role: 'user', text: question }
    const pending = { role: 'assistant', text: 'Чекаю на відповідь…', pending: true }
    setInput('')
    setMessages([...messages, user, pending])

    let answer
    let gemini = false
    if (hasKey) {
      try {
        const history = messages.filter((m) => m.gemini)
        answer = await askGemini(question, history, data)
        gemini = true
      } catch {
        answer = 'Gemini не відповів. Перевірте ключ і з’єднання.\n\nДемо-режим\n' + localAnswer(question, data)
      }
    } else {
      answer = localAnswer(question, data)
    }

    const reply = { role: 'assistant', text: answer, gemini }
    setMessages((current) => {
      if (current.at(-1) !== pending) return current
      return [...messages, { ...user, gemini }, reply]
    })
  }

  function handleSubmit(e) {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="assistant">
      <div className="page-header">
        <div>
          <h1>AI-консультант</h1>
          <p className="subtitle">
            Режим: {hasKey ? <span className="badge badge-green">Gemini AI</span> : <span className="badge">Демо (без ключа)</span>}
          </p>
        </div>
        <button className="btn btn-light" onClick={() => setMessages([])}>Очистити чат</button>
      </div>

      <div className="card chat">
        <div className="messages" role="log" aria-label="Історія чату">
          <div className="message assistant">
            <div className="bubble">Вітаю! Що перевіримо в CRM?</div>
          </div>
          {messages.map((m, index) => (
            <div key={index} className={'message ' + m.role}>
              <div className={m.pending ? 'bubble typing' : 'bubble'}>{m.text}</div>
            </div>
          ))}
          <div ref={chatEnd}></div>
        </div>

        <div className="quick">
          {quickQuestions.map((q) => (
            <button key={q} className="chip" onClick={() => sendMessage(q)} disabled={loading}>
              {q}
            </button>
          ))}
        </div>

        <form className="chat-form" onSubmit={handleSubmit}>
          <input
            aria-label="Запитання"
            placeholder="Напишіть запитання..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button type="submit" className="btn" disabled={loading}>Надіслати</button>
        </form>
      </div>
    </div>
  )
}

export default Assistant
