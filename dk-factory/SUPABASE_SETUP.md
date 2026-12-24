# Supabase 연결 — 2분 초간단 가이드

DK Factory 포털의 **댓글 · 대댓글 · 좋아요**를 모든 방문자가 함께 쓰도록 만드는 방법입니다.
지금은 아무 설정 없이도 **체험 모드**(내 브라우저에만 저장)로 잘 동작하고, 아래 순서대로
`URL`과 `anon key` 두 줄만 채우면 코드 수정 없이 **실제 DB 모드**로 바뀝니다.

무료 플랜으로 충분합니다. (신용카드 등록 없음)

---

## 1단계 · Supabase 가입 (30초)

1. <https://supabase.com> 접속 → **Start your project** 클릭
2. **Continue with GitHub**(또는 Google) 로 로그인

## 2단계 · 프로젝트 만들기 (40초)

1. **New project** 클릭
2. 아래처럼 입력
   - **Project name**: `dk-factory` (아무 이름이나 OK)
   - **Database Password**: 적당히 긴 비밀번호 (나중에 안 쓰니 메모만 해 두세요)
   - **Region**: `Northeast Asia (Seoul)` 추천 (한국 방문자에게 빠름)
3. **Create new project** → 1~2분 기다리면 대시보드가 열립니다

## 3단계 · SQL 스키마 적용 (20초)

1. 왼쪽 메뉴에서 **SQL Editor** 클릭 → **New query**
2. 이 저장소의 [`supabase/schema.sql`](./supabase/schema.sql) 파일 내용을 **전체 복사**해서 붙여넣기
3. 오른쪽 아래 **Run** (또는 `Ctrl + Enter`)
4. `Success. No rows returned` 가 나오면 끝! (테이블 2개 + 공개 뷰 2개 + 함수 3개가 자동 생성됩니다)

> 한 번 더 실행해도 안전합니다. 스키마를 바꿀 때도 다시 붙여넣고 Run 하면 됩니다.

## 4단계 · URL과 anon key 복사 (20초)

1. 왼쪽 아래 **Project Settings (⚙)** → **API**
   (요즘 대시보드는 상단 **Connect** 버튼 → **App Frameworks** 또는 **Data API** 에도 있어요)
2. 두 값을 복사합니다
   - **Project URL** — `https://xxxxxxxxxxxx.supabase.co` 모양
   - **anon public** (또는 `Publishable key`) — `eyJ...` 로 시작하는 긴 문자열

> ⚠️ **`service_role` / `secret` 키는 절대 넣지 마세요.** 그 키는 모든 권한을 가진 비밀 키입니다.
> `anon` / `publishable` 키는 공개되어도 안전하도록 설계된 키입니다.

## 5단계 · 포털에 값 넣기 — 둘 중 하나만 (20초)

### 방법 A · 직접 넣기 (GitHub 웹에서)

1. GitHub 저장소 `pelain/pelain.github.io` → **`dk-factory/js/config.js`** 파일 클릭
2. 오른쪽 위 **연필(Edit)** 아이콘 클릭
3. 두 줄을 아래처럼 채웁니다

   ```js
   window.DKF_CONFIG = {
     SUPABASE_URL: "https://xxxxxxxxxxxx.supabase.co",
     SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIs..."
   };
   ```

4. **Commit changes** → 1~2분 뒤 GitHub Pages에 자동 반영됩니다

### 방법 B · 피클에게 맡기기

`URL`과 `anon key` 두 값을 피클에게 보내 주면 피클이 `js/config.js`에 넣어 커밋·배포까지 해 드립니다.

---

## 잘 됐는지 확인하기

1. 포털의 아무 앱·웹툰·AI 드라마 회차를 엽니다
2. 댓글 영역 위쪽에 **"체험 모드"** 대신 **"Supabase 연결됨"** 이 보이면 성공!
3. 댓글을 하나 남긴 뒤 **시크릿 창(또는 다른 폰)** 으로 같은 페이지를 열어 댓글이 보이는지 확인하세요
4. 좋아요를 누르면 숫자가 늘고, 다시 누르면 줄어듭니다
5. 댓글의 **삭제** → 작성할 때 쓴 비밀번호를 넣으면 삭제됩니다 (틀린 비밀번호는 거부)

---

## 자주 나는 문제

| 증상 | 해결 |
|---|---|
| `Supabase에 SQL 스키마가 아직 적용되지 않았어요` | 3단계 SQL Editor에서 `supabase/schema.sql`을 Run 했는지 확인 |
| `Supabase 설정(URL 또는 anon key)을 확인해 주세요` | `js/config.js`의 URL 끝에 `/`가 없는지, anon key를 통째로 복사했는지 확인 |
| `서버에 연결하지 못했습니다` | 잠시 후 다시 시도. Supabase 프로젝트가 **Paused** 상태면 대시보드에서 **Restore** 클릭 |
| 예전에 쓴 댓글이 안 보여요 | Supabase 무료 프로젝트는 오래 방문이 없으면 일시정지될 수 있어요. 대시보드에서 다시 켜면 데이터는 그대로입니다 |
| 비밀번호를 잊었어요 | 비밀번호 해시만 저장하므로 복구할 수 없습니다(개인정보 보호를 위해 원문을 저장하지 않음). Supabase Table Editor에서 해당 댓글 행을 직접 지우면 됩니다 |

---

## 구조 한눈에 보기

- **테이블**: `post_likes`(게시물별 좋아요 수) · `comments`(댓글, `parent_id`로 1단계 대댓글)
- **공개 뷰**: `comments_public`(비밀번호 해시 제외) · `likes_public`
- **RPC 함수**: `add_comment` · `delete_comment_with_password` · `toggle_like`
- **게시물 ID 예시**: `app:watermarble`, `treasure:02`, `diary:2026-12-20`, `drama:suspicious:01`
- **비밀번호**: `pgcrypto`의 bcrypt 해시(`crypt` + `gen_salt('bf', 8)`)로만 저장, 원문 저장 안 함
- **보안**: RLS 켬 + 테이블 직접 권한 회수, 뷰와 RPC만 공개
