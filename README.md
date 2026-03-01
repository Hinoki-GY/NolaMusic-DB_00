# NolaMusic-DB_00

ニューオーリンズ・ジャズのプレイヤー情報と録音情報を横断検索できるWebアプリです。

## 技術構成

- バックエンド: Django + Django REST Framework
- DB: PostgreSQL（`POSTGRES_DB` 未設定時は開発用に SQLite を利用）
- フロントエンド: React + Vite

## ディレクトリ構成

- `backend/`: APIサーバー
- `frontend/`: SPAフロントエンド

## バックエンド起動

1. Python 3.11+ をインストール
2. 依存関係をインストール

```bash
cd backend
pip install -r requirements.txt
```

3. 環境変数を設定（例）

```bash
set DJANGO_DEBUG=1
set DJANGO_SECRET_KEY=your-secret
set POSTGRES_DB=nola_music_db
set POSTGRES_USER=postgres
set POSTGRES_PASSWORD=postgres
set POSTGRES_HOST=localhost
set POSTGRES_PORT=5432
```

4. マイグレーションと起動

```bash
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```

## フロントエンド起動

1. Node.js 20+ をインストール
2. 依存関係をインストールして起動

```bash
cd frontend
npm install
npm run dev
```

`VITE_API_BASE_URL` を指定しない場合、`http://localhost:8000/api` を参照します。

## 実装済み要件

- 設計書の8テーブルを Django モデルで定義
- 中間テーブルを使った多対多管理
- `on_delete=models.CASCADE` により親削除時の孤児データ防止
- `select_related` / `prefetch_related` による N+1 回避
- `transaction.atomic()` + `bulk_create` によるネスト一括保存
- プレイヤー登録/編集で楽器紐づけを同時保存
- アルバム登録/編集で外部リンクと参加プレイヤー（Role付き）を同時保存
- NULL許容項目（生没年など）の表示で `null` 文字列が出ないように制御
- 一覧/管理画面で `Delete` ボタン + 確認ダイアログを実装
- POST成功時に "Your POST was successful." を3秒表示
- Player / Album の個別詳細画面 (`/players/:id`, `/albums/:id`) を実装

## API（主なエンドポイント）

- `GET/POST /api/players/`
- `GET/POST /api/albums/`
- `GET/POST /api/instruments/`
- `GET/POST /api/classifications/`
- `GET/POST /api/player-albums/`
- `GET/POST /api/player-instruments/`
- `GET/POST /api/player-classifications/`
- `GET/POST /api/album-links/`

### 詳細取得

- `GET /api/players/{id}/`
- `GET /api/albums/{id}/`

### 主な検索パラメータ

- `GET /api/players/?search=&name=&instrument_id=&category_type=&category_value=`
- `GET /api/albums/?search=&recording_year=&label=&player_id=`

### ネスト保存リクエスト例

#### Player 作成（楽器紐づけ同時）

```json
{
	"name_en": "Example Player",
	"birth_year": 1910,
	"player_instruments": [
		{ "instrument": 1 },
		{ "instrument": 2 }
	]
}
```

#### Album 作成（外部リンク + 参加プレイヤー同時）

```json
{
	"title": "Example Session",
	"recording_year": 1954,
	"album_links": [
		{ "label": "YouTube", "url": "https://example.com/video" }
	],
	"player_albums": [
		{ "player": 1, "role": "Leader" },
		{ "player": 2, "role": "Sideman" }
	]
}
```

#### AlbumLink 単体作成（`album_id_fk` 必須）

```json
{
	"label": "Spotify",
	"url": "https://example.com/track",
	"album_id_fk": 1
}
```
