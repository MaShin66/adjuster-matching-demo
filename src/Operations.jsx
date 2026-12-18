import React, { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import {
  ArrowRight,
  Bell,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  Flag,
  LayoutDashboard,
  LockKeyhole,
  Megaphone,
  MessageCircle,
  QrCode,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Thermometer,
  Users,
  Wallet,
} from 'lucide-react'
import {
  categories,
  dayKey,
  dateKey,
  decisions,
  defaultWeights,
  feeFor,
  guidance,
  matchLabels,
  money,
  paymentLabels,
  payoutFor,
  policyAt,
  ruleFor,
  shortDay,
  stages,
  stamp,
  startsAt,
  unresolved,
  timeLabel,
  transactionConfirmed,
  trust,
  uid,
  weightLabels,
} from './data'
import { Avatar, Button, Dialog, Empty, Field, PageHead, Pill, SectionTitle, Table } from './ui'
import { refundPayment, RefundDetails } from './Transactions'

const nameOf = (state, id) => state.experts.find((e) => e.id === id)?.name || '가상 전문가'
const pendingPayout = (p) =>
  transactionConfirmed(p) && !p.paidOutAt && payoutFor(p) > 0 && !(p.status === 'paid' && !p.done)
function adminCounts(state) {
  const unknown = state.payments.filter(unresolved).length
  const payout = state.payments.filter(pendingPayout).length
  return {
    members: state.experts.filter((e) => e.status === 'pending').length,
    reviews: state.reviews.filter((r) => r.status === 'reported').length,
    unknown,
    payout,
    payments: unknown + payout,
  }
}

export function Professional({ state, selected, update, go, notify }) {
  const [tab, setTab] = useState('work')
  const [dialog, setDialog] = useState(null)
  const [qr, setQr] = useState('')
  // 데모 전용: 아직 시작 전인 상담을 '시간이 지난 것'으로 보고 노쇼 처리를 시연할 수 있게 합니다.
  const [pastView, setPastView] = useState([])
  const started = (p) => pastView.includes(p.id) || startsAt(p) <= Date.now()
  const expert = state.experts.find((e) => e.id === selected) || state.experts[0]
  const matches = state.matches.filter((m) => m.expert === expert.id)
  const payments = state.payments.filter((p) => p.expert === expert.id)
  const canComplete = (match) =>
    state.documents.filter((d) => d.match === match.id).length === 2 ||
    payments.some((p) => p.match === match.id && p.done && p.status === 'paid')
  const profileURL = new URL('#expert/' + expert.id, window.location.href).href
  useEffect(() => {
    let active = true
    setQr('')
    if (dialog === 'qr')
      QRCode.toDataURL(profileURL, {
        margin: 2,
        width: 220,
        color: { dark: '#122f35', light: '#ffffff' },
      })
        .then((url) => {
          if (active) setQr(url)
        })
        .catch(() => {
          if (active) setQr('')
        })
    return () => {
      active = false
    }
  }, [dialog, profileURL])
  function answer(match, status) {
    const text =
      expert.name +
      ' 전문가가 ' +
      (status === 'accepted' ? '매칭 요청을 수락했어요.' : '매칭 요청을 거절했어요.')
    update((s) => ({
      ...s,
      matches: s.matches.map((m) =>
        m.id === match.id && m.status === 'pending' ? { ...m, status } : m,
      ),
      notifications: [{ id: uid(), role: 'consumer', text, at: stamp() }, ...s.notifications],
    }))
    notify(text)
  }
  return (
    <main className="wrap narrow">
      <PageHead
        overline="전문가 센터"
        title="전문가 업무 공간"
        text="가입 신청부터 고객 요청, 상담 일정과 요금까지 관리하세요."
        action={
          <Button tone="secondary" onClick={() => setTab('join')}>
            비즈니스회원 가입
          </Button>
        }
      />
      <section className="panel record pro-banner">
        <div className="expert-top">
          <Avatar expert={expert} />
          <div>
            <h3>{expert.name} 손해사정사</h3>
            <p className="muted">{expert.company}</p>
          </div>
        </div>
        <Field title="시연 전문가 전환">
          <select value={expert.id} onChange={(e) => go('pro/' + e.target.value)}>
            {state.experts.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ·{' '}
                {e.status === 'approved' ? '승인' : e.status === 'pending' ? '승인 대기' : '반려'}
              </option>
            ))}
          </select>
        </Field>
      </section>
      <div className="tabs">
        {[
          ['work', '매칭 요청'],
          ['schedule', '상담 일정'],
          ['rates', '상담 요금·명함'],
          ['join', '가입 신청'],
        ].map(([id, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'join' ? (
        <ProJoin
          update={update}
          go={go}
          done={() => {
            setTab('work')
            notify('비즈니스회원 신청을 접수했습니다.')
          }}
        />
      ) : expert.status !== 'approved' ? (
        <section className="panel">
          <Empty
            icon={ShieldCheck}
            title={expert.status === 'pending' ? '관리자 승인 대기' : '가입 신청 반려'}
            text="자격과 위탁계약 서류 검토 결과는 관리자 화면에서 확인할 수 있어요."
            action={
              <Button tone="secondary" onClick={() => go('admin/members')}>
                관리자 승인 화면
              </Button>
            }
          />
        </section>
      ) : (
        <>
          {tab === 'work' && (
            <div className="stack">
              {state.notifications
                .filter((n) => n.role === 'pro' && n.expert === expert.id)
                .slice(0, 2)
                .map((n) => (
                  <div key={n.id} className="notice">
                    <Bell size={17} />
                    {n.text}
                  </div>
                ))}
              {matches.map((m) => (
                <section key={m.id} className="panel record">
                  <div>
                    <Pill tone={m.status === 'pending' ? 'amber' : 'mint'}>{matchLabels[m.status]}</Pill>
                    <h3>{m.title}</h3>
                    <p className="muted">{timeLabel(m.at)} 신청</p>
                    {m.caseNote && <p>{m.caseNote}</p>}
                  </div>
                  <div className="actions">
                    {m.status === 'pending' && (
                      <>
                        <Button tone="secondary" onClick={() => answer(m, 'rejected')}>
                          거절
                        </Button>
                        <Button onClick={() => answer(m, 'accepted')}>수락</Button>
                      </>
                    )}
                    {m.status === 'accepted' && (
                      <>
                        <Button tone="secondary" onClick={() => go('pro-chat/' + m.id)}>
                          채팅
                        </Button>
                        <Button onClick={() => setDialog(m)}>업무 완료 처리</Button>
                      </>
                    )}
                  </div>
                </section>
              ))}
              {!matches.length && (
                <Empty
                  icon={MessageCircle}
                  title="매칭 요청이 아직 없어요"
                  text="소비자 화면에서 이 전문가를 선택해 요청을 보낼 수 있어요."
                />
              )}
            </div>
          )}
          {tab === 'schedule' && (
            <div className="stack">
              {payments.map((p) => (
                <section className="panel record" key={p.id}>
                  <div>
                    <Pill tone={unresolved(p) ? 'amber' : 'neutral'}>
                      {p.done ? '상담 완료' : paymentLabels[p.status]}
                    </Pill>
                    <h3>
                      {shortDay(p.day)} {p.slot} · {p.title}
                    </h3>
                    <p className="muted">{money(p.amount)}</p>
                  </div>
                  {p.status === 'paid' && !p.done && (
                    <div className="stack compact">
                      <div className="actions">
                        <Button
                          tone="secondary"
                          disabled={!started(p)}
                          onClick={() => setDialog({ kind: 'noshow', payment: p })}
                        >
                          노쇼 처리
                        </Button>
                        <Button onClick={() => setDialog({ kind: 'done', payment: p })}>상담 완료</Button>
                      </div>
                      {!started(p) && (
                        <small className="muted">
                          노쇼는 상담 시각이 지난 뒤에 기록할 수 있어요.{' '}
                          <button
                            className="text-button"
                            onClick={() => setPastView((v) => [...v, p.id])}
                          >
                            상담 시간이 지난 것으로 보기(데모)
                          </button>
                        </small>
                      )}
                      {pastView.includes(p.id) && startsAt(p) > Date.now() && (
                        <small className="muted">데모용으로 상담 시각이 지난 것처럼 보고 있어요.</small>
                      )}
                    </div>
                  )}
                </section>
              ))}
              {!payments.length && <Empty icon={CalendarDays} title="예약 일정이 없어요" />}
            </div>
          )}
          {tab === 'rates' && (
            <div className="split">
              <section className="panel">
                <SectionTitle title="등급별 상담 요금" text="20분 기준으로 설정합니다." />
                <form
                  key={expert.id}
                  className="form-stack"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const f = new FormData(e.currentTarget)
                    const rates = { 일반: Number(f.get('regular')), 대표: Number(f.get('lead')) }
                    update((s) => ({
                      ...s,
                      experts: s.experts.map((v) => (v.id === expert.id ? { ...v, rates } : v)),
                    }))
                    notify('상담 요금을 저장했어요.')
                  }}
                >
                  <Field title="일반 전문가 요금">
                    <input
                      name="regular"
                      type="number"
                      min="1000"
                      max="1000000"
                      step="100"
                      defaultValue={expert.rates.일반}
                      required
                    />
                  </Field>
                  <Field title="대표 전문가 요금">
                    <input
                      name="lead"
                      type="number"
                      min="1000"
                      max="1000000"
                      step="100"
                      defaultValue={expert.rates.대표}
                      required
                    />
                  </Field>
                  <Button>요금 저장</Button>
                </form>
              </section>
              <section className="panel diagnosis-aside">
                <span className="square-icon">
                  <QrCode size={22} />
                </span>
                <h3>인터넷 명함</h3>
                <p>프로필 링크로 연결되는 QR 명함을 미리 볼 수 있어요.</p>
                <Button tone="secondary" onClick={() => setDialog('qr')}>
                  QR 명함 미리보기
                </Button>
              </section>
            </div>
          )}
        </>
      )}
      {dialog === 'qr' && (
        <Dialog title="전문가 QR 명함" onClose={() => setDialog(null)}>
          <div className="qr-card">
            <Avatar expert={expert} />
            <h3>{expert.name} 손해사정사</h3>
            <p>
              {expert.company} · {expert.specialty}
            </p>
            {qr && <img src={qr} width="180" height="180" alt="전문가 프로필 QR 코드" />}
            <Button tone="secondary" onClick={() => go('expert/' + expert.id)}>
              인터넷 명함 열기
            </Button>
          </div>
        </Dialog>
      )}
      {dialog?.kind && (
        <Dialog
          title={dialog.kind === 'noshow' ? '노쇼로 기록할까요?' : '상담을 완료할까요?'}
          onClose={() => setDialog(null)}
        >
          <p className="muted">
            {dialog.kind === 'noshow'
              ? '시연용 노쇼 규정에 따라 환불액은 0원입니다.'
              : '상담 완료 기록을 저장합니다.'}
          </p>
          <Button
            onClick={() => {
              update((s) => ({
                ...s,
                payments: s.payments.map((p) =>
                  p.id === dialog.payment.id &&
                  p.status === 'paid' &&
                  !p.done &&
                  (dialog.kind !== 'noshow' || started(p))
                    ? { ...p, ...(dialog.kind === 'noshow' ? { status: 'noshow' } : { done: true }) }
                    : p,
                ),
              }))
              setDialog(null)
              notify('상담 결과를 기록했어요.')
            }}
          >
            기록 확정
          </Button>
        </Dialog>
      )}
      {dialog?.status && (
        <Dialog title="업무 완료 및 성공사례 등록" onClose={() => setDialog(null)}>
          <p className="muted">
            업무를 완료하면 고객이 거래 후기를 작성할 수 있고, 채팅 및 세부 정보 열람이 닫힙니다.
          </p>
          <div className="notice">
            <FileCheck2 size={17} />
            {canComplete(dialog)
              ? '상담 완료 또는 서명 이력이 확인됐어요.'
              : '상담을 완료하거나 착수 동의서와 위임장에 모두 서명하면 완료 처리할 수 있어요.'}
          </div>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (!canComplete(dialog)) return
              const note = new FormData(e.currentTarget).get('note').trim()
              if (!note) return
              update((s) => ({
                ...s,
                matches: s.matches.map((m) =>
                  m.id === dialog.id && m.status === 'accepted'
                    ? { ...m, status: 'completed', caseNote: note }
                    : m,
                ),
                notifications: [
                  {
                    id: uid(),
                    role: 'consumer',
                    text: expert.name + ' 전문가가 업무를 완료했어요. 거래 후기를 작성할 수 있어요.',
                    at: stamp(),
                  },
                  ...s.notifications,
                ],
              }))
              setDialog(null)
              notify('업무 완료와 성공사례를 저장했어요.')
            }}
          >
            <Field title="성공사례 요약" hint="고객을 식별할 수 있는 내용은 제외해 주세요.">
              <textarea required name="note" maxLength={160} />
            </Field>
            <Button disabled={!canComplete(dialog)}>업무 완료 확정</Button>
          </form>
        </Dialog>
      )}
    </main>
  )
}

