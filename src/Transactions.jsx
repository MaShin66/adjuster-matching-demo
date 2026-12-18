import React, { useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CreditCard,
  Download,
  FileText,
  LockKeyhole,
  MessageCircle,
  PenLine,
  Send,
  ShieldCheck,
} from 'lucide-react'
import {
  activeMatch,
  cancellation,
  dayKey,
  documents,
  matchLabels,
  money,
  paymentLabels,
  policyAt,
  shortDay,
  slots,
  stamp,
  timeLabel,
  uid,
} from './data'
import { Button, Dialog, Empty, Field, PageHead, Pill, Price, SectionTitle, Steps } from './ui'

export function Booking({ state, expert, update, go, notify }) {
  const [week, setWeek] = useState(0)
  const [day, setDay] = useState(dayKey(1))
  const [slot, setSlot] = useState('')
  const [title, setTitle] = useState('')
  const [pay, setPay] = useState(false)
  const [method, setMethod] = useState('카드')
  const [id, setId] = useState('')
  const amount = expert.rates[expert.grade]
  const days = Array.from({ length: 7 }, (_, i) => dayKey(1 + 7 * week + i))
  const payment = state.payments.find((p) => p.id === id)
  function blocked(s, date, hour) {
    return (
      hour === '10:00' ||
      s.payments.some(
        (p) =>
          p.expert === expert.id &&
          p.day === date &&
          p.slot === hour &&
          ['paid', 'unknown', 'cancelUnknown', 'noshow'].includes(p.status),
      )
    )
  }
  function confirm() {
    if (!slot || !title.trim()) return
    if (blocked(state, day, slot)) {
      setPay(false)
      setSlot('')
      notify('이미 찬 시간입니다. 다른 시간을 골라 주세요.')
      return
    }
    const entry = {
      id: 'C-' + uid().slice(0, 6).toUpperCase(),
      expert: expert.id,
      match: activeMatch(state, expert.id)?.id,
      day,
      slot,
      amount,
      title: title.trim(),
      method,
      policy: { ...policyAt(state.policies) },
      status: 'paid',
      refund: 0,
      at: stamp(),
    }
    update((s) =>
      blocked(s, day, slot)
        ? s
        : {
            ...s,
            payments: [entry, ...s.payments],
            notifications: [
              {
                id: uid(),
                role: 'pro',
                expert: expert.id,
                text: shortDay(day) + ' ' + slot + ' 전화상담이 예약됐어요.',
                at: stamp(),
              },
              ...s.notifications,
            ],
          },
    )
    setId(entry.id)
    setPay(false)
  }
  return (
    <main className="wrap narrow">
      <button className="back" onClick={() => go('expert/' + expert.id)}>
        <ArrowLeft size={17} /> {expert.name} 전문가
      </button>
      <PageHead
        overline="전화상담"
        title={payment ? '상담이 예약됐어요' : '편한 상담 시간을 골라 주세요'}
        text={expert.name + ' 손해사정사 · ' + expert.grade + ' 등급 · 20분'}
      />
      {payment ? (
        <section className="panel result-card">
          <span className="square-icon">
            <Check size={28} />
          </span>
          <Pill>결제 완료</Pill>
          <h2>
            {shortDay(payment.day)} {payment.slot}
          </h2>
          <p>
            {payment.title} · {money(payment.amount)}
          </p>
          <Button icon={ArrowRight} onClick={() => go('activity')}>
            내 진행 내역 보기
          </Button>
        </section>
      ) : (
        <div className="split">
          <form
            className="panel wizard"
            onSubmit={(e) => {
              e.preventDefault()
              if (slot && title.trim()) setPay(true)
            }}
          >
            <Steps step={pay ? 1 : 0} labels={['일정 선택', '모의 결제', '예약 완료']} />
            <SectionTitle title={day.slice(0, 4) + '년 ' + Number(day.slice(5, 7)) + '월'}>
              <div className="calendar-nav">
                <button
                  type="button"
                  className="icon-btn"
                  disabled={!week}
                  aria-label="이전 주"
                  onClick={() => {
                    setWeek(0)
                    setDay(dayKey(1))
                    setSlot('')
                  }}
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  disabled={week === 1}
                  aria-label="다음 주"
                  onClick={() => {
                    setWeek(1)
                    setDay(dayKey(8))
                    setSlot('')
                  }}
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </SectionTitle>
            <div className="calendar">
              {days.map((d) => (
                <button
                  type="button"
                  key={d}
                  aria-label={shortDay(d)}
                  aria-pressed={day === d}
                  className={day === d ? 'active' : ''}
                  onClick={() => {
                    setDay(d)
                    setSlot('')
                  }}
                >
                  <small>{shortDay(d).match(/\(([^)]+)\)/)?.[1] || shortDay(d).split(' ').at(-1)}</small>
                  <b>{Number(d.slice(-2))}</b>
                </button>
              ))}
            </div>
            <h3>
              예약 시간 <span className="muted">한국시간</span>
            </h3>
            <div className="slot-grid">
              {slots.map((h) => (
                <button
                  type="button"
                  key={h}
                  disabled={blocked(state, day, h)}
                  aria-pressed={slot === h}
                  className={slot === h ? 'active' : ''}
                  onClick={() => setSlot(h)}
                >
                  {h}
                  {blocked(state, day, h) && <small>마감</small>}
                </button>
              ))}
            </div>
            <Field title="상담 내용">
              <textarea
                required
                maxLength={300}
                value={title}
                placeholder="가상 사고 상황이나 상담하고 싶은 점을 적어 주세요."
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
            <div className="wizard-footer">
              <span>{slot ? shortDay(day) + ' ' + slot : '예약 시간을 선택해 주세요.'}</span>
              <Button icon={ArrowRight} disabled={!slot || !title.trim()}>
                결제로 이동
              </Button>
            </div>
          </form>
          <aside className="panel diagnosis-aside">
            <span className="square-icon">
              <CalendarDays size={21} />
            </span>
            <h3>전화상담 요금</h3>
            <Price expert={expert} />
            <div className="line" />
            <h3>시연용 취소 규정</h3>
            <ul>
              <li>상담 24시간 전까지 전액 환불</li>
              <li>상담 시작 전까지 50% 환불</li>
              <li>상담 시작 이후 또는 노쇼 시 환불액 0원</li>
            </ul>
            {slot && (
              <p className="notice">
                지금 취소할 경우 예상 환불액 {money(cancellation({ day, slot, amount }).amount)}
              </p>
            )}
          </aside>
        </div>
      )}
      {pay && (
        <Dialog title="전화상담 모의 결제" onClose={() => setPay(false)}>
          <p className="muted">
            {shortDay(day)} {slot} · {expert.name} 손해사정사
          </p>
          <div className="payment-total">
            <span>총 결제 금액</span>
            <b>{money(amount)}</b>
          </div>
          <Field title="결제 수단">
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              {['카드', '간편결제', '계좌이체'].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <p className="notice">
            <LockKeyhole size={17} />
            실제 결제 수단 정보 입력 없이 진행합니다.
          </p>
          <Button icon={CreditCard} onClick={confirm}>
            모의 결제 완료
          </Button>
        </Dialog>
      )}
    </main>
  )
}

