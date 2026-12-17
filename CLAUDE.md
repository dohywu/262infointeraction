# sem: 인터랙티브 웹 프로토타입 (Claude Code 인수인계)

앱은 `index.html`(마크업) + `css/` + `js/` + `fonts/`로 나뉘어 있어요. 빌드 도구도 의존성도 없어요. 이 문서는 다음 Claude Code 세션이 이어서 작업할 때 알아야 할 것들을 정리한 거예요.

## 프로젝트 맥락
- 26-2 정보인터랙션디자인워크숍 P3 과제, 앱 이름은 **sem**이에요. 쇼핑몰 결제 버튼을 가로채는 Safari 확장 서비스예요. 충동구매하려던 물건은 '조각(piece)'이 되어 72시간 보류되고, 사용자는 가짜로 결제(밀어서 결제, 띵 소리)해서 결제했다는 감각만 느껴요. 실제 돈은 '모은 돈'으로 쌓여요.
- 원본 디자인: Figma 파일 `q3nCKB1KMYkKAYbBgx6g2Q`, 페이지 노드 `606:5798`(Page 48). 메뉴 화면은 `606:8651`이에요. **Figma는 읽기만 하고 아무것도 만들거나 고치지 마세요.**
- 사용자 취향: UI 문구는 영어로, 세련되고 정돈된 느낌, 도트 질감. AI가 만든 티가 나는 것과 커다란 라임 덩어리는 싫어해요. Figma 비율과 크기를 지키는 걸 중요하게 여겨요.
- 컬러 토큰(CSS 변수): lime `#C8FF3D`, lime2 `#E6FF9E`, olive(라임 위 글자) `#425C00`, muted `#ADC474`, 위험 `#FF6B5E`, 배송 `#B69CFF`/`#2A2240`, 배경 `#000`.

## 화면 흐름 (hash 라우트)
`#intro` → `#checkout`(결제 페이지 + sem 시트) → `#home` → 메뉴 → `#saved` / `#goals` / `#pieces`
- Home으로 갈 때는(Intro에서 올 때 제외) `genie()`가 떠나는 화면을 Home 필 자리로 빨아들여요(맥 지니 효과, 760ms, `clip-path` + `scaleY`). `prefers-reduced-motion`이면 그냥 페이드예요.
- URL에 `#home`처럼 해시를 직접 붙이면 그 화면에서 바로 시작해요. 화면을 옮겨도 URL에는 해시를 쓰지 않아요. 써 두면 새로고침하거나 홈 화면 앱을 다시 열 때 결제 화면을 건너뛰기 때문이에요. `?debug`를 붙이면 센서 값이 표시돼요.
- 화면마다 `hooks[id] = {enter, leave}`가 있고, 매 프레임 처리는 `loop()`에서 화면별 `xxxFrame()`을 불러요.

