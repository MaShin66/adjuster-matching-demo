export const categories = [
  {
    name: '배상책임·재물',
    hint: '누수, 화재, 시설물 사고',
    cases: {
      대인: ['음식물', '영조물', '의료배상', '개물림', '요양원', '기타 대인 사고'],
      대물: ['시설물 파손', '물품 파손'],
      누수: ['우리 집 피해', '이웃집 피해'],
      화재: ['주택 화재', '사업장 화재'],
    },
  },
  {
    name: '실손',
    hint: '입원, 통원, 병원비',
    cases: { 질병: ['진료비', '검사비', '비급여 치료'], 상해: ['치료비', '재활치료'] },
  },
  {
    name: '후유장해',
    hint: '질병·상해 후 남은 장해',
    cases: { 상해: ['골절', '신경 손상', '기타 장해'], 질병: ['질환 후 장해', '수술 후 장해'] },
  },
  {
    name: '진단·수술비',
    hint: '진단금, 수술 지급 기준',
    cases: { 진단비: ['암', '뇌·심장 질환', '기타 진단'], 수술비: ['질병 수술', '상해 수술'] },
  },
  {
    name: '교통사고',
    hint: '자동차, 보행 중 사고',
    cases: { 대인: ['탑승 중 사고', '보행 중 사고'], 대물: ['차량 파손', '시설물 파손'] },
  },
]
export const stages = ['청구 전', '보험금 접수함', '현장조사 연락 옴', '심사 중', '보험금 거절당함']
export const decisions = ['무료 선임 가능성 있음', '추가 확인 필요', '유료 진행 가능']
// 진단 결과는 안내용 1차 판정입니다. 실제 무료 선임·비용 조건은 보험사 기준과 전문가 확인이 필요합니다.
export const decisionCaution =
  '진단 결과는 입력한 정보 기준의 1차 안내예요. 실제 무료 선임 여부와 비용 조건은 보험사 기준에 따라 달라 전문가 확인이 필요해요.'
export const guidance = [
  '보험사에 직접 선임 절차와 비용 부담 조건을 확인해 보세요. 조사 안내문이 있다면 전문가에게 함께 보여 주세요.',
  '보험증권과 보험사의 안내 내역을 정리해 주세요. 전문가와 청구 진행 단계 및 확인할 서류를 살펴볼 수 있습니다.',
  '보험사의 처리 사유와 보유 서류를 정리한 뒤 비용과 검토 범위를 먼저 상담해 보세요.',
]
export const documents = [
  [
    '선임손해사정업무 착수 동의서',
    '의뢰인은 담당 손해사정사가 의뢰 사건의 사고 사실과 보상 관련 서류를 검토하는 업무에 착수하는 것에 동의합니다. 업무 범위와 비용은 별도 협의합니다.',
  ],
  [
    '위임장',
    '위임인은 의뢰 사건의 손해사정에 필요한 서류 확인과 자료 요청을 담당 손해사정사에게 위임합니다. 위임 범위는 이 문서에 적힌 업무로 한정합니다.',
  ],
]
export const matchLabels = {
  pending: '수락 대기',
  accepted: '매칭 완료',
  rejected: '거절됨',
  cancelled: '취소됨',
  completed: '업무 완료',
}
export const paymentLabels = {
  paid: '결제 완료',
  refunded: '환불 완료',
  unknown: '결과 미확인',
  cancelUnknown: '취소 결과 미확인',
  noshow: '노쇼',
  failed: '결제 실패',
}
// 결제사 결과를 아직 받지 못해 정산·재결제를 보류하는 상태
export const unresolved = (payment) => ['unknown', 'cancelUnknown'].includes(payment.status)
export const money = (value) => Number(value).toLocaleString('ko-KR') + '원'
export const uid = () => crypto.randomUUID()
export const stamp = () => new Date().toISOString()
export const timeLabel = (value) =>
  new Date(value).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' })
