import { useRef } from 'react'
import { useRevalidator } from 'react-router'
import { setTab, tabs as allTabs, useTab } from '../shared/api/tabs.js'
import './ApiTabs.css'

// Панель вкладок над сторінкою: fetch, Axios, TanStack Query, React
// Router. Вкладка керує панеллю ApiTabPanel, у якій лежить сторінка. Як у
// шаблоні Tabs з WAI-ARIA (ЛР-8): клавіша Tab переходить лише на обрану
// вкладку, а стрілки, Home і End обирають сусідню, першу й останню. У
// кінотеатрі й у блозі з §4.3 панель та сама; блог передає в tabs лише
// перші три вкладки.
export default function ApiTabs({ tabs = allTabs }) {
  const current = useTab(tabs)
  const buttons = useRef([])
  const revalidator = useRevalidator()

  // Поки обрано іншу вкладку, loader-и маршрутів нічого не завантажують
  // (inLoaderTab у src/shared/api/loaders.js). Тому, коли вкладку React
  // Router обирають замість іншої, роутер запускає loader-и відкритої
  // сторінки знову. Клік на вже обраній вкладці запитів не надсилає.
  function select(id) {
    if (id === current) return
    setTab(id)
    if (id === 'loader') revalidator.revalidate()
  }

  function choose(index) {
    select(tabs[index].id)
    buttons.current[index].focus()
  }

  function handleKeyDown(event) {
    const index = tabs.findIndex((tab) => tab.id === current)
    const last = tabs.length - 1
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    choose(next)
  }

  return (
    <div className="api-tabs">
      <span className="api-tabs-label" id="api-tabs-label">
        Запити через
      </span>
      <div
        role="tablist"
        aria-labelledby="api-tabs-label"
        onKeyDown={handleKeyDown}
      >
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => {
              buttons.current[index] = element
            }}
            type="button"
            role="tab"
            id={`api-tab-${tab.id}`}
            aria-selected={tab.id === current}
            aria-controls="api-tab-panel"
            tabIndex={tab.id === current ? 0 : -1}
            onClick={() => select(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// Панель обраної вкладки. key={tab}: коли вкладку змінюють, React монтує
// вміст заново, тож сторінка викликає хуки нової вкладки з порожнім станом.
export function ApiTabPanel({ tabs = allTabs, className, children }) {
  const tab = useTab(tabs)
  return (
    <div
      key={tab}
      className={className}
      role="tabpanel"
      id="api-tab-panel"
      aria-labelledby={`api-tab-${tab}`}
    >
      {children}
    </div>
  )
}