export function Activity({ state, go, update, notify, reveal }) {
  const [tab, setTab] = useState('matches')
  const [cancel, setCancel] = useState(null)
  const [review, setReview] = useState(null)
  const [view, setView] = useState('')
  const [openRequest, setOpenRequest] = useState('')
  const expert = (id) => state.experts.find((e) => e.id === id)
  return (
    <main className="wrap narrow">
      <PageHead
        overline="내 진행"
        title="내 진행 내역"
        text="신청한 매칭과 상담, 서명본을 확인하세요."
      />
      <div className="tabs">
        {[
          ['matches', '매칭·검토'],
          ['consults', '상담 예약'],
          ['signed', '서명본 보관함'],
        ].map(([id, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'matches' && (
        <div className="stack">
          {state.reviewRequests.map((r) => (
            <section className="panel record" key={r.id}>
              <div>
                <Pill tone="blue">검토 접수</Pill>
                <h3>{r.diagnosis.detail} 검토 요청</h3>
                <p className="muted">
                  {openRequest === r.id ? r.hospital + ' · ' + r.filename : '병원명 및 증빙 서류 가림'}
                </p>
              </div>
              <div className="actions">
                <Button
                  tone="secondary"
                  onClick={() => {
                    if (openRequest !== r.id) reveal('소비자', '제출 서류', r.id)
                    setOpenRequest(openRequest === r.id ? '' : r.id)
                  }}
                >
                  {openRequest === r.id ? '다시 가리기' : '제출 정보 열람'}
                </Button>
                {state.matches.some(
                  (m) => m.requestId === r.id && ['pending', 'accepted', 'completed'].includes(m.status),
                ) ? (
                  <Pill tone="neutral">전문가 연결됨</Pill>
                ) : (
                  <Button
                    onClick={() => {
                      update((s) => ({ ...s, selectedRequest: r.id }))
                      go('experts')
                    }}
                  >
                    전문가 선택
                  </Button>
                )}
              </div>
            </section>
          ))}
          {state.matches.map((m) => (
            <section className="panel record" key={m.id}>
              <div>
                <Pill
                  tone={
                    m.status === 'accepted' || m.status === 'completed'
                      ? 'mint'
                      : m.status === 'pending'
                        ? 'amber'
                        : 'neutral'
                  }
                >
                  {matchLabels[m.status]}
                </Pill>
                <h3>{m.title}</h3>
                <p className="muted">{expert(m.expert)?.name} 손해사정사</p>
              </div>
              <div className="actions">
                {m.status === 'pending' && (
                  <Button tone="secondary" onClick={() => go('pro/' + m.expert)}>
                    전문가 화면
                  </Button>
                )}
                {m.status === 'accepted' && (
                  <>
                    <Button tone="secondary" onClick={() => go('chat/' + m.id)}>
                      채팅
                    </Button>
                    <Button onClick={() => go('sign/' + m.id)}>서명하기</Button>
                  </>
                )}
                {m.status === 'completed' &&
                  (state.reviews.some((r) => r.match === m.id) ? (
                    <Pill tone="neutral">후기 작성 완료</Pill>
                  ) : (
                    <Button tone="secondary" onClick={() => setReview(m)}>
                      후기·매너칭찬 작성
                    </Button>
                  ))}
                <Button tone="ghost" onClick={() => go('expert/' + m.expert)}>
                  프로필
                </Button>
              </div>
            </section>
          ))}
        </div>
      )}
      {tab === 'consults' && (
        <div className="stack">
          {state.payments
            .filter((p) => !p.buyer && !['C-DEMO', 'C-CHECK'].includes(p.id))
            .map((p) => (
              <section className="panel record" key={p.id}>
                <div>
                  <Pill
                    tone={p.status === 'paid' ? 'mint' : p.status === 'unknown' ? 'amber' : 'neutral'}
                  >
                    {p.done ? '상담 완료' : paymentLabels[p.status]}
                  </Pill>
                  <h3>
                    {shortDay(p.day)} {p.slot} · {expert(p.expert)?.name}
                  </h3>
                  <p>{p.title}</p>
                  <p className="muted">
                    {money(p.amount)}
                    {p.refund > 0 ? ' · 환불 ' + money(p.refund) : ''}
                  </p>
                </div>
                {p.status === 'paid' && !p.done && (
                  <Button tone="secondary" onClick={() => setCancel(p)}>
                    취소·환불 미리보기
                  </Button>
                )}
              </section>
            ))}
          {!state.payments.some((p) => !p.buyer && !['C-DEMO', 'C-CHECK'].includes(p.id)) && (
            <Empty
              icon={CalendarDays}
              title="예약한 상담이 없어요"
              action={<Button onClick={() => go('experts')}>전문가 찾기</Button>}
            />
          )}
        </div>
      )}
      {tab === 'signed' && (
        <div className="stack">
          {state.documents.map((d) => (
            <section className="panel record" key={d.id}>
              <div>
                <Pill>서명 완료</Pill>
                <h3>{documents[d.kind][0]}</h3>
                <p className="muted">
                  {expert(d.expert)?.name} · {timeLabel(d.at)}
                </p>
              </div>
              <div className="actions">
                <Button
                  tone="secondary"
                  onClick={() => {
                    reveal('소비자', '서명 문서', d.id)
                    setView(d.id)
                  }}
                >
                  서명본 보기
                </Button>
                <Button
                  icon={Download}
                  onClick={() => {
                    reveal('소비자', '서명 문서 다운로드', d.id)
                    downloadDocument(d, expert(d.expert)?.name)
                  }}
                >
                  내려받기
                </Button>
              </div>
            </section>
          ))}
          {!state.documents.length && (
            <Empty
              icon={FileText}
              title="보관된 서명본이 없어요"
              text="매칭을 마친 뒤 전자서명을 완료하면 이곳에 보관돼요."
            />
          )}
        </div>
      )}
      {cancel && (
        <Dialog title="취소·환불 미리보기" onClose={() => setCancel(null)}>
          <RefundDetails payment={cancel} />
          <Button
            onClick={() => {
              refundPayment(cancel, update)
              setCancel(null)
              notify('상담 취소와 모의 환불 처리가 완료됐어요.')
            }}
          >
            상담 취소 확정
          </Button>
        </Dialog>
      )}
      {review && (
        <ReviewWrite
          match={review}
          state={state}
          update={update}
          notify={notify}
          onClose={() => setReview(null)}
        />
      )}
      {view && (
        <Dialog title="서명본 미리보기" onClose={() => setView('')}>
          {state.documents
            .filter((d) => d.id === view)
            .map((d) => (
              <div className="document" key={d.id}>
                <h3>{documents[d.kind][0]}</h3>
                <p>{documents[d.kind][1]}</p>
                <p>서명 시각 {timeLabel(d.at)}</p>
                <img src={d.image} alt="저장된 손글씨 서명" />
              </div>
            ))}
        </Dialog>
      )}
    </main>
  )
}

export function RefundDetails({ payment }) {
  const estimate = cancellation(payment)
  return (
    <dl className="detail-list refund">
      <dt>결제 금액</dt>
      <dd>{money(payment.amount)}</dd>
      <dt>취소 시점 환불률</dt>
      <dd>{estimate.rate}%</dd>
      <dt>예상 환불액</dt>
      <dd>
        <strong>{money(estimate.amount)}</strong>
      </dd>
    </dl>
  )
}
export function refundPayment(payment, update) {
  update((s) => ({
    ...s,
    payments: s.payments.map((p) =>
      p.id === payment.id && p.status === 'paid' && !p.done
        ? { ...p, status: 'refunded', refund: cancellation(p).amount, refundAt: stamp() }
        : p,
    ),
  }))
}
function ReviewWrite({ match, state, update, notify, onClose }) {
  return (
    <Dialog title="후기·매너칭찬 작성" onClose={onClose}>
      <p className="muted">업무 완료 건당 한 번 작성할 수 있어요.</p>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault()
          const f = new FormData(e.currentTarget)
          const entry = {
            id: uid(),
            expert: match.expert,
            match: match.id,
            author: state.profile?.name?.slice(0, 1) + '○○',
            rating: Number(f.get('rating')),
            text: f.get('text').trim(),
            praise: f.getAll('praise'),
            at: stamp(),
            status: 'visible',
          }
          if (!entry.text) return
          if (!state.profile) entry.author = '체험 고객'
          update((s) =>
            s.reviews.some((r) => r.match === match.id) ||
            !s.matches.some((m) => m.id === match.id && m.status === 'completed')
              ? s
              : { ...s, reviews: [entry, ...s.reviews] },
          )
          notify('거래 후기가 등록됐어요.')
          onClose()
        }}
      >
        <Field title="상담 만족도">
          <select name="rating">
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n}점
              </option>
            ))}
          </select>
        </Field>
        <Field title="거래 후기">
          <textarea name="text" required maxLength={350} />
        </Field>
        <fieldset>
          <legend>매너칭찬</legend>
          {['설명이 쉬워요', '응답이 빨라요', '친절하게 들어줘요'].map((p) => (
            <label key={p} className="check-line">
              <input type="checkbox" name="praise" value={p} />
              {p}
            </label>
          ))}
        </fieldset>
        <Button>후기 등록</Button>
      </form>
    </Dialog>
  )
}