const kst = (value) => new Date(new Date(value).getTime() + 9 * 3600000)
export const dateKey = (value) => kst(value).toISOString().slice(0, 10)
export const dayKey = (offset = 0) =>
  new Date(kst(Date.now()).getTime() + offset * 86400000).toISOString().slice(0, 10)
export const shortDay = (value) =>
  new Date(value + 'T00:00:00+09:00').toLocaleDateString('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })
export const slots = ['09:30', '10:00', '11:00', '13:30', '15:00', '16:30']
export const policyAt = (policies, date = dayKey()) =>
  [...policies]
    .reverse()
    .sort((a, b) => b.start.localeCompare(a.start))
    .find((p) => p.start <= date)
export const feeFor = (payment) =>
  Math.round(((payment.amount - (payment.refund || 0)) * payment.policy.rate) / 100)
export const transactionConfirmed = (payment) => ['paid', 'refunded', 'noshow'].includes(payment.status)
export const payoutFor = (payment) => payment.amount - (payment.refund || 0) - feeFor(payment)
export const startsAt = (payment) => new Date(payment.day + 'T' + payment.slot + ':00+09:00').getTime()
export function cancellation(payment, now = Date.now()) {
  const remaining = startsAt(payment) - now
  const rate = remaining >= 86400000 ? 100 : remaining > 0 ? 50 : 0
  return { rate, amount: Math.floor((payment.amount * rate) / 100) }
}

const profiles = [
  [
    '유해솔',
    '해온결 손해사정',
    0,
    '서울 마포',
    97,
    128,
    '누수·시설물 배상',
    '차근히 함께',
    'mint',
    true,
    '대표',
  ],
  [
    '윤물결',
    '연두결 손해사정',
    1,
    '경기 성남',
    95,
    96,
    '실손·비급여',
    '쉽게 풀어요',
    'blue',
    false,
    '일반',
  ],
  [
    '곽새온',
    '새온담 손해사정',
    4,
    '서울 성동',
    96,
    108,
    '자동차·보행 사고',
    '현장에서 답을',
    'peach',
    true,
    '대표',
  ],
  [
    '백이든',
    '이든숲 손해사정',
    2,
    '부산 수영',
    92,
    65,
    '상해 후유장해',
    '기록부터 꼼꼼히',
    'lilac',
    false,
    '일반',
  ],
  [
    '문다윤',
    '단비온 손해사정',
    3,
    '대전 유성',
    94,
    74,
    '암 진단·수술비',
    '근거부터 차근히',
    'mint',
    false,
    '일반',
  ],
  [
    '서온별',
    '온별재 손해사정',
    0,
    '인천 연수',
    91,
    56,
    '화재·사업장 피해',
    '빠짐없이 살펴요',
    'blue',
    true,
    '일반',
  ],
  [
    '하루담',
    '루담길 손해사정',
    1,
    '광주 서구',
    90,
    44,
    '입원·통원 치료비',
    '편하게 물어봐요',
    'peach',
    false,
    '일반',
  ],
  [
    '구한결',
    '한결잎 손해사정',
    4,
    '대구 수성',
    93,
    81,
    '차량·대물 사고',
    '현실적인 안내',
    'lilac',
    true,
    '대표',
  ],
  [
    '진이루',
    '이루뜰 손해사정',
    2,
    '충북 청주',
    89,
    38,
    '질병 후유장해',
    '한 줄씩 설명',
    'mint',
    false,
    '일반',
  ],
]
const ago = (days, hours = 0) => new Date(Date.now() - days * 86400000 - hours * 3600000).toISOString()
// 관리자 화면이 운영 중인 서비스처럼 보이도록 넣는 누적 예시 값. 데모에서 한 행동은 이 위에 더해집니다.
const opsSeed = () => ({
  trend: [
    [148, 21],
    [171, 26],
    [139, 19],
    [162, 24],
    [190, 29],
    [175, 27],
    [96, 12],
  ],
  totals: { diagnoses: 18640, matches: 2316, accepted: 1842, consults: 1148, sales: 38920000 },
  verdicts: [5780, 8020, 4840],
  customers: [
    ['오○○', '개인', '', 0, 3],
    ['나○○', '개인', '', 0, 9],
    ['(주)누리○○', '법인', '사업자 ••17', 1, 2],
    ['서○○', '개인', '', 1, 6],
    ['김○○', '개인', '', 2, 1],
    ['한빛○○ 상가관리단', '법인', '사업자 ••64', 3, 4],
    ['조○○', '개인', '', 4, 8],
    ['배○○', '개인', '', 5, 2],
  ].map(([name, type, business, days, hours], i) => ({
    id: 'U-' + (i + 1),
    name,
    type,
    business,
    at: ago(days, hours),
  })),
  recentMatches: [
    ['E3', 'accepted', '보행 중 사고 치료비', 0, 2],
    ['E2', 'pending', '비급여 도수치료 거절', 0, 5],
    ['E6', 'completed', '사업장 화재 재고 피해', 1, 1],
    ['E5', 'accepted', '갑상선암 진단비 심사', 1, 7],
    ['E8', 'rejected', '주차장 차량 파손', 2, 3],
  ].map(([expert, status, title, days, hours], i) => ({
    id: 'OPS-M' + (i + 1),
    expert,
    status,
    title,
    at: ago(days, hours),
  })),
})

export function initialState() {
  const experts = profiles.map(
    ([name, company, category, region, temp, count, specialty, line, color, contract, grade], i) => ({
      id: 'E' + (i + 1),
      name,
      company,
      category,
      region,
      temp,
      count,
      specialty,
      line,
      color,
      contract,
      grade,
      rates: { 일반: 29000, 대표: 39000 },
      status: 'approved',
      order: i + 1,
      badge: '',
      start: '',
      end: '',
      license: '사정 자격 ••' + (i + 11),
      business: '사업자 ••' + (i + 31),
      evidence: '자격증 견본.pdf',
      contractInfo: contract ? '솔가람손해보험 위탁계약 견본' : '',
      contractEvidence: contract ? '위탁계약서 견본.pdf' : '',
      // 위탁계약 인증 배지는 자격 승인과 별도로, 계약서 증빙을 확인한 경우에만 붙습니다.
      contractVerified: contract,
      contractCheckedAt: contract ? ago(30 + i) : undefined,
      metrics: {
        completion: Math.min(0.99, (temp + 1) / 100),
        response: (temp - 4 + (i % 4) * 2) / 100,
        complaint: [0.01, 0.02, 0.01][i % 3],
      },
      bio:
        specialty +
        ' 사건을 중심으로 살펴봅니다. 사고 기록과 약관을 함께 살피고, 다음 단계와 필요한 자료를 순서대로 설명합니다.',
      address: region + ' 너른잎길 · 상담실 ' + (i + 1),
      contact: '상담 연결 코드 · COMPASS-' + String.fromCharCode(65 + i),
    }),
  )
  const applicants = [
    ['채다올', '다올빛 손해사정', 1, '서울 영등포', '실손·후유장해', '서류부터 같이', 'blue', true, '일반', 1],
    ['예가온', '가온새 손해사정', 0, '경기 고양', '화재·누수 재물', '현장 사진부터', 'peach', false, '대표', 2],
    ['라온결', '온결 보상연구', 3, '울산 남구', '진단비 재청구', '빠르게 정리', 'lilac', false, '일반', 6],
  ].map(([name, company, category, region, specialty, line, color, contract, grade, days], i) => ({
    id: 'E' + (10 + i),
    name,
    company,
    category,
    region,
    temp: 80,
    count: 0,
    specialty,
    line,
    color,
    contract,
    grade,
    rates: { 일반: 29000, 대표: 39000 },
    status: i < 2 ? 'pending' : 'rejected',
    appliedAt: ago(days, 3),
    reviewedAt: i < 2 ? undefined : ago(days - 2),
    order: 90,
    badge: '',
    start: '',
    end: '',
    license: '사정 자격 ••' + (41 + i * 7),
    business: '사업자 ••' + (52 + i * 9),
    licenseType: category === 0 ? '손해사정사(재물)' : '손해사정사(신체)',
    evidence: contract ? '자격증 견본.pdf · 위탁계약서 견본.pdf' : '자격증 견본.pdf',
    contractInfo: contract ? '솔가람손해보험 위탁계약 견본' : '',
    contractEvidence: contract ? '위탁계약서 견본.pdf' : '',
    contractVerified: false,
    metrics: { completion: 0.9, response: 0.9, complaint: 0.02 },
    bio: specialty + ' 사건을 주로 맡아 왔습니다.',
    address: region + ' 새잎길 · 상담실 ' + (10 + i),
    contact: '상담 연결 코드 · COMPASS-' + String.fromCharCode(74 + i),
  }))
  const oldPolicy = {
    id: 'P1',
    start: '2026-01-01',
    rate: 0,
    matching: false,
    ads: false,
    signing: false,
  }
  const feePolicy = {
    id: 'P2',
    start: dayKey(-21),
    rate: 15,
    matching: false,
    ads: false,
    signing: false,
  }
  const reviewTexts = [
    ['E1', 5, '막막했는데 필요한 자료부터 알려 주셔서 한결 안심됐어요.', ['설명이 쉬워요', '응답이 빨라요'], 'visible', '윤○○'],
    ['E2', 5, '비급여 내역을 하나씩 짚어 주셔서 이해하기 쉬웠어요.', ['설명이 쉬워요', '응답이 빨라요'], 'visible', '한○○'],
    ['E3', 5, '조사 순서와 준비할 서류를 꼼꼼하게 설명해 주셨어요.', ['설명이 쉬워요', '응답이 빨라요'], 'visible', '진○○'],
    ['E4', 5, '기록을 먼저 읽고 이야기를 들어 주셔서 좋았어요.', ['설명이 쉬워요', '응답이 빨라요'], 'visible', '서○○'],
    ['E5', 5, '어려운 보험 용어를 쉽게 풀어 주셨어요.', ['설명이 쉬워요', '응답이 빨라요'], 'visible', '차○○'],
    ['E6', 5, '화재 후 재고 목록 정리하는 방법부터 알려 주셨어요.', ['서류를 꼼꼼히 챙겨요'], 'visible', '고○○'],
    ['E8', 4, '수리 견적이 적정한지 비교해 주셔서 판단이 쉬웠어요.', ['응답이 빨라요'], 'visible', '임○○'],
    ['E7', 4, '입원 기간별로 청구할 항목을 나눠 설명해 주셨어요.', ['설명이 쉬워요'], 'visible', '문○○'],
    ['E9', 5, '장해 평가 기준을 그림처럼 쉽게 설명해 주셨어요.', ['설명이 쉬워요', '약속을 잘 지켜요'], 'visible', '유○○'],
    ['E4', 1, '상담이 별로였어요. 다른 곳 가세요. 자세한 건 개인 메신저로 물어보세요.', [], 'reported', '익○○', '외부 연락 유도 의심'],
    ['E2', 2, '말투가 불친절했고 이 업체는 절대 쓰지 마세요!!', [], 'reported', '익○○', '비방 표현'],
    ['E5', 1, '광고 문구와 링크만 반복해서 남긴 후기', [], 'hidden', '익○○', '광고성 게시물'],
  ]
  return {
    experts: [...experts, ...applicants],
    profile: null,
    diagnosis: null,
    diagnoses: [],
    // 변경 이력(RL-2)의 변경 후 규칙이 실제 안내에도 적용된 상태로 시작합니다.
    rules: {
      '1-4': {
        decision: 2,
        text: '보험사의 거절 사유서를 먼저 확인해 주세요. 사유와 보유 서류를 정리한 뒤 비용과 검토 범위를 상담해 보세요.',
      },
    },
    ruleLogs: [
      {
        id: 'RL-1',
        category: 0,
        stage: 2,
        before: { decision: 1, text: guidance[1] },
        after: { decision: 0, text: guidance[0] },
        actor: '운영자 한○○',
        at: ago(5, 2),
      },
      {
        id: 'RL-2',
        category: 1,
        stage: 4,
        before: { decision: 2, text: guidance[2] },
        after: {
          decision: 2,
          text: '보험사의 거절 사유서를 먼저 확인해 주세요. 사유와 보유 서류를 정리한 뒤 비용과 검토 범위를 상담해 보세요.',
        },
        actor: '운영자 도○○',
        at: ago(12, 6),
      },
    ],
    documents: [],
    access: [
      ['운영자 한○○', '전문가 인증 서류', 'E10', 0, 4],
      ['운영자 한○○', '전문가 인증 서류', 'E12', 4, 2],
      ['운영자 도○○', '전문가 연락처', 'E3', 1, 5],
      ['운영자 도○○', '검토 서류', 'RQ-2291', 2, 1],
      ['운영자 한○○', '사고·질병 세부', 'OPS-M4', 2, 5],
      ['운영자 한○○', '검토 서류', 'RQ-2274', 3, 6],
      ['운영자 도○○', '전문가 연락처', 'E6', 6, 3],
    ].map(([actor, kind, target, days, hours], i) => ({
      id: 'AC-' + (i + 1),
      actor,
      kind,
      target,
      reason: { '전문가 인증 서류': '가입 승인 심사', '전문가 연락처': '고객 문의 대응', '검토 서류': '분쟁·민원 확인' }[kind],
      at: ago(days, hours),
    })),
    notifications: [],
    matches: [
      {
        id: 'M-DEMO',
        expert: 'E1',
        status: 'completed',
        title: '아랫집 누수 피해',
        at: stamp(),
        caseNote: '피해 사진과 수리 견적을 비교해 사고 자료를 정리했습니다.',
        messages: [],
      },
    ],
    reviews: reviewTexts.map(([expert, rating, text, praise, status, author, reason], i) => ({
      id: 'R' + i,
      match: 'HISTORY-' + i,
      expert,
      author,
      rating,
      text,
      praise,
      status,
      ...(reason ? { reason, reportedAt: ago(i % 3, 4) } : {}),
      at: ago(i * 2 + 1, i),
    })),
    payments: [
      {
        id: 'C-DEMO',
        expert: 'E1',
        // 수수료 15% 정책(21일 전 시작) 이전에 결제된 견본이라 0%가 적용됩니다.
        day: dayKey(-25),
        slot: '13:30',
        amount: 39000,
        refund: 0,
        status: 'paid',
        done: true,
        method: '카드',
        policy: oldPolicy,
        title: '누수 상담 견본',
        at: stamp(),
      },
      {
        id: 'C-CHECK',
        expert: 'E3',
        day: dayKey(2),
        slot: '11:00',
        amount: 39000,
        refund: 0,
        status: 'unknown',
        method: '간편결제',
        policy: feePolicy,
        title: '대물 상담 견본',
        at: stamp(),
      },
      // 다른 고객의 예시 거래(소비자 '내 진행'에는 보이지 않음)
      ...[
        ['C-2381', 'E1', -34, '10:00', 39000, 0, 'paid', true, '카드', '이웃집 누수 배상', true],
        ['C-2394', 'E2', -27, '15:00', 29000, 29000, 'refunded', false, '간편결제', '실손 비급여 상담', false],
        ['C-2410', 'E4', -18, '11:00', 29000, 0, 'paid', true, '카드', '골절 후유장해 상담', true],
        ['C-2417', 'E7', -15, '16:30', 29000, 14500, 'refunded', false, '카드', '통원 치료비 상담', false],
        ['C-2426', 'E3', -11, '09:30', 39000, 0, 'paid', true, '간편결제', '보행 중 사고 상담', false],
        ['C-2433', 'E6', -9, '13:30', 39000, 0, 'noshow', false, '카드', '사업장 화재 상담', false],
        ['C-2441', 'E8', -6, '10:00', 39000, 0, 'paid', true, '카드', '차량 파손 상담', false],
        ['C-2448', 'E5', -4, '15:00', 29000, 0, 'paid', true, '간편결제', '암 진단비 상담', false],
        ['C-2452', 'E2', -1, '11:00', 29000, 0, 'unknown', false, '카드', '입원비 청구 상담', false, 'failed'],
        ['C-2455', 'E1', -1, '15:00', 39000, 0, 'paid', false, '카드', '누수 피해 산정 상담', false],
        ['C-2456', 'E8', 4, '11:00', 39000, 0, 'cancelUnknown', false, '카드', '차량 파손 재상담', false],
        ['C-2457', 'E9', 1, '13:30', 29000, 0, 'paid', false, '카드', '질병 후유장해 상담', false],
        ['C-2460', 'E1', 3, '16:30', 39000, 0, 'paid', false, '간편결제', '시설물 파손 상담', false],
      ].map(([id, expert, day, slot, amount, refund, status, done, method, title, paidOut, pgResult], i) => {
        const policy = day < -21 ? oldPolicy : feePolicy
        const payment = {
          id,
          expert,
          day: dayKey(day),
          slot,
          amount,
          refund,
          status,
          done,
          method,
          policy,
          title,
          buyer: ['오○○', '나○○', '서○○', '김○○', '조○○', '배○○', '임○○', '고○○', '유○○', '추○○', '변○○', '하○○', '노○○'][i],
          at: ago(Math.max(0, -day) + 2, i),
          ...(pgResult ? { pgResult } : {}),
          // 취소를 요청했지만 결제사 취소 결과를 아직 받지 못한 예시(재조회하면 전액 환불로 확인됨)
          ...(status === 'cancelUnknown'
            ? { cancelRefund: amount, cancelRequestedAt: ago(0, 3), pgCancelResult: 'refunded' }
            : {}),
        }
        return paidOut ? { ...payment, paidOutAt: ago(-day - 5), paidOutAmount: payoutFor(payment) } : payment
      }),
    ],
    policies: [oldPolicy, feePolicy],
    trustWeights: { ...defaultWeights },
    ops: opsSeed(),
    reviewRequests: [],
  }
}

export function ruleFor(rules, category, stage) {
  const defaultResults = [
    [1, 1, 0, 1, 2],
    [1, 0, 0, 1, 2],
    [1, 1, 1, 1, 2],
    [1, 1, 1, 1, 2],
    [1, 1, 0, 1, 2],
  ]
  const decision = defaultResults[category][stage]
  return rules[category + '-' + stage] || { decision, text: guidance[decision] }
}
export function availableExperts(state, category) {
  const priority = (expert) =>
    (!expert.start || expert.start <= dayKey()) && (!expert.end || expert.end >= dayKey())
      ? expert.order
      : 999
  return state.experts
    .filter((e) => e.status === 'approved')
    .sort(
      (a, b) =>
        Number(b.category === category) - Number(a.category === category) ||
        priority(a) - priority(b) ||
        b.temp - a.temp,
    )
}
export const activeMatch = (state, expert) =>
  state.matches.find((m) => m.expert === expert && ['pending', 'accepted'].includes(m.status))
export const defaultWeights = { review: 40, completion: 30, response: 20, complaint: 10 }
export const weightLabels = {
  review: '후기 평점',
  completion: '업무 완료율',
  response: '응답 속도',
  complaint: '민원 없음',
}
const defaultMetrics = { completion: 0.9, response: 0.9, complaint: 0.02 }
// 신뢰온도(0~100도): 공개 후기 평점·업무 완료율·응답 속도·민원을 관리자 비중으로 합산
export const trust = (state, expert) => {
  const w = state.trustWeights || defaultWeights
  const m = expert.metrics || defaultMetrics
  const visible = state.reviews.filter((r) => r.expert === expert.id && r.status === 'visible')
  const avg = visible.length ? visible.reduce((sum, r) => sum + r.rating, 0) / visible.length : 4.5
  const total = w.review + w.completion + w.response + w.complaint || 1
  const score =
    (w.review * (avg / 5) +
      w.completion * m.completion +
      w.response * m.response +
      w.complaint * Math.max(0, 1 - m.complaint * 10)) /
    total
  return Math.max(0, Math.min(100, Math.round(score * 100)))
}
