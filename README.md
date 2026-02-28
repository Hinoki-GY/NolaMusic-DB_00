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
- アルバム登録/編集で外部リンク入力行を動的追加・削除
- NULL許容項目（生没年など）の表示で `null` 文字列が出ないように制御

## API（主なエンドポイント）

- `GET/POST /api/players/`
- `GET/POST /api/albums/`
- `GET/POST /api/instruments/`
- `GET/POST /api/classifications/`
- `GET/POST /api/player-albums/`
- `GET/POST /api/player-instruments/`
- `GET/POST /api/player-classifications/`
- `GET/POST /api/album-links/`

### 主な検索パラメータ

- `GET /api/players/?name=&instrument_id=&category_type=&category_value=`
- `GET /api/albums/?recording_year=&label=&player_id=`
