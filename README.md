# 報告書作成ツール (report-builder)

画像をA4縦・2×3段のレイアウトに整理して点検報告書を作成するWebアプリです。

**公開URL: https://yusuke-arai-succeed.github.io/report-builder/**

## 主な機能

- 画像プールからのドラッグ＆ドロップ配置・並び替え(全体表示画面でも操作可能)
- 満杯のページへドロップした場合、挿入位置から後続の写真を自動でずらし、あふれた分は次ページへ送る
- 画像への丸・四角の注釈描画
- 各写真への通し番号自動表示・コメント入力
- ページ単位の表示と、全ページを俯瞰する全体表示の切り替え
- 案件名・報告書タイトルの入力
- PDF出力
- ブラウザへの自動保存、および名前を付けた案件の保存・呼び出し

## 開発

```bash
npm install
npm run dev      # ローカル開発サーバー
npm run build    # 本番ビルド (dist/)
```

`main` ブランチへの push で GitHub Actions が自動的に GitHub Pages へデプロイします(`.github/workflows/deploy.yml`)。

`demo-images/` には動作確認用のサンプル画像が入っています。
