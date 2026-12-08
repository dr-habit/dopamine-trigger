# DOPAMINE TRIGGER（ドーパミントリガー法アプリ）

有料note「ドーパミントリガー法」の購入特典アプリ。ホーム画面の表示名は **TRIGGER**。

- 画面：`index.html`（1ファイル。ビルド不要）
- ホーム画面アプリ化：`manifest.webmanifest`・`sw.js`・`icons/`
- サーバー：Supabase（ログイン・記録の保存・仲間の活動・ランキング）
- ライブラリ：`vendor/supabase-2.119.2.js`（supabase-js を同梱。CDN に頼らない）
- データベース設定：`supabase/schema.sql`
- 公開先：Netlify（このリポジトリをそのまま公開。ビルド不要。ヘッダー設定は `_headers`）

## 仕組み

- ログインはメールに届く6桁コード（パスワードなし）。はじめての人だけ招待コードが必要。
- 記録はまず端末に保存し、0.8秒後にサーバーへ送る。電波がないときは、つながったときに送る。
- 2台で使って同時に変えたときは、両方の記録をまとめる（記録日・タイマーは足し合わせ、計画はあとから送った端末の内容）。
- ほかの人に見えるのは、公開をオンにした人のニックネーム・達成日数・今日の達成の有無・公開した宣言だけ。メモ・ごほうび・習慣の内容・行動時間・メールアドレスは見えない。
- テーマと音の設定は端末ごと。

## 初回の準備（Supabase）

1. SQL Editor に `supabase/schema.sql` を全文貼って Run。
2. 招待コードを登録（例）：`insert into public.invite_codes(code, note) values ('TRIGGER-XXXXXX', 'note特典');`
3. Authentication → Emails → Templates の「Magic Link」と「Confirm signup」の本文を `docs/email-template.html` に置きかえる（`{{ .Token }}` が6桁コード）。
4. Authentication → Sign In / Providers → Email で、Email OTP Length が 6 になっていることを確認。
5. Authentication → URL Configuration の Site URL を公開先の URL にする。
6. 販売前に Authentication → Emails → SMTP Settings でメール送信サービス（Resend など）をつなぐ（標準の送信は1時間あたり数通まで）。

## 著者カード

Dr.ハビットのアカウントでログインしたあと、SQL Editor で：

```sql
update public.profiles set is_author = true, is_public = true, nickname = 'Dr.ハビット'
where id = (select id from auth.users where email = '著者のメールアドレス');
```

## 招待コードを止める・変える

```sql
update public.invite_codes set active = false where code = 'TRIGGER-XXXXXX';
insert into public.invite_codes(code) values ('TRIGGER-YYYYYY');
```
すでに登録した人はそのまま使える（招待コードは新規登録のときだけ確認）。

## まだ入っていないもの

- 毎日の通知（Web Push。サーバー側の送信処理が必要なため次の段階）
- 試作版で使っていた見本データ表示（`tools/prototype-v18.html` に試作版を保管）
