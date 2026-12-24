# 🌐 DK Factory · 작은 밤 공방 — 공개 웹 포털

1인 인디 앱 개발자 **공방소장(DK Factory)** 의 앱 4종, 웹툰 「한국 보물 찾기」·「일상과 일기」,
AI 드라마 웹툰을 한곳에 모은 정적 웹사이트입니다.

- **배포 주소**: <https://pelain.github.io/dk-factory/>
- **저장 위치**: <https://github.com/pelain/pelain.github.io> 저장소의 `dk-factory/` 폴더 (GitHub Pages `main` / 루트에서 서빙)
- 빌드 도구 없음 — 순수 **HTML / CSS / JS**. 파일만 열어도 미리보기 됩니다.

> 📌 Pickle GitHub 앱 권한으로는 새 저장소를 만들 수 없어(`createRepository` 불가) 이미 Pages가 켜져 있는
> `pelain/pelain.github.io` 저장소의 `dk-factory/` 폴더에 올렸습니다. 그래서 공개 주소는 별도 저장소
> `pelain/dk-factory`를 만들었을 때와 **똑같이** `https://pelain.github.io/dk-factory/` 입니다.
> 나중에 별도 저장소로 분리하고 싶으면 `pelain/dk-factory`를 만든 뒤 이 폴더 내용을 그 저장소 루트에 올리고
> Pages(`main` / `/`)를 켜면 같은 주소로 그대로 서빙됩니다.

---

## 페이지 구성

| 경로 | 내용 |
|---|---|
| `#/` | 홈 — 히어로, 대표 앱 4종, 최신 웹툰, AI 드라마, 채널 링크 |
| `#/apps` · `#/apps/<key>` | 앱 소개 4종 + 앱별 상세(설명·주요 기능·스토어 링크·좋아요·댓글) |
| `#/webtoon/treasures` | 「한국 보물 찾기」 전체 214화(02~215화) 목차 · 검색 · 국보/보물 필터 |
| `#/webtoon/treasures/<번호>` | 회차 뷰어(세로 스크롤) · 공개 회차 8편(02·16·100·189·200·213·214·215화) |
| `#/webtoon/diary` | 「일상과 일기」 6편 목차 (전편 공개) |
| `#/webtoon/diary/<날짜>` | 일기 회차 뷰어 |
| `#/drama` | AI 드라마 웹툰 2작품 14화 목차 |
| `#/drama/<작품>/<화>` | AI 드라마 회차 뷰어 |

- 모바일 우선 반응형, **다크/라이트 모드 토글**(오른쪽 위 🌙, 선택은 브라우저에 저장)
- 모든 콘텐츠(앱 4종 · 웹툰 각 회차 · AI 드라마 각 회차)마다 독립 `post_id`로
  **좋아요 토글 · 댓글 · 대댓글(1단계) · 비밀번호 확인 후 삭제** 동작

---

## 폴더 구조

```text
.
├── index.html                  # 셸(헤더·푸터·하단 탭) + 스크립트 로드
├── css/style.css               # 전체 스타일 (라이트/다크 테마 변수)
├── js/
│   ├── config.js               # ★ Supabase URL / anon key 입력칸 (비면 체험 모드)
│   ├── comments.js             # 좋아요·댓글·대댓글·삭제 (체험 모드 ↔ Supabase 자동 전환)
│   └── app.js                  # 해시 라우터, 앱 소개 데이터, 뷰어 렌더링
├── data/
│   ├── catalog.json            # 웹툰·드라마 전체 목차/검색 JSON (214화 + 일기 6편 + 드라마 14화)
│   └── catalog.js              # 위 JSON과 같은 내용(file:// 로 바로 열기용)
├── assets/
│   ├── apps/                   # 앱 아이콘 4종
│   ├── webtoons/korea_treasures/<번호>/part1~3.jpg
│   ├── webtoons/diary/<날짜>/part1~3.jpg
│   └── ai_drama/<작품>/         # 회차 이미지 + 캐릭터 소개(intro.jpg)
├── supabase/schema.sql         # SQL Editor에 한 번 붙여넣기 → 테이블·뷰·RPC·권한 완성
├── SUPABASE_SETUP.md           # 2분 초간단 Supabase 연결 가이드
└── README.md
```

---

## 로컬에서 미리보기·수정하기

**방법 1 — 파일을 그냥 연다**

`index.html` 을 더블클릭하면 바로 열립니다. (`data/catalog.js` 로 목차를 읽어 `file://` 에서도 동작)

**방법 2 — 간단한 서버로 연다**

```bash
cd dk-factory
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

수정 후 GitHub에 커밋·푸시하면 GitHub Pages가 1~2분 안에 자동 반영합니다.

---

## 이미지 추가하는 법 (공개 회차 늘리기)

「한국 보물 찾기」는 지금 8편(02·16·100·189·200·213·214·215화)만 이미지가 있고
나머지는 "공개 준비 중"으로 표시됩니다. **목차는 이미 214화 전체가 들어 있습니다.**

이미지를 추가하려면:

1. `assets/webtoons/korea_treasures/<회차번호 2자리>/` 폴더를 만듭니다. (예: `03`)
2. 그 안에 회차 이미지를 `part1.jpg`, `part2.jpg`, `part3.jpg` 이름으로 넣습니다.
   (가로 최대 900px · JPEG 품질 80 전후 권장 — 한 회차 약 0.8~1.5MB)
3. 커밋·푸시하면 끝. 뷰어가 첫 이미지를 자동으로 확인해 **그 회차가 바로 열립니다.**

> `data/catalog.json`의 `available` 값을 `true`로 바꾸고 `images` 경로를 채우면
> 목차 카드에도 대표 이미지와 "공개" 배지가 표시됩니다.

---

## 댓글·좋아요 (Supabase)

- 지금 설정 없이도 **체험 모드**(localStorage, 내 브라우저에만 저장)로 동작합니다.
- 모든 방문자와 공유하려면 [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md) 를 따라
  `js/config.js` 의 두 값만 채우면 됩니다.
- SQL 스키마: [`supabase/schema.sql`](./supabase/schema.sql)

---

## 배포 정보

- GitHub Pages — `pelain/pelain.github.io` 의 `main` 브랜치 루트(`/`)에서 서빙 (`dk-factory/` 하위 경로)
- 워크플로 파일 없음 (빌드 불필요)
- 모든 앱 소개 문구는 각 앱의 공개 스토어 설명을 바탕으로 정리했습니다.
