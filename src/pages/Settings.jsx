import { useState } from 'react'
import { useCrm } from '../context/CrmContext'
import { groupDefaults } from '../utils/calc'

function Settings() {
  const { settings, apiKey, serverKey, saveSettings, resetData } = useCrm()
  const [form, setForm] = useState(settings)
  const [key, setKey] = useState(apiKey)
  const [saved, setSaved] = useState(false)
  const fixed = form.group !== 3

  function handleChange(e) {
    const { name, value } = e.target
    if (name === 'group') {
      const group = Number(value)
      setForm({ ...form, ...groupDefaults[group], group })
    } else {
      setForm({ ...form, [name]: value })
    }
    setSaved(false)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const data = { ...form, esv: Number(form.esv), yearLimit: Number(form.yearLimit) }
    if (fixed) {
      data.fixedTax = Number(form.fixedTax)
      data.fixedWarTax = Number(form.fixedWarTax)
    } else {
      data.taxRate = Number(form.taxRate)
      data.warTax = Number(form.warTax)
    }
    saveSettings(data, key)
    setKey(key.trim())
    setSaved(true)
  }

  function handleReset() {
    if (window.confirm('Повернути демо-дані? Це скине налаштування, очистить чат і видалить ваші записи.')) {
      const newSettings = resetData()
      setForm(newSettings)
      setKey('')
      setSaved(false)
    }
  }

  return (
    <div>
      <h1>Налаштування</h1>
      <p className="subtitle">Дані підприємця та параметри оподаткування</p>

      <form className="card form" onSubmit={handleSubmit}>
        <h2>Підприємець</h2>
        <div className="form-grid">
          <label>
            Назва ФОП
            <input name="ownerName" value={form.ownerName} onChange={handleChange} />
          </label>
          <label>
            Вид діяльності
            <input name="activity" value={form.activity} onChange={handleChange} />
          </label>
        </div>

        <h2>Оподаткування</h2>
        <p className="muted small form-hint">
          {fixed
            ? 'За замовчуванням тут максимальна сума єдиного податку на 2026 рік. Можна вказати суму для своєї громади.'
            : 'На 2026 рік єдиний податок становить 5% без ПДВ або 3% із ПДВ. ПДВ окремо не розраховується.'}
        </p>
        <div className="form-grid">
          <label>
            Група єдиного податку
            <select name="group" value={form.group} onChange={handleChange}>
              <option value="1">1 група</option>
              <option value="2">2 група</option>
              <option value="3">3 група</option>
            </select>
          </label>
          <label>
            {fixed ? 'Єдиний податок за місяць, грн' : 'Єдиний податок, %'}
            <input name={fixed ? 'fixedTax' : 'taxRate'} type="number" min="0" step="0.01" required
              max={fixed ? groupDefaults[form.group].fixedTax : 100}
              value={fixed ? form.fixedTax : form.taxRate} onChange={handleChange} />
          </label>
          <label>
            {fixed ? 'Військовий збір за місяць, грн' : 'Військовий збір, %'}
            <input name={fixed ? 'fixedWarTax' : 'warTax'} type="number" min="0" step="0.01" required
              max={fixed ? undefined : 100}
              value={fixed ? form.fixedWarTax : form.warTax} onChange={handleChange} />
          </label>
          <label>
            ЄСВ на місяць, грн
            <input name="esv" type="number" min="0" required step="0.01" value={form.esv} onChange={handleChange} />
          </label>
          <label>
            Річний ліміт доходу, грн
            <input name="yearLimit" type="number" min="1" required value={form.yearLimit} onChange={handleChange} />
          </label>
        </div>

        <h2>AI-консультант</h2>
        <label>
          API-ключ Google Gemini
          <input
            name="apiKey"
            type="password"
            value={key}
            autoComplete="off"
            onChange={(e) => {
              setKey(e.target.value)
              setSaved(false)
            }}
            placeholder="Ключ для цієї вкладки"
          />
        </label>
        <p className="muted small form-hint">Введений ключ діє до оновлення сторінки. Без ключа працює демо-режим.</p>
        {serverKey && (
          <label className="server-key">
            <input type="checkbox" checked={form.useServerKey !== false}
              onChange={(e) => {
                setForm({ ...form, useServerKey: e.target.checked })
                setSaved(false)
              }} />
            Використовувати ключ із .env, якщо поле порожнє
          </label>
        )}

        <div className="form-buttons">
          <button type="submit" className="btn">Зберегти</button>
          {saved && <span className="success">Збережено!</span>}
        </div>
      </form>

      <div className="card">
        <h2>Дані</h2>
        <p className="muted">Клієнти, угоди й завдання зберігаються в цьому браузері. Історія чату доступна до закриття вкладки.</p>
        <button className="btn btn-danger" onClick={handleReset}>Скинути до демо-даних</button>
      </div>
    </div>
  )
}

export default Settings
