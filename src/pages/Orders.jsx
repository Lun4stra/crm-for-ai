import { useState } from 'react'
import { useCrm } from '../context/CrmContext'
import { statusNames, formatMoney, formatDate, getClientName, sumOrders, today } from '../utils/calc'

function emptyForm() {
  return { clientId: '', title: '', amount: '', status: 'new', date: today(), paidDate: today() }
}

function Orders() {
  const { clients, orders, addOrder, updateOrder, deleteOrder } = useCrm()
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    const client = clients.find((c) => String(c.id) === form.clientId)
    if (!client || form.title.trim() === '') {
      setError('Оберіть клієнта та вкажіть назву угоди')
      return
    }
    if (Number(form.amount) <= 0) {
      setError('Сума має бути більшою за 0')
      return
    }
    addOrder({
      ...form,
      title: form.title.trim(),
      clientId: client.id,
      amount: Number(form.amount),
      paidDate: form.status === 'paid' ? form.paidDate : '',
    })
    setFilter('all')
    setShowForm(false)
  }

  function openForm() {
    setForm(emptyForm())
    setError('')
    setShowForm(true)
  }

  function changeStatus(order, status) {
    const paidDate = status === 'paid' ? today() : ''
    updateOrder(order.id, { status, paidDate })
  }

  function changePaymentDate(order, input) {
    if (input.value && input.validity.valid) {
      updateOrder(order.id, { paidDate: input.value })
    }
  }

  function handleDelete(order) {
    if (window.confirm(`Видалити угоду "${order.title}"?`)) {
      deleteOrder(order.id)
    }
  }

  const filtered = orders
    .filter((o) => filter === 'all' || o.status === filter)
    .sort((a, b) => b.date.localeCompare(a.date))

  const total = sumOrders(filtered)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Угоди</h1>
          <p className="subtitle">Замовлення та послуги для клієнтів</p>
        </div>
        {!showForm && (
          <button className="btn" onClick={openForm}>+ Нова угода</button>
        )}
      </div>

      {showForm && (
        <form className="card form" onSubmit={handleSubmit}>
          <h2>Нова угода</h2>
          <div className="form-grid">
            <label>
              Клієнт *
              <select name="clientId" value={form.clientId} onChange={handleChange}>
                <option value="">-- оберіть клієнта --</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <label>
              Назва послуги *
              <input name="title" value={form.title} onChange={handleChange} />
            </label>
            <label>
              Сума, грн *
              <input name="amount" type="number" min="0.01" step="0.01" required value={form.amount} onChange={handleChange} />
            </label>
            <label>
              Дата угоди
              <input name="date" type="date" required max={today()} value={form.date} onChange={handleChange} />
            </label>
            <label>
              Статус
              <select name="status" value={form.status} onChange={handleChange}>
                {Object.keys(statusNames).map((key) => (
                  <option key={key} value={key}>{statusNames[key]}</option>
                ))}
              </select>
            </label>
            {form.status === 'paid' && (
              <label>
                Дата оплати
                <input name="paidDate" type="date" min={form.date} max={today()} required
                  value={form.paidDate} onChange={handleChange} />
              </label>
            )}
          </div>
          {error && <p className="error">{error}</p>}
          <div className="form-buttons">
            <button type="submit" className="btn">Зберегти</button>
            <button type="button" className="btn btn-light" onClick={() => setShowForm(false)}>Скасувати</button>
          </div>
        </form>
      )}

      <div className="filters">
        <button className={filter === 'all' ? 'chip active' : 'chip'} onClick={() => setFilter('all')}>Усі</button>
        {Object.keys(statusNames).map((key) => (
          <button key={key} className={filter === key ? 'chip active' : 'chip'} onClick={() => setFilter(key)}>
            {statusNames[key]}
          </button>
        ))}
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Дата угоди</th>
              <th>Послуга</th>
              <th>Клієнт</th>
              <th>Сума</th>
              <th>Статус</th>
              <th>Дата оплати</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id}>
                <td data-label="Дата угоди">{formatDate(order.date)}</td>
                <td><b>{order.title}</b></td>
                <td data-label="Клієнт">{getClientName(clients, order)}</td>
                <td data-label="Сума">{formatMoney(order.amount)}</td>
                <td data-label="Статус">
                  <select
                    className={'status status-' + order.status}
                    value={order.status}
                    aria-label={'Статус угоди ' + order.title}
                    onChange={(e) => changeStatus(order, e.target.value)}
                  >
                    {Object.keys(statusNames).map((key) => (
                      <option key={key} value={key}>{statusNames[key]}</option>
                    ))}
                  </select>
                </td>
                <td data-label="Дата оплати">
                  {order.status === 'paid' ? (
                    <input type="date" className="payment-date" min={order.date} max={today()} required
                      aria-label={'Дата оплати за ' + order.title}
                      value={order.paidDate || order.date}
                      onChange={(e) => changePaymentDate(order, e.target)} />
                  ) : '—'}
                </td>
                <td className="actions">
                  <button className="btn-icon" onClick={() => handleDelete(order)} title="Видалити">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="empty">Угод немає</p>}
        <div className="table-total">Разом: {formatMoney(total)}</div>
      </div>
    </div>
  )
}

export default Orders
