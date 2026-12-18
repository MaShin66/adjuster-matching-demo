import React, { useState } from 'react'
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CarFront,
  Check,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FileCheck2,
  FileText,
  HeartPulse,
  House,
  LockKeyhole,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Stethoscope,
  ThermometerSun,
  Upload,
} from 'lucide-react'
import {
  activeMatch,
  availableExperts,
  categories,
  decisionCaution,
  decisions,
  matchLabels,
  ruleFor,
  stages,
  stamp,
  trust,
  uid,
} from './data'
import {
  ActionLink,
  Avatar,
  Button,
  Dialog,
  Empty,
  ExpertCard,
  Field,
  PageHead,
  Pill,
  Price,
  SectionTitle,
  Steps,
} from './ui'

const categoryIcons = [House, HeartPulse, ShieldCheck, Stethoscope, CarFront]

export function Home({ state, go }) {
  const featured = availableExperts(state, state.diagnosis?.category).slice(0, 3)
  return (
    <main className="wrap home">
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span /> 보험사고 대응 · 손해사정사 매칭
          </div>
          <h1>
            막막한 보험사고,
            <br />
            함께 <em>길을 찾습니다.</em>
          </h1>
          <p>
            몇 번의 선택으로 내 상황을 확인하고
            <br className="desktop-only" /> 믿을 수 있는 손해사정사를 만나세요.
          </p>
          <div className="hero-actions">
            <Button icon={ArrowRight} onClick={() => go('diagnosis')}>
              내 상황 진단하기
            </Button>
            <button className="hero-link" onClick={() => go('experts')}>
              전문가 먼저 둘러보기 <ChevronRight size={17} />
            </button>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="compass-label">
            <span /> 나의 사고 대응 경로
          </div>
          <div className="orbit orbit-outer" />
          <div className="orbit orbit-middle" />
          <div className="orbit orbit-inner" />
          <div className="orbit-axis axis-h" />
          <div className="orbit-axis axis-v" />
          <span className="orbit-node node-one" />
          <span className="orbit-node node-two" />
          <span className="orbit-node node-three" />
          <div className="dial">
            <div className="dial-inner">
              <div className="needle" />
            </div>
          </div>
          <div className="art-card art-first">
            <span>
              <ClipboardCheck size={20} />
            </span>
            <div>
              <b>상황 진단</b>
              <small>나에게 맞는 다음 단계</small>
            </div>
          </div>
          <div className="art-card art-second">
            <span>
              <ShieldCheck size={20} />
            </span>
            <div>
              <b>전문가 연결</b>
              <small>인증된 손해사정사</small>
            </div>
          </div>
          <ArrowDownRight className="art-corner" size={19} />
        </div>
      </section>
      <section className="journey" aria-label="이용 순서">
        <button onClick={() => go('diagnosis')}>
          <span className="square-icon">
            <ClipboardCheck size={22} />
          </span>
          <span>
            <b>내 상황 진단</b>
            <small>가입 없이 3단계로 확인</small>
          </span>
          <ChevronRight className="journey-arrow" size={16} />
        </button>
        <button onClick={() => go('experts')}>
          <span className="square-icon">
            <Search size={22} />
          </span>
          <span>
            <b>전문가 비교</b>
            <small>주특기와 실제 거래 후기</small>
          </span>
          <ChevronRight className="journey-arrow" size={16} />
        </button>
        <button onClick={() => go('activity')}>
          <span className="square-icon">
            <FileCheck2 size={22} />
          </span>
          <span>
            <b>상담부터 서명까지</b>
            <small>예약·진행 내역을 한곳에서</small>
          </span>
          <ChevronRight className="journey-arrow" size={16} />
        </button>
      </section>
      <section className="featured">
        <SectionTitle
          title="나와 맞는 전문가를 찾아보세요"
          text="자격이 확인된 손해사정사들의 주특기와 신뢰온도를 비교할 수 있어요."
        >
          <ActionLink onClick={() => go('experts')}>전체 전문가</ActionLink>
        </SectionTitle>
        <div className="expert-grid">
          {featured.map((e) => (
            <ExpertCard
              key={e.id}
              expert={e}
              state={state}
              onClick={() => go('expert/' + e.id)}
              recommended={state.diagnosis?.category === e.category}
            />
          ))}
        </div>
      </section>
      <div className="privacy-strip">
        <LockKeyhole size={21} />
        <div>
          <b>연락처와 사고 서류는 필요한 시점에만 공개합니다.</b>
          <p>매칭 수락 후에만 세부 연락처와 1:1 채팅이 열립니다.</p>
        </div>
      </div>
    </main>
  )
}