| 화면 | 동작 |
|---|---|
| intro | Start를 누르면 `askMotion()`이 실행돼요. iOS 모션 권한 요청은 반드시 탭 핸들러 안에서 해야 해요. 오디오도 여기서 깨워요. |
| checkout | 가상 스토어("Orbit Store") 장바구니 화면이에요. 다른 화면과 달리 393×852 고정 좌표가 아니라 flex 흐름 레이아웃이라 실제 화면 높이를 꽉 채우고(스케일/크롭 없음), 상품 영역은 스크롤되고 결제 버튼 3개는 하단에 고정돼요. 시트는 `bottom` 기준으로 붙고, tall/slide 높이는 화면이 짧으면 줄어들어요. 결제 버튼 3개가 모두 시트를 열어요. 시트 상태는 `setSheet('card'|'tall'|'slide'|'closed')`이고, 카드를 더블탭하면 `payCard()`가 실행돼요. 밀어서 결제는 10%마다 햅틱이 오고, 끝까지 밀면 `complete()`가 띵 소리와 success 햅틱을 내고, 시트 안에서 체크 연출(`#payDone`, 전체 화면 아님 — 사용자 요청)을 2.6초 띄워요(탭하면 바로 닫혀요). 소리: 카드 결제 `payBlip()`, 미는 동안 5%마다 음이 올라가는 `slideSound(k)`, 덜 밀고 놓으면 `slideBack()`. `navigator.audioSession.type='playback'`이라 아이폰 무음 스위치에서도 소리가 나요(사용자 폰이 무음이었어요). |
| home | 사다리꼴 카드 3장(`cardSVG()`, `rpoly()`)이에요. **기울기에는 카드별 이동과 작은 회전만 써요. 크기와 비율은 절대 바꾸지 마세요**(사용자 요청). 그래프 모양(월별 `CUM` 곡선, 월 라벨, `+$` 월 증가액 칩)은 사용자 디자인이라 **바꾸지 마세요**. 문지르면 점과 칩만 같은 곡선 위를 연속으로 따라가고, 가장 가까운 달이 바뀔 때 틱이 와요. 72시간 카운트다운이 돌아요. Details 버튼(`.glass`)은 진짜 굴절하는 liquid glass예요. `liquidGlass()`가 버튼 뒤 카드(`HOME_CARDS`로 같은 값의 `cardSVG`)를 버튼 안 `.lens` SVG에 다시 그리고, `liquidMap()`이 만든 둥근 베젤 모양 변위 맵(feDisplacementMap, RGB를 조금씩 다르게 밀어 색 번짐)으로 휘게 해요. 테두리 반사광은 `.glass:after`예요. Safari는 `backdrop-filter:url()`을 지원하지 않아서 이렇게 요소 자체에 필터를 걸어요. 카드 디자인을 바꾸면 `HOME_CARDS`만 고치면 렌즈도 같이 맞아요. 크기 112×31과 글자색은 디자인 그대로예요. 어디든 길게 누르면 메뉴가 열려요. |
| 메뉴 | Home 필을 0.26초 누르거나 Home에서 아무 곳이나 0.42초 누르면 열려요. 끌어서 고르고 손을 떼면 이동해요. 위 3개 중 하나를 고르면 `SEL[k]` 좌표(Figma 606:8651의 두 번째 프레임)로 바뀌어요: 고른 버블은 커지고 나머지 둘은 작아지면서 고른 쪽 반대로 밀려나요. Goals는 Saved의 좌우 반전, Pieces 선택은 디자인에 없어서 양옆을 바깥으로 밀어요. 메뉴가 열려 있으면 `touchmove`를 막아요(안 막으면 Home에서 끌 때 pointercancel이 나요). 기울여서도 고를 수 있어요. 좌표는 `BASE`/`BIG`/`SMALL`(Figma 값)에 있어요. |
| saved | 1W/1M/1Y/All 모핑(`setRange`), 그래프 문지르기, 카운트업, 카드 광택이 기울기를 따라 움직여요. |
| goals | **BI 외곽은 252×300 고정이고 휠은 액체 높이만 바꿔요**(사용자 요청). 디자인은 Figma 612:274 "Set Goals · glow"예요(다른 세션에서 아티팩트에 직접 반영한 것을 로컬로 가져왔어요). 휠은 3D 드럼이고 1칸은 $300(`STEP`), 범위는 $1.5K~$15K, 5칸($1.5K)마다 라벨이 붙어요. 관성, 스냅, 틱이 있고 5칸마다와 이전 목표를 지날 때 medium 햅틱이 와요. 액체가 글자 뒤로 오면 글자색이 어둡게 바뀌어요. 액체는 기울기와 흔들기에 출렁여요(`G.slosh`). 손을 떼면 `commitGoal()`이 토스트를 띄워요. |
| pieces | 디자인은 Figma 617:12052(Total), 617:12803(Fashion), 617:13004(Tech) "Pieces · Collection v3"예요. 위쪽은 카테고리 카드 3장 캐러셀(Total 32 = `STATE.pieces`, Fashion 26, Tech 18)이에요. 좌우로 밀거나 옆 카드를 탭하면 넘어가고, 넘어가는 동안 세 카드의 색(라임/시안/오렌지 `.pcbg.t0~t2`)이 함께 섞여요. 카드 크기와 비율은 고정이고 기울기에는 이동과 작은 회전만 써요. 숫자 폰트는 Zen Dots(Google), OnulDDot S07(로컬 otf를 숫자만 서브셋한 `fonts/sem-ddot.woff`), Anton(Google)이고, 라벨/Details는 Pretendard 서브셋이에요. 카드 안 위치값은 각 Figma 프레임 기준 그대로예요. 가운데 카드(Total/Fashion/Tech)를 넘기면 Live, November, Earlier가 그 카테고리만 남아요(`inCat`, 항목마다 `f`/`t`/`o`). Earlier의 카테고리별 점과 금액은 목업으로 만든 값이에요. 필터(All/Let go/Holding/Shipping)는 Live와 November를 같이 걸러요. Live에 해당하는 게 없으면(Let go) `.pcempty` 회색 박스를 띄워요. 카드가 하나만 남으면 353px 전체 폭으로 늘어나요(트랙 폭 `trkW`). Live 트랙은 Figma SVG와 같은 모양을 남은 시간으로 다시 그려요. 흔들면 카드가 튀어요(`pcK`). Details는 Home과 같은 liquid glass예요(`liquidGlass(..., 105.729, 29)`, 렌즈 안 카드는 `pcCardSVG`로 다시 그리고 테마 섞임도 따라가요). Details를 누르면 Live로 스크롤해요. 하단 블러 밴드와 Home 필은 Goals와 같은 스타일이고, 밴드 블러는 마스크로 위 0%에서 아래 100%로 자연스럽게 짙어져요. |

