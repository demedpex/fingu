-- ============================================================
-- 핀구 체험판 DB 스키마 (PostgreSQL / Neon)
-- 원칙
--  · 인증 없음: users.id(uuid)를 기기(localStorage)에 저장해 식별
--  · 실제 돈 없음: 돈이 오가지 않음. 아이가 용돈기입장에 직접 적는 금액(원 단위 integer)만 기록
--  · 시간: 실제 시간이 아닌 families.game_date(가상 날짜) 기준
--  · 모든 사용자는 반드시 하나의 family에 속함 (가입 시 1인 가족 생성 → 연결 시 합류)
-- ============================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------- 공통 타입 ----------
DO $$ BEGIN
  CREATE TYPE user_role      AS ENUM ('kid', 'parent');
  CREATE TYPE age_band       AS ENUM ('elem_low', 'elem_high', 'middle');
  CREATE TYPE relation_type  AS ENUM ('mom', 'dad', 'guardian');
  CREATE TYPE req_status     AS ENUM ('pending', 'approved', 'rejected', 'canceled');
  CREATE TYPE tx_type        AS ENUM ('start_bonus', 'link_bonus', 'topup', 'allowance_out', 'allowance_in',
                                      'purchase', 'goal_deposit', 'goal_help', 'goal_refund', 'goal_help_refund',
                                      'goal_purchase', 'stock_buy', 'stock_sell', 'reward');
  CREATE TYPE need_want      AS ENUM ('need', 'want');
  CREATE TYPE contract_status AS ENUM ('draft', 'sent', 'proposed', 'signed', 'ended');
  CREATE TYPE pay_cycle      AS ENUM ('weekly', 'biweekly', 'monthly');
  CREATE TYPE diary_type     AS ENUM ('spend', 'save', 'invest');
  CREATE TYPE goal_with      AS ENUM ('parent', 'friend');
  CREATE TYPE goal_status    AS ENUM ('requested', 'rejected', 'ready', 'active', 'success', 'fail', 'skipped', 'abandoned', 'purchased');
  CREATE TYPE fish_mood      AS ENUM ('happy', 'worried', 'proud', 'meh');
  CREATE TYPE quiz_kind      AS ENUM ('ox', 'choice', 'essay');
  CREATE TYPE sub_status     AS ENUM ('trial', 'active', 'canceled');
  CREATE TYPE item_kind      AS ENUM ('hat', 'glasses', 'prop', 'title');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 1. 가족 · 사용자 · 연결  (E-ONB, E-FAM, P-MOR-04)
