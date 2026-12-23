import { getStats, statusNames, today, formatMoney, formatDate, getClientName } from './calc.js'

export async function askGemini(question, history, data) {
  const { clients, orders, tasks, settings, apiKey } = data
  const stats = getStats(clients, orders, settings)
  const crm = {
    today: today(),
    activity: settings.activity,
    group: settings.group,
    taxPercent: settings.group === 3 ? settings.taxRate : null,
    warTaxPercent: settings.group === 3 ? settings.warTax : null,
    yearLimit: settings.yearLimit,
    incomeMonth: stats.incomeMonth,
    incomeYear: stats.incomeYear,
    singleTax: stats.singleTax,
    warTax: stats.warTax,
    esv: settings.esv,
    taxMonth: stats.taxMonth,
    debt: stats.debt,
    clients: clients.map((c) => c.name),
    orders: orders.map((o) => ({
      title: o.title,
      client: getClientName(clients, o),
      amount: o.amount,
      status: statusNames[o.status],
      date: o.date,
      paidDate: o.status === 'paid' ? o.paidDate || o.date : '',
    })),
    tasks: tasks.map((t) => ({ title: t.title, date: t.date, done: t.done })),
  }

  const request = { question, history: history.slice(-10), crm }
  if (apiKey) {
    const { generateAnswer } = await import('./gemini.js')
    return generateAnswer(apiKey, request)
  }

  const response = await fetch('./api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  if (!response.ok) throw new Error('Gemini')
  const result = await response.json()
  return result.answer
}

export function localAnswer(question, data) {
  const { clients, orders, tasks, settings } = data
  const stats = getStats(clients, orders, settings)
  const q = question.toLowerCase()
  const words = q.split(/[\s,.!?]+/)

  if (q.includes('ліміт')) {
    const left = settings.yearLimit - stats.incomeYear
    if (left < 0) return `Річний ліміт уже перевищено на ${formatMoney(-left)}.`
    return `Цього року надійшло ${formatMoney(stats.incomeYear)}. До ліміту залишилося ${formatMoney(left)}.`
  }

  if (q.includes('подат') || q.includes('єсв') || q.includes('військов') || q.includes('скільки сплатити')) {
    return `За цей місяць варто відкласти близько ${formatMoney(stats.taxMonth)}.
Єдиний податок — ${formatMoney(stats.singleTax)}, військовий збір — ${formatMoney(stats.warTax)}, ЄСВ — ${formatMoney(settings.esv)}.`
  }

  if (q.includes('порад') || q.includes('як збільш') || q.includes('рекоменд')) {
    const order = stats.unpaid[0]
    if (order) {
      return `Варто нагадати про оплату за «${order.title}». Клієнт — ${getClientName(clients, order)}, сума — ${formatMoney(order.amount)}.`
    }
    const best = stats.topClients[0]
    if (best) return `${best.name} — перше місце за сумою оплат (${formatMoney(best.total)}). Можна запропонувати ще одну послугу.`
    if (stats.activeCount) return `Зараз є угоди на ${formatMoney(stats.expected)}. Варто узгодити терміни й оплату з клієнтами.`
    if (orders.length) return 'Усі роботи закриті. Можна уточнити в клієнтів, чи потрібне продовження співпраці.'
    return 'Поки що немає угод. Додайте перше замовлення в розділі «Угоди».'
  }

  const owes = words.includes('винен') || words.includes('винна') || words.includes('винні')
  const unpaid = q.includes('не опла') || q.includes('неопла') || q.includes('не сплат') || q.includes('не плат')
  if (owes || unpaid || q.includes('борг')) {
    if (!stats.unpaid.length) return 'Усі виконані роботи оплачені.'
    const list = stats.unpaid.map((o) => `${getClientName(clients, o)} — ${formatMoney(o.amount)} за «${o.title}»`)
    return `Ще чекаєте на ${formatMoney(stats.debt)}.\n${list.join('\n')}`
  }

  if (q.includes('завдан') || q.includes('справ') || q.includes('нагад')) {
    const open = tasks.filter((t) => !t.done).sort((a, b) => a.date.localeCompare(b.date))
    if (!open.length) return 'На цей момент усі завдання виконані.'
    return open.map((t) => `${formatDate(t.date)} — ${t.title}`).join('\n')
  }

  if (q.includes('клієнт')) {
    if (!clients.length) return 'У списку поки немає клієнтів.'
    const top = stats.topClients.slice(0, 3).map((c) => `${c.name} — ${formatMoney(c.total)}`)
    if (!top.length) return `Клієнтів у базі — ${clients.length}. Від них ще немає оплат.`
    return `Усього клієнтів — ${clients.length}. Ось хто заплатив найбільше за весь час.\n${top.join('\n')}`
  }

  if (q.includes('дохід') || q.includes('зароб') || q.includes('прибут') || q.includes('гроші')) {
    return `За місяць надійшло ${formatMoney(stats.incomeMonth)}, а з початку року — ${formatMoney(stats.incomeYear)}.
У роботі ще ${formatMoney(stats.expected)}. За виконані замовлення залишилося отримати ${formatMoney(stats.debt)}.`
  }

  return 'Таке запитання в демо поки не розумію. Можете запитати «Який мій дохід?» або «Що в мене із завданнями?»'
}