## 코드 지도
- `index.html`: 마크업만 있어요(인라인 SVG 필터 포함).
- `css/`: `base` · `intro` · `checkout` · `home` · `menu` · `saved` · `goals` · `pieces`. `<link>` 순서가 캐스케이드 순서라 바꾸지 마세요.
- `js/`: `util` · `haptics` · `sound` · `motion` · `layout` · `nav` · `shapes` · `intro` · `checkout` · `home` · `menu` · `saved` · `goals` · `pieces` · `main`(SHEET CARD TILT, LOOP, BOOT).
- JS는 모듈이 아닌 일반 `<script>`예요. 그래야 `file://`로 열어도 돌아가요. 최상위 `const`/`function`은 파일끼리 공유돼요. 파일이 로드될 때 바로 실행되는 코드는 뒤 파일의 것을 참조할 수 없어요. `main.js`는 항상 마지막이에요.
- `fonts/`: Pieces에서 쓰는 서브셋 woff 3개예요(`css/pieces.css`의 `@font-face`).
- 모든 화면은 393×852 디자인 좌표로 그렸어요. `layout()`이 모바일에서는 폭에 맞춰 `#dev`를 scale해요. 데스크톱에서는 폰 프레임으로 보여요.
- 상단바: 가짜 상태바(9:41, 신호, 와이파이, 배터리)·아일랜드·홈 인디케이터는 `#chrome` 하나뿐이고 데스크톱 프레임에서만 보여요. 화면별로 따로 두지 마세요. 결제 화면에서는 `.dark`(검은 글자), Intro/Home/Goals에서는 `.clear`(배경 없음)로 바뀌어요.
- 모바일 상단: `#safeProbe`로 `env(safe-area-inset-top)`을 읽어 `--safeT`에 넣고, `--crop = 54 - max(safeT, 10)`로 디자인의 54px 상태바 자리를 실제 상태바로 바꿔요. Safari에서는 safeT가 0이고, 홈 화면 앱(black-translucent)에서는 약 59예요. 결제 화면은 흰 배경이라 safeT 높이만큼 검은 띠(`.cksafe`)를 깔아 흰 상태바 글자가 보이게 해요.
- 비율: 고정 화면(Home, Goals)은 더 이상 높이에 맞춰 줄이지 않아요(`--fit`은 항상 1). 대신 `.stagescroll > .stagebox`로 감싸서, 화면이 짧으면 전체 폭 그대로 세로 스크롤돼요. 그래서 모든 화면의 폭이 같아요. **Home도 폭은 100%예요**(사용자 요청: 옆 여백이 다른 화면과 같아야 해요. 줄이기(`--hfit`)는 없앴어요). 화면이 짧으면 카드 크기는 그대로 두고 `layout()`이 제목과 카드를 위로 올려 조금 더 겹쳐서(사용자가 고른 방식) 3장이 다 보이게 해요. 698 높이(Safari)에서 확인했어요.
- 테스트할 때 미리보기가 data: URL이면 `?inset=`이 사라져요. 그럴 땐 `#safeProbe`의 height를 바꾸고 resize 이벤트를 보내세요.
- 포인터 좌표를 디자인 좌표로 바꿀 때는 `local(e, el)`을 쓰세요. transform이 걸려 있어서 clientX를 그대로 쓰면 어긋나요.
- 여백 기준은 Saved Money예요: 좌우 20px, Back 위쪽 26 · 제목 55.5 · 부제 95.5(크롭 후 화면 좌표). Goals와 Pieces도 여기에 맞췄어요. Home 제목은 Back 버튼이 없어서 그대로 둬요.
- 성능: Home 카드 하이라이트(`.sheenL .sheen`)는 SVG가 아닌 HTML 요소이고 transform으로만 움직여요. 블러 필터가 든 SVG를 매 프레임 다시 그리지 않으려는 거예요. Details 렌즈 안의 하이라이트는 고정이에요.
- `.bub`, `#bTitle`, `#bSub`의 줄바꿈은 `<br />`로 써요. 소스 줄바꿈(pre-line)은 포맷터가 합쳐 버려요.
- 금액은 전부 $예요. `money()`(소수 둘째 자리)와 `fmt()`(정수)를 써요. 합계 규칙: 총 $3,990.21 = Aug $1,335.41 + Sep $1,642.30 + Oct $400.10 + Nov $612.40. 목표 $6,000, 이전 목표 $4,500. 숫자를 바꿀 때는 Home, Saved, Goals, Pieces가 서로 맞는지 확인하세요.

