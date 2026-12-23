import { useState } from 'react'
import { useCrm } from '../context/CrmContext'
import { formatMoney, sumOrders } from '../utils/calc'

const emptyForm = { name: '', phone: '', email: '', company: '', note: '' }

function Clients() {
  const { clients, orders, addClient, updateClient, deleteClient } = useCrm()
  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (form.name.trim() === '' || form.phone.trim() === '') {
      setError('Вкажіть ім\'я та телефон клієнта')
      return
    }
    const client = { ...form, name: form.name.trim(), phone: form.phone.trim() }
    if (editId) {
      updateClient(editId, client)
    } else {
      addClient(client)
    }
    closeForm()
  }

  function startEdit(client) {
    setForm(client)
    setEditId(client.id)
    setShowForm(true)
    setError('')
  }

  function closeForm() {
    setForm(emptyForm)
    setEditId(null)
    setShowForm(false)
    setError('')
  }

  function handleDelete(client) {
    if (window.confirm(`Видалити клієнта ${client.name}? Ім’я залишиться в угодах. Контакти й примітка видаляться.`)) {
      deleteClient(client.id)
    }
  }

  function getClientTotal(id) {
    return sumOrders(orders.filter((o) => o.clientId === id && o.status === 'paid'))
  }

  const filtered = clients.filter((c) => {
    const text = [c.name, c.company, c.phone, c.email].join(' ').toLowerCase()
    return text.includes(search.trim().toLowerCase())
  })

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Клієнти</h1>
          <p className="subtitle">Усього: {clients.length}</p>
        </div>
        {!showForm && (
          <button className="btn" onClick={() => setShowForm(true)}>+ Додати клієнта</button>
        )}
      </div>

      {showForm && (
        <form className="card form" onSubmit={handleSubmit}>
          <h2>{editId ? 'Редагування клієнта' : 'Новий клієнт'}</h2>
          <div className="form-grid">
            <label>
              Ім'я *
              <input name="name" value={form.name} onChange={handleChange} />
            </label>
            <label>
              Телефон *
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="+380..." />
            </label>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={handleChange} />
            </label>
            <label>
              Компанія
              <input name="company" value={form.company} onChange={handleChange} />
            </label>
          </div>
          <label>
            Примітка
            <textarea name="note" value={form.note} onChange={handleChange} rows="2" />
          </label>
          {error && <p className="error">{error}</p>}
          <div className="form-buttons">
            <button type="submit" className="btn">Зберегти</button>
            <button type="button" className="btn btn-light" onClick={closeForm}>Скасувати</button>
          </div>
        </form>
      )}

      <input
        className="search"
        placeholder="Пошук за ім'ям, компанією, телефоном..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ім'я</th>
              <th>Компанія</th>
              <th>Телефон</th>
              <th>Email</th>
              <th>Оплачено</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((client) => (
              <tr key={client.id}>
                <td>
                  <b>{client.name}</b>
                  {client.note && <div className="muted small">{client.note}</div>}
                </td>
                <td data-label="Компанія">{client.company || '—'}</td>
                <td data-label="Телефон">{client.phone}</td>
                <td data-label="Email">{client.email || '—'}</td>
                <td data-label="Оплачено">{formatMoney(getClientTotal(client.id))}</td>
                <td className="actions">
                  <button className="btn-icon" onClick={() => startEdit(client)} title="Редагувати">✏️</button>
                  <button className="btn-icon" onClick={() => handleDelete(client)} title="Видалити">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="empty">Клієнтів не знайдено</p>}
      </div>
    </div>
  )
}

export default Clients
