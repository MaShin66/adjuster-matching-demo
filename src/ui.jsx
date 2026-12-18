import React, { useEffect, useId, useRef } from 'react'
import { ArrowRight, Check, ChevronRight, Flame, ShieldCheck, X } from 'lucide-react'
import { dayKey, money, trust } from './data'

export function Button({ children, icon: Icon, tone = 'primary', className = '', ...props }) {
  return (
    <button className={'btn ' + tone + ' ' + className} {...props}>
      {children}
      {Icon && <Icon size={17} />}
    </button>
  )
}
export function Pill({ children, tone = 'mint' }) {
  return <span className={'pill ' + tone}>{children}</span>
}
export function Avatar({ expert, large }) {
  return (
    <span aria-hidden="true" className={'avatar ' + expert.color + (large ? ' large' : '')}>
      {expert.name.slice(-2)}
    </span>
  )
}
export function PageHead({ overline, title, text, action }) {
  return (
    <div className="page-head">
      {overline && (
        <span className="overline">
          <span />
          {overline}
        </span>
      )}
      <div className="page-title-row">
        <h1>{title}</h1>
        {action}
      </div>
      {text && <p>{text}</p>}
    </div>
  )
}
export function Empty({ icon: Icon = Check, title, text, action }) {
  return (
    <div className="empty">
      <span className="square-icon">
        <Icon size={24} />
      </span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}
export function Field({ title, children, hint, className = '' }) {
  const id = useId()
  return (
    <label className={'field ' + className}>
      <span id={id}>{title}</span>
      {React.cloneElement(children, {
        'aria-labelledby': id,
        'aria-describedby': hint ? id + '-hint' : undefined,
      })}
      {hint && <small id={id + '-hint'}>{hint}</small>}
    </label>
  )
}
export function Table({ columns, rows, empty = '표시할 기록이 없습니다.' }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map(({ id, cells }) => (
              <tr key={id}>
                {cells.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="table-empty">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
export function Dialog({ title, children, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const node = ref.current
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="dialog-body">
        <div className="section-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="닫기">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function ExpertCard({ expert, state, onClick, recommended }) {
  const reviews = state.reviews.filter((r) => r.expert === expert.id && r.status === 'visible')
  return (
    <article className="expert-card">
      <div className="expert-top">
        <Avatar expert={expert} />
        <div className="expert-name">
          <h3>
            {expert.name} <small>손해사정사</small>
          </h3>
          <p>
            {expert.company} · {expert.region}
          </p>
        </div>
        <ChevronRight size={18} className="expert-chevron" />
      </div>
      <div className="expert-quote">“{expert.line}”</div>
      <div className="pills">
        <Pill tone="neutral">{expert.specialty}</Pill>
        {expert.contract && expert.contractVerified && (
          <Pill tone="blue">
            <ShieldCheck size={13} />
            위탁계약 인증
          </Pill>
        )}
        {recommended && <Pill>진단 추천</Pill>}
        {expert.badge &&
          (!expert.start || expert.start <= dayKey()) &&
          (!expert.end || expert.end >= dayKey()) && <Pill>{expert.badge}</Pill>}
      </div>
      <div className="expert-metrics">
        <span>
          <Flame size={16} /> <b>{trust(state, expert)}°</b>
        </span>
        <span>
          사례{' '}
          <b>
            {expert.count +
              state.matches.filter((m) => m.expert === expert.id && m.status === 'completed').length}
          </b>
        </span>
        <span>
          후기 <b>{reviews.length}</b>
        </span>
      </div>
      <button className="card-overlay" onClick={onClick} aria-label={expert.name + ' 프로필 보기'} />
    </article>
  )
}
export function Steps({ step, labels }) {
  return (
    <ol className="steps">
      {labels.map((label, i) => (
        <li
          key={label}
          className={i === step ? 'current' : i < step ? 'past' : ''}
          aria-current={i === step ? 'step' : undefined}
        >
          <span>{i < step ? <Check size={14} /> : i + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  )
}
export function Price({ expert }) {
  return (
    <div className="price">
      <strong>{money(expert.rates[expert.grade])}</strong>
      <span> / 20분</span>
    </div>
  )
}
export function SectionTitle({ title, text, children }) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {children}
    </div>
  )
}
export function ActionLink({ children, onClick }) {
  return (
    <button className="action-link" onClick={onClick}>
      {children}
      <ArrowRight size={16} />
    </button>
  )
}
