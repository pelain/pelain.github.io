-- ============================================================================
-- DK Factory · 작은 밤 공방 — 비로그인 좋아요 · 댓글 · 대댓글 스키마
-- 대상: Supabase (PostgreSQL 15) / 무료 플랜에서 바로 동작
--
-- 사용 방법
--   1. Supabase Dashboard → 왼쪽 SQL Editor → New query
--   2. 이 파일 전체를 복사해 붙여넣고 Run (또는 Ctrl+Enter)
--   3. "Success. No rows returned" 가 나오면 끝!
--
-- 안전 설계
--   · 비밀번호는 pgcrypto 의 bcrypt(crypt + gen_salt('bf')) 해시로만 저장한다.
--   · comments / post_likes 테이블은 RLS 를 켜고 anon·authenticated 의 직접 접근을
--     모두 회수한다. 비밀번호 해시 컬럼은 공개 뷰(comments_public)에 아예 넣지 않는다.
--   · 쓰기/읽기는 아래 공개 뷰 + RPC 함수로만 가능하다.
--   · 여러 번 실행해도 안전하다(idempotent).
-- ============================================================================

-- 0) 확장: pgcrypto (extensions 스키마 — Supabase 표준 위치)
create extension if not exists pgcrypto with schema extensions;

grant usage on schema public to anon, authenticated;

-- 1) 좋아요 카운트 (게시물 1개당 1행)
create table if not exists public.post_likes (
  post_id text primary key check (char_length(post_id) between 1 and 120),
  like_count integer not null default 0 check (like_count >= 0),
  updated_at timestamptz not null default now()
);

-- 2) 댓글 (parent_id 가 있으면 1단계 대댓글)
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id text not null check (char_length(post_id) between 1 and 120),
  parent_id uuid references public.comments(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  password_hash text not null,
  content text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists comments_post_id_created_at_idx
  on public.comments (post_id, created_at);
create index if not exists comments_parent_id_idx
  on public.comments (parent_id);

-- 3) RLS 켜기 (정책을 따로 만들지 않으므로 테이블 직접 접근은 모두 차단)
alter table public.post_likes enable row level security;
alter table public.comments enable row level security;

-- 4) 공개 뷰 — 비밀번호 해시 컬럼은 포함하지 않는다.
--    뷰는 소유자(postgres) 권한으로 실행되므로 anon 은 뷰를 통해서만
--    안전한 컬럼(id, post_id, parent_id, nickname, content, created_at)을 읽는다.
create or replace view public.comments_public as
  select id, post_id, parent_id, nickname, content, created_at
  from public.comments;

create or replace view public.likes_public as
  select post_id, like_count, updated_at
  from public.post_likes;

-- 5) 권한: anon/authenticated 의 테이블 직접 접근을 모두 회수하고 뷰 SELECT 만 허용
revoke all on public.comments from anon, authenticated;
revoke all on public.post_likes from anon, authenticated;
grant select on public.comments_public to anon, authenticated;
grant select on public.likes_public to anon, authenticated;