## 센서와 햅틱 (중요)
- 기울기: `deviceorientation`의 gamma와 beta를 쓰고, beta 기준점은 천천히 다시 맞춰져요. 감도는 gamma/18, beta/16이에요(사용자 요청으로 올림). 결과는 `M.x`, `M.y`(-1~1, 보간된 값)예요. 센서가 없으면 데스크톱에서는 마우스 위치로 대체해요. 테스트할 때는 `window.__tilt(gamma, beta)`를 쓰면 돼요.
- 흔들기: `devicemotion` 가속도가 14를 넘으면 `semshake` 이벤트가 나가요.
- iOS 권한: `DeviceOrientationEvent.requestPermission()`은 HTTPS와 사용자 탭이 있어야 해요. 두 요청을 `Promise.allSettled`로 동시에 불러야 해요. 하나를 await한 뒤 부르면 탭으로 얻은 권한 맥락이 사라질 수 있어요.
- 햅틱: iOS Safari에는 `navigator.vibrate`가 없어요. 대신 `<input type=checkbox switch>`를 토글하면 진동이 나요(iOS 17.4 이상).
  1. 버튼을 직접 탭할 때: `[data-hap]` 요소마다 투명한 스위치(`.hsw`)를 덮어 둬요(`armTaps()`). 새로 그린 버튼에 `data-hap`을 붙이면 `armTaps(root)`를 다시 불러야 해요. `.tap`에 `isolation:isolate`가 없으면 `.hsw`가 다른 레이어 위로 올라와 터치를 가로채니까 지우지 마세요.
  2. 드래그, 기울기, 시간에 맞춘 진동: 숨긴 `#hapLab`을 `label.click()`으로 눌러요. **Apple이 iOS 26.5에서 이 경로를 막아서 26.5 이상에서는 울리지 않아요**(26.4 이하와 Android는 작동). iOS 27에서 되살아났다는 미확인 보고가 있어요.
  - API는 `Hap.tick / tap / medium / heavy / success / warn`이고, Android에서는 vibrate 패턴으로 바뀌어요.

## 호스팅
- Claude 아티팩트(slug `51fdb111-7b51-4ebb-abfc-ac38f9b02f53`)는 sandbox iframe이라 **모션 센서가 차단돼요.** 터치와 마우스 대체 동작만 확인할 수 있어요.
- 아이폰에서 자이로를 쓰려면 일반 HTTPS 주소가 필요해요. 예: Netlify Drop에 폴더를 끌어다 놓기(`index.html`, `css/`, `js/`, `fonts/`가 모두 필요해요), 또는 공개 GitHub 저장소 + Pages. 홈 화면에 추가하면 전체 화면으로 열려요(meta 설정 있음).
- 실제 아이폰 테스트는 아직 하지 않았어요. 축 방향, 진동 세기, Safari 주소창 높이에 따른 맞춤을 확인해야 해요.

## 테스트 방법 (지금까지 쓴 방식)
- puppeteer-core와 로컬 Chrome으로 393×852 isMobile/hasTouch 환경을 만들고, CDP `Input.dispatchTouchEvent`로 드래그해요. `__tilt()`로 기울기를 넣고 화면별 스크린샷을 비교했어요. 콘솔 에러는 0이었어요.
- 확인한 것: 결제 전체 흐름, 밀어서 결제, 메뉴 길게 누르기/끌기/기울여 고르기, 휠 드래그, Home 기울기 전후 형태 동일.

## 알려진 남은 일과 결정 대기
- Home에도 Home 필을 보이게 할지 사용자 답을 기다리고 있어요(지금은 길게 누르면 메뉴가 열려요).
- Pieces의 Total(32)은 `STATE.pieces`라 Home과 맞아요. Fashion 26 + Tech 18은 디자인 숫자 그대로라 Total과 맞지 않아요.
- 결제 페이지는 Apple 상표를 피하려고 가상 스토어 "Orbit Store"로 그렸어요("Express Pay"). 금액은 $1,999.90으로 통일했어요.
- 결제를 완료해도 Home의 총액은 늘어나지 않아요(`STATE.saved`에 반영 안 함).