export function Chat({ match, expert, state, update, go, reveal, pro }) {
  const [input, setInput] = useState('')
  const [attachments, setAttachments] = useState(false)
  if (match.status !== 'accepted')
    return (
      <main className="wrap narrow">
        <Empty
          icon={LockKeyhole}
          title="채팅이 닫혀 있어요"
          text="수락된 매칭에서만 대화할 수 있어요."
          action={
            <Button onClick={() => go(pro ? 'pro/' + expert.id : 'activity')}>진행 내역으로</Button>
          }
        />
      </main>
    )
  const relatedRequests = state.reviewRequests.filter((r) => r.id === match.requestId)
  return (
    <main className="wrap narrow">
      <button className="back" onClick={() => go(pro ? 'pro/' + expert.id : 'activity')}>
        <ArrowLeft size={17} /> 진행 내역
      </button>
      <PageHead
        overline="매칭 완료"
        title={
          pro ? (state.profile?.name || '체험 고객') + ' 님과의 대화' : expert.name + ' 전문가와의 대화'
        }
        text={match.title}
      />
      <section className="panel chat">
        <div className="chat-banner">
          <ShieldCheck size={18} />
          매칭 당사자만 이용하는 1:1 대화
        </div>
        <div className="chat-messages">
          <div className={'bubble ' + (pro ? 'mine' : '')}>
            <small>{expert.name}</small>안녕하세요. 사고 상황을 확인하고 필요한 서류부터 함께 살펴볼게요.
          </div>
          <div className={'bubble ' + (!pro ? 'mine' : '')}>
            <small>고객</small>안녕하세요. 진행 순서가 궁금해서 요청드렸어요.
          </div>
          {match.messages.map((m) => (
            <div
              key={m.id}
              className={'bubble ' + ((m.sender === '전문가') === Boolean(pro) ? 'mine' : '')}
            >
              <small>
                {m.sender} · {timeLabel(m.at)}
              </small>
              {m.text}
            </div>
          ))}
        </div>
        {pro && relatedRequests.length > 0 && (
          <div className="notice">
            <FileText size={17} />
            {attachments
              ? relatedRequests.map((r) => r.hospital + ' · ' + r.filename).join(' / ')
              : '제출 서류 가림'}
            <button
              className="text-button"
              onClick={() => {
                if (!attachments) relatedRequests.forEach((r) => reveal(expert.name, '검토 서류', r.id))
                setAttachments(!attachments)
              }}
            >
              {attachments ? '가리기' : '서류 열람'}
            </button>
          </div>
        )}
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (!input.trim()) return
            const message = {
              id: uid(),
              text: input.trim(),
              sender: pro ? '전문가' : '고객',
              at: stamp(),
            }
            update((s) => ({
              ...s,
              matches: s.matches.map((m) =>
                m.id === match.id && m.status === 'accepted'
                  ? { ...m, messages: [...m.messages, message] }
                  : m,
              ),
            }))
            setInput('')
          }}
        >
          <input
            aria-label="메시지"
            maxLength={400}
            placeholder="메시지를 입력하세요"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button icon={Send} disabled={!input.trim()}>
            보내기
          </Button>
        </form>
      </section>
    </main>
  )
}

