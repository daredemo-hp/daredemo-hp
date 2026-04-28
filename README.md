# ぬくもりWeb 紹介サイト

中小企業・個人事業主向けの **ホームページ制作サービス紹介サイト** です。
Astro 静的サイト + Cloudflare Pages + Pages Functions（Resend経由でメール送信）で構成されています。

## ローカル開発

```bash
cd web-design-service-site
npm install
npm run dev
```

ブラウザで http://localhost:4321 を開くと表示されます。

> ⚠️ お問い合わせフォーム送信 (`/api/contact`) は Cloudflare Pages Functions に依存します。
> ローカルで動作確認する場合は以下のコマンドを使ってください:
>
> ```bash
> npm run build
> npx wrangler pages dev dist
> ```

## ビルド

```bash
npm run build
```

`dist/` に静的ファイルが出力されます。

## Cloudflare Pages へのデプロイ手順

### 1. GitHub リポジトリを準備

```bash
cd web-design-service-site
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/<YOUR_USER>/<REPO>.git
git push -u origin main
```

### 2. Resend (メール送信サービス) のセットアップ

1. https://resend.com にアクセスして無料アカウントを作成
2. 左メニュー「API Keys」→「Create API Key」で API キーを発行（`re_xxxx...`）
3. 送信元ドメインを使う場合、「Domains」からドメインを追加して DNS を設定（任意・推奨）
   - お試しなら `onboarding@resend.dev` を使えば DNS 設定不要

### 3. Cloudflare Pages にデプロイ

1. https://dash.cloudflare.com/ にログイン
2. 左メニュー **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**
3. リポジトリを選択
4. ビルド設定:
   - **Framework preset**: `Astro`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. デプロイを開始すると `xxx.pages.dev` で公開されます

### 4. 環境変数を設定

Cloudflare Pages のプロジェクト → **Settings** → **Environment variables** で以下を **Production / Preview** 両方に追加:

| 変数名 | 値の例 |
|---|---|
| `RESEND_API_KEY` | `re_xxxxxxxxxxxxx`（Resend で発行した API キー） |
| `CONTACT_FROM_EMAIL` | `noreply@yourdomain.com` または `onboarding@resend.dev` |
| `CONTACT_TO_EMAIL` | 受信したいメールアドレス |

設定後、**再デプロイ** すれば反映されます。

### 5. 動作確認

公開された `xxx.pages.dev` を開いて、お問い合わせフォームから送信 → 受信ボックスに届けば成功。

## カスタマイズ箇所

| ファイル | 内容 |
|---|---|
| `src/layouts/Base.astro` | サイト名・ナビゲーション・ロゴ |
| `src/components/Hero.astro` | ファーストビューのキャッチコピー |
| `src/components/Pricing.astro` | 料金プラン |
| `src/components/Faq.astro` | よくある質問 |
| `src/components/Footer.astro` | 屋号・会社情報 |
| `src/pages/privacy.astro` | プライバシーポリシー |
| `src/styles/global.css` | カラー・フォント |
| `astro.config.mjs` | `site` を本番URLに書き換え（OGP用） |

## 構成

```
web-design-service-site/
├── astro.config.mjs
├── package.json
├── public/
│   └── favicon.svg
├── functions/
│   └── api/
│       └── contact.ts        # Cloudflare Pages Functions
└── src/
    ├── layouts/Base.astro
    ├── components/           # Hero / Problems / Services / Pricing / Flow / Faq / ContactForm / Footer
    ├── pages/                # index / thanks / privacy
    └── styles/global.css
```