function ProJoin({ update, go, done }) {
  const [contract, setContract] = useState(false)
  const [attach, setAttach] = useState(false)
  const [contractAttach, setContractAttach] = useState(false)
  return (
    <section className="panel">
      <SectionTitle
        title="비즈니스회원 가입"
        text="시연용 가상 정보를 입력하고 자격증 견본을 제출해 주세요."
      />
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault()
          if (!attach || (contract && !contractAttach)) return
          const f = new FormData(e.currentTarget)
          const item = {
            id: 'E-' + uid().slice(0, 8),
            name: f.get('name'),
            company: f.get('company'),
            category: Number(f.get('category')),
            specialty: f.get('specialty'),
            region: f.get('region'),
            grade: f.get('grade'),
            status: 'pending',
            appliedAt: stamp(),
            line: f.get('line'),
            bio: f.get('bio'),
            licenseType: f.get('licenseType'),
            license: '자격 ••••' + f.get('license').slice(-2),
            business: '사업자 ••••' + f.get('business').slice(-2),
            contract,
            contractInfo: contract ? f.get('contract') : '',
            contractEvidence: contract ? '위탁계약서 견본.pdf' : '',
            contractVerified: false,
            evidence: contract ? '자격증 견본.pdf · 위탁계약서 견본.pdf' : '자격증 견본.pdf',
            temp: 80,
            count: 0,
            color: 'lilac',
            order: 90,
            badge: '',
            start: '',
            end: '',
            rates: { 일반: 29000, 대표: 39000 },
            address: f.get('region') + ' 솔모래길 · 가상 상담실',
            contact: '상담 연결 코드 · COMPASS-NEW',
            at: stamp(),
          }
          update((s) => ({ ...s, experts: [...s.experts, item] }))
          go('pro/' + item.id)
          done()
        }}
      >
        <div className="form-grid">
          <Field title="전문가 이름">
            <input name="name" required maxLength={20} />
          </Field>
          <Field title="업체명">
            <input name="company" required maxLength={32} />
          </Field>
          <Field title="자격증 이름">
            <input name="licenseType" required maxLength={30} placeholder="예시 · 재물손해사정사" />
          </Field>
          <Field title="자격증 번호">
            <input name="license" required maxLength={24} placeholder="예시 · LIC-SAMPLE" />
          </Field>
          <Field title="사업자 식별 번호">
            <input name="business" required maxLength={24} placeholder="예시 · BIZ-SAMPLE" />
          </Field>
          <Field title="활동 지역">
            <input name="region" required maxLength={20} placeholder="예시 · 서울 마포" />
          </Field>
          <Field title="보험 분야">
            <select name="category">
              {categories.map((c, i) => (
                <option key={c.name} value={i}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field title="등급">
            <select name="grade">
              <option>일반</option>
              <option>대표</option>
            </select>
          </Field>
          <Field title="주특기">
            <input name="specialty" required maxLength={30} />
          </Field>
          <Field title="한 줄 소개">
            <input name="line" required maxLength={10} />
          </Field>
        </div>
        <Field title="자기소개">
          <textarea name="bio" maxLength={100} required />
        </Field>
        <label className="check-line">
          <input type="checkbox" checked={contract} onChange={(e) => setContract(e.target.checked)} />{' '}
          보험사 위탁계약이 있어요.
        </label>
        {contract && (
          <Field title="가상 보험사 및 계약 정보">
            <input
              name="contract"
              maxLength={60}
              required
              placeholder="예시 · 솔가람손해보험 위탁계약 견본"
            />
          </Field>
        )}
        {contract && (
          <p className="muted">
            위탁계약 인증 배지는 관리자가 계약서 증빙을 확인한 뒤에 붙어요. 정보만 입력하면 배지가 붙지
            않아요.
          </p>
        )}
        <div className="actions">
          <Button type="button" tone="secondary" onClick={() => setAttach(true)}>
            {attach ? '자격증 견본 첨부됨' : '자격증 견본 첨부'}
          </Button>
          {contract && (
            <Button type="button" tone="secondary" onClick={() => setContractAttach(true)}>
              {contractAttach ? '위탁계약서 견본 첨부됨' : '위탁계약서 견본 첨부'}
            </Button>
          )}
          <Button disabled={!attach || (contract && !contractAttach)}>승인 신청</Button>
        </div>
      </form>
    </section>
  )
}

const adminMenu = [
  ['dashboard', '대시보드', LayoutDashboard],
  ['members', '회원·인증', Users],
  ['rules', '진단 규칙', SlidersHorizontal],
  ['payments', '결제·정산', Wallet],
  ['listings', '광고·등재', Megaphone],
  ['reviews', '후기·신고', Flag],
  ['trust', '신뢰온도 비중', Thermometer],
  ['privacy', '열람 기록', LockKeyhole],
]
export function Admin({ state, update, go, section, sub, notify, reveal }) {
  const menu = adminMenu.find((item) => item[0] === section) || adminMenu[0]
  const key = menu[0]
  const counts = adminCounts(state)
  const descriptions = {
    dashboard: '진단부터 매칭, 상담, 결제까지 운영 흐름을 살펴보세요.',
    members: '신청 서류를 확인하고 전문가 활동을 승인하세요.',
    rules: '보험 유형과 현재 상황별 판정 결과를 설정하세요.',
    payments: '결제 당시 적용한 수수료와 환불을 기준으로 정산합니다.',
    listings: '전문가 노출 순서와 배지, 적용 기간을 관리하세요.',
    reviews: '신고된 후기는 접수 즉시 가려지고 검토 결과를 반영합니다.',
    trust: '신뢰온도에 들어가는 항목의 비중을 바꾸면 전문가 목록의 온도가 바로 다시 계산됩니다.',
    privacy: '관리 화면의 정보는 기본적으로 가려집니다. 상세 열람은 아래 기록에 남습니다.',
  }
  return (
    <main className="admin-shell wrap">
      <aside className="admin-nav">
        <div className="admin-identity">
          <span className="square-icon">
            <ShieldCheck size={20} />
          </span>
          <div>
            <b>운영 콘솔</b>
            <small>데모 운영자</small>
          </div>
        </div>
        <nav aria-label="관리 메뉴">
          {adminMenu.map(([id, label, Icon]) => (
            <button key={id} className={id === key ? 'active' : ''} onClick={() => go('admin/' + id)}>
              <Icon size={18} />
              {label}
              {counts[id] > 0 && (
                <span className="count-badge" aria-label={'처리 대기 ' + counts[id] + '건'}>
                  {counts[id]}
                </span>
              )}
            </button>
          ))}
        </nav>
        <button className="action-link admin-exit" onClick={() => go('home')}>
          소비자 화면 <ArrowRight size={16} />
        </button>
      </aside>
      <div className="admin-main">
        <PageHead overline="관리자" title={menu[1]} text={descriptions[key]} />
        {key === 'dashboard' && <Dashboard state={state} go={go} reveal={reveal} />}
        {key === 'members' && <Members state={state} update={update} notify={notify} reveal={reveal} />}
        {key === 'rules' && <Rules state={state} update={update} notify={notify} />}
        {key === 'payments' && <Payments state={state} update={update} notify={notify} initialTab={sub} />}
        {key === 'listings' && <Listings state={state} update={update} notify={notify} />}
        {key === 'reviews' && <Reviews state={state} update={update} notify={notify} />}
        {key === 'trust' && <Trust state={state} update={update} notify={notify} />}
        {key === 'privacy' && <Privacy state={state} reveal={reveal} />}
      </div>
    </main>
  )
}

function Dashboard({ state, go, reveal }) {
  const ops = state.ops || { trend: [], totals: {}, verdicts: [0, 0, 0], recentMatches: [] }
  const totals = { diagnoses: 0, matches: 0, accepted: 0, consults: 0, sales: 0, ...ops.totals }
  const counts = adminCounts(state)
  const today = dayKey()
  const todayDiagnoses = state.diagnoses.filter((d) => dateKey(d.at) === today).length
  const accepted =
    totals.accepted + state.matches.filter((m) => ['accepted', 'completed'].includes(m.status)).length
  const matchTotal = totals.matches + state.matches.length
  const confirmed = state.payments.filter(transactionConfirmed)
  const sales = totals.sales + confirmed.reduce((sum, p) => sum + p.amount - p.refund, 0)
  const stats = [
    [
      '누적 진단',
      (totals.diagnoses + state.diagnoses.length).toLocaleString('ko-KR') + '건',
      '오늘 ' + ((ops.trend[6]?.[0] || 0) + todayDiagnoses) + '건 · 데모 입력 ' + todayDiagnoses + '건',
      ClipboardCheck,
    ],
    [
      '매칭 요청',
      matchTotal.toLocaleString('ko-KR') + '건',
      '수락·완료 ' + accepted.toLocaleString('ko-KR') + '건 · ' + Math.round((accepted / Math.max(1, matchTotal)) * 100) + '%',
      Users,
    ],
    [
      '전화상담 예약',
      (totals.consults + state.payments.filter((p) => !p.buyer).length).toLocaleString('ko-KR') + '건',
      '이번 주 상담 완료 ' +
        state.payments.filter((p) => p.done && p.day >= dayKey(-6) && p.day <= today).length +
        '건',
      CalendarDays,
    ],
    [
      '결제액(환불 반영)',
      money(sales),
      '플랫폼 수수료 ' + money(confirmed.reduce((sum, p) => sum + feeFor(p), 0)) + ' (최근 거래)',
      CreditCard,
    ],
  ]
  const trend = Array.from({ length: 7 }, (_, i) => {
    const date = dayKey(i - 6)
    const [baseDiagnoses = 0, baseMatches = 0] = ops.trend[i] || []
    return {
      date,
      diagnoses: baseDiagnoses + state.diagnoses.filter((d) => dateKey(d.at) === date).length,
      matches: baseMatches + state.matches.filter((m) => dateKey(m.at) === date).length,
    }
  })
  const max = Math.max(1, ...trend.map((x) => Math.max(x.diagnoses, x.matches)))
  const verdicts = [...ops.verdicts]
  state.diagnoses.forEach((d) => {
    const decision = d.decision ?? ruleFor(state.rules, d.category, d.stage).decision
    verdicts[decision] = (verdicts[decision] || 0) + 1
  })
  const verdictTotal = Math.max(1, verdicts.reduce((sum, n) => sum + n, 0))
  const recent = [...state.matches, ...(ops.recentMatches || [])]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6)
  const todos = [
    ['전문가 가입 승인 대기', counts.members, 'members', '서류 확인 후 승인'],
    ['신고된 후기', counts.reviews, 'reviews', '접수 즉시 가림 처리됨'],
    ['결제 결과 미확인 거래', counts.unknown, 'payments', '정산 보류 · 결제사 재조회'],
    ['지급 대기 정산', counts.payout, 'payments/payout', '송금 후 지급 기록'],
  ]
  return (
    <div className="stack">
      <div className="stat-grid">
        {stats.map(([l, v, sub, Icon]) => (
          <section className="panel stat" key={l}>
            <span className="square-icon">
              <Icon size={19} />
            </span>
            <p>{l}</p>
            <b>{v}</b>
            <small>{sub}</small>
          </section>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <SectionTitle title="최근 7일 활동" text="운영 예시 데이터에 데모 입력을 더한 값" />
          <div className="chart-legend">
            <span>
              <i /> 진단
            </span>
            <span>
              <i /> 매칭 요청
            </span>
          </div>
          <div className="chart">
            {trend.map((d) => (
              <div className="chart-col" key={d.date}>
                <b className="chart-value">{d.diagnoses}</b>
                <div
                  className="bar-pair"
                  title={d.date + ' 진단 ' + d.diagnoses + '건 매칭 ' + d.matches + '건'}
                >
                  <span style={{ height: (d.diagnoses ? (d.diagnoses / max) * 100 : 2) + '%' }} />
                  <span style={{ height: (d.matches ? (d.matches / max) * 100 : 2) + '%' }} />
                </div>
                <small>{d.date === today ? '오늘' : d.date.slice(5).replace('-', '/')}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <SectionTitle title="진단 결과 분포" text={'누적 ' + verdictTotal.toLocaleString('ko-KR') + '건 기준'} />
          <div className="verdict-dist">
            {decisions.map((label, i) => {
              const rate = Math.round(((verdicts[i] || 0) / verdictTotal) * 100)
              return (
                <div className="verdict-row" key={label}>
                  <div>
                    <span>{label}</span>
                    <b>{rate}%</b>
                  </div>
                  <div className="verdict-track">
                    <i className={'tone-' + ['mint', 'amber', 'blue'][i]} style={{ width: rate + '%' }} />
                  </div>
                  <small>{(verdicts[i] || 0).toLocaleString('ko-KR')}건</small>
                </div>
              )
            })}
          </div>
          <p className="muted small-note">진단 규칙을 바꾸면 이후 진단부터 새 판정으로 집계됩니다.</p>
        </section>
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <SectionTitle title="최근 매칭" text="사고·질병 세부는 가려 두고, 열람하면 사유와 함께 기록돼요." />
          <Table
            columns={['의뢰 내용', '담당 전문가', '상태', '신청 일시']}
            rows={recent.map((m) => ({
              id: m.id,
              cells: [
                <SensitiveText id={m.id} text={m.title} reveal={reveal} />,
                nameOf(state, m.expert),
                <Pill tone={m.status === 'pending' ? 'amber' : m.status === 'rejected' || m.status === 'cancelled' ? 'neutral' : 'mint'}>
                  {matchLabels[m.status]}
                </Pill>,
                timeLabel(m.at),
              ],
            }))}
          />
        </section>
        <section className="panel">
          <SectionTitle title="처리할 일" text="누르면 해당 메뉴로 이동해요." />
          <div className="queue">
            {todos.map(([label, n, route, hint]) => (
              <button key={label} onClick={() => go('admin/' + route)}>
                <span>
                  {label}
                  <small className="cell-sub">{hint}</small>
                </span>
                <Pill tone={n ? 'amber' : 'neutral'}>{n}건</Pill>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

function Members({ state, update, notify, reveal }) {
  const [selected, setSelected] = useState(null)
  const [checked, setChecked] = useState(false)
  const [contractChecked, setContractChecked] = useState(false)
  const [filter, setFilter] = useState('all')
  const status = { pending: '승인 대기', approved: '승인', rejected: '반려' }
  function finish(value) {
    update((s) => ({
      ...s,
      experts: s.experts.map((e) =>
        e.id === selected.id && e.status === 'pending'
          ? {
              ...e,
              status: value,
              reviewedAt: stamp(),
              ...(value === 'approved' && e.contract && contractChecked
                ? { contractVerified: true, contractCheckedAt: stamp() }
                : {}),
            }
          : e,
      ),
    }))
    notify(
      value === 'approved'
        ? '승인한 전문가가 소비자 목록에 표시됩니다.' +
            (selected.contract
              ? contractChecked
                ? ' 위탁계약 인증 배지도 함께 붙었어요.'
                : ' 위탁계약은 증빙 확인 전이라 배지가 붙지 않아요.'
              : '')
        : '신청서를 반려했습니다.',
    )
    setSelected(null)
  }
  function verifyContract() {
    update((s) => ({
      ...s,
      experts: s.experts.map((e) =>
        e.id === selected.id && e.contract && !e.contractVerified
          ? { ...e, contractVerified: true, contractCheckedAt: stamp() }
          : e,
      ),
    }))
    notify('위탁계약 증빙을 확인했어요. 소비자 화면에 인증 배지가 표시됩니다.')
    setSelected(null)
  }
  const experts = [...state.experts]
    .sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending'))
    .filter((e) => filter === 'all' || e.status === filter)
  return (
    <div className="stack">
      <section className="panel">
        <SectionTitle title="전문가 가입·인증" text="대기 중인 신청을 먼저 표시합니다.">
          <select
            value={filter}
            aria-label="전문가 승인 상태"
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">전체 상태</option>
            {Object.entries(status).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </SectionTitle>
        <Table
          columns={['전문가·업체', '자격번호', '위탁계약', '승인 상태', '서류']}
          rows={experts.map((e) => ({
            id: e.id,
            cells: [
              <>
                <b>{e.name}</b>
                <small className="cell-sub">
                  {e.company}
                  {e.appliedAt ? ' · ' + timeLabel(e.appliedAt) + ' 신청' : ''}
                </small>
              </>,
              e.license,
              !e.contract ? (
                '해당 없음'
              ) : e.contractVerified ? (
                <Pill tone="blue">증빙 확인</Pill>
              ) : (
                <Pill tone="amber">확인 대기</Pill>
              ),
              <Pill
                tone={e.status === 'pending' ? 'amber' : e.status === 'approved' ? 'mint' : 'neutral'}
              >
                {status[e.status]}
              </Pill>,
              <Button
                tone="secondary"
                onClick={() => {
                  setSelected(e)
                  setChecked(false)
                  setContractChecked(false)
                  reveal('데모 운영자', '전문가 인증 서류', e.id, '가입 승인 심사')
                }}
              >
                서류 확인
              </Button>,
            ],
          }))}
        />
      </section>
      <section className="panel">
        <SectionTitle title="고객 가입" />
        <Table
          columns={['이름', '회원 유형', '사업자 번호', '가입 일시']}
          rows={[
            ...(state.profile
              ? [
                  {
                    id: 'customer',
                    cells: [
                      state.profile.name.slice(0, 1) + '○○',
                      <>
                        {state.profile.type}
                        <small className="cell-sub">데모 가입</small>
                      </>,
                      state.profile.business || '해당 없음',
                      timeLabel(state.profile.at),
                    ],
                  },
                ]
              : []),
            ...(state.ops?.customers || []).map((c) => ({
              id: c.id,
              cells: [c.name, c.type, c.business || '해당 없음', timeLabel(c.at)],
            })),
          ]}
        />
      </section>
      {selected && (
        <Dialog title="전문가 인증 서류" onClose={() => setSelected(null)}>
          <dl className="detail-list">
            <dt>신청인</dt>
            <dd>
              {selected.name} · {selected.company}
            </dd>
            <dt>자격</dt>
            <dd>
              {selected.licenseType || '손해사정사'} · {selected.license}
            </dd>
            <dt>사업자번호</dt>
            <dd>{selected.business}</dd>
            <dt>증빙 파일</dt>
            <dd>{selected.evidence}</dd>
            <dt>위탁계약</dt>
            <dd>
              {selected.contract
                ? selected.contractInfo +
                  ' · ' +
                  (selected.contractEvidence || '계약서 증빙 없음') +
                  (selected.contractVerified
                    ? ' · 증빙 확인' + (selected.contractCheckedAt ? ' ' + timeLabel(selected.contractCheckedAt) : '')
                    : ' · 확인 대기')
                : '해당 없음'}
            </dd>
          </dl>
          {selected.status === 'pending' && (
            <>
              <label className="check-line">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                />{' '}
                자격증과 사업자 정보를 확인했어요. (자격 승인)
              </label>
              {selected.contract && (
                <label className="check-line">
                  <input
                    type="checkbox"
                    checked={contractChecked}
                    disabled={!selected.contractEvidence}
                    onChange={(e) => setContractChecked(e.target.checked)}
                  />{' '}
                  위탁계약서 증빙과 계약 정보를 대조했어요. (위탁계약 인증 배지 · 선택)
                </label>
              )}
              <div className="actions">
                <Button tone="secondary" onClick={() => finish('rejected')}>
                  반려
                </Button>
                <Button disabled={!checked} onClick={() => finish('approved')}>
                  승인
                </Button>
              </div>
            </>
          )}
          {selected.status === 'approved' && selected.contract && !selected.contractVerified && (
            <>
              <label className="check-line">
                <input
                  type="checkbox"
                  checked={contractChecked}
                  disabled={!selected.contractEvidence}
                  onChange={(e) => setContractChecked(e.target.checked)}
                />{' '}
                위탁계약서 증빙과 계약 정보를 대조했어요.
              </label>
              <div className="actions">
                <Button disabled={!contractChecked} onClick={verifyContract}>
                  위탁계약 인증
                </Button>
              </div>
            </>
          )}
        </Dialog>
      )}
    </div>
  )
}

function RuleEditor({ current, onSave }) {
  const [decision, setDecision] = useState(current.decision)
  const [text, setText] = useState(current.text)
  return (
    <form
      className="form-stack"
      onSubmit={(e) => {
        e.preventDefault()
        if (text.trim()) onSave({ decision, text: text.trim() })
      }}
    >
      <Field title="판정 결과">
        <select
          value={decision}
          onChange={(e) => {
            const result = Number(e.target.value)
            setDecision(result)
            setText(guidance[result])
          }}
        >
          {decisions.map((v, i) => (
            <option key={v} value={i}>
              {v}
            </option>
          ))}
        </select>
      </Field>
      <Field title="소비자 안내 문구">
        <textarea
          rows="4"
          required
          maxLength={400}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </Field>
      <div className="actions">
        <Button>진단 규칙 저장</Button>
      </div>
    </form>
  )
}
function Rules({ state, update, notify }) {
  const [category, setCategory] = useState(0)
  const [stage, setStage] = useState(0)
  const current = ruleFor(state.rules, category, stage)
  const key = category + '-' + stage
  return (
    <div className="stack">
      <section className="panel">
        <SectionTitle
          title="진단 판정 편집"
          text="저장하면 동일한 유형·상황의 소비자 안내에 즉시 적용됩니다."
        />
        <div className="form-grid form-bottom">
          <Field title="보험 유형">
            <select value={category} onChange={(e) => setCategory(Number(e.target.value))}>
              {categories.map((c, i) => (
                <option value={i} key={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field title="현재 상황">
            <select value={stage} onChange={(e) => setStage(Number(e.target.value))}>
              {stages.map((v, i) => (
                <option value={i} key={v}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <RuleEditor
          key={key + current.decision + current.text}
          current={current}
          onSave={(rule) => {
            if (rule.decision === current.decision && rule.text === current.text) {
              notify('현재 규칙과 같아요.')
              return
            }
            update((s) => ({
              ...s,
              rules: { ...s.rules, [key]: rule },
              ruleLogs: [
                {
                  id: uid(),
                  category,
                  stage,
                  before: current,
                  after: rule,
                  actor: '데모 운영자',
                  at: stamp(),
                },
                ...s.ruleLogs,
              ],
            }))
            notify('진단 규칙을 저장했어요.')
          }}
        />
      </section>
      <section className="panel">
        <SectionTitle title="진단 규칙 변경 이력" />
        <Table
          columns={['시각', '담당자', '조건', '이전 판정·안내', '변경 판정·안내']}
          rows={state.ruleLogs.map((l) => ({
            id: l.id,
            cells: [
              timeLabel(l.at),
              l.actor,
              categories[l.category].name + ' / ' + stages[l.stage],
              <>
                {decisions[l.before.decision]}
                <small className="cell-sub">{l.before.text}</small>
              </>,
              <>
                {decisions[l.after.decision]}
                <small className="cell-sub">{l.after.text}</small>
              </>,
            ],
          }))}
        />
      </section>
    </div>
  )
}

const legalItems = [
  ['matching', '매칭 수수료', '선임 성사 시 부과 · 수납 주체 확인 필요'],
  ['ads', '광고·등재료', '등재 기간 단위 과금 예정'],
  ['signing', '전자서명 이용료', '서명 1건당 과금 예정'],
]
function Payments({ state, update, notify, initialTab }) {
  const [tab, setTab] = useState(['list', 'payout', 'policy'].includes(initialTab) ? initialTab : 'list')
  const [dialog, setDialog] = useState(null)
  const [legal, setLegal] = useState(null)
  const [legalChecked, setLegalChecked] = useState(false)
  const [filter, setFilter] = useState('all')
  const current = policyAt(state.policies)
  const confirmed = state.payments.filter(transactionConfirmed)
  const [switches, setSwitches] = useState({
    matching: current.matching,
    ads: current.ads,
    signing: current.signing,
  })
  const rows = state.payments.filter((p) => filter === 'all' || p.status === filter)
  function reconcile(status, payment = dialog, note = '운영자 수동 확인') {
    update((s) => ({
      ...s,
      payments: s.payments.map((p) =>
        p.id === payment.id && p.status === 'unknown'
          ? { ...p, status, checkedAt: stamp(), checkNote: note }
          : p,
      ),
    }))
    setDialog(null)
    notify('결제 확인 결과를 기록했어요.')
  }
  function settleCancel(result, payment = dialog, note = '운영자 수동 확인') {
    update((s) => ({
      ...s,
      payments: s.payments.map((p) =>
        p.id === payment.id && p.status === 'cancelUnknown'
          ? result === 'refunded'
            ? { ...p, status: 'refunded', refund: p.cancelRefund || 0, refundAt: stamp(), checkedAt: stamp(), checkNote: note }
            : { ...p, status: 'paid', checkedAt: stamp(), checkNote: note + ' · 취소 미반영' }
          : p,
      ),
    }))
    setDialog(null)
    notify(
      result === 'refunded'
        ? payment.id + ' 취소 완료 확인 · 환불 ' + money(payment.cancelRefund || 0) + '을 반영했어요.'
        : payment.id + ' 결제사에 취소가 반영되지 않아 결제 완료 상태로 되돌렸어요.',
    )
  }
  function requery(payment) {
    if (payment.status === 'cancelUnknown') {
      settleCancel(payment.pgCancelResult || 'refunded', payment, '결제사 취소 재조회')
      return
    }
    const result = payment.pgResult || 'paid'
    reconcile(result, payment, '결제사 재조회')
    notify(
      result === 'paid'
        ? payment.id + ' 결제사 재조회 결과 승인 확인 · 정산 대상에 포함했어요.'
        : payment.id + ' 결제사 재조회 결과 승인 실패 · 정산에서 제외했어요.',
    )
  }
  return (
    <div className="stack">
      <div className="tabs">
        {[
          ['list', '결제 내역'],
          ['payout', '정산표'],
          ['policy', '과금 정책'],
        ].map(([id, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'list' && (
        <section className="panel">
          <SectionTitle title="상담 결제 내역">
            <select
              value={filter}
              aria-label="결제 상태 필터"
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">전체 거래</option>
              {Object.entries(paymentLabels).map(([id, label]) => (
                <option value={id} key={id}>
                  {label}
                </option>
              ))}
            </select>
          </SectionTitle>
          {state.payments.some(unresolved) && (
            <div className="notice amber-notice">
              결제 결과 미확인 {state.payments.filter((p) => p.status === 'unknown').length}건 · 취소 결과
              미확인 {state.payments.filter((p) => p.status === 'cancelUnknown').length}건 · 확인할 때까지
              재결제와 정산을 보류합니다.
            </div>
          )}
          <Table
            columns={['거래', '전문가', '결제액', '환불액', '상태', '처리']}
            rows={rows.map((p) => ({
              id: p.id,
              cells: [
                <>
                  <b>{p.id}</b>
                  <small className="cell-sub">
                    {p.buyer || '데모 고객'} · {p.method} · {shortDay(p.day)} {p.slot}
                  </small>
                </>,
                nameOf(state, p.expert),
                money(p.amount),
                money(p.refund),
                <>
                  <Pill tone={unresolved(p) ? 'amber' : 'neutral'}>
                    {paymentLabels[p.status]}
                  </Pill>
                  {p.status === 'unknown' && <small className="cell-sub">정산 보류 · 재결제 막음</small>}
                  {p.status === 'cancelUnknown' && (
                    <small className="cell-sub">
                      취소 요청 {money(p.cancelRefund || 0)} 환불 대기 · 정산 보류
                    </small>
                  )}
                  {p.checkNote && <small className="cell-sub">{p.checkNote}</small>}
                </>,
                unresolved(p) ? (
                  <div className="cell-actions">
                    <Button tone="secondary" icon={RefreshCw} onClick={() => requery(p)}>
                      결제사 재조회
                    </Button>
                    <Button tone="secondary" onClick={() => setDialog(p)}>
                      직접 확인
                    </Button>
                  </div>
                ) : p.status === 'paid' && !p.done ? (
                  <Button tone="secondary" onClick={() => setDialog(p)}>
                    취소·환불
                  </Button>
                ) : (
                  '—'
                ),
              ],
            }))}
          />
        </section>
      )}
      {tab === 'payout' && (
        <section className="panel">
          <SectionTitle
            title="거래별 전문가 정산"
            text="환불 후 금액에 결제 당시 수수료율을 적용합니다."
          />
          <div className="payout-summary">
            <span>확인된 거래 지급액 합계</span>
            <strong>{money(confirmed.reduce((sum, p) => sum + payoutFor(p), 0))}</strong>
          </div>
          <Table
            columns={['거래·전문가', '결제 당시 정책', '순결제액', '수수료', '정산액', '지급 상태']}
            rows={state.payments
              .filter((p) => p.status !== 'failed')
              .map((p) => ({
                id: p.id,
                cells: [
                  <>
                    <b>{p.id}</b>
                    <small className="cell-sub">{nameOf(state, p.expert)}</small>
                  </>,
                  <>
                    {p.policy.rate}%<small className="cell-sub">{p.policy.start} 적용</small>
                  </>,
                  transactionConfirmed(p) ? money(p.amount - p.refund) : '—',
                  transactionConfirmed(p) ? money(feeFor(p)) : '—',
                  transactionConfirmed(p) ? money(payoutFor(p)) : '—',
                  unresolved(p) ? (
                    <>
                      <Pill tone="amber">정산 보류</Pill>
                      <small className="cell-sub">{paymentLabels[p.status]}</small>
                    </>
                  ) : p.paidOutAt ? (
                    <Pill>지급 기록 완료</Pill>
                  ) : payoutFor(p) === 0 ? (
                    <Pill tone="neutral">지급액 없음</Pill>
                  ) : p.status === 'paid' && !p.done ? (
                    <Pill tone="neutral">상담 완료 대기</Pill>
                  ) : (
                    <Button tone="secondary" onClick={() => setDialog({ ...p, payout: true })}>
                      지급 기록
                    </Button>
                  ),
                ],
              }))}
          />
        </section>
      )}
      {tab === 'policy' && (
        <>
          <section className="panel">
            <SectionTitle title="과금 정책 등록" text="적용 시작일 이후 결제에 새 정책을 기록합니다." />
            <div className="notice">
              <CreditCard size={17} />
              현재 상담 수수료 {current.rate}% · {current.start}부터 적용
            </div>
            <form
              className="form-stack"
              key={current.id}
              onSubmit={(e) => {
                e.preventDefault()
                const f = new FormData(e.currentTarget)
                const policy = {
                  id: uid(),
                  start: f.get('start'),
                  rate: Number(f.get('rate')),
                  matching: switches.matching,
                  ads: switches.ads,
                  signing: switches.signing,
                }
                update((s) => ({ ...s, policies: [...s.policies, policy] }))
                notify('과금 정책을 저장했어요.')
              }}
            >
              <div className="form-grid">
                <Field title="적용 시작일">
                  <input type="date" name="start" required min={dayKey()} defaultValue={dayKey()} />
                </Field>
                <Field title="상담 수수료율 (%)">
                  <input
                    name="rate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    required
                    defaultValue={current.rate}
                  />
                </Field>
              </div>
              <fieldset>
                <legend>법률 검토 대상 과금 항목</legend>
                <p className="muted">
                  법률 검토 전 항목은 꺼 둔 상태로 시작합니다. 켤 때는 검토 완료를 확인하고, 저장한 정책은
                  적용 시작일 이후 결제에만 기록됩니다.
                </p>
                {legalItems.map(([id, label, note]) => (
                  <label className="toggle-line" key={id}>
                    <span>
                      {label}
                      <small className="cell-sub">{note}</small>
                    </span>
                    <span className="toggle-side">
                      <Pill tone={switches[id] ? 'mint' : 'amber'}>
                        {switches[id] ? '검토 완료 · 켜짐' : '법률 검토 전 · 꺼짐'}
                      </Pill>
                      <input
                        type="checkbox"
                        name={id}
                        role="switch"
                        checked={switches[id]}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setLegal([id, label])
                            setLegalChecked(false)
                          } else setSwitches({ ...switches, [id]: false })
                        }}
                      />
                    </span>
                  </label>
                ))}
              </fieldset>
              <div className="actions">
                <Button>과금 정책 저장</Button>
              </div>
            </form>
          </section>
          <section className="panel">
            <SectionTitle title="등록된 과금 정책" />
            <Table
              columns={['적용 시작일', '상담 수수료율', '매칭', '광고·등재', '전자서명', '상태']}
              rows={[...state.policies]
                .reverse()
                .map((p) => ({
                  id: p.id,
                  cells: [
                    p.start,
                    p.rate + '%',
                    p.matching ? '켜짐' : '꺼짐',
                    p.ads ? '켜짐' : '꺼짐',
                    p.signing ? '켜짐' : '꺼짐',
                    <Pill tone={p.id === current.id ? 'mint' : 'neutral'}>
                      {p.id === current.id
                        ? '현재 적용'
                        : p.start > dayKey()
                          ? '적용 예정'
                          : '지난 정책'}
                    </Pill>,
                  ],
                }))}
            />
          </section>
        </>
      )}
      {legal && (
        <Dialog title={legal[1] + ' 켜기'} onClose={() => setLegal(null)}>
          <p>
            이 항목은 <b>법률 검토 전</b>이라 꺼져 있어요. 검토 의견을 받은 뒤에만 켤 수 있어요.
          </p>
          <label className="check-line">
            <input
              type="checkbox"
              checked={legalChecked}
              onChange={(e) => setLegalChecked(e.target.checked)}
            />
            법률 검토를 마쳤고, 수납 주체와 정산 방식이 확정됐어요.
          </label>
          <div className="actions">
            <Button tone="secondary" onClick={() => setLegal(null)}>
              꺼 둔 채 닫기
            </Button>
            <Button
              disabled={!legalChecked}
              onClick={() => {
                setSwitches({ ...switches, [legal[0]]: true })
                setLegal(null)
                notify(legal[1] + '을 켰어요. 과금 정책 저장을 누르면 적용 시작일부터 기록됩니다.')
              }}
            >
              확인하고 켜기
            </Button>
          </div>
        </Dialog>
      )}
      {dialog && (
        <Dialog
          title={
            dialog.payout
              ? '전문가 지급 기록'
              : dialog.status === 'unknown'
                ? '결제 결과 확인'
                : dialog.status === 'cancelUnknown'
                  ? '취소 결과 확인'
                  : '상담 취소·환불'
          }
          onClose={() => setDialog(null)}
        >
          {dialog.payout ? (
            <>
              <p>
                {nameOf(state, dialog.expert)} 전문가의 지급액 {money(payoutFor(dialog))}을 기록합니다.
              </p>
              <Button
                onClick={() => {
                  update((s) => ({
                    ...s,
                    payments: s.payments.map((p) =>
                      p.id === dialog.id &&
                      transactionConfirmed(p) &&
                      !p.paidOutAt &&
                      (p.status !== 'paid' || p.done)
                        ? { ...p, paidOutAt: stamp(), paidOutAmount: payoutFor(p) }
                        : p,
                    ),
                  }))
                  notify('지급 기록을 저장했어요.')
                  setDialog(null)
                }}
              >
                지급 완료 기록
              </Button>
            </>
          ) : dialog.status === 'unknown' ? (
            <>
              <p>
                결제사 재조회로 확인하거나, 결제사 관리 화면에서 확인한 결과를 직접 기록하세요. 같은 거래에
                한 번만 적용하고, 확인 전까지 정산을 보류합니다.
              </p>
              <div className="actions">
                <Button tone="secondary" icon={RefreshCw} onClick={() => requery(dialog)}>
                  결제사 재조회
                </Button>
                <Button tone="secondary" onClick={() => reconcile('failed')}>
                  결제 실패 확인
                </Button>
                <Button onClick={() => reconcile('paid')}>결제 완료 확인</Button>
              </div>
            </>
          ) : dialog.status === 'cancelUnknown' ? (
            <>
              <p>
                취소를 요청했지만 결제사 취소 결과를 아직 받지 못했어요. 환불 예정액은{' '}
                {money(dialog.cancelRefund || 0)}입니다. 확인 전까지 같은 시간 재예약과 정산을 보류합니다.
              </p>
              <div className="actions">
                <Button tone="secondary" icon={RefreshCw} onClick={() => requery(dialog)}>
                  결제사 재조회
                </Button>
                <Button tone="secondary" onClick={() => settleCancel('paid')}>
                  취소 미반영 확인
                </Button>
                <Button onClick={() => settleCancel('refunded')}>취소 완료 확인</Button>
              </div>
            </>
          ) : (
            <>
              <RefundDetails payment={dialog} />
              <Button
                onClick={() => {
                  refundPayment(dialog, update)
                  setDialog(null)
                  notify('취소와 환불을 기록했어요.')
                }}
              >
                취소·환불 확정
              </Button>
            </>
          )}
        </Dialog>
      )}
    </div>
  )
}

function Listings({ state, update, notify }) {
  const [expert, setExpert] = useState(null)
  return (
    <section className="panel">
      <SectionTitle
        title="전문가 등재 관리"
        text="기간 안에 작은 노출 순서가 먼저 적용됩니다. 진단 결과에 맞는 분야를 우선합니다."
      />
      <Table
        columns={['전문가', '분야', '노출 순서', '배지', '적용 기간', '편집']}
        rows={state.experts
          .filter((e) => e.status === 'approved')
          .sort((a, b) => a.order - b.order)
          .map((e) => ({
            id: e.id,
            cells: [
              e.name,
              categories[e.category].name,
              e.order,
              e.badge || '—',
              (e.start || '상시') + ' ~ ' + (e.end || '상시'),
              <Button tone="secondary" onClick={() => setExpert(e)}>
                등재 편집
              </Button>,
            ],
          }))}
      />
      {expert && (
        <Dialog title={expert.name + ' 등재 편집'} onClose={() => setExpert(null)}>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              const start = f.get('start')
              const end = f.get('end')
              if (start && end && start > end) {
                notify('종료일은 시작일 이후로 골라 주세요.')
                return
              }
              update((s) => ({
                ...s,
                experts: s.experts.map((v) =>
                  v.id === expert.id
                    ? { ...v, order: Number(f.get('order')), badge: f.get('badge').trim(), start, end }
                    : v,
                ),
              }))
              notify('등재 설정을 저장했어요.')
              setExpert(null)
            }}
          >
            <Field title="노출 순서">
              <input name="order" type="number" required min="1" max="998" defaultValue={expert.order} />
            </Field>
            <Field title="프로필 배지">
              <input name="badge" maxLength={18} defaultValue={expert.badge} />
            </Field>
            <div className="form-grid">
              <Field title="시작일">
                <input name="start" type="date" defaultValue={expert.start} />
              </Field>
              <Field title="종료일">
                <input name="end" type="date" defaultValue={expert.end} />
              </Field>
            </div>
            <Button>등재 저장</Button>
          </form>
        </Dialog>
      )}
    </section>
  )
}

function Reviews({ state, update, notify }) {
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const status = { visible: '공개', reported: '신고 · 임시 가림', hidden: '가림 확정' }
  function finish(value) {
    update((s) => ({
      ...s,
      reviews: s.reviews.map((r) =>
        r.id === selected.id ? { ...r, status: value, moderatedAt: stamp() } : r,
      ),
    }))
    setSelected(null)
    notify('후기 검토 결과를 저장했어요.')
  }
  return (
    <section className="panel">
      <SectionTitle title="거래 후기 모니터링">
        <select aria-label="신고 상태" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">전체 후기</option>
          {Object.entries(status).map(([id, l]) => (
            <option key={id} value={id}>
              {l}
            </option>
          ))}
        </select>
      </SectionTitle>
      <Table
        columns={['전문가', '거래', '후기', '상태', '검토']}
        rows={[...state.reviews]
          .sort((a, b) => Number(b.status === 'reported') - Number(a.status === 'reported'))
          .filter((r) => filter === 'all' || r.status === filter)
          .map((r) => ({
            id: r.id,
            cells: [
              nameOf(state, r.expert),
              r.match.length > 12 ? r.match.slice(0, 8) : r.match,
              <>
                {r.text}
                <small className="cell-sub">
                  {r.rating}점 · {r.praise.join(', ')}
                </small>
              </>,
              <Pill tone={r.status === 'reported' ? 'amber' : 'neutral'}>{status[r.status]}</Pill>,
              <Button tone="secondary" onClick={() => setSelected(r)}>
                후기 검토
              </Button>,
            ],
          }))}
      />
      {selected && (
        <Dialog title="후기 공개 여부 검토" onClose={() => setSelected(null)}>
          <p>{selected.text}</p>
          {selected.reason && <p className="notice">신고 사유 · {selected.reason}</p>}
          <div className="actions">
            <Button tone="secondary" onClick={() => finish('hidden')}>
              가림 확정
            </Button>
            <Button onClick={() => finish('visible')}>공개 처리</Button>
          </div>
        </Dialog>
      )}
    </section>
  )
}

function Trust({ state, update, notify }) {
  const weights = state.trustWeights || defaultWeights
  const total = Object.values(weights).reduce((sum, n) => sum + n, 0)
  const experts = state.experts
    .filter((e) => e.status === 'approved')
    .map((e) => ({ expert: e, temp: trust(state, e) }))
    .sort((a, b) => b.temp - a.temp)
  const setWeight = (key, value) =>
    update((s) => ({ ...s, trustWeights: { ...(s.trustWeights || defaultWeights), [key]: value } }))
  return (
    <div className="dashboard-grid trust-grid">
      <section className="panel">
        <SectionTitle
          title="산정 비중"
          text="비중 합계로 나눠 0~100도로 맞춥니다. 가려진 후기는 계산에서 빠져요."
        />
        <div className="weight-list">
          {Object.entries(weightLabels).map(([key, label]) => (
            <label className="weight-line" key={key}>
              <span>
                {label}
                <b>{weights[key]}</b>
              </span>
              <input
                type="range"
                min="0"
                max="60"
                step="5"
                value={weights[key]}
                onChange={(e) => setWeight(key, Number(e.target.value))}
              />
            </label>
          ))}
        </div>
        <div className="payout-summary">
          <span>비중 합계</span>
          <strong>{total}</strong>
        </div>
        <div className="actions">
          <Button
            tone="secondary"
            onClick={() => {
              update((s) => ({ ...s, trustWeights: { ...defaultWeights } }))
              notify('기본 비중으로 되돌렸어요.')
            }}
          >
            기본값으로
          </Button>
        </div>
      </section>
      <section className="panel">
        <SectionTitle title="전문가별 신뢰온도" text="비중을 바꾸면 바로 다시 계산됩니다." />
        <Table
          columns={['전문가', '신뢰온도', '완료율', '응답', '공개 후기']}
          rows={experts.map(({ expert, temp }) => ({
            id: expert.id,
            cells: [
              <>
                <b>{expert.name}</b>
                <small className="cell-sub">{expert.specialty}</small>
              </>,
              <b>{temp}°</b>,
              Math.round((expert.metrics?.completion ?? 0.9) * 100) + '%',
              Math.round((expert.metrics?.response ?? 0.9) * 100) + '%',
              state.reviews.filter((r) => r.expert === expert.id && r.status === 'visible').length + '건',
            ],
          }))}
        />
      </section>
    </div>
  )
}

const accessReasons = ['고객 문의 대응', '분쟁·민원 확인', '전문가 배정 검토', '법령상 요청 대응']
// 관리자 화면의 사고·질병 세부 등 민감정보는 기본 가림. 열람 사유를 고르면 열람 기록에 남기고 보여 줍니다.
function RevealDialog({ title, onConfirm, onClose }) {
  const [reason, setReason] = useState('')
  return (
    <Dialog title={title + ' 열람'} onClose={onClose}>
      <p className="muted">민감정보는 업무상 필요할 때만 열람해요. 열람자·시각·대상·사유가 기록됩니다.</p>
      <Field title="열람 사유">
        <select value={reason} onChange={(e) => setReason(e.target.value)} aria-label="열람 사유">
          <option value="">사유 선택</option>
          {accessReasons.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </Field>
      <div className="actions">
        <Button tone="secondary" onClick={onClose}>
          취소
        </Button>
        <Button disabled={!reason} onClick={() => onConfirm(reason)}>
          기록하고 열람
        </Button>
      </div>
    </Dialog>
  )
}
function SensitiveText({ id, text, reveal, kind = '사고·질병 세부' }) {
  const [shown, setShown] = useState(false)
  const [asking, setAsking] = useState(false)
  return (
    <>
      {shown ? (
        <>
          {text}
          <small className="cell-sub">
            <button className="text-button" onClick={() => setShown(false)}>
              다시 가리기
            </button>
          </small>
        </>
      ) : (
        <>
          사고·질병 세부 ••••
          <small className="cell-sub">
            <button className="text-button" onClick={() => setAsking(true)}>
              <LockKeyhole size={13} /> 사유 입력 후 열람
            </button>
          </small>
        </>
      )}
      {asking && (
        <RevealDialog
          title={kind}
          onClose={() => setAsking(false)}
          onConfirm={(reason) => {
            reveal('데모 운영자', kind, id, reason)
            setAsking(false)
            setShown(true)
          }}
        />
      )}
    </>
  )
}

function Privacy({ state, reveal }) {
  const [selected, setSelected] = useState(null)
  const [asking, setAsking] = useState(null)
  return (
    <div className="stack">
      <section className="panel">
        <SectionTitle
          title="민감정보 가림 처리"
          text="사고·질병 세부와 서류는 기본으로 가려요. 사유를 골라 열면 담당자·시각·대상·사유가 기록됩니다."
        />
        <Table
          columns={['항목', '대상', '가림 상태', '열람']}
          rows={[
            ...state.reviewRequests.map((r) => ({
              id: r.id,
              cells: [
                '검토 서류',
                <>
                  검토 요청 {String(r.id).slice(0, 8)}
                  <small className="cell-sub">사고·질병 세부 ••••</small>
                </>,
                '사고 세부 · 병원명 · 파일명 ••••',
                <Button
                  tone="secondary"
                  onClick={() =>
                    setAsking({
                      kind: '검토 서류',
                      target: r.id,
                      text:
                        (r.diagnosis?.caseType || '') +
                        ' / ' +
                        (r.diagnosis?.detail || '') +
                        ' · ' +
                        r.hospital +
                        ' · ' +
                        r.filename,
                    })
                  }
                >
                  상세 열람
                </Button>,
              ],
            })),
            ...state.experts
              .filter((e) => e.status === 'approved')
              .map((e) => ({
                id: e.id,
                cells: [
                  '연락처',
                  e.name,
                  '상세 주소 · 연결 코드 ••••',
                  <Button
                    tone="secondary"
                    onClick={() =>
                      setAsking({ kind: '전문가 연락처', target: e.id, text: e.address + ' · ' + e.contact })
                    }
                  >
                    상세 열람
                  </Button>,
                ],
              })),
          ]}
        />
      </section>
      <section className="panel">
        <SectionTitle title="열람 기록" />
        <Table
          columns={['시각', '열람자', '항목', '대상', '사유']}
          rows={state.access.map((a) => ({
            id: a.id,
            cells: [timeLabel(a.at), a.actor, a.kind, a.target, a.reason || '—'],
          }))}
        />
      </section>
      {asking && (
        <RevealDialog
          title={asking.kind}
          onClose={() => setAsking(null)}
          onConfirm={(reason) => {
            reveal('데모 운영자', asking.kind, asking.target, reason)
            setSelected({ title: asking.kind, text: asking.text, reason })
            setAsking(null)
          }}
        />
      )}
      {selected && (
        <Dialog title={selected.title} onClose={() => setSelected(null)}>
          <p>{selected.text}</p>
          <p className="notice">
            <LockKeyhole size={17} />
            열람 사유 ‘{selected.reason}’와 함께 이 열람이 기록됐어요.
          </p>
        </Dialog>
      )}
    </div>
  )
}
