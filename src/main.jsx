import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Bell, CheckCircle2, Compass, FlaskConical, Menu, RotateCcw, X } from 'lucide-react'
import { ExpertDetail, Experts, Home, Diagnosis } from './Consumer'
import { Activity, Booking, Chat, Sign } from './Transactions'
import { Admin, Professional } from './Operations'
import { Button, Dialog, Empty, Pill } from './ui'
import { initialState, stamp, timeLabel, uid } from './data'
import './style.css'

const storageKey = 'bosang-compass-demo-v3'
function load() {
  try {
    // 이전 버전 저장분은 데이터 구조가 달라 남기지 않습니다.
    ;['bosang-compass-demo', 'bosang-compass-demo-v1', 'bosang-compass-demo-v2'].forEach((key) =>
      localStorage.removeItem(key),
    )
    const value = localStorage.getItem(storageKey)
    return value ? JSON.parse(value) : initialState()
  } catch {
    return initialState()
  }
}
function parseRoute() {
  return window.location.hash.slice(1).split('/')
}
const links = [
  ['diagnosis', '상황 진단', ['diagnosis', 'result']],
  ['experts', '전문가 찾기', ['experts', 'expert', 'book']],
  ['activity', '내 진행', ['activity', 'chat', 'sign']],
  ['pro', '전문가 센터', ['pro', 'pro-chat']],
  ['admin', '관리자', ['admin']],
]

