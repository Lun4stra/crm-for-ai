function dateAgo(days) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString().slice(0, 10)
}

export const demoClients = [
  { id: 1, name: 'Олена Шевчук', phone: '+380671234567', email: 'olena.sh@gmail.com', company: 'Кав\'ярня "Зерно"', note: 'Постійний клієнт, оплачує вчасно' },
  { id: 2, name: 'Андрій Мельник', phone: '+380509876543', email: 'melnyk.a@ukr.net', company: 'СТО "Автодок"', note: 'Хоче сайт з онлайн-записом' },
  { id: 3, name: 'Ірина Бондар', phone: '+380631112233', email: 'irina.bondar@gmail.com', company: 'Салон краси "Ірис"', note: '' },
  { id: 4, name: 'Сергій Ткаченко', phone: '+380965554433', email: 'tkachenko@meta.ua', company: 'ФОП Ткаченко (меблі)', note: 'Потрібен інтернет-магазин' },
  { id: 5, name: 'Наталія Кравець', phone: '+380993332211', email: 'n.kravets@gmail.com', company: 'Школа англійської "Easy"', note: 'Зв\'язуватись тільки у Viber' },
]

export const demoOrders = [
  { id: 1, clientId: 1, title: 'Лендінг для кав\'ярні', amount: 12000, status: 'paid', date: dateAgo(150) },
  { id: 2, clientId: 3, title: 'Сторінка послуг салону', amount: 8500, status: 'paid', date: dateAgo(120) },
  { id: 3, clientId: 1, title: 'Онлайн-меню з QR-кодом', amount: 4500, status: 'paid', date: dateAgo(95) },
  { id: 4, clientId: 2, title: 'Сайт СТО з онлайн-записом', amount: 18000, status: 'paid', date: dateAgo(70) },
  { id: 5, clientId: 5, title: 'Сайт мовної школи', amount: 15000, status: 'paid', date: dateAgo(40) },
  { id: 6, clientId: 3, title: 'Налаштування реклами Instagram', amount: 6000, status: 'paid', date: dateAgo(12) },
  { id: 7, clientId: 4, title: 'Інтернет-магазин меблів', amount: 35000, status: 'progress', date: dateAgo(8) },
  { id: 8, clientId: 2, title: 'Технічна підтримка сайту (місяць)', amount: 3000, status: 'done', date: dateAgo(5) },
  { id: 9, clientId: 5, title: 'Додати розклад занять', amount: 2500, status: 'new', date: dateAgo(1) },
]

export const demoTasks = [
  { id: 1, title: 'Зателефонувати Сергію щодо дизайну магазину', date: dateAgo(-1), done: false },
  { id: 2, title: 'Нагадати Андрію про оплату підтримки', date: dateAgo(0), done: false },
  { id: 3, title: 'Сплатити ЄСВ за квартал', date: dateAgo(-10), done: false },
  { id: 4, title: 'Надіслати рахунок Наталії', date: dateAgo(3), done: true },
]

export const defaultSettings = {
  ownerName: 'ФОП Коваленко Д.О.',
  activity: 'Розробка сайтів та просування в соцмережах',
  group: 3,
  taxRate: 5,
  warTax: 1,
  esv: 1902.34,
  yearLimit: 10091049,
  apiKey: '',
}