-- ============================================================
CREATE TABLE IF NOT EXISTS families (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL DEFAULT '우리 가족',
  game_date   date NOT NULL DEFAULT '2026-05-16',      -- ⏱ 시간 여행 기준 날짜
  is_demo     boolean NOT NULL DEFAULT false,          -- 체험용 자동 가족 여부
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id    uuid NOT NULL REFERENCES families(id),
  role         user_role NOT NULL,
  nickname     varchar(12) NOT NULL,
  avatar       varchar(40) NOT NULL DEFAULT 'p_main',  -- 캐릭터 에셋 키
  age_band     age_band,                               -- 아이만
  relation     relation_type,                          -- 부모만
  call_name    varchar(12),                            -- 아이가 부르는 이름 (엄마/아빠)
  is_owner     boolean NOT NULL DEFAULT false,         -- 대표 보호자
  is_bot       boolean NOT NULL DEFAULT false,         -- 체험용 가족/친구(NPC)
  friend_code  varchar(8) UNIQUE,                      -- 아이 친구 코드 (MJ-4821)
  level        int NOT NULL DEFAULT 1,
  exp          int NOT NULL DEFAULT 0,
  title        varchar(30) NOT NULL DEFAULT '새내기 저축러',
  settings     jsonb NOT NULL DEFAULT '{"notify":{"money":true,"diary":true,"friend":false},"sound":{"sfx":true,"bgm":true,"vibe":false}}',
  created_at   timestamptz NOT NULL DEFAULT now(),
  CHECK ((role = 'kid' AND age_band IS NOT NULL) OR (role = 'parent' AND relation IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS users_family_idx ON users(family_id);

-- 가족 코드 (6자리, 24시간 유효)
CREATE TABLE IF NOT EXISTS invite_codes (
  code        char(6) PRIMARY KEY,
  family_id   uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  created_by  uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL DEFAULT now() + interval '24 hours',
  used_at     timestamptz
);

-- 연결 요청 (아이 합류는 보호자 승인으로 확정)
CREATE TABLE IF NOT EXISTS link_requests (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code         char(6) NOT NULL REFERENCES invite_codes(code),
  family_id    uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,   -- 합류할 가족
  requester_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status       req_status NOT NULL DEFAULT 'pending',
  decided_by   uuid REFERENCES users(id),
  created_at   timestamptz NOT NULL DEFAULT now(),
  decided_at   timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS link_req_pending_uq ON link_requests(requester_id) WHERE status = 'pending';

-- ============================================================
-- 2. 용돈기입장  (K-LED, P-LED) — 실제 돈 없음, 아이가 직접 적는 장부
-- ============================================================
DROP TABLE IF EXISTS purchase_reactions, purchases, transactions, wallets;   -- 선불 지갑·마켓 폐지

DO $$ BEGIN
  CREATE TYPE ledger_kind AS ENUM ('spend', 'income', 'save');
  CREATE TYPE areq_status AS ENUM ('pending', 'approved', 'adjusted', 'rejected', 'received', 'canceled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 물건 사진 (아이가 선택해서 올림 · 가족만 볼 수 있음 · EXIF 제거 후 재인코딩)
CREATE TABLE IF NOT EXISTS ledger_photos (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mime        varchar(20) NOT NULL,
  data        bytea NOT NULL,
  size        int NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- 용돈 요청 → "용돈 부탁 카드" (정보 전달용, 돈이 오가지 않음)
CREATE TABLE IF NOT EXISTS allowance_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id        uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_id     uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  amount        int NOT NULL CHECK (amount > 0),
  reason        varchar(30) NOT NULL,            -- 제시어 (준비물, 간식 …)
  memo          varchar(100),
  need_by       date,
  status        areq_status NOT NULL DEFAULT 'pending',
  answer_amount int,                              -- 조금만 줄게(조정)
  reject_reason varchar(30),
  reply         varchar(200),
  decided_by    uuid REFERENCES users(id),
  decided_at    timestamptz,
  game_date     date NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS areq_kid_idx ON allowance_requests(kid_id, created_at DESC);

-- 보호자가 "용돈 줬어요" 남긴 기록 → 아이 화면에 "받았어? 기입장에 적기" 카드
CREATE TABLE IF NOT EXISTS allowance_gives (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount      int NOT NULL CHECK (amount > 0),
  source      varchar(20) NOT NULL DEFAULT '용돈',
  memo        varchar(60),
  request_id  uuid REFERENCES allowance_requests(id) ON DELETE SET NULL,
  recorded_at timestamptz,                         -- 아이가 기입장에 적은 시각
  game_date   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ledger_entries (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind        ledger_kind NOT NULL,
  category    varchar(10) NOT NULL,             -- 간식 / 문구 / 놀이 … / 용돈 / 저금
  item        varchar(30) NOT NULL,             -- 제시어 또는 직접 입력
  icon        varchar(40),                      -- 그림 에셋 키
  amount      int NOT NULL CHECK (amount > 0 AND amount <= 1000000),
  need_want   need_want,                        -- spend 만
  source      varchar(20),                      -- income: 엄마/아빠/할머니/세뱃돈 …
  mood        varchar(10),                      -- 기분 이모티콘 키
  memo        varchar(60),                      -- 한 줄 일기
  tags        text[] NOT NULL DEFAULT '{}',     -- 한 줄 일기 제시어 칩
  photo_id    uuid REFERENCES ledger_photos(id) ON DELETE SET NULL,
  goal_id     uuid,                             -- save / 목표로 산 물건
  give_id     uuid REFERENCES allowance_gives(id) ON DELETE SET NULL,
  from_goal   boolean NOT NULL DEFAULT false,   -- 모은 돈으로 산 것 (주간 통계에서 따로)
  entry_date  date NOT NULL,                    -- game_date 기준
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ledger_kid_date_idx ON ledger_entries(kid_id, entry_date DESC);

-- 보호자 리액션 (기록마다 하나)
CREATE TABLE IF NOT EXISTS ledger_reactions (
  entry_id    uuid PRIMARY KEY REFERENCES ledger_entries(id) ON DELETE CASCADE,
  parent_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji       varchar(4) NOT NULL
);

-- 제시어 카탈로그 (예전 마켓 상품 재사용)
CREATE TABLE IF NOT EXISTS products (
  id        serial PRIMARY KEY,
  name      varchar(30) NOT NULL,
  price     int NOT NULL CHECK (price > 0),
  category  varchar(10) NOT NULL,             -- 간식 / 문구 / 놀이 / 편의점 / 게임 …
  image     varchar(40) NOT NULL,
  is_goal   boolean NOT NULL DEFAULT false,   -- 모으기 목표용 고가 상품
  active    boolean NOT NULL DEFAULT true
);

-- ============================================================
-- 4. 용돈 계약  (K-HOM-03, K-CON-01, P-CON-01~02)
-- ============================================================
CREATE TABLE IF NOT EXISTS contracts (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id     uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  kid_id        uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status        contract_status NOT NULL DEFAULT 'draft',
  version       int NOT NULL DEFAULT 1,
  amount        int NOT NULL CHECK (amount > 0),
  cycle         pay_cycle NOT NULL DEFAULT 'weekly',
  pay_dow       smallint NOT NULL DEFAULT 1 CHECK (pay_dow BETWEEN 0 AND 6),  -- 0=일 1=월
  rules         jsonb NOT NULL DEFAULT '[]',          -- ["용돈의 30%는 먼저 저축하기", …]
  bonus_rule    jsonb,                                -- {"diary_weekly":5000}
  auto_send     boolean NOT NULL DEFAULT true,
  message       varchar(200),                         -- 수정 제안 이유
  last_by       uuid REFERENCES users(id),            -- 마지막으로 수정/제출한 사람
  kid_signed_at    timestamptz,
  parent_signed_at timestamptz,
  next_pay_date date,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS contract_active_uq ON contracts(kid_id) WHERE status <> 'ended';

CREATE TABLE IF NOT EXISTS contract_versions (       -- 수정 제안 비교(전/후)용 스냅샷
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  version     int NOT NULL,
  snapshot    jsonb NOT NULL,
  author_id   uuid NOT NULL REFERENCES users(id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (contract_id, version)
);

-- ============================================================
-- 5. 일기  (K-DIA, P-DIA-01)
-- ============================================================
CREATE TABLE IF NOT EXISTS diaries (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        diary_type NOT NULL,
  period_start date NOT NULL,                 -- 해당 주 월요일 (투자일기는 사건 날짜)
  summary     jsonb NOT NULL DEFAULT '{}',    -- 작성 시점 집계 스냅샷 (총액·카테고리 비율 등)
  answers     jsonb NOT NULL DEFAULT '{}',    -- {"q1":"…","q2":"…"}
  mood        fish_mood,
  ref_id      uuid,                           -- 투자일기 → detective_notes.id
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kid_id, type, period_start)
);

CREATE TABLE IF NOT EXISTS diary_reactions (
  diary_id    uuid NOT NULL REFERENCES diaries(id) ON DELETE CASCADE,
  parent_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji       varchar(4) NOT NULL,
  comment     varchar(100),
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (diary_id, parent_id)
);

-- ============================================================
-- 6. 모으기  (K-MOA, P-MOA)
-- ============================================================
CREATE TABLE IF NOT EXISTS goal_rooms (                 -- 친구 모으기 방
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        varchar(30) NOT NULL,
  category    varchar(10) NOT NULL,
  target      int NOT NULL CHECK (target > 0),
  max_members smallint NOT NULL DEFAULT 6,
  period_days smallint NOT NULL,
  is_open     boolean NOT NULL DEFAULT true,          -- 친구 방 둘러보기 노출
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS goals (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id        uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_id     uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  with_type     goal_with NOT NULL,
  room_id       uuid REFERENCES goal_rooms(id) ON DELETE SET NULL,
  product_id    int REFERENCES products(id),           -- 성공 후 사기(K-MOA-25)
  name          varchar(30) NOT NULL,
  category      varchar(10) NOT NULL,
  icon          varchar(40) NOT NULL,
  target        int NOT NULL CHECK (target > 0),
  help_amount   int NOT NULL DEFAULT 0 CHECK (help_amount >= 0),   -- 부모 지원금
  saved         int NOT NULL DEFAULT 0 CHECK (saved >= 0),         -- 아이가 넣은 돈 누계
  start_date    date NOT NULL,
  end_date      date NOT NULL,
  status        goal_status NOT NULL DEFAULT 'requested',
  reject_reason varchar(30),
  reject_message varchar(200),
  pending_change jsonb,                                  -- 연장/금액 변경 요청 (부모 승인 대기)
  created_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date > start_date)
);
CREATE INDEX IF NOT EXISTS goals_kid_status_idx ON goals(kid_id, status);

CREATE TABLE IF NOT EXISTS goal_deposits (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id     uuid NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount      int NOT NULL,                   -- +넣기 / -반환
  kind        varchar(10) NOT NULL CHECK (kind IN ('own', 'help', 'refund')),
  game_date   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cheer_cards (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id     uuid NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  from_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sticker     varchar(40) NOT NULL,
  message     varchar(100) NOT NULL,
  read_at     timestamptz,                     -- 카드 뒤집기
  game_date   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reflections (           -- 함께 돌아보기 (아이 · 부모 각각)
  goal_id     uuid NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mood        fish_mood NOT NULL,
  answers     jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (goal_id, user_id)
);

-- ============================================================
-- 7. 친구  (K-FRD)
-- ============================================================
CREATE TABLE IF NOT EXISTS friendships (
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  friend_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, friend_id),
  CHECK (user_id <> friend_id)
);   -- 양방향 2행으로 저장

-- ============================================================
-- 8. 핀구탐정 (주식)  (K-STK)
-- ============================================================
CREATE TABLE IF NOT EXISTS companies (
  id          serial PRIMARY KEY,
  name        varchar(20) NOT NULL,
  image       varchar(40) NOT NULL,
  info        jsonb NOT NULL DEFAULT '{}',      -- 회사 소개 · 재무 · 3개월 가격
  base_price  int NOT NULL
);

CREATE TABLE IF NOT EXISTS stock_cases (           -- 사건
  id          serial PRIMARY KEY,
  seq         smallint NOT NULL UNIQUE,          -- 진행 순서
  title       varchar(40) NOT NULL,
  news        text NOT NULL,
  clues       jsonb NOT NULL,                    -- [{key:'subst', title:'대체재', body:'…', quiz:{…}}]
  bonus_quiz  jsonb,
  results     jsonb NOT NULL                     -- {"<company_id>": 20, "<company_id>": -3}  D+1 등락률(%)
);
-- 사건의 후보 회사
CREATE TABLE IF NOT EXISTS case_companies (
  case_id     int NOT NULL REFERENCES stock_cases(id) ON DELETE CASCADE,
  company_id  int NOT NULL REFERENCES companies(id),
  PRIMARY KEY (case_id, company_id)
);

CREATE TABLE IF NOT EXISTS stock_holdings (
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_id  int NOT NULL REFERENCES companies(id),
  qty         int NOT NULL CHECK (qty >= 0),
  avg_price   int NOT NULL,
  PRIMARY KEY (user_id, company_id)
);

CREATE TABLE IF NOT EXISTS trades (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_id  int NOT NULL REFERENCES companies(id),
  case_id     int REFERENCES stock_cases(id),
  side        varchar(4) NOT NULL CHECK (side IN ('buy', 'sell')),
  qty         int NOT NULL CHECK (qty > 0),
  price       int NOT NULL,
  game_date   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS detective_notes (       -- 탐정노트 + 결과
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  case_id     int NOT NULL REFERENCES stock_cases(id),
  company_id  int NOT NULL REFERENCES companies(id),
  prediction  varchar(4) NOT NULL CHECK (prediction IN ('up', 'down')),
  reason      varchar(200),
  clues_used  text[] NOT NULL DEFAULT '{}',
  progress    jsonb NOT NULL DEFAULT '{}',        -- 스텝 진행 상태 (단서 획득 · 퀴즈 결과)
  submitted_on date NOT NULL,
  result_on   date,                               -- submitted_on + 1 (⏱ 하루 넘기기 후 공개)
  result_pct  numeric(5, 1),
  success     boolean,
  CONSTRAINT detective_notes_user_case_co_key UNIQUE (user_id, case_id, company_id) -- 한 사건에서 여러 회사를 추리할 수 있어요
);

-- ============================================================
-- 9. 퀴즈  (K-QIZ)
-- ============================================================
CREATE TABLE IF NOT EXISTS quizzes (
  id          serial PRIMARY KEY,
  month       char(7) NOT NULL,                    -- '2026-05' 퀴즈판
  tile        smallint NOT NULL,                   -- 퀴즈판 칸 번호
  category    varchar(10) NOT NULL,
  kind        quiz_kind NOT NULL,
  question    text NOT NULL,
  options     jsonb,                               -- 객관식 보기
  answer      text NOT NULL,                       -- 서술형은 모범답안
  explanation text NOT NULL,
  exp         smallint NOT NULL DEFAULT 30,
  UNIQUE (month, tile)
);

CREATE TABLE IF NOT EXISTS quiz_answers (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quiz_id     int NOT NULL REFERENCES quizzes(id),
  answer      text NOT NULL,
  correct     boolean NOT NULL,
  in_review   boolean NOT NULL DEFAULT false,      -- 오답 → 복습 목록
  game_date   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quiz_ans_user_idx ON quiz_answers(user_id, quiz_id);

-- ============================================================
-- 10. 프리미엄 레포트 · 구독  (P-RPT, P-MOR-03)
-- ============================================================
CREATE TABLE IF NOT EXISTS reports (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  month       char(7) NOT NULL,
  data        jsonb NOT NULL,                       -- 인사이트·전문가 피드백·분석·대화 가이드·성장 지도
  opened_at   timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kid_id, month)
);

CREATE TABLE IF NOT EXISTS subscriptions (
  family_id   uuid PRIMARY KEY REFERENCES families(id) ON DELETE CASCADE,
  status      sub_status NOT NULL DEFAULT 'trial',
  price       int NOT NULL DEFAULT 9900,
  next_bill_date date,
  canceled_at timestamptz
);

-- ============================================================
-- 11. 성장 · 동기  (E-SYS-02, K-MOR-02, K-HOM-05)
-- ============================================================
CREATE TABLE IF NOT EXISTS exp_events (
  id          bigserial PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source      varchar(20) NOT NULL,                 -- diary / quiz / stock / goal / mission / attendance
  amount      int NOT NULL,
  game_date   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS exp_user_date_idx ON exp_events(user_id, game_date);

CREATE TABLE IF NOT EXISTS levels (                 -- 레벨 테이블 (보상 포함)
  level       int PRIMARY KEY,
  need_exp    int NOT NULL,                         -- 누적 exp
  title       varchar(30),
  reward_item int
);

CREATE TABLE IF NOT EXISTS items (
  id          serial PRIMARY KEY,
  kind        item_kind NOT NULL,
  name        varchar(20) NOT NULL,
  asset       varchar(40) NOT NULL,
  unlock_level int NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS user_items (
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id     int NOT NULL REFERENCES items(id),
  equipped    boolean NOT NULL DEFAULT false,
  acquired_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item_id)
);

CREATE TABLE IF NOT EXISTS daily_missions (
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_date   date NOT NULL,
  mission_key varchar(20) NOT NULL,                 -- quiz_1 / buy_need / goal_deposit_1000 …
  done_at     timestamptz,
  PRIMARY KEY (user_id, game_date, mission_key)
);

CREATE TABLE IF NOT EXISTS attendance (
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_date   date NOT NULL,
  PRIMARY KEY (user_id, game_date)
);

-- ============================================================
-- 12. 시스템 · 체험  (E-SYS)
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id          bigserial PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        varchar(20) NOT NULL,                 -- allowance / stock_result / cheer / diary_due / level_up / link_request …
  title       varchar(60) NOT NULL,
  body        varchar(120),
  link        varchar(40),                          -- 이동할 화면 ID (K-WAL-01 …)
  ref_id      uuid,
  read_at     timestamptz,
  game_date   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS noti_user_unread_idx ON notifications(user_id, read_at, id DESC);

CREATE TABLE IF NOT EXISTS time_jumps (                -- ⏱ 시간 여행 기록 → 결과 요약(E-SYS-04)
  id          bigserial PRIMARY KEY,
  family_id   uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  from_date   date NOT NULL,
  to_date     date NOT NULL,
  events      jsonb NOT NULL DEFAULT '[]',
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS demo_missions (             -- 체험 미션 체크리스트 (E-SYS-08)
  family_id   uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  mission_key varchar(20) NOT NULL,
  done_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (family_id, mission_key)
);

-- ---------- 체험 계정 (아이디·비밀번호만, 개인정보 없음) ----------
ALTER TABLE users ADD COLUMN IF NOT EXISTS login_id varchar(16);
ALTER TABLE users ADD COLUMN IF NOT EXISTS pw_hash text;
CREATE UNIQUE INDEX IF NOT EXISTS users_login_uq ON users (login_id) WHERE login_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS users_nick_uq ON users (lower(nickname)) WHERE NOT is_bot;

ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS hint text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS mock_balance int NOT NULL DEFAULT 0 CHECK (mock_balance >= 0);
-- 모의투자금 충전 요청 (투자 일기 필수)
CREATE TABLE IF NOT EXISTS mock_requests (
  id          bigserial PRIMARY KEY,
  kid_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_id   uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  amount      int NOT NULL CHECK (amount > 0),
  feeling     varchar(300) NOT NULL,
  plan        varchar(200) NOT NULL,
  status      varchar(10) NOT NULL DEFAULT 'pending',   -- pending / approved
  charged     int,
  decided_by  uuid REFERENCES users(id) ON DELETE SET NULL,
  game_date   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS mock_req_kid_idx ON mock_requests(kid_id, id DESC);
-- 주식 탐정은 보호자가 허락해야 시작 (start: 처음 허락 요청, refill: 다 잃었을 때 투자 일기와 함께 요청)
ALTER TABLE users ADD COLUMN IF NOT EXISTS stock_ok boolean NOT NULL DEFAULT false;
ALTER TABLE mock_requests ADD COLUMN IF NOT EXISTS kind varchar(10) NOT NULL DEFAULT 'refill';
-- 아이디 검색으로 연결: join(가족에 들어가고 싶어요, 보호자 승인) / invite(보호자가 초대, 아이 수락)
ALTER TABLE link_requests ALTER COLUMN code DROP NOT NULL;
ALTER TABLE link_requests ADD COLUMN IF NOT EXISTS kind varchar(10) NOT NULL DEFAULT 'join';
ALTER TABLE link_requests ADD COLUMN IF NOT EXISTS invited_by uuid REFERENCES users(id) ON DELETE CASCADE;
DROP INDEX IF EXISTS link_req_pending_uq;
CREATE UNIQUE INDEX IF NOT EXISTS link_req_pending_uq2 ON link_requests(requester_id, family_id) WHERE status = 'pending';

-- ============================================================
-- 13. 관리자 (ADM) — 관리자 계정은 앱 회원과 완전히 분리
-- ============================================================
CREATE TABLE IF NOT EXISTS admin_users (
  id            serial PRIMARY KEY,
  login_id      varchar(32) NOT NULL UNIQUE,
  name          varchar(20) NOT NULL,
  role          varchar(10) NOT NULL CHECK (role IN ('super', 'editor', 'cs', 'analyst')),  -- 최고 관리자 / 콘텐츠 편집자 / 운영(CS) / 분석가
  pw_hash       text NOT NULL,
  must_change   boolean NOT NULL DEFAULT true,     -- 임시 비밀번호 → 첫 로그인 때 바꾸기
  otp_secret    text,                              -- 2단계 인증(TOTP) 키, 켜면 로그인 때 6자리 코드 필요
  active        boolean NOT NULL DEFAULT true,
  token_ver     int NOT NULL DEFAULT 1,            -- 비밀번호 변경·잠금 시 올려서 기존 로그인 끊기
  last_login_at timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_audit_logs (    -- 고치거나 지울 수 없는 기록 (API 없음)
  id          bigserial PRIMARY KEY,
  admin_id    int REFERENCES admin_users(id),
  action      varchar(30) NOT NULL,                -- login / quiz_save / set_publish / admin_create …
  target      varchar(80),
  detail      jsonb,                               -- {before, after} 또는 사유
  ip          varchar(64),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_created_idx ON admin_audit_logs(created_at DESC);

-- 퀴즈판: 달·나이대별로 여러 판을 만들고 작성 → 검수 → 발행 → 보관
CREATE TABLE IF NOT EXISTS quiz_sets (
  id           serial PRIMARY KEY,
  title        varchar(40) NOT NULL,
  month        char(7) NOT NULL,                   -- 적용 달 (가족 game_date 기준)
  age_band     age_band,                           -- NULL = 전체
  status       varchar(10) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'published', 'archived')),
  memo         varchar(200),                       -- 반려 사유 등
  created_by   int REFERENCES admin_users(id),
  updated_by   int REFERENCES admin_users(id),
  published_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS quiz_sets_live_uq ON quiz_sets(month, age_band) WHERE status = 'published' AND age_band IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS quiz_sets_live_all_uq ON quiz_sets(month) WHERE status = 'published' AND age_band IS NULL;
ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS set_id int REFERENCES quiz_sets(id) ON DELETE CASCADE;
ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS image varchar(40);         -- 없으면 주제별 기본 그림
ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE quizzes ALTER COLUMN category TYPE varchar(20);
ALTER TABLE quizzes DROP CONSTRAINT IF EXISTS quizzes_month_tile_key;
CREATE UNIQUE INDEX IF NOT EXISTS quizzes_set_tile_uq ON quizzes(set_id, tile);
INSERT INTO quiz_sets (title, month, status, published_at)
  SELECT '2026년 5월 · 첫 금융 여행', '2026-05', 'published', now() WHERE NOT EXISTS (SELECT 1 FROM quiz_sets);
UPDATE quizzes q SET set_id = (SELECT id FROM quiz_sets s WHERE s.month = q.month ORDER BY id LIMIT 1) WHERE q.set_id IS NULL;

-- 풀이 기록: 힌트 받은 첫 오답도 남겨서 힌트 효과를 잴 수 있게
ALTER TABLE quiz_answers ADD COLUMN IF NOT EXISTS attempt smallint NOT NULL DEFAULT 1;   -- 1=첫 시도, 2=힌트 본 뒤
ALTER TABLE quiz_answers ADD COLUMN IF NOT EXISTS retry boolean NOT NULL DEFAULT false;  -- 힌트로 이어진 첫 오답 (최종 답 아님)
CREATE INDEX IF NOT EXISTS quiz_ans_quiz_idx ON quiz_answers(quiz_id);
-- 활동 회원 집계용
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen_at timestamptz;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS fail_count int NOT NULL DEFAULT 0;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS locked_until timestamptz;

-- 관리자가 올린 그림 (퀴즈 등). 서버리스라 파일 대신 DB에 보관 · 앱에는 /api/media/:id 로 제공
CREATE TABLE IF NOT EXISTS media (
  id          serial PRIMARY KEY,
  name        varchar(80),                       -- 원래 파일 이름
  mime        varchar(20) NOT NULL,              -- image/webp · png · jpeg · gif
  data        bytea NOT NULL,                    -- 브라우저에서 600px 이하로 줄여서 올려요
  bytes       int NOT NULL,
  w           int, h int,
  created_by  int REFERENCES admin_users(id),
  created_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE media ADD COLUMN IF NOT EXISTS title varchar(40);               -- 그림 이름 (관리자용)
ALTER TABLE media ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true; -- 사용여부: 꺼두면 그림 고르기에 안 보여요

-- 예비 문제 은행: 퀴즈판에 가져다 쓸 문제 모음. 사용여부(active)가 켜진 것만 편집 화면에서 고를 수 있어요
CREATE TABLE IF NOT EXISTS quiz_bank (
  id           serial PRIMARY KEY,
  category     varchar(20) NOT NULL,
  kind         varchar(10) NOT NULL CHECK (kind IN ('ox', 'choice', 'essay')),
  question     varchar(120) NOT NULL,
  options      jsonb,
  answer       varchar(200) NOT NULL,
  explanation  varchar(160) NOT NULL,
  hint         varchar(120),
  exp          int NOT NULL DEFAULT 30,
  image        varchar(40),
  active       boolean NOT NULL DEFAULT true,   -- 사용여부
  memo         varchar(100),                    -- 관리자 메모 (예: 추천 나이대, 출처)
  used         int NOT NULL DEFAULT 0,          -- 퀴즈판에 가져다 쓴 횟수
  created_by   int REFERENCES admin_users(id),
  updated_by   int REFERENCES admin_users(id),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- 핀구탐정 사건: 레벨 해금 · 결과 해설 (내용은 db/cases.mjs)
ALTER TABLE stock_cases ADD COLUMN IF NOT EXISTS unlock_level smallint NOT NULL DEFAULT 1;
ALTER TABLE stock_cases ADD COLUMN IF NOT EXISTS lesson text;

ALTER TABLE detective_notes DROP CONSTRAINT IF EXISTS detective_notes_user_id_case_id_key;
DO $$ BEGIN ALTER TABLE detective_notes ADD CONSTRAINT detective_notes_user_case_co_key UNIQUE (user_id, case_id, company_id); EXCEPTION WHEN duplicate_table OR duplicate_object THEN NULL; END $$;

-- 주간 랭킹: 활동마다 점수를 쌓고 매주 월요일(한국 시간)에 새로 시작해요. 돈 금액은 점수에 넣지 않아요
CREATE TABLE IF NOT EXISTS rank_events (
  id          bigserial PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind        varchar(12) NOT NULL,                 -- attend / quiz / quiz_re / quiz_try / diary / goal / goal_done / case / case_win
  points      smallint NOT NULL,
  day         date NOT NULL DEFAULT (now() AT TIME ZONE 'Asia/Seoul')::date,                         -- 하루 최대 점수 계산용
  week        date NOT NULL DEFAULT date_trunc('week', now() AT TIME ZONE 'Asia/Seoul')::date,       -- 그 주 월요일
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rank_events_week_idx ON rank_events(week, user_id);
CREATE INDEX IF NOT EXISTS rank_events_day_idx ON rank_events(user_id, day, kind);

CREATE TABLE IF NOT EXISTS rank_weeks (             -- 지난 주 최종 순위 (전체 기준). 1~3등은 트로피
  week        date NOT NULL,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rank        int NOT NULL,
  points      int NOT NULL,
  PRIMARY KEY (week, user_id)
);
CREATE TABLE IF NOT EXISTS rank_settled (week date PRIMARY KEY, settled_at timestamptz NOT NULL DEFAULT now());