export function Diagnosis({ state, update, go, notify, result }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    category: null,
    caseType: '',
    detail: '',
    treatment: '해당 없음',
    insurer: '',
    stage: null,
  })
  const [review, setReview] = useState(false)
  const put = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  if (result && state.diagnosis) {
    const item = state.diagnosis
    const rule = ruleFor(state.rules, item.category, item.stage)
    return (
      <main className="wrap narrow">
        <PageHead
          overline="내 상황 진단"
          title="지금 상황에 맞는 안내예요"
          text={
            categories[item.category].name +
            ' · ' +
            item.caseType +
            ' / ' +
            item.detail +
            ' · ' +
            stages[item.stage]
          }
        />
        <div className="split">
          <section className="panel result-card">
            <span className="square-icon">
              <Compass size={29} />
            </span>
            <Pill tone={rule.decision === 0 ? 'mint' : rule.decision === 1 ? 'amber' : 'blue'}>
              진단 결과
            </Pill>
            <h2>{decisions[rule.decision]}</h2>
            <p>{rule.text}</p>
            <p className="muted">{decisionCaution}</p>
            <div className="notice">
              <ShieldCheck size={18} />
              기본 진단과 검토 접수는 무료예요. 20분 전화상담은 별도 유료 예약입니다.
            </div>
            <div className="actions">
              <Button icon={ArrowRight} onClick={() => go('experts')}>
                추천 전문가 보기
              </Button>
              <Button tone="secondary" onClick={() => go('diagnosis')}>
                다시 진단
              </Button>
            </div>
          </section>
          <section className="panel result-side">
            <span className="square-icon">
              <FileText size={22} />
            </span>
            <h3>서류를 보여주고 싶다면</h3>
            <p>병원명과 예시 서류를 남겨 상세 검토를 요청할 수 있어요.</p>
            <Button tone="secondary" icon={ArrowRight} onClick={() => setReview(true)}>
              전문가 검토 요청
            </Button>
          </section>
        </div>
        {review && (
          <ReviewForm
            state={state}
            update={update}
            onClose={() => setReview(false)}
            notify={notify}
            go={go}
          />
        )}
      </main>
    )
  }
  const type = form.category === null ? null : categories[form.category]
  const nextEnabled =
    step === 0 ? type : step === 1 ? form.caseType && form.detail && form.insurer : form.stage !== null
  function advance() {
    if (!nextEnabled) return
    if (step < 2) {
      setStep(step + 1)
      return
    }
    const diagnosis = {
      ...form,
      id: uid(),
      at: stamp(),
      decision: ruleFor(state.rules, form.category, form.stage).decision,
    }
    update((s) => ({ ...s, diagnosis, diagnoses: [...s.diagnoses, diagnosis] }))
    go('result')
  }
  return (
    <main className="wrap narrow">
      <button className="back" onClick={() => (step ? setStep(step - 1) : go('home'))}>
        <ArrowLeft size={17} /> {step ? '이전 단계' : '홈'}
      </button>
      <PageHead overline="내 상황 진단" title="세 번의 선택으로 방향을 찾아요" />
      <div className="split diagnosis-layout">
        <section className="panel wizard">
          <Steps step={step} labels={['보험 유형', '사고 내용', '현재 상황']} />
          {step === 0 && (
            <>
              <h2>어떤 보험에 관한 사고인가요?</h2>
              <p className="muted">가장 가까운 보험 유형을 하나 골라 주세요.</p>
              <div className="choices">
                {categories.map((c, i) => {
                  const Icon = categoryIcons[i]
                  return (
                    <button
                      key={c.name}
                      className={'choice ' + (i === form.category ? 'selected' : '')}
                      aria-pressed={i === form.category}
                      onClick={() => setForm({ ...form, category: i, caseType: '', detail: '' })}
                    >
                      <span className="square-icon">
                        <Icon size={20} />
                      </span>
                      <span>
                        <b>{c.name}</b>
                        <small>{c.hint}</small>
                      </span>
                      {i === form.category ? <Check size={18} /> : <ChevronRight size={17} />}
                    </button>
                  )
                })}
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <h2>어떤 사고였나요?</h2>
              <p className="muted">해당하는 사고 내용과 보험사 유형을 골라 주세요.</p>
              <div className="form-stack">
                <Field title="사고 구분">
                  <select
                    value={form.caseType}
                    onChange={(e) => setForm({ ...form, caseType: e.target.value, detail: '' })}
                  >
                    <option value="">사고 구분 선택</option>
                    {Object.keys(type.cases).map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </Field>
                <Field title="사고 세부 유형">
                  <select
                    value={form.detail}
                    disabled={!form.caseType}
                    onChange={(e) => put('detail', e.target.value)}
                  >
                    <option value="">세부 유형 선택</option>
                    {(type.cases[form.caseType] || []).map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </Field>
                <div className="form-grid">
                  <Field title="치료 구분">
                    <select value={form.treatment} onChange={(e) => put('treatment', e.target.value)}>
                      {['해당 없음', '통원', '입원', '수술', '기타'].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </Field>
                  <Field title="보험사 유형">
                    <select value={form.insurer} onChange={(e) => put('insurer', e.target.value)}>
                      <option value="">보험사 유형 선택</option>
                      <option>손해보험</option>
                      <option>생명보험</option>
                      <option>잘 모르겠어요</option>
                    </select>
                  </Field>
                </div>
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <h2>지금 어디까지 진행됐나요?</h2>
              <p className="muted">현재 상황에 가까운 항목을 골라 주세요.</p>
              <div className="choices">
                {stages.map((v, i) => (
                  <button
                    key={v}
                    aria-pressed={i === form.stage}
                    className={'choice ' + (i === form.stage ? 'selected' : '')}
                    onClick={() => put('stage', i)}
                  >
                    <span className="square-icon">{i + 1}</span>
                    <b>{v}</b>
                    {i === form.stage ? <Check size={18} /> : <ChevronRight size={17} />}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="wizard-footer">
            <span>{step + 1} / 3단계</span>
            <Button icon={ArrowRight} disabled={!nextEnabled} onClick={advance}>
              {step === 2 ? '결과 확인' : '다음 단계'}
            </Button>
          </div>
        </section>
        <aside className="panel diagnosis-aside">
          <span className="square-icon">
            <LockKeyhole size={21} />
          </span>
          <h3>진단은 가입 없이</h3>
          <p>
            유형과 상황만으로 기본 안내를 확인해요. 전문가에게 검토를 요청할 때 서류 제출에 동의할 수
            있어요.
          </p>
          <div className="line" />
          <b>진단 후 할 수 있는 일</b>
          <ul>
            <li>선임 가능성과 대응 방향 확인</li>
            <li>내 사고에 맞는 전문가 비교</li>
            <li>상담 예약 또는 선임 요청</li>
          </ul>
        </aside>
      </div>
    </main>
  )
}

function ReviewForm({ state, update, onClose, notify, go }) {
  const [file, setFile] = useState(false)
  return (
    <Dialog title="전문가 검토 요청" onClose={onClose}>
      <p className="muted">가상 정보와 예시 서류로 검토 접수를 체험할 수 있어요.</p>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault()
          if (!file) return
          const f = new FormData(e.currentTarget)
          const item = {
            id: uid(),
            hospital: f.get('hospital'),
            filename: '사고 서류 견본.pdf',
            diagnosis: state.diagnosis,
            at: stamp(),
          }
          update((s) => ({
            ...s,
            profile: s.profile || {
              name: f.get('name'),
              type: f.get('type'),
              business: f.get('type') === '법인' ? '등록 ••••' : '',
              at: stamp(),
            },
            reviewRequests: [item, ...s.reviewRequests],
          }))
          notify('전문가 검토를 접수했습니다.')
          onClose()
          go('activity')
        }}
      >
        {!state.profile && (
          <>
            <SignupFields />
            <label className="check-line">
              <input type="checkbox" required /> 개인정보 수집·이용에 동의합니다.
            </label>
          </>
        )}
        <Field title="병원명">
          <input name="hospital" placeholder="예시 · 별담병원 (가상)" required maxLength={45} />
        </Field>
        <Button
          type="button"
          tone="secondary"
          icon={file ? Check : Upload}
          onClick={() => setFile(true)}
        >
          {file ? '사고 서류 견본.pdf 첨부됨' : '예시 서류 첨부'}
        </Button>
        <label className="check-line">
          <input type="checkbox" required /> 매칭된 전문가에게 검토 목적으로 제출 정보가 제공되는 데
          동의합니다. 시연 자료는 초기화할 때 삭제됩니다.
        </label>
        <Button disabled={!file} icon={ArrowRight}>
          검토 요청 보내기
        </Button>
      </form>
    </Dialog>
  )
}
export function SignupFields() {
  const [type, setType] = useState('개인')
  const [identity, setIdentity] = useState(false)
  return (
    <>
      <div className="form-grid">
        <Field title="회원 유형">
          <select name="type" value={type} onChange={(e) => setType(e.target.value)}>
            <option>개인</option>
            <option>법인</option>
          </select>
        </Field>
        <Field title={type === '법인' ? '법인명' : '이름'}>
          <input name="name" maxLength={24} placeholder="가상 이름 입력" required />
        </Field>
        {type === '법인' && (
          <Field title="사업자 등록 식별자">
            <input name="business" maxLength={24} placeholder="예시 · BIZ-SAMPLE" required />
          </Field>
        )}
      </div>
      <label className="check-line">
        <input
          type="checkbox"
          required
          checked={identity}
          onChange={(e) => setIdentity(e.target.checked)}
        />
        본인확인 시연에 동의합니다. 실제 개인 정보 입력 없이 진행합니다.
      </label>
    </>
  )
}

export function Experts({ state, go, update }) {
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [limit, setLimit] = useState(6)
  const linking = state.reviewRequests.find((r) => r.id === state.selectedRequest)
  const recommended = linking ? linking.diagnosis?.category : state.diagnosis?.category
  const listings = availableExperts(state, recommended).filter(
    (e) =>
      (category === 'all' || e.category === Number(category)) &&
      [e.name, e.company, e.specialty, e.region].some((v) => v.includes(search.trim())),
  )
  return (
    <main className="wrap">
      <PageHead
        overline="전문가 찾기"
        title="내 사고를 잘 아는 전문가"
        text="주특기와 신뢰온도, 거래 후기를 살펴보고 직접 선택하세요."
      />
      <div className="filter-line">
        <div className="filters">
          {['전체', ...categories.map((c) => c.name)].map((c, i) => (
            <button
              key={c}
              className={(i === 0 ? category === 'all' : category === String(i - 1)) ? 'active' : ''}
              onClick={() => {
                setCategory(i === 0 ? 'all' : String(i - 1))
                setLimit(6)
              }}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={17} />
          <input
            aria-label="전문가 검색"
            placeholder="이름, 지역, 주특기 검색"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setLimit(6)
            }}
          />
        </label>
      </div>
      {linking && (
        <div className="notice">
          <FileText size={17} />
          ‘{linking.diagnosis?.detail}’ 검토 요청을 보낼 전문가를 고르는 중이에요. 매칭을 요청하면 이 서류가
          함께 연결돼요.
          <button className="text-button" onClick={() => update((s) => ({ ...s, selectedRequest: '' }))}>
            선택 취소
          </button>
        </div>
      )}
      <div className="listing-caption">
        <b>{listings.length}명의 전문가</b>
        {recommended !== undefined && <Pill>내 진단에 맞는 전문가 우선</Pill>}
      </div>
      {listings.length ? (
        <div className="expert-grid">
          {listings.slice(0, limit).map((e) => (
            <ExpertCard
              key={e.id}
              expert={e}
              state={state}
              recommended={recommended === e.category}
              onClick={() => go('expert/' + e.id)}
            />
          ))}
        </div>
      ) : (
        <Empty icon={Search} title="검색 결과가 없어요" text="검색어나 보험 유형을 바꿔 보세요." />
      )}
      {limit < listings.length && (
        <div className="center">
          <Button tone="secondary" onClick={() => setLimit(limit + 6)}>
            전문가 더 보기
          </Button>
        </div>
      )}
    </main>
  )
}

export function ExpertDetail({ state, expert, go, update, notify, reveal }) {
  const [open, setOpen] = useState('')
  const [show, setShow] = useState(false)
  const match = activeMatch(state, expert.id)
  const accepted = match?.status === 'accepted'
  const reviews = state.reviews.filter((r) => r.expert === expert.id && r.status === 'visible')
  const report = reviews.find((r) => r.id === open)
  function request(profile) {
    if (activeMatch(state, expert.id)) {
      setOpen('')
      return
    }
    // ‘전문가 선택’으로 고른 검토 요청이 있으면 그 요청을, 없으면 마지막 진단의 요청을 연결합니다.
    const linked =
      state.reviewRequests.find((r) => r.id === state.selectedRequest) ||
      state.reviewRequests.find((r) => r.diagnosis?.id === state.diagnosis?.id)
    const entry = {
      id: uid(),
      expert: expert.id,
      status: 'pending',
      title: linked?.diagnosis?.detail || state.diagnosis?.detail || expert.specialty,
      requestId: linked?.id,
      at: stamp(),
      messages: [],
    }
    // 매칭 전에 이 전문가와 먼저 한 상담이 있으면 새 매칭에 연결합니다.
    const earlier = (p) =>
      p.expert === expert.id && !p.buyer && !p.match && !['C-DEMO', 'C-CHECK'].includes(p.id)
    const linkedConsults = state.payments.filter(earlier).length
    update((s) => ({
      ...s,
      profile: s.profile || profile,
      selectedRequest: '',
      payments: s.payments.map((p) => (earlier(p) ? { ...p, match: entry.id } : p)),
      matches: [entry, ...s.matches],
      notifications: [
        {
          id: uid(),
          role: 'pro',
          expert: expert.id,
          text: entry.title + ' 매칭 요청이 도착했어요.',
          at: stamp(),
        },
        ...s.notifications,
      ],
    }))
    notify(
      '매칭 요청을 보냈습니다.' +
        (linkedConsults ? ' 먼저 예약한 상담 ' + linkedConsults + '건도 이 매칭에 연결했어요.' : '') +
        ' 전문가 화면에서 응답을 체험할 수 있어요.',
    )
    setOpen('')
  }
  return (
    <main className="wrap narrow">
      <button className="back" onClick={() => go('experts')}>
        <ArrowLeft size={17} /> 전문가 목록
      </button>
      <div className="split profile-layout">
        <div className="stack">
          <section className="panel profile-card">
            <div className="expert-top">
              <Avatar expert={expert} large />
              <div>
                <Pill>
                  <ShieldCheck size={13} />
                  자격 승인
                </Pill>
                <h1>
                  {expert.name} <small>손해사정사</small>
                </h1>
                <span className="muted">
                  {expert.company} · {expert.grade}
                </span>
              </div>
            </div>
            <div className="pills">
              <Pill tone="neutral">
                <MapPin size={14} />
                {expert.region}
              </Pill>
              <Pill tone="neutral">{expert.specialty}</Pill>
              {expert.contract && expert.contractVerified && (
                <Pill tone="blue">보험사 위탁계약 확인</Pill>
              )}
            </div>
            <h2>“{expert.line}”</h2>
            <p>{expert.bio}</p>
            <div className="profile-stats">
              <div>
                <ThermometerSun size={19} />
                <b>{trust(state, expert)}°</b>
                <small>신뢰온도</small>
              </div>
              <div>
                <BriefcaseBusiness size={19} />
                <b>
                  {expert.count +
                    state.matches.filter((m) => m.expert === expert.id && m.status === 'completed')
                      .length}
                  건
                </b>
                <small>매칭 사례</small>
              </div>
              <div>
                <MessageCircle size={19} />
                <b>{reviews.length}건</b>
                <small>공개 후기</small>
              </div>
            </div>
          </section>
          <section className="panel">
            <SectionTitle title="자격과 경험" />
            <dl className="detail-list">
              <dt>등록 자격</dt>
              <dd>{expert.license}</dd>
              <dt>주요 업무</dt>
              <dd>{expert.specialty} 분야의 사고 조사와 손해액 검토</dd>
              <dt>경험 사례</dt>
              <dd>{expert.specialty} 관련 자료를 검토하고 보상 절차를 안내한 사례</dd>
            </dl>
          </section>
          <section className="panel">
            <SectionTitle title="거래 후기와 매너칭찬" />
            {reviews.length ? (
              reviews.map((r) => (
                <article className="review" key={r.id}>
                  <div className="section-head">
                    <b>
                      {r.author} <span className="stars">{'★'.repeat(r.rating)}</span>
                    </b>
                    <button className="text-button" onClick={() => setOpen(r.id)}>
                      신고
                    </button>
                  </div>
                  <p>{r.text}</p>
                  <div className="pills">
                    {r.praise.map((p) => (
                      <Pill key={p} tone="neutral">
                        {p}
                      </Pill>
                    ))}
                  </div>
                </article>
              ))
            ) : (
              <p className="muted">공개된 거래 후기가 아직 없어요.</p>
            )}
          </section>
        </div>
        <aside className="stack profile-aside">
          <section className="panel">
            <h2>이 전문가와 진행하기</h2>
            <p className="muted">
              {accepted
                ? '매칭이 완료되었습니다. 채팅과 서류 서명을 이용할 수 있어요.'
                : '전문가가 요청을 수락하면 채팅, 상세 연락처, 성공사례가 열려요.'}
            </p>
            <div className="stack compact">
              {!match && (
                <Button
                  icon={ArrowRight}
                  onClick={() => (state.profile ? request() : setOpen('signup'))}
                >
                  선택하기
                </Button>
              )}
              {match?.status === 'pending' && <Pill tone="amber">수락 대기</Pill>}
              {accepted && (
                <>
                  <Button icon={MessageCircle} onClick={() => go('chat/' + match.id)}>
                    1:1 채팅
                  </Button>
                  <Button tone="secondary" onClick={() => go('sign/' + match.id)}>
                    전자서명
                  </Button>
                </>
              )}
              {match && (
                <Button tone="secondary" onClick={() => setOpen('cancel')}>
                  매칭 취소
                </Button>
              )}
            </div>
            <div className="line" />
            <h3>
              <LockKeyhole size={16} /> 상세 연락처 · 성공사례
            </h3>
            {accepted && show ? (
              <div className="notice revealed">
                {expert.address}
                <br />
                {expert.contact}
                <br />
                {state.matches
                  .filter((m) => m.expert === expert.id && m.caseNote)
                  .map((m) => m.caseNote)
                  .join(' / ') || expert.specialty + ' 고객의 보완 서류를 정리한 사례'}
              </div>
            ) : (
              <p className="muted">상세 주소 · 상담 연결 코드 · 사례 내용 가림</p>
            )}
            {accepted && (
              <button
                className="text-button"
                onClick={() => {
                  if (!show) reveal('소비자', '전문가 연락처·사례', expert.id)
                  setShow(!show)
                }}
              >
                {show ? '다시 가리기' : '연락처·사례 열람'}
              </button>
            )}
          </section>
          <section className="panel">
            <h2>전화상담 예약</h2>
            <p className="muted">사고 상황과 준비할 자료를 상담해 보세요.</p>
            <Price expert={expert} />
            <Button tone="secondary" icon={ArrowRight} onClick={() => go('book/' + expert.id)}>
              상담 예약하기
            </Button>
          </section>
        </aside>
      </div>
      {open === 'signup' && (
        <Dialog title="가입하고 매칭 요청" onClose={() => setOpen('')}>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              request({
                name: f.get('name'),
                type: f.get('type'),
                business: f.get('type') === '법인' ? '등록 ••••' : '',
                at: stamp(),
              })
            }}
          >
            <SignupFields />
            <label className="check-line">
              <input type="checkbox" required /> 매칭 신청을 위한 개인정보 수집·이용에 동의합니다.
            </label>
            <Button>가입 및 요청 보내기</Button>
          </form>
        </Dialog>
      )}
      {open === 'cancel' && (
        <Dialog title="매칭을 취소할까요?" onClose={() => setOpen('')}>
          <p>채팅과 연락처, 서류 열람이 닫힙니다.</p>
          <Button
            onClick={() => {
              update((s) => ({
                ...s,
                matches: s.matches.map((m) => (m.id === match.id ? { ...m, status: 'cancelled' } : m)),
              }))
              setShow(false)
              setOpen('')
              notify('매칭을 취소했습니다.')
            }}
          >
            매칭 취소 확인
          </Button>
        </Dialog>
      )}
      {report ? (
        <Dialog title="후기 신고" onClose={() => setOpen('')}>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              const reason = new FormData(e.currentTarget).get('reason')
              update((s) => ({
                ...s,
                reviews: s.reviews.map((r) =>
                  r.id === open ? { ...r, status: 'reported', reason, reportedAt: stamp() } : r,
                ),
              }))
              notify('신고된 후기는 먼저 가려집니다.')
              setOpen('')
            }}
          >
            <Field title="신고 사유">
              <textarea name="reason" required maxLength={150} />
            </Field>
            <Button>신고 접수</Button>
          </form>
        </Dialog>
      ) : null}
    </main>
  )
}
