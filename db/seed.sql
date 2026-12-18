-- ============================================================
-- 핀구 체험판 콘텐츠 시드 (사용자 데이터 X, 공통 콘텐츠만)
-- ⚠ 초기 1회용: 콘텐츠 테이블을 비우고 다시 넣음 (CASCADE → 구매·거래·퀴즈답 기록도 함께 삭제됨)
-- ============================================================
TRUNCATE products, companies, stock_cases, case_companies, quizzes, levels, items RESTART IDENTITY CASCADE;

-- ---------- 핀구 마켓 상품 ----------
INSERT INTO products (name, price, category, image, is_goal) VALUES
  ('떡볶이', 4500, '간식', 'o_hot', false),
  ('아이스크림', 1500, '간식', 'o_icecream', false),
  ('마라탕', 9000, '간식', 'o_mala', false),
  ('주스', 2000, '간식', 'o_juice', false),
  ('햄버거 세트', 7500, '간식', 'o_burger', false),
  ('삼각김밥', 1400, '편의점', 'o_cu', false),
  ('볼펜 세트', 2000, '문구', 'o_pencil', false),
  ('다이어리', 6000, '문구', 'o_diary', false),
  ('공책', 3000, '문구', 'o_notes', false),
  ('코인노래방', 4000, '놀이', 'o_star', false),
  ('게임 아이템', 5500, '놀이', 'o_gamepad', false),
  ('곰인형', 12000, '놀이', 'o_teddy', false),
  ('인형뽑기', 1000, '놀이', 'o_claw', false),
  ('티셔츠', 15000, '옷', 'o_shirt', false),
  -- 모으기 목표 상품 (K-MOA-25)
  ('닌텐도 스위치', 360000, '게임', 'o_gamepad', true),
  ('포켓몬카드 세트', 48000, '놀이', 'o_card', true),
  ('반려동물 옷과 간식', 30000, '반려동물', 'o_paw', true),
  ('패딩 점퍼', 89000, '옷', 'o_jacket', true);

-- ---------- 핀구탐정: 회사 ----------
INSERT INTO companies (name, image, base_price, info) VALUES
  ('맘푸드', 'o_momfood', 12000, '{"sector":"식품","fin":"A","grow":"높음","avg3m":11200,"desc":"치킨너겟을 만드는 급식 회사예요. 요즘 주문이 크게 늘고 있어요."}'),
  ('건강주스', 'o_juice', 8000, '{"sector":"음료","fin":"B","grow":"보통","avg3m":8300,"desc":"과일 주스를 만드는 회사예요. 판매량이 꾸준해요."}'),
  ('아이스월드', 'o_icecream', 6000, '{"sector":"식품","fin":"B","grow":"높음","avg3m":5600,"desc":"아이스크림을 만드는 회사예요. 여름에 판매가 늘어요."}'),
  ('따뜻패딩', 'o_jacket', 15000, '{"sector":"의류","fin":"A","grow":"보통","avg3m":15400,"desc":"겨울 패딩을 만드는 회사예요."}');

-- ---------- 핀구탐정: 사건 ----------
INSERT INTO stock_cases (seq, title, news, clues, bonus_quiz, results) VALUES
  (1, '급식실 돈까스 실종 사건',
   '전국 학교 급식에서 돈까스가 사라졌다! 돼지고기 값이 크게 올라 급식실이 메뉴를 바꾸기 시작했다는데…',
   '[{"key":"company","title":"회사","image":"o_factory","body":"물건이나 서비스를 만들어 팔고 돈을 버는 곳이야.","quiz":{"kind":"cho","q":"주식은 회사의 OO을 나눈 거래예요","hint":"ㅈㄱ","options":["지갑","자격","주권"],"answer":"자격"}},
     {"key":"subst","title":"대체재","image":"o_subst","body":"서로 바꿔 쓸 수 있는 물건이야. 돈까스가 없으면 치킨너겟을 고르는 것처럼!","quiz":{"kind":"ox","q":"리스크가 높은 투자는 수익도 클 수 있다","answer":"O"}}]',
   '{"kind":"choice","q":"아이스크림이 5개 남았는데 사고 싶은 친구가 10명이면 가격은 어떻게 될까?","options":["오른다","내린다","그대로다","모른다"],"answer":0}',
   '{"1":20,"2":-3}'),
  (2, '한여름 폭염 사건',
   '올여름 기온이 역대 최고를 기록할 거래! 사람들이 무엇을 많이 찾게 될까?',
   '[{"key":"inflation","title":"인플레이션","image":"o_coinup","body":"물건 값이 전체적으로 계속 오르는 현상이야.","quiz":{"kind":"ox","q":"물건 값이 계속 오르면 같은 돈으로 살 수 있는 게 줄어든다","answer":"O"}},
     {"key":"profit","title":"이윤","image":"o_moneybag","body":"번 돈에서 쓴 돈을 빼고 남은 돈이야.","quiz":{"kind":"choice","q":"1,000원에 만든 걸 1,500원에 팔면 이윤은?","options":["500원","1,500원","2,500원"],"answer":0}}]',
   NULL,
   '{"3":15,"4":-6}');