-- ============================================================================
-- 6) RPC: 댓글 / 대댓글 추가
--    - 닉네임 1~20자, 비밀번호 4자 이상(72바이트 이하), 내용 1~1000자
--    - 대댓글의 대댓글은 금지 (1단계 답글만)
--    - 반환: 방금 저장된 댓글의 공개 필드(jsonb)
-- ============================================================================
create or replace function public.add_comment(
  p_post_id text,
  p_parent_id uuid,
  p_nickname text,
  p_password text,
  p_content text
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_id uuid;
  v_post text := btrim(coalesce(p_post_id, ''));
  v_nick text := btrim(coalesce(p_nickname, ''));
  v_content text := btrim(coalesce(p_content, ''));
  v_parent uuid;
  v_parent_parent uuid;
begin
  if char_length(v_post) < 1 or char_length(v_post) > 120 then
    raise exception '잘못된 게시물입니다.';
  end if;
  if char_length(v_nick) < 1 or char_length(v_nick) > 20 then
    raise exception '닉네임은 1~20자로 입력해 주세요.';
  end if;
  if p_password is null or char_length(p_password) < 4 then
    raise exception '비밀번호는 4자 이상 입력해 주세요.';
  end if;
  if octet_length(p_password) > 72 then
    raise exception '비밀번호는 72자 이내로 입력해 주세요.';
  end if;
  if char_length(v_content) < 1 or char_length(v_content) > 1000 then
    raise exception '댓글은 1~1000자로 입력해 주세요.';
  end if;

  if p_parent_id is not null then
    select c.parent_id into v_parent_parent
      from public.comments c
     where c.id = p_parent_id and c.post_id = v_post;
    if not found then
      raise exception '답글을 달 댓글을 찾을 수 없습니다.';
    end if;
    if v_parent_parent is not null then
      raise exception '대댓글에는 답글을 더 달 수 없습니다.';
    end if;
    v_parent := p_parent_id;
  end if;

  insert into public.comments (post_id, parent_id, nickname, password_hash, content)
  values (
    v_post,
    v_parent,
    v_nick,
    extensions.crypt(p_password, extensions.gen_salt('bf', 8)),
    v_content
  )
  returning id into v_id;

  return (
    select jsonb_build_object(
      'id', id,
      'post_id', post_id,
      'parent_id', parent_id,
      'nickname', nickname,
      'content', content,
      'created_at', created_at
    )
    from public.comments
    where id = v_id
  );
end;
$$;

-- ============================================================================
-- 7) RPC: 비밀번호 확인 후 댓글/대댓글 삭제
--    - 비밀번호가 다르면 false, 맞으면 삭제 후 true
--    - 부모 댓글을 지우면 달린 대댓글은 ON DELETE CASCADE 로 함께 삭제
-- ============================================================================
create or replace function public.delete_comment_with_password(
  p_comment_id uuid,
  p_password text
) returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
begin
  select c.password_hash into v_hash
    from public.comments c
   where c.id = p_comment_id;
  if not found then
    raise exception '이미 삭제된 댓글입니다.';
  end if;

  if p_password is null or extensions.crypt(p_password, v_hash) <> v_hash then
    return false;
  end if;

  delete from public.comments where id = p_comment_id;
  return true;
end;
$$;

-- ============================================================================
-- 8) RPC: 좋아요 토글 (+1 / -1) — 갱신된 좋아요 수를 반환 (0 미만으로 내려가지 않음)
-- ============================================================================
create or replace function public.toggle_like(
  p_post_id text,
  p_delta integer default 1
) returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_post text := btrim(coalesce(p_post_id, ''));
  v_count integer;
begin
  if char_length(v_post) < 1 or char_length(v_post) > 120 then
    raise exception '잘못된 게시물입니다.';
  end if;
  if p_delta is null or p_delta not in (1, -1) then
    raise exception '잘못된 요청입니다.';
  end if;

  insert into public.post_likes (post_id, like_count, updated_at)
  values (v_post, case when p_delta > 0 then 1 else 0 end, now())
  on conflict (post_id) do update
    set like_count = greatest(0, public.post_likes.like_count + p_delta),
        updated_at = now()
  returning like_count into v_count;

  return v_count;
end;
$$;

-- 9) 함수 실행 권한: anon / authenticated 에게만 허용
revoke all on function public.add_comment(text, uuid, text, text, text) from public;
revoke all on function public.delete_comment_with_password(uuid, text) from public;
revoke all on function public.toggle_like(text, integer) from public;

grant execute on function public.add_comment(text, uuid, text, text, text) to anon, authenticated;
grant execute on function public.delete_comment_with_password(uuid, text) to anon, authenticated;
grant execute on function public.toggle_like(text, integer) to anon, authenticated;

-- 10) PostgREST 스키마 캐시 새로고침 (방금 만든 뷰·함수를 API가 바로 인식)
notify pgrst, 'reload schema';
