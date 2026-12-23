import { useState } from 'react'
import { useCrm } from '../context/CrmContext'
import { formatDate, today } from '../utils/calc'

function Tasks() {
  const { tasks, addTask, toggleTask, deleteTask } = useCrm()
  const currentDate = today()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(currentDate)

  function handleSubmit(e) {
    e.preventDefault()
    if (title.trim() === '') return
    addTask({ title: title.trim(), date })
    setTitle('')
    setDate(today())
  }

  const sorted = [...tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    return a.date.localeCompare(b.date)
  })

  const doneCount = tasks.filter((t) => t.done).length

  return (
    <div>
      <h1>Завдання</h1>
      <p className="subtitle">Виконано {doneCount} з {tasks.length}</p>

      <form className="card task-form" onSubmit={handleSubmit}>
        <input
          placeholder="Що потрібно зробити?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input type="date" aria-label="Термін виконання" required value={date} onChange={(e) => setDate(e.target.value)} />
        <button type="submit" className="btn">Додати</button>
      </form>

      <div className="card">
        {sorted.length === 0 && <p className="empty">Завдань поки немає</p>}
        <ul className="task-list">
          {sorted.map((task) => (
            <li key={task.id} className={task.done ? 'done' : task.date < currentDate ? 'overdue' : ''}>
              <label>
                <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
                <span className="task-title">{task.title}</span>
              </label>
              <span className="muted">
                {!task.done && task.date < currentDate && 'Прострочено! '}
                {formatDate(task.date)}
              </span>
              <button className="btn-icon" onClick={() => deleteTask(task.id)} title="Видалити">🗑️</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default Tasks
