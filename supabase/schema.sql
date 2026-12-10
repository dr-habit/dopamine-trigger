-- =====================================================================
-- DOPAMINE TRIGGER（ドーパミントリガー法アプリ）データベース設定
-- Supabase の SQL Editor に全文を貼って「Run」で実行してください。
-- 何度実行しても同じ状態になるように書いてあります。
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. 招待コード（noteの購入者だけが新規登録できるようにする）
-- ---------------------------------------------------------------------
create table if not exists public.invite_codes (
  code       text primary key,
  active     boolean not null default true,
  note       text,
  used_count integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.invite_codes enable row level security;
-- ポリシーなし＝アプリからは直接読めない（下の関数経由でだけ確認できる）

-- ---------------------------------------------------------------------
-- 2. プロフィール（ニックネーム・公開設定・宣言）
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  nickname    text not null default 'なかま' check (char_length(nickname) between 1 and 10),
  is_public   boolean not null default false,   -- 記録の公開（初期オフ）
  decl        text not null default '' check (char_length(decl) <= 30),
  decl_public boolean not null default false,
  cheer_recv  boolean not null default true,
  is_author   boolean not null default false,   -- 著者カード（Dr.ハビット）
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "own profile read"   on public.profiles;
drop policy if exists "own profile update" on public.profiles;
create policy "own profile read"   on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- 著者フラグは本人が変えられないようにする
revoke update on public.profiles from authenticated;
-- 読み取り権限は明示的に付ける（行は上のポリシーで本人分だけに絞られる）
grant  select on public.profiles to authenticated;
grant  update (nickname, is_public, decl, decl_public, cheer_recv, updated_at) on public.profiles to authenticated;

-- ---------------------------------------------------------------------
-- 3. アプリの記録データ（本人だけが読み書きできる）
--    習慣・記録・メモ・タイマー・ごほうびなどをまとめて保存
-- ---------------------------------------------------------------------
create table if not exists public.user_state (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null,
  rev        bigint not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.user_state enable row level security;
drop policy if exists "own state read" on public.user_state;
create policy "own state read" on public.user_state for select to authenticated using (user_id = (select auth.uid()));
-- 書き込みは save_state 関数経由のみ（同時編集の上書きを防ぐ）

grant select on public.user_state to authenticated;

-- ---------------------------------------------------------------------
-- 4. 達成した日（ランキング・仲間の活動用。日付だけで中身は含まない）
-- ---------------------------------------------------------------------
create table if not exists public.done_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null,
  primary key (user_id, day)
);
alter table public.done_days enable row level security;
drop policy if exists "own days read" on public.done_days;
create policy "own days read" on public.done_days for select to authenticated using (user_id = (select auth.uid()));
-- 書き込みは sync_done_days 関数経由のみ

-- ---------------------------------------------------------------------
-- 5. 応援（1人に1日1回。誰が誰を応援したかは本人以外に見えない）
-- ---------------------------------------------------------------------
create table if not exists public.cheers (
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user   uuid not null references auth.users(id) on delete cascade,
  day       date not null,
  created_at timestamptz not null default now(),
  primary key (from_user, to_user, day),
  check (from_user <> to_user)
);
alter table public.cheers enable row level security;
-- ポリシーなし＝関数経由のみ

-- ---------------------------------------------------------------------
-- 6. Dr.ハビットの「今日のひとこと」（著者がその日だけ書き換える）
--    書かれていない日は、アプリに入っている日替わりの文言が出ます。
--    読み書きは下の関数からだけ（テーブルを直接は触れない）
-- ---------------------------------------------------------------------
create table if not exists public.author_notes (
  day        date primary key,
  body       text not null check (char_length(body) between 1 and 120),
  updated_at timestamptz not null default now()
);
alter table public.author_notes enable row level security;

-- =====================================================================
-- 関数
-- =====================================================================

-- 日本時間の「今日」
create or replace function public.jst_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Tokyo')::date
$$;

-- 招待コードの確認（ログイン前でも使える）
create or replace function public.check_invite(p_code text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.invite_codes where code = upper(trim(p_code)) and active)
$$;

-- 新規登録時：招待コードが正しくなければ登録させない（登録前にチェック）
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_code text := upper(trim(coalesce(new.raw_user_meta_data->>'invite', '')));
begin
  if not exists (select 1 from public.invite_codes where code = v_code and active) then
    raise exception 'INVALID_INVITE';
  end if;
  update public.invite_codes set used_count = used_count + 1 where code = v_code;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created before insert on auth.users
  for each row execute function public.handle_new_user();

-- 登録が確定したらプロフィールを作る
create or replace function public.handle_new_user_after() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created_after on auth.users;
create trigger on_auth_user_created_after after insert on auth.users
  for each row execute function public.handle_new_user_after();

-- 記録データの保存（rev が一致したときだけ上書き。ずれていたら null を返し、アプリ側で統合して再送）
create or replace function public.save_state(p_data jsonb, p_base_rev bigint) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_rev bigint;
begin
  if v_uid is null then raise exception 'NOT_SIGNED_IN'; end if;
  if octet_length(p_data::text) > 2000000 then raise exception 'TOO_LARGE'; end if;
  if p_base_rev = 0 then
    insert into public.user_state (user_id, data) values (v_uid, p_data)
      on conflict (user_id) do nothing returning rev into v_rev;
  else
    update public.user_state set data = p_data, rev = rev + 1, updated_at = now()
      where user_id = v_uid and rev = p_base_rev returning rev into v_rev;
  end if;
  return v_rev;  -- null なら競合
end $$;

-- 達成日の同期（アプリが持っている日付一覧で置きかえる。未来・古すぎる日付は無視）
create or replace function public.sync_done_days(p_days date[]) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'NOT_SIGNED_IN'; end if;
  delete from public.done_days d where d.user_id = v_uid and not (d.day = any(p_days));
  insert into public.done_days (user_id, day)
    select v_uid, x from unnest(p_days) x
    where x between date '2025-01-01' and public.jst_today() + 1
    on conflict do nothing;
end $$;

-- 参加人数
create or replace function public.member_count() returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.profiles where not is_author
$$;

-- ランキング（公開している人だけ。著者は含めない）
-- p_month が null なら累計、日付なら その月
create or replace function public.get_ranking(p_month date) returns table (
  nickname text, month_days integer, total_days integer, is_me boolean)
language sql stable security definer set search_path = '' as $$
  select p.nickname,
         (select count(*)::int from public.done_days d where d.user_id = p.id
            and p_month is not null and date_trunc('month', d.day) = date_trunc('month', p_month)),
         (select count(*)::int from public.done_days d where d.user_id = p.id),
         p.id = auth.uid()
  from public.profiles p
  where p.is_public and not p.is_author and auth.uid() is not null
  order by 2 desc, 3 desc
  limit 100
$$;

-- 仲間の活動（その日に達成した、公開している人）
create or replace function public.get_feed(p_day date) returns table (
  user_id uuid, nickname text, decl text, is_author boolean, cheered boolean, can_cheer boolean, is_me boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.nickname,
         case when p.decl_public then p.decl else '' end,
         p.is_author,
         exists (select 1 from public.cheers c where c.from_user = auth.uid() and c.to_user = p.id and c.day = p_day),
         p.cheer_recv and p.id <> auth.uid(),
         p.id = auth.uid()
  from public.profiles p
  join public.done_days d on d.user_id = p.id and d.day = p_day
  where p.is_public and auth.uid() is not null
  order by p.is_author desc, p.id = auth.uid() desc, p.updated_at desc
  limit 100
$$;

-- 応援する／取り消す（相手が公開中・応援受け取りオン・その日に達成している場合だけ）
create or replace function public.toggle_cheer(p_to uuid, p_day date) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'NOT_SIGNED_IN'; end if;
  if p_day not between public.jst_today() - 1 and public.jst_today() + 1 then raise exception 'BAD_DAY'; end if;
  if exists (select 1 from public.cheers where from_user = v_uid and to_user = p_to and day = p_day) then
    delete from public.cheers where from_user = v_uid and to_user = p_to and day = p_day;
    return false;
  end if;
  if not exists (select 1 from public.profiles p join public.done_days d on d.user_id = p.id and d.day = p_day
                 where p.id = p_to and p.is_public and p.cheer_recv) then
    raise exception 'CANNOT_CHEER';
  end if;
  insert into public.cheers (from_user, to_user, day) values (v_uid, p_to, p_day);
  return true;
end $$;

-- 自分が受け取った応援の数（本人にだけ見える）
create or replace function public.my_cheers(p_day date) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.cheers where to_user = auth.uid() and day = p_day
$$;

-- 退会（アカウントと全データを削除）
create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'NOT_SIGNED_IN'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- 今日のひとこと（著者が書いたもの。なければ null）
create or replace function public.get_author_note() returns text
language sql stable security definer set search_path = '' as $$
  select body from public.author_notes where day = public.jst_today()
$$;

-- 今日のひとことを書く（著者だけ）。空欄なら削除して自動の文言に戻す
create or replace function public.set_author_note(p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare v text := trim(coalesce(p_body, ''));
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and is_author) then
    raise exception 'NOT_AUTHOR';
  end if;
  if v = '' then
    delete from public.author_notes where day = public.jst_today();
  else
    insert into public.author_notes(day, body) values (public.jst_today(), left(v, 120))
    on conflict (day) do update set body = excluded.body, updated_at = now();
  end if;
end $$;

-- 実行権限：ログイン前に使えるのは招待コードの確認だけ
revoke execute on all functions in schema public from public, anon;
grant execute on function public.check_invite(text) to anon, authenticated;
grant execute on function public.jst_today(), public.save_state(jsonb, bigint), public.sync_done_days(date[]),
  public.member_count(), public.get_ranking(date), public.get_feed(date), public.toggle_cheer(uuid, date),
  public.my_cheers(date), public.delete_me(), public.get_author_note(), public.set_author_note(text) to authenticated;
