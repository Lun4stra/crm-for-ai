export const statusNames = {
  new: 'Нове',
  progress: 'В роботі',
  done: 'Виконано',
  paid: 'Оплачено',
}

const monthNames = ['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер', 'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру']

export function formatMoney(value) {
  return Number(value).toLocaleString('uk-UA', { maximumFractionDigits: 2 }) + ' грн'
}

export const groupDefaults = {
  1: { fixedTax: 332.8, fixedWarTax: 864.7, yearLimit: 1444049 },
  2: { fixedTax: 1729.4, fixedWarTax: 864.7, yearLimit: 7211598 },
  3: { taxRate: 5, warTax: 1, yearLimit: 10091049 },
}

export function today() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

export function formatDate(value) {
  return value ? value.split('-').reverse().join('.') : ''
}

export function getClientName(clients, order) {
  const client = clients.find((c) => c.id === order.clientId)
  if (client) return client.name
  return order.clientName ? order.clientName + ' (архів)' : 'Клієнт видалений'
}

export function sumOrders(orders) {
  const cents = orders.reduce((sum, order) => sum + Math.round(order.amount * 100), 0)
  return cents / 100
}

export function getStats(clients, orders, settings) {
  const now = today()
  const year = now.slice(0, 4)
  const month = Number(now.slice(5, 7)) - 1
  const paidOrders = orders.filter((o) => o.status === 'paid')

  function incomeFor(period) {
    return sumOrders(paidOrders.filter((order) => {
      const date = order.paidDate || order.date
      return date && date.startsWith(period) && date <= now
    }))
  }

  const incomeYear = incomeFor(year)
  const incomeMonth = incomeFor(now.slice(0, 7))
  const unpaid = orders.filter((o) => o.status === 'done')
  const active = orders.filter((o) => o.status === 'new' || o.status === 'progress')

  const group = Number(settings.group)
  let singleTax, warTax
  if (group === 3) {
    const cents = Math.round(incomeMonth * 100)
    singleTax = Math.round(cents * settings.taxRate / 100) / 100
    warTax = Math.round(cents * settings.warTax / 100) / 100
  } else {
    singleTax = Number(settings.fixedTax ?? groupDefaults[group].fixedTax)
    warTax = Number(settings.fixedWarTax ?? groupDefaults[group].fixedWarTax)
  }
  const taxMonth = Math.round((singleTax + warTax + Number(settings.esv)) * 100) / 100
  const limitPercent = settings.yearLimit > 0 ? (incomeYear / settings.yearLimit) * 100 : 0

  const byMonth = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Number(year), month - i, 1)
    const m = d.getMonth()
    const period = d.getFullYear() + '-' + String(m + 1).padStart(2, '0')
    byMonth.push({ label: monthNames[m], value: incomeFor(period) })
  }

  const topClients = clients
    .map((client) => {
      const total = sumOrders(paidOrders.filter((o) => o.clientId === client.id))
      return { name: client.name, total }
    })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total)

  return {
    incomeMonth,
    incomeYear,
    debt: sumOrders(unpaid),
    unpaid,
    expected: sumOrders(active),
    activeCount: active.length,
    singleTax,
    warTax,
    taxMonth,
    limitPercent,
    byMonth,
    topClients,
  }
}
