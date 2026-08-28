# AI 요청 게시판

부서별 AI 활용 요청을 익명으로 등록하고 조회하는 웹 애플리케이션입니다.

## 주요 기능

- 팀명, 제목, 내용으로 AI 활용 요청 등록
- 최신 등록순 요청 목록 조회
- 리스트·카드 보기 전환과 요청 상세 보기
- Supabase를 이용한 요청 데이터 저장

## 기술 스택

- Next.js 15 / React 19 / TypeScript
- Supabase

## 로컬 실행

1. 의존성을 설치합니다.

   ```bash
   npm install
   ```

2. `.env.example`을 참고해 `.env.local` 파일에 Supabase 환경 변수를 설정합니다.

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
   ```

3. 개발 서버를 시작합니다.

   ```bash
   npm run dev
   ```

브라우저에서 `http://localhost:3000`을 엽니다.

## 데이터베이스

Supabase에 `request_posts` 테이블을 만들고 다음 컬럼을 준비해야 합니다.

- `id` (number)
- `team` (text)
- `title` (text)
- `content` (text)
- `created_at` (timestamp)