export function Sign({ expert, match, state, update, go, notify }) {
  const [kind, setKind] = useState(0)
  const [filled, setFilled] = useState(false)
  const ref = useRef(null)
  const drawing = useRef(null)
  const saved = state.documents.find((d) => d.match === match.id && d.kind === kind)
  function clear() {
    const c = ref.current
    if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height)
    setFilled(false)
  }
  function point(e) {
    const b = ref.current.getBoundingClientRect()
    return [
      ((e.clientX - b.left) * ref.current.width) / b.width,
      ((e.clientY - b.top) * ref.current.height) / b.height,
    ]
  }
  if (match.status !== 'accepted')
    return (
      <main className="wrap narrow">
        <Empty
          icon={LockKeyhole}
          title="전자서명을 열 수 없어요"
          text="수락된 매칭에서만 새 문서에 서명할 수 있어요."
          action={<Button onClick={() => go('activity')}>진행 내역으로</Button>}
        />
      </main>
    )
  return (
    <main className="wrap narrow">
      <button className="back" onClick={() => go('activity')}>
        <ArrowLeft size={17} /> 진행 내역
      </button>
      <PageHead
        overline="모바일 전자서명"
        title="서류를 확인하고 서명하세요"
        text={expert.name + ' 손해사정사 · ' + match.title}
      />
      <div className="tabs">
        {documents.map(([name], i) => (
          <button
            key={name}
            className={i === kind ? 'active' : ''}
            onClick={() => {
              clear()
              setKind(i)
            }}
          >
            {i === 0 ? '착수 동의서' : '위임장'}
            {state.documents.some((d) => d.match === match.id && d.kind === i) && ' ✓'}
          </button>
        ))}
      </div>
      <section className="panel">
        <div className="document">
          <Pill tone="amber">가상 서식</Pill>
          <h2>{documents[kind][0]}</h2>
          <p>{documents[kind][1]}</p>
          <dl className="detail-list">
            <dt>담당 전문가</dt>
            <dd>{expert.name}</dd>
            <dt>의뢰 건</dt>
            <dd>{match.title}</dd>
          </dl>
        </div>
        {saved ? (
          <div className="signed-display">
            <Pill>서명 완료</Pill>
            <img src={saved.image} alt="작성한 서명" />
            <Button onClick={() => go('activity')}>내 진행 내역으로</Button>
          </div>
        ) : (
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (!filled) return
              const entry = {
                id: uid(),
                match: match.id,
                expert: expert.id,
                kind,
                image: ref.current.toDataURL('image/png'),
                name: state.profile?.name || '체험 고객',
                at: stamp(),
              }
              update((s) =>
                s.matches.some((m) => m.id === match.id && m.status === 'accepted') &&
                !s.documents.some((d) => d.match === match.id && d.kind === kind)
                  ? { ...s, documents: [entry, ...s.documents] }
                  : s,
              )
              notify('서명본을 보관함에 저장했어요.')
            }}
          >
            <div className="section-head">
              <h3>손글씨 서명</h3>
              <button type="button" className="text-button" onClick={clear}>
                다시 쓰기
              </button>
            </div>
            <canvas
              className="sign-pad"
              ref={ref}
              width={800}
              height={270}
              aria-label="손가락과 마우스로 쓰는 서명 패드"
              onPointerDown={(e) => {
                if (drawing.current) return
                const c = ref.current
                c.setPointerCapture(e.pointerId)
                drawing.current = { id: e.pointerId, last: point(e) }
              }}
              onPointerMove={(e) => {
                if (drawing.current?.id !== e.pointerId) return
                const ctx = ref.current.getContext('2d')
                const next = point(e)
                ctx.strokeStyle = '#153e43'
                ctx.lineWidth = 5
                ctx.lineCap = 'round'
                ctx.beginPath()
                ctx.moveTo(...drawing.current.last)
                ctx.lineTo(...next)
                ctx.stroke()
                drawing.current.last = next
                setFilled(true)
              }}
              onPointerUp={() => {
                drawing.current = null
              }}
              onPointerCancel={() => {
                drawing.current = null
              }}
              onLostPointerCapture={() => {
                drawing.current = null
              }}
            />
            <label className="check-line">
              <input type="checkbox" required /> 문서의 내용을 읽고 가상 서명본 저장에 동의합니다.
            </label>
            <Button icon={PenLine} disabled={!filled}>
              서명본 저장
            </Button>
          </form>
        )}
      </section>
    </main>
  )
}
function downloadDocument(d, expert) {
  const c = document.createElement('canvas')
  c.width = 1000
  c.height = 720
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = '#163d42'
  ctx.fillRect(0, 0, 1000, 105)
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 33px sans-serif'
  ctx.fillText('보상나침반 · ' + documents[d.kind][0], 52, 65)
  ctx.fillStyle = '#18373b'
  ctx.font = '22px sans-serif'
  const lines = documents[d.kind][1].match(/.{1,42}/gu)
  lines.forEach((l, i) => ctx.fillText(l, 52, 155 + i * 38))
  ctx.fillText('담당 전문가  ' + expert, 52, 320)
  ctx.fillText('서명자  ' + d.name, 52, 365)
  ctx.fillText('서명 일시  ' + timeLabel(d.at), 52, 410)
  ctx.fillText('제안용 가상 서식', 52, 680)
  const img = new Image()
  img.onload = () => {
    ctx.drawImage(img, 52, 440, 650, 195)
    c.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = documents[d.kind][0] + '-시연.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }, 'image/png')
  }
  img.src = d.image
}
