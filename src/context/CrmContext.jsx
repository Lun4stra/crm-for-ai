import { createContext, useContext, useEffect, useState } from 'react'
import { demoClients, demoOrders, demoTasks, defaultSettings } from '../data/demoData'
import { groupDefaults } from '../utils/calc'

const CrmContext = createContext(null)

function loadData(key, fallback) {
  try {
    const storage = key === 'crm_chat' ? sessionStorage : localStorage
    const saved = JSON.parse(storage.getItem(key))
    if (Array.isArray(fallback)) return Array.isArray(saved) ? saved : fallback
    return saved || fallback
  } catch {
    return fallback
  }
}

function loadSettings() {
  const saved = loadData('crm_settings', {})
  const group = [1, 2, 3].includes(Number(saved.group)) ? Number(saved.group) : 3
  const settings = { ...defaultSettings, ...groupDefaults[group], ...saved, group }
  delete settings.apiKey

  if (group !== 3 && saved.fixedTax == null && saved.yearLimit === defaultSettings.yearLimit) {
    settings.yearLimit = groupDefaults[group].yearLimit
  }
  return settings
}

export function CrmProvider({ children }) {
  const [clients, setClients] = useState(() => loadData('crm_clients', demoClients))
  const [orders, setOrders] = useState(() => loadData('crm_orders', demoOrders))
  const [tasks, setTasks] = useState(() => loadData('crm_tasks', demoTasks))
  const [settings, setSettings] = useState(loadSettings)
  const [messages, setMessages] = useState(() => loadData('crm_chat', []))
  const [apiKey, setApiKey] = useState('')
  const [serverKey, setServerKey] = useState(false)
  const [storageError, setStorageError] = useState(false)

  function saveData(key, value) {
    try {
      const storage = key === 'crm_chat' ? sessionStorage : localStorage
      storage.setItem(key, JSON.stringify(value))
    } catch {
      setStorageError(true)
    }
  }

  useEffect(() => {
    saveData('crm_clients', clients)
  }, [clients])

  useEffect(() => {
    saveData('crm_orders', orders)
  }, [orders])

  useEffect(() => {
    saveData('crm_tasks', tasks)
  }, [tasks])

  useEffect(() => {
    saveData('crm_settings', settings)
  }, [settings])

  useEffect(() => {
    if (!messages.at(-1)?.pending) saveData('crm_chat', messages)
  }, [messages])

  useEffect(() => {
    if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return
    fetch('./api/gemini')
      .then((response) => response.json())
      .then((data) => setServerKey(data.enabled === true))
      .catch(() => setServerKey(false))
  }, [])

  function addClient(client) {
    const id = crypto.randomUUID()
    setClients((items) => [...items, { ...client, id }])
  }

  function updateClient(id, data) {
    setClients((items) => items.map((c) => (c.id === id ? { ...c, ...data } : c)))
  }

  function deleteClient(id) {
    const client = clients.find((c) => c.id === id)
    if (!client) return
    setClients((items) => items.filter((c) => c.id !== id))
    setOrders((items) => items.map((order) => {
      if (order.clientId !== id) return order
      return { ...order, clientId: null, clientName: client.name }
    }))
  }

  function addOrder(order) {
    const id = crypto.randomUUID()
    setOrders((items) => [...items, { ...order, id }])
  }

  function updateOrder(id, data) {
    setOrders((items) => items.map((o) => (o.id === id ? { ...o, ...data } : o)))
  }

  function deleteOrder(id) {
    setOrders((items) => items.filter((o) => o.id !== id))
  }

  function addTask(task) {
    const id = crypto.randomUUID()
    setTasks((items) => [...items, { ...task, id, done: false }])
  }

  function toggleTask(id) {
    setTasks((items) => items.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  function deleteTask(id) {
    setTasks((items) => items.filter((t) => t.id !== id))
  }

  function saveSettings(data, key) {
    setSettings(data)
    setApiKey(key.trim())
  }

  function resetData() {
    setClients(demoClients)
    setOrders(demoOrders)
    setTasks(demoTasks)
    setMessages([])
    setApiKey('')
    const defaults = { ...defaultSettings, useServerKey: false }
    delete defaults.apiKey
    setSettings(defaults)
    return defaults
  }

  const value = {
    clients, orders, tasks, settings,
    addClient, updateClient, deleteClient,
    addOrder, updateOrder, deleteOrder,
    addTask, toggleTask, deleteTask,
    saveSettings, resetData,
    messages, setMessages, apiKey, serverKey,
  }

  return (
    <CrmContext.Provider value={value}>
      {storageError && <p className="error" role="alert">Браузер не зберіг зміни. Перевірте доступ до сховища.</p>}
      {children}
    </CrmContext.Provider>
  )
}

export function useCrm() {
  return useContext(CrmContext)
}