INSERT INTO case_companies VALUES (1, 1), (1, 2), (2, 3), (2, 4);

-- ---------- 퀴즈판 (2026-05) ----------
INSERT INTO quizzes (month, tile, category, kind, question, options, answer, explanation, hint) VALUES
  ('2026-05', 1, '저축과 목표', 'ox', '저축은 쓰고 남은 돈으로만 하는 거다', NULL, 'X', '먼저 저축할 돈을 떼어두고 남은 돈으로 쓰는 게 훨씬 잘 모여!', '용돈을 받자마자 무엇부터 하면 좋을까? 쓰고 나면 남는 돈은 생각보다 적어!'),
  ('2026-05', 2, '돈의 역사', 'choice', '돈이 생기기 전, 사람들은 어떻게 물건을 바꿨을까?', '["물물교환","카드 결제"]', '0', '쌀과 소금처럼 물건끼리 바꾸는 걸 물물교환이라고 해!', '옛날엔 카드도 지폐도 없었어. 쌀과 소금은 어떻게 주고받았을까?'),
  ('2026-05', 3, '소비와 지출', 'choice', '다음 중 꼭 필요해서 사는 것은 무엇일까?', '["발이 커져서 작아진 실내화 새로 사기","유행하는 반짝 키링","게임 속 새 캐릭터 옷","친구가 가진 것과 똑같은 스티커"]', '0', '실내화는 없으면 학교생활이 곤란한 "필요"야. 나머지는 있으면 좋은 "욕구"에 가까워.', '없으면 생활이 곤란한 건 무엇일까?'),
  ('2026-05', 4, '투자와 주식', 'ox', '리스크가 높은 투자는 수익도 클 수 있다', NULL, 'O', '위험이 큰 만큼 수익도 클 수 있지만, 잃을 수도 있어!', '높은 산일수록 경치는 멋지지만 떨어질 위험도 크지?'),
  ('2026-05', 5, '금융 사기', 'ox', '모르는 사람이 보낸 링크로 용돈을 보내도 괜찮다', NULL, 'X', '모르는 링크는 절대 누르지 말고 부모님께 먼저 알려줘!', '모르는 사람이 갑자기 돈을 보내라고 하면 먼저 누구에게 물어봐야 할까?'),
  ('2026-05', 6, '광고의 비밀', 'choice', '"오늘만 50% 할인!" 광고가 노리는 건?', '["급하게 사게 만들기","정확한 정보 알려주기"]', '0', '"오늘만"이라는 말은 서두르게 만드는 광고 전략이야.', '"오늘만"이라는 말을 들으면 마음이 급해지지 않아?'),
  ('2026-05', 7, '신용과 빚', 'ox', '신용카드로 산 물건은 공짜다', NULL, 'X', '신용카드는 나중에 갚아야 하는 돈이야. 공짜가 아니야!', '카드로 산 물건값은 나중에 누가 갚아야 할까?'),
  ('2026-05', 8, 'BONUS', 'essay', '용돈 10,000원이 생기면 어떻게 나눠 쓸지 적어봐!', NULL, '자유 답변', '정답은 없어! 나만의 계획을 세운 것 자체가 멋져.', NULL);

-- ---------- 꾸미기 아이템 ----------
INSERT INTO items (kind, name, asset, unlock_level) VALUES
  ('hat', '기본', 'p_plain', 1),
  ('hat', '빨간모자', 'p_redhat', 3),
  ('glasses', '선글라스', 'p_sun', 8),
  ('glasses', '동그란 안경', 'p_glass_smile', 12),
  ('hat', '탐정 모자', 'p_det', 15),
  ('prop', '파티 모자', 'p_party', 20),
  ('title', '새내기 저축러', '-', 1),
  ('title', '알뜰 탐험가', '-', 5),
  ('title', '꾸준한 저축왕', '-', 12),
  ('title', '핀구 가족', '-', 1),
  ('title', '핀구 체험 마스터', '-', 1);

-- ---------- 레벨 (누적 exp: 100 · n^1.5 근사) ----------
INSERT INTO levels (level, need_exp, title, reward_item)
SELECT n, (100 * power(n - 1, 1.5))::int,
       CASE n WHEN 5 THEN '알뜰 탐험가' WHEN 12 THEN '꾸준한 저축왕' END,
       (SELECT id FROM items i WHERE i.kind <> 'title' AND i.unlock_level = n LIMIT 1)
FROM generate_series(1, 30) n;

-- ---------- 기본 퀴즈판 (관리자에서 새 판을 만들 수 있음) ----------
INSERT INTO quiz_sets (title, month, status, published_at)
  SELECT '2026년 5월 · 첫 금융 여행', '2026-05', 'published', now() WHERE NOT EXISTS (SELECT 1 FROM quiz_sets WHERE month = '2026-05');
UPDATE quizzes q SET set_id = (SELECT id FROM quiz_sets s WHERE s.month = q.month ORDER BY id LIMIT 1) WHERE q.set_id IS NULL;
