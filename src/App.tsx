import { FormEvent, useEffect, useMemo, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

type Lang = 'kk' | 'ru'
type Screen = 'login' | 'map' | 'campus' | 'detail' | 'update' | 'success'
type Tone = 'success' | 'warning' | 'danger'
type Copy = Record<string, string>

const strings: Record<Lang, Copy> = {
  kk: {
    subtitle: 'AIU Campus жағдайы — бір жерден',
    login: 'Кіру',
    email: 'Университет email',
    password: 'Құпиясөз',
    passwordPlaceholder: 'кемінде 6 таңба',
    screenMap: 'Экрандар картасы',
    logout: 'Шығу',
    refresh: 'Жаңарту',
    retry: 'Қайталау',
    back: 'Артқа',
    greeting: 'Сәлем, Аружан!',
    situation: 'Қазіргі жағдай:',
    ago: 'мин бұрын',
    floor1: '1-қабат',
    floor2: '2-қабат',
    floor3: '3-қабат',
    floor4: '4-қабат',
    floor5: '5-қабат',
    cafe: 'Кофейня',
    quiet: 'Тыныш аймақ',
    wc: 'Дәретхана',
    empty: 'Бос',
    medium: 'Орташа',
    occupied: 'Толы',
    crowded: 'Адам көп',
    fewPeople: 'Адам аз',
    available: 'Бос орын бар',
    fewPlaces: 'Орындар аз',
    noPlaces: 'Орын жоқ',
    queueLong: 'Кезек көп',
    queueMedium: 'Кезек орташа',
    queueShort: 'Кезек азайды',
    about: 'Орын туралы',
    updated: 'Соңғы жаңарту',
    updatedBy: 'Жаңартқан',
    rooms: 'Кабинеттер',
    roomsCount: 'Кабинеттер (7)',
    separateStatuses: 'Қабаттың жалпы жағдайы мен әр кабинеттің жағдайы бөлек жаңартылады',
    history: 'Тарих',
    updateStatus: 'Жағдайды жаңарту',
    updateFloor: 'Қабат жағдайын жаңарту',
    updateRoom: 'Кабинет жағдайын жаңарту',
    howNow: 'қазір қалай?',
    description: 'Сипаттама (≤ 120 таңба)',
    descriptionHint: 'Не байқадыңыз? Қысқаша жазыңыз…',
    send: 'Жіберу',
    cancel: 'Бас тарту',
    thanks: 'Рақмет!',
    statusUpdated: 'жағдайы жаңартылды',
    campusReturn: 'Кампусқа оралу',
    placeReturn: 'Орынға қайту',
    noLocations: 'Әзірге орындар жоқ',
    noLocationsBody: 'Әкімші орындарды қосқанша деректер көрсетілмейді',
    loadError: 'Деректерді жүктеу мүмкін болмады',
    loadErrorBody: 'Серверге қосылу мүмкін болмады. Серверді іске қосып, қайталап көріңіз.',
    emailError: 'Email форматы дұрыс емес',
    passwordError: 'Құпиясөз кемінде 6 таңба болуы керек',
    serverError: 'Сервер қатесі. Кейінірек қайталаңыз.',
    selectError: 'Алдымен жағдайды таңдаңыз',
    lengthError: 'Сипаттама 120 таңбадан аспауы керек',
    banner: 'Campus Flow сервері мен SQLite дерекқоры қосылған.',
    normal: 'Қалыпты',
    emptyState: 'Бос',
    errorState: 'Қате',
    free: 'Бос',
    average: 'Орташа',
    busy: 'Толы',
    advantages1: 'Орындардың жүктемесін нақты уақытта көр',
    advantages2: 'Статусты 10 секундта жаңарт',
    advantages3: 'Басқа студенттерге көмектес',
    welcome: 'Қайта қош келдіңіз',
    demoHint: 'Демо үшін дұрыс email және 6+ таңбалы құпиясөз енгізіңіз.',
    currentStatus: 'Ағымдағы статус',
    today: 'Бүгін',
    optional: 'міндетті емес',
    thanksBody: 'Сіздің жауабыңыз кампустағы басқа студенттерге көмектеседі.',
    onlyPlaceChanged: 'Тек осы орынның жағдайы өзгерді.',
    returnFloor: 'қабатқа қайту',
    list: 'Тізім',
    live: 'НАҚТЫ УАҚЫТ',
    places: 'Орындар',
    scenarios: 'Сценарийлер',
    components: 'Компоненттер',
    mapLead: 'Campus Flow прототипінің негізгі ағыны',
    open: 'Ашу',
  },
  ru: {
    subtitle: 'Ситуация на кампусе AIU — в одном месте',
    login: 'Войти',
    email: 'Университетский email',
    password: 'Пароль',
    passwordPlaceholder: 'не менее 6 символов',
    screenMap: 'Карта экранов',
    logout: 'Выйти',
    refresh: 'Обновить',
    retry: 'Повторить',
    back: 'Назад',
    greeting: 'Привет, Аружан!',
    situation: 'Текущая ситуация:',
    ago: 'мин назад',
    floor1: '1 этаж',
    floor2: '2 этаж',
    floor3: '3 этаж',
    floor4: '4 этаж',
    floor5: '5 этаж',
    cafe: 'Кофейня',
    quiet: 'Тихая зона',
    wc: 'Туалет',
    empty: 'Свободно',
    medium: 'Средне',
    occupied: 'Занято',
    crowded: 'Много людей',
    fewPeople: 'Мало людей',
    available: 'Есть свободные места',
    fewPlaces: 'Мало мест',
    noPlaces: 'Мест нет',
    queueLong: 'Большая очередь',
    queueMedium: 'Средняя очередь',
    queueShort: 'Очередь уменьшилась',
    about: 'О месте',
    updated: 'Последнее обновление',
    updatedBy: 'Обновил(а)',
    rooms: 'Кабинеты',
    roomsCount: 'Кабинеты (7)',
    separateStatuses: 'Общий статус этажа и статус каждого кабинета обновляются отдельно',
    history: 'История',
    updateStatus: 'Обновить статус',
    updateFloor: 'Обновить статус этажа',
    updateRoom: 'Обновить статус кабинета',
    howNow: 'как сейчас?',
    description: 'Описание (не более 120 символов)',
    descriptionHint: 'Что вы заметили? Напишите кратко…',
    send: 'Отправить',
    cancel: 'Отмена',
    thanks: 'Спасибо!',
    statusUpdated: 'Статус места обновлён',
    campusReturn: 'Вернуться на кампус',
    placeReturn: 'Вернуться к месту',
    noLocations: 'Пока нет мест',
    noLocationsBody: 'Данные появятся, когда администратор добавит места',
    loadError: 'Не удалось загрузить данные',
    loadErrorBody: 'Не удалось подключиться к серверу. Запустите сервер и попробуйте снова.',
    emailError: 'Неверный формат email',
    passwordError: 'Пароль должен быть не короче 6 символов',
    serverError: 'Ошибка сервера. Повторите позже.',
    selectError: 'Сначала выберите статус',
    lengthError: 'Описание не должно превышать 120 символов',
    banner: 'Сервер Campus Flow и база данных SQLite подключены.',
    normal: 'Обычный',
    emptyState: 'Пусто',
    errorState: 'Ошибка',
    free: 'Свободно',
    average: 'Средне',
    busy: 'Занято',
    advantages1: 'Смотри загрузку мест в реальном времени',
    advantages2: 'Обновляй статус за 10 секунд',
    advantages3: 'Помогай другим студентам',
    welcome: 'С возвращением',
    demoHint: 'Для демо введите корректный email и пароль из 6+ символов.',
    currentStatus: 'Текущий статус',
    today: 'Сегодня',
    optional: 'необязательно',
    thanksBody: 'Ваш ответ поможет другим студентам на кампусе.',
    onlyPlaceChanged: 'Изменился только статус этого места.',
    returnFloor: 'этаж',
    list: 'Список',
    live: 'В РЕАЛЬНОМ ВРЕМЕНИ',
    places: 'Места',
    scenarios: 'Сценарии',
    components: 'Компоненты',
    mapLead: 'Основной поток прототипа Campus Flow',
    open: 'Открыть',
  },
}

type Place = {
  id: string
  emoji: string
  nameKey: string
  statusKey: string
  tone: Tone
  minutes: number
  author: string
  rooms?: string[]
  kind: 'floor' | 'room' | 'cafe' | 'quiet'
  parentId?: string
  floor?: number
}

const floorStatuses: { key: string; tone: Tone }[] = [
  { key: 'crowded', tone: 'danger' },
  { key: 'medium', tone: 'warning' },
  { key: 'fewPeople', tone: 'success' },
  { key: 'empty', tone: 'success' },
]

const roomStatuses: { key: string; tone: Tone }[] = [
  { key: 'empty', tone: 'success' },
  { key: 'medium', tone: 'warning' },
  { key: 'occupied', tone: 'danger' },
]

const floors: Place[] = Array.from({ length: 5 }, (_, index) => {
  const floor = index + 1
  const presets = [
    { statusKey: 'crowded', tone: 'danger' as Tone, minutes: 4, author: 'Айдана' },
    { statusKey: 'fewPeople', tone: 'success' as Tone, minutes: 9, author: 'Нұрлан' },
    { statusKey: 'medium', tone: 'warning' as Tone, minutes: 6, author: 'Мәдина' },
    { statusKey: 'empty', tone: 'success' as Tone, minutes: 12, author: 'Арман' },
    { statusKey: 'fewPeople', tone: 'success' as Tone, minutes: 8, author: 'Сая' },
  ]
  return {
    id: `floor-${floor}`, emoji: '🏢', nameKey: `floor${floor}`, ...presets[index],
    rooms: Array.from({ length: 7 }, (_, room) => `${floor}0${room + 1}`), kind: 'floor', floor,
  }
})

const rooms: Place[] = floors.flatMap((floorPlace) =>
  floorPlace.rooms!.map((room, index) => ({
    id: `room-${room}`, emoji: '🚪', nameKey: room, statusKey: index % 3 === 0 ? 'occupied' : index % 3 === 1 ? 'medium' : 'empty',
    tone: (index % 3 === 0 ? 'danger' : index % 3 === 1 ? 'warning' : 'success') as Tone,
    minutes: 3 + index * 2, author: ['Аружан', 'Данияр', 'Әлия'][index % 3], kind: 'room' as const,
    parentId: floorPlace.id, floor: floorPlace.floor,
  })),
)

const initialPlaces: Place[] = [
  ...floors,
  { id: 'cafe', emoji: '☕', nameKey: 'cafe', statusKey: 'queueLong', tone: 'danger', minutes: 2, author: 'Дана', kind: 'cafe' },
  { id: 'quiet', emoji: '📚', nameKey: 'quiet', statusKey: 'empty', tone: 'success', minutes: 15, author: 'Ерлан', kind: 'quiet' },
  ...rooms,
]

const options: Record<string, { key: string; tone: Tone }[]> = {
  cafe: [{ key: 'queueLong', tone: 'danger' }, { key: 'queueMedium', tone: 'warning' }, { key: 'queueShort', tone: 'success' }],
  floor: floorStatuses,
  room: roomStatuses,
  quiet: roomStatuses,
}

function Button({ children, variant = 'primary', onClick, type = 'button', disabled }: {
  children: React.ReactNode; variant?: 'primary' | 'secondary' | 'text'; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean
}) {
  return <button className={`button button--${variant}`} onClick={onClick} type={type} disabled={disabled}>{children}</button>
}

function Badge({ children, tone }: { children: React.ReactNode; tone: Tone }) {
  return <span className={`badge badge--${tone}`}>{children}</span>
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>
}

function LanguageSwitch({ lang, setLang, compact = false }: { lang: Lang; setLang: (lang: Lang) => void; compact?: boolean }) {
  return (
    <div className={`language-switch ${compact ? 'language-switch--compact' : ''}`} aria-label="Language">
      <button className={lang === 'kk' ? 'active' : ''} onClick={() => setLang('kk')}>{compact ? 'ҚАЗ' : 'Қазақша'}</button>
      <button className={lang === 'ru' ? 'active' : ''} onClick={() => setLang('ru')}>{compact ? 'РУС' : 'Русский'}</button>
    </div>
  )
}

function ThemeToggle({ theme, setTheme }: { theme: 'light' | 'dark'; setTheme: (theme: 'light' | 'dark') => void }) {
  return (
    <button className="theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Theme">
      <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
    </button>
  )
}

function Banner({ text }: { text: string }) {
  return <div className="banner"><span>⚠</span><span>{text}</span></div>
}

function App() {
  const browserLang = navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'kk'
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('campus-lang') as Lang) || browserLang)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => localStorage.getItem('campus-theme') === 'dark' ? 'dark' : 'light')
  const [screen, setScreen] = useState<Screen>('login')
  const [selectedId, setSelectedId] = useState('cafe')
  const [places, setPlaces] = useState<Place[]>(initialPlaces)
  const [currentEmail, setCurrentEmail] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({})
  const [listState, setListState] = useState<'normal' | 'empty' | 'error'>('normal')
  const [choice, setChoice] = useState<{ key: string; tone: Tone } | null>(null)
  const [description, setDescription] = useState('')
  const [formError, setFormError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [toast, setToast] = useState(false)
  const [highlight, setHighlight] = useState(false)
  const [history, setHistory] = useState<Record<string, string[]>>({})
  const t = strings[lang]
  const selected = useMemo(() => places.find((place) => place.id === selectedId) || places[2], [places, selectedId])
  const topPlaces = useMemo(() => places.filter((place) => !place.parentId), [places])
  const selectedRooms = useMemo(() => places.filter((place) => place.parentId === selected.id), [places, selected.id])
  const parentFloor = selected.parentId ? places.find((place) => place.id === selected.parentId) : undefined
  const placeName = (place: Place) => place.kind === 'room'
    ? (lang === 'kk' ? `${place.nameKey} кабинет` : `Кабинет ${place.nameKey}`)
    : t[place.nameKey]
  const actionLabel = selected.kind === 'floor' ? t.updateFloor : selected.kind === 'room' ? t.updateRoom : t.updateStatus
  const floorReturnLabel = parentFloor
    ? (lang === 'kk' ? `${parentFloor.floor}-қабатқа қайту` : `Вернуться на ${parentFloor.floor} этаж`)
    : ''

  const refreshPlaces = async () => {
    try {
      const response = await fetch(`${API_BASE}/places`)
      if (!response.ok) throw new Error('API error')
      const data: Place[] = await response.json()
      setPlaces(data)
      setListState('normal')
    } catch {
      setListState('error')
    }
  }

  const loadHistory = async (placeId: string) => {
    try {
      const response = await fetch(`${API_BASE}/places/${placeId}/history`)
      if (!response.ok) throw new Error('API error')
      const data: { statusKey: string; description: string; createdAt: string; email: string | null }[] = await response.json()
      const formatted = data.map((item) => {
        const time = new Date(`${item.createdAt.replace(' ', 'T')}Z`).toLocaleTimeString(lang === 'kk' ? 'kk-KZ' : 'ru-RU', { hour: '2-digit', minute: '2-digit' })
        return `${time} — ${t[item.statusKey] || item.statusKey}${item.description ? `: ${item.description}` : ''}`
      })
      setHistory((current) => ({ ...current, [placeId]: formatted }))
    } catch {
      // Тарихты жүктеу қатесі негізгі статустарды көрсетуге кедергі жасамайды.
    }
  }

  useEffect(() => { refreshPlaces() }, [])

  useEffect(() => { localStorage.setItem('campus-lang', lang); document.documentElement.lang = lang }, [lang])
  useEffect(() => { localStorage.setItem('campus-theme', theme); document.documentElement.dataset.theme = theme }, [theme])

  const navigate = (next: Screen) => {
    setScreen(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openPlace = (id: string) => {
    setSelectedId(id)
    setChoice(null)
    setDescription('')
    setFormError('')
    loadHistory(id)
    navigate('detail')
  }

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault()
    const errors: Record<string, string> = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = t.emailError
    if (password.length < 6) errors.password = t.passwordError
    setLoginErrors(errors)
    if (Object.keys(errors).length) return
    try {
      const response = await fetch(`${API_BASE}/auth/demo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || t.serverError)
      setCurrentEmail(data.user.email)
      await refreshPlaces()
      navigate('campus')
    } catch {
      setLoginErrors({ server: t.serverError })
    }
  }

  const openUpdate = () => {
    setChoice(null)
    setDescription('')
    setFormError('')
    setModalOpen(true)
  }

  const submitUpdate = async (event: FormEvent) => {
    event.preventDefault()
    if (!choice) return setFormError(t.selectError)
    if (description.length > 120) return setFormError(t.lengthError)
    try {
      const response = await fetch(`${API_BASE}/places/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          statusKey: choice.key,
          description,
          author: currentEmail ? currentEmail.split('@')[0] : 'Студент',
          email: currentEmail,
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || t.serverError)
      setPlaces((current) => current.map((place) => place.id === selected.id ? data.place : place))
      await loadHistory(selected.id)
      setModalOpen(false)
      setToast(true)
      setHighlight(true)
      setTimeout(() => setToast(false), 3200)
      setTimeout(() => setHighlight(false), 2000)
      navigate('success')
    } catch {
      setFormError(t.serverError)
    }
  }

  const stats = {
    success: topPlaces.filter((p) => p.tone === 'success').length,
    warning: topPlaces.filter((p) => p.tone === 'warning').length,
    danger: topPlaces.filter((p) => p.tone === 'danger').length,
  }

  const Controls = ({ compact = false }: { compact?: boolean }) => (
    <div className="control-cluster">
      <LanguageSwitch lang={lang} setLang={setLang} compact={compact} />
      <ThemeToggle theme={theme} setTheme={setTheme} />
    </div>
  )

  const TopBar = () => (
    <header className="desktop-topbar">
      <button className="brand-button" onClick={() => navigate('campus')}>📍 <strong>Campus Flow</strong></button>
      <div className="topbar-actions"><Controls /><span className="user-chip">АА</span><span className="user-name">Аружан А.</span><Button variant="text" onClick={() => navigate('login')}>{t.logout}</Button></div>
    </header>
  )

  const MobileNav = ({ back }: { back: () => void }) => (
    <nav className="mobile-nav">
      <button onClick={back}>← {t.back}</button>
      <span>Campus Flow</span>
      <Controls compact />
    </nav>
  )

  const PlaceItem = ({ place, selectedStyle = false, card = false }: { place: Place; selectedStyle?: boolean; card?: boolean }) => (
    <button
      className={`${card ? 'location-card' : 'location-row'} ${selectedStyle ? 'selected' : ''} ${highlight && place.id === selectedId ? 'highlight' : ''}`}
      onClick={() => openPlace(place.id)}
    >
      <span className="place-emoji">{place.emoji}</span>
      <span className="place-copy"><strong>{placeName(place)}</strong><small>{place.minutes === 0 ? (lang === 'kk' ? 'қазір' : 'сейчас') : `${place.minutes} ${t.ago}`} · {place.author}</small></span>
      <Badge tone={place.tone}>{t[place.statusKey]}</Badge>
    </button>
  )

  const DetailPanel = () => (
    <section className="detail-panel">
      {parentFloor && <button className="parent-link" onClick={() => openPlace(parentFloor.id)}>← {placeName(parentFloor)}</button>}
      <div className="detail-panel-head">
        <div className="detail-title"><span>{selected.emoji}</span><div><small>{t.about}</small><h1>{placeName(selected)}</h1></div></div>
        <Button onClick={openUpdate}>{actionLabel}</Button>
      </div>
      <Card className="status-card">
        <div><small>{t.currentStatus}</small><Badge tone={selected.tone}>{t[selected.statusKey]}</Badge></div>
        <dl><div><dt>{t.updated}</dt><dd>{selected.minutes === 0 ? (lang === 'kk' ? 'Қазір' : 'Только что') : `${selected.minutes} ${t.ago}`}</dd></div><div><dt>{t.updatedBy}</dt><dd>{selected.author}</dd></div></dl>
      </Card>
      {selected.kind === 'floor' && (
        <Card>
          <div className="section-head"><h2>{t.roomsCount}</h2><span className="tag">7</span></div>
          <p className="rooms-hint">{t.separateStatuses}</p>
          <div className="room-summary">
            <span><Badge tone="success">{selectedRooms.filter((room) => room.tone === 'success').length}</Badge>{t.free}</span>
            <span><Badge tone="warning">{selectedRooms.filter((room) => room.tone === 'warning').length}</Badge>{t.average}</span>
            <span><Badge tone="danger">{selectedRooms.filter((room) => room.tone === 'danger').length}</Badge>{t.busy}</span>
          </div>
          <div className="room-grid">{selectedRooms.map((room) => <PlaceItem key={room.id} place={room} />)}</div>
        </Card>
      )}
      <Card>
        <div className="section-head"><h2>{t.history}</h2><span className="tag">{t.today}</span></div>
        <ul className="timeline">
          {(history[selected.id] || []).map((item) => <li key={item}>{item}</li>)}
        </ul>
      </Card>
      {screen === 'success' && (
        <div className="desktop-result-actions">
          <Button onClick={() => navigate('campus')}>{t.campusReturn}</Button>
          <Button variant="secondary" onClick={() => navigate('detail')}>{t.placeReturn}</Button>
          {parentFloor && <Button variant="secondary" onClick={() => openPlace(parentFloor.id)}>{floorReturnLabel}</Button>}
        </div>
      )}
    </section>
  )

  const renderUpdateForm = (modal = false) => (
    <form className="update-form" onSubmit={submitUpdate}>
      <div className="update-form-head"><div><span className="tag">{actionLabel}</span><h1>{selected.emoji} {placeName(selected)}: {t.howNow}</h1></div>{modal && <button type="button" className="close-button" onClick={() => setModalOpen(false)}>×</button>}</div>
      <div className="option-grid">
        {(options[selected.kind] || roomStatuses).map((option) => (
          <button type="button" key={option.key} className={`option-button ${choice?.key === option.key ? 'selected' : ''}`} onClick={() => { setChoice(option); setFormError('') }}>{t[option.key]}</button>
        ))}
      </div>
      {formError === t.selectError && <small className="error-text">{formError}</small>}
      <label className="field textarea-field"><span>{t.description} <em>({t.optional})</em></span><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t.descriptionHint} className={description.length > 120 ? 'input-error' : ''} /><small className={`counter ${description.length > 120 ? 'over' : ''}`}>{description.length}/120</small></label>
      {formError === t.lengthError && <small className="error-text">{formError}</small>}
      <div className="form-actions"><Button type="submit">{t.send}</Button>{modal && <Button variant="secondary" onClick={() => setModalOpen(false)}>{t.cancel}</Button>}</div>
    </form>
  )

  return (
    <main className={`app-shell screen-${screen}`}>
      {screen !== 'login' && <TopBar />}
      {screen !== 'login' && <div className="banner-wrap"><Banner text={t.banner} /></div>}

      {screen === 'login' && (
        <div className="login-layout">
          <section className="login-brand-panel">
            <div className="login-brand-content"><div className="login-pin">📍</div><h1>Campus Flow</h1><p>{t.subtitle}</p><ul><li>✓ {t.advantages1}</li><li>✓ {t.advantages2}</li><li>✓ {t.advantages3}</li></ul></div>
          </section>
          <section className="login-form-side">
            <div className="login-controls"><Controls /></div>
            <div className="login-banner"><Banner text={t.banner} /></div>
            <div className="mobile-login-heading"><div className="login-pin">📍</div><h1>Campus Flow</h1><p>{t.subtitle}</p></div>
            <Card className="login-card">
              <div className="desktop-login-heading"><span className="eyebrow">AIU · CAMPUS</span><h1>{t.welcome}</h1><p>{t.subtitle}</p></div>
              <form className="form-stack" onSubmit={handleLogin} noValidate>
                <label className="field"><span>{t.email}</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@aiu.edu.kz" className={loginErrors.email ? 'input-error' : ''} />{loginErrors.email && <small className="error-text">{t.emailError}</small>}</label>
                <label className="field"><span>{t.password}</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t.passwordPlaceholder} className={loginErrors.password ? 'input-error' : ''} />{loginErrors.password && <small className="error-text">{t.passwordError}</small>}</label>
                {loginErrors.server && <div className="inline-error">{t.serverError}</div>}
                <Button type="submit">{t.login}</Button>
                <Button variant="secondary" onClick={() => navigate('map')}>{t.screenMap}</Button>
              </form>
              <p className="demo-hint">{t.demoHint}</p>
            </Card>
          </section>
        </div>
      )}

      {screen === 'map' && (
        <div className="page-container">
          <MobileNav back={() => navigate('login')} />
          <div className="page-title"><span className="eyebrow">UI KIT · v2.0</span><h1>{t.screenMap}</h1><p>{t.mapLead}</p></div>
          <div className="flow-map">
            {[['1', t.login, 'login'], ['2', t.places, 'campus'], ['3', t.about, 'detail'], ['4', t.updateStatus, 'update'], ['5', t.thanks, 'success']].map(([n, label, target], index) => (
              <div className="flow-step" key={n}><button onClick={() => {
                if (target === 'update') {
                  setSelectedId('cafe')
                  navigate('detail')
                  setModalOpen(true)
                } else navigate(target as Screen)
              }}><span>{n}</span><strong>{label}</strong><small>{t.open} →</small></button>{index < 4 && <b>→</b>}</div>
            ))}
          </div>
          <div className="map-grid">
            <Card><h2>{t.scenarios}</h2><div className="scenario"><span className="tag">UC-1</span><p><strong>{t.cafe}</strong><br />{t.login} → {t.places} → {t.cafe} → {t.updateStatus}</p></div><div className="scenario"><span className="tag">UC-2</span><p><strong>{t.quiet}</strong><br />Email error → {t.quiet} → status error → {t.send}</p></div><div className="scenario"><span className="tag">UC-3</span><p><strong>{t.floor3} → 305</strong><br />{t.login} → {t.floor3} → 305 → {t.updateRoom}</p></div></Card>
            <Card><h2>{t.components}</h2><div className="kit-row"><Badge tone="success">{t.free}</Badge><Badge tone="warning">{t.average}</Badge><Badge tone="danger">{t.busy}</Badge></div><div className="kit-row"><Button>{t.send}</Button><Button variant="secondary">{t.cancel}</Button><Button disabled>Disabled</Button></div></Card>
            <Card className="mapping-card"><h2>Экран ↔ ФТ ↔ Use Case</h2><div className="mapping-table"><b>Экран</b><b>ФТ</b><b>UC</b>{[t.login, t.places, t.about, t.updateStatus, t.thanks].map((name, i) => <><span key={`${name}-n`}>{name}</span><span key={`${name}-f`}>ФТ-{i + 1}</span><span key={`${name}-u`}>UC-{Math.min(i + 1, 4)}</span></>)}</div></Card>
          </div>
        </div>
      )}

      {screen === 'campus' && (
        <div className="page-container">
          <div className="mobile-campus-controls"><span>📍 <strong>Campus Flow</strong></span><Controls compact /></div>
          <div className="campus-title-row">
            <div className="page-title"><span className="eyebrow">{t.live}</span><h1>{t.greeting}</h1><p>{t.situation}</p></div>
            <div className="summary"><div><Badge tone="success">{stats.success}</Badge><span>{t.free}</span></div><div><Badge tone="warning">{stats.warning}</Badge><span>{t.average}</span></div><div><Badge tone="danger">{stats.danger}</Badge><span>{t.busy}</span></div></div>
          </div>
          <div className="state-tabs">{(['normal', 'empty', 'error'] as const).map((state) => <button key={state} className={listState === state ? 'active' : ''} onClick={() => setListState(state)}>{state === 'normal' ? t.normal : state === 'empty' ? t.emptyState : t.errorState}</button>)}</div>
          {listState === 'normal' && <div className="locations-grid">{topPlaces.map((place) => <PlaceItem key={place.id} place={place} card />)}</div>}
          {listState !== 'normal' && <Card className="state-card"><span>{listState === 'empty' ? '🗂️' : '⚠️'}</span><h2>{listState === 'empty' ? t.noLocations : t.loadError}</h2><p>{listState === 'empty' ? t.noLocationsBody : t.loadErrorBody}</p>{listState === 'error' && <Button variant="secondary" onClick={refreshPlaces}>{t.retry}</Button>}</Card>}
          <div className="mobile-bottom-actions"><Button variant="secondary" onClick={refreshPlaces}>↻ {t.refresh}</Button><Button variant="text" onClick={() => navigate('login')}>{t.logout}</Button></div>
        </div>
      )}

      {(screen === 'detail' || screen === 'success') && (
        <div className="page-container detail-page">
          <MobileNav back={() => parentFloor ? openPlace(parentFloor.id) : navigate('campus')} />
          {screen === 'success' ? (
            <div className="mobile-success"><span className="success-icon">✓</span><h1>{t.thanks}</h1><p>«{placeName(selected)}» {t.statusUpdated.toLowerCase()}</p><Badge tone={selected.tone}>{t[selected.statusKey]}</Badge><small>{t.onlyPlaceChanged}</small><div><Button onClick={() => navigate('campus')}>{t.campusReturn}</Button><Button variant="secondary" onClick={() => navigate('detail')}>{t.placeReturn}</Button>{parentFloor && <Button variant="secondary" onClick={() => openPlace(parentFloor.id)}>{floorReturnLabel}</Button>}</div></div>
          ) : <div className="mobile-detail"><DetailPanel /></div>}
          <div className="desktop-master-detail">
            <aside><span className="eyebrow">{t.places}</span>{topPlaces.map((place) => <PlaceItem key={place.id} place={place} selectedStyle={place.id === selectedId || place.id === selected.parentId} />)}</aside>
            <DetailPanel />
          </div>
        </div>
      )}

      {modalOpen && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false) }}><div className="modal">{renderUpdateForm(true)}</div></div>}
      {toast && <div className="toast"><span>✓</span><div><strong>{t.thanks}</strong><p>«{placeName(selected)}» {t.statusUpdated.toLowerCase()}</p></div></div>}
    </main>
  )
}

export default App