function App() {
  const [state, setState] = useState(load)
  const current = useRef(state)
  const [[pageRaw, id, sub], setRoute] = useState(parseRoute)
  const page = pageRaw || 'home'
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)
  const [modal, setModal] = useState('')
  const [menu, setMenu] = useState(false)
  const professional = page === 'pro' || page === 'pro-chat'
  const admin = page === 'admin'
  const proID =
    page === 'pro-chat' ? state.matches.find((m) => m.id === id)?.expert : id || state.experts[0].id
  const notifications = state.notifications.filter((n) =>
    professional ? n.role === 'pro' && n.expert === proID : n.role === 'consumer',
  )
  const go = useCallback((route) => {
    const next = '#' + route
    if (window.location.hash !== next) window.location.hash = next
    setRoute(route.split('/'))
    setMenu(false)
    setModal('')
    window.scrollTo(0, 0)
  }, [])
  useEffect(() => {
    const syncRoute = () => {
      setRoute(parseRoute())
      setMenu(false)
      setModal('')
      window.scrollTo(0, 0)
    }
    const syncState = (e) => {
      if (e.key === storageKey) {
        current.current = load()
        setState(current.current)
      }
    }
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('storage', syncState)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('storage', syncState)
      clearTimeout(toastTimer.current)
    }
  }, [])
  useEffect(() => {
    document.title =
      (links.find(([, , p]) => p.includes(page))?.[1] || '손해사정사 선임 안내') + ' | 보상나침반'
  }, [page])
  const notify = useCallback((message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 4200)
  }, [])
  const update = useCallback(
    (transform) => {
      const next = transform(current.current)
      try {
        localStorage.setItem(storageKey, JSON.stringify(next))
        current.current = next
        setState(next)
      } catch {
        notify('브라우저 저장 공간을 확인해 주세요. 변경 내용이 저장되지 않았어요.')
      }
    },
    [notify],
  )
  const reveal = (actor, kind, target, reason = '') =>
    update((s) => ({
      ...s,
      access: [{ id: uid(), actor, kind, target, reason, at: stamp() }, ...s.access],
    }))
  const props = { state, update, go, notify, reveal }
  const match = state.matches.find((m) => m.id === id)
  const expert = state.experts.find(
    (e) => e.id === (['chat', 'pro-chat', 'sign'].includes(page) ? match?.expert : id),
  )
  let content
  if (page === 'home') content = <Home {...props} />
  if (page === 'diagnosis' || page === 'result')
    content = <Diagnosis key={page} result={page === 'result'} {...props} />
  if (page === 'experts') content = <Experts {...props} />
  if (page === 'expert' && expert?.status === 'approved')
    content = <ExpertDetail key={expert.id} expert={expert} {...props} />
  if (page === 'book' && expert?.status === 'approved')
    content = <Booking key={expert.id} expert={expert} {...props} />
  if (page === 'activity') content = <Activity {...props} />
  if ((page === 'chat' || page === 'pro-chat') && match && expert)
    content = (
      <Chat key={page + '/' + id} pro={page === 'pro-chat'} expert={expert} match={match} {...props} />
    )
  if (page === 'sign' && match && expert)
    content = <Sign key={id} match={match} expert={expert} {...props} />
  if (page === 'pro') content = <Professional selected={id} {...props} />
  if (admin) content = <Admin key={id + '/' + (sub || '')} section={id} sub={sub} {...props} />
  if (!content)
    content = (
      <main className="wrap narrow">
        <Empty
          title="이 화면을 열 수 없어요"
          action={<Button onClick={() => go('home')}>처음 화면으로</Button>}
        />
      </main>
    )
  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <a
            className="brand"
            href="#home"
            onClick={(e) => {
              e.preventDefault()
              go('home')
            }}
          >
            <span className="brand-mark">
              <Compass size={24} />
            </span>
            <span>
              보상나침반<small>손해사정사 매칭</small>
            </span>
          </a>
          <nav className={'main-nav ' + (menu ? 'open' : '')} aria-label="주 메뉴">
            {links.map(([link, label, pages]) => (
              <a
                key={link}
                className={pages.includes(page) ? 'active' : ''}
                href={'#' + link}
                onClick={(e) => {
                  e.preventDefault()
                  go(link)
                }}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="icon-btn bell"
              aria-label="알림"
              onClick={() => setModal('notifications')}
            >
              <Bell size={21} />
              {notifications.some((n) => !n.read) && <span />}
            </button>
            <button
              className="icon-btn menu-toggle"
              aria-label={menu ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>
      </header>
      <div className="demo-banner">
        <div className="wrap">
          <FlaskConical size={15} />
          <span>
            <strong>제안용 데모</strong> · 실제 결제·서명이 일어나지 않습니다
          </span>
        </div>
      </div>
      {content}
      <footer className="site-footer">
        <div className="wrap">
          <div>
            <b>보상나침반</b>
            <p>가상 인물과 자료를 사용하는 손해사정 매칭 시연입니다.</p>
          </div>
          <button className="text-button" onClick={() => setModal('reset')}>
            <RotateCcw size={15} /> 데모 초기화
          </button>
        </div>
      </footer>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={20} />
          {toast}
          <button className="icon-btn" aria-label="메시지 닫기" onClick={() => setToast('')}>
            <X size={16} />
          </button>
        </div>
      )}
      {modal === 'notifications' && (
        <Dialog
          title="알림"
          onClose={() => {
            update((s) => ({
              ...s,
              notifications: s.notifications.map((n) =>
                notifications.some((v) => v.id === n.id) ? { ...n, read: true } : n,
              ),
            }))
            setModal('')
          }}
        >
          {notifications.length ? (
            <div className="stack compact">
              {notifications.map((n) => (
                <div className="notification" key={n.id}>
                  <p>
                    {!n.read && <Pill>새 알림</Pill>} {n.text}
                  </p>
                  <small>{timeLabel(n.at)}</small>
                </div>
              ))}
            </div>
          ) : (
            <Empty icon={Bell} title="도착한 알림이 없어요" />
          )}
        </Dialog>
      )}
      {modal === 'reset' && (
        <Dialog title="데모를 초기화할까요?" onClose={() => setModal('')}>
          <p>
            이 브라우저에서 입력한 진단, 매칭, 예약, 서명과 운영 설정이 삭제되고 예시 데이터가
            복원됩니다.
          </p>
          <div className="actions">
            <Button tone="secondary" onClick={() => setModal('')}>
              돌아가기
            </Button>
            <Button
              onClick={() => {
                localStorage.removeItem(storageKey)
                current.current = initialState()
                setState(current.current)
                go('home')
                notify('데모를 초기화했어요.')
              }}
            >
              초기화 확인
            </Button>
          </div>
        </Dialog>
      )}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
