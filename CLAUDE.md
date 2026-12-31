# 學鳩齋：給協助編輯的 Claude 的交接說明

這是許原綸（Kho GuanLun）的個人書齋網站，網址 https://hakkiuchay.space/ （網域在 GoDaddy 購買，DNS 指向 GitHub Pages；根目錄的 CNAME 檔不要刪）。
用 Jekyll 寫，GitHub Pages 以「Deploy from a branch（main）」自動建置；推上 main 約一分鐘後上線。

## 最重要的規矩
- 網站上所有文字都要能在後台改：新增任何顯示文字，都放進 `_data/*.yml`，並同時在兩個後台設定加欄位：`.pages.yml`（Pages CMS，主要使用）與 `admin/config.yml`（Sveltia CMS）。
- 齋主常從後台直接存檔，推送前一定先 `git pull --rebase`；衝突時以後台（遠端）的內容為準。
- 公開信箱只能用 khoguanlun@gmail.com，不要放其他私人信箱。
- 不要索取、保存或寫入任何金鑰（token）。
- 齋主偏好：簡潔、日本傳統色、宋體（Noto Serif TC）、不要置中的大段文字、不要多餘的說明文字與裝飾。改版前先說明方案，取得同意再動手。
- 線上書齋的食物一律**蛋奶素**：不能有酒、肉、海鮮等葷腥，也不能有五辛（蔥、蒜、韭、蕗蕎、興渠）；蛋和奶可以。菜單、茶點、飲料、道具（例：灶腳的罈子、吊架上的乾貨）新增或修改時都要守這條。

## 檔案在哪
- `_data/site.yml`：齋主資料（名字、大頭貼、簡介、信箱、所在、Discord、Signal、著作 books）。
- `_data/home.yml`：首頁《莊子》引文、書齋介紹、介紹下方的畫、輪播秒數。
- `_data/text.yml`：選單、標題、頁尾等網站文字。
- `_data/categories.yml`：分類（academic、study-talks、life）的名稱、索書號字頭、背景圖 cover、cover_caption、bg_whole、bg_gray、bg_fill。
- `_data/photos.yml`：首頁輪播照片與說明。
- `_posts/`：文章（front matter：title、subtitle、author、slug、cat、date、summary、keywords、source、notes、refs）。文章內的圖放 `assets/uploads/posts/<文章>/`，用 `figure.post-fig`。
- `_layouts/default.html`：外框、選單、頁尾、日夜模式、分類背景。`_layouts/post.html`：文章閱讀版（註腳、目錄）。`_layouts/category.html`：分類列表。
- `_includes/home-lower.html`：首頁下半（左：書齋介紹＋畫；右：齋主名片＋著作＋聯絡）。
- `assets/site.css`：全部樣式，依頁面分成 10 段（檔頭有目次）。修改時找到對應段落直接改，不要往檔尾疊加覆寫；顏色一律用 CSS 變數（`--ink`、`--paper`、`--rule`、`--seal` 等）以支援深色模式。
- `console/index.html`：總控台（https://hakkiuchay.space/console/ ）。自成一檔，不經 Jekyll 版型；欄位直接讀 `.pages.yml` 產生，所以在 `.pages.yml` 加欄位就會自動出現在總控台。金鑰由齋主在自己瀏覽器輸入，只存在該裝置。書庫狀態與「立即更新」請求放在私人儲存庫 `Guanlun-bot/hakkiuchay-ops`（`status/<電腦名>.json`、`requests/library.json`），由書庫櫃檯 `系統\bridge.ps1` 每 10 分鐘讀寫。總控台金鑰到期日記在 hakkiuchay-ops 的 `config/console.json`；該儲存庫的 `.github/workflows/check.yml` 每天 08:43 檢查，有狀況開 issue「書庫需要處理」通知齋主。文章草稿用 front matter `published: false`。
- 獺祭魚、禪修室是外部連結（`site.yml` 的 tajiyu_url、chanroom_url）：https://otterslibrary.pages.dev/、https://chanroom.pages.dev/
- `_chanroom/`：禪修室的完整程式（底線開頭，Jekyll 不會把它放上學鳩齋）。正式網址仍是 https://chanroom.pages.dev/ （Cloudflare Pages 專案 chanroom）。改禪修室就改這裡，並把 `_chanroom/sw.js` 的 VERSION 數字加一，否則已安裝的使用者會一直看到舊版快取。改完由齋主在總控台「禪修室」按「發布最新版」，書庫電腦的 bridge.ps1 會下載 `_chanroom/` 用 wrangler 上傳。`config.js` 內是 Supabase 公開金鑰（anon key，本來就會出現在網頁上），可以留在儲存庫。

- 線上書齋有**電腦版和手機版**（2026-12-31 齋主要做手機版，取代 12-23「只做電腦版」的決定；VR 頭盔仍然不做）。同一個網址、同一座宅院，手機和平板會自動換成手機的操作與較輕的畫質：操作在 `vr/_parts/21b-phone.js`，判斷在 `vr/index.html`（`window.__phone`；電腦上加 `?phone=1` 可以試），程式裡一律用 `POCKET` 分開，不要動到電腦版。加新操作時，電腦的按鍵要在手機上也有按鈕或點得到。資料夾與網址仍叫 `vr/`。
- 線上書齋（`vr/`）各處的細節——灶腳與飯廳、教室、電影院、竹簾、傭人作息與人物、對話、宅外的斗安鄉（地形、水、地圖、飛行、傳送門）、洗衣間、門、吃喝、帳房、渡頭站、選單（許總管）、茶點、扮相——都寫在 `vr/_parts/線上書齋說明.md`，改哪裡先讀那一段。
- 斗安鄉的建造計畫（16 步、目前進度、已定的決定、檢查工具與省用量的做法）在 `vr/_parts/斗安鄉路線圖.md`；接手這件事時先讀它。

- `_vrserver/`：線上書齋的多人伺服器（Cloudflare Worker＋Durable Objects，專案名 hakkiuchay-vr），作用同 `server.py`：一房一台、位置與語音經伺服器轉送。放在 khoguanlun@gmail.com 的 Cloudflare 帳號（子網域 hakkiuchay.workers.dev），已連 GitHub：推上 main 後 Cloudflare 自動以 `_vrserver` 為根目錄重新發布。網址 wss://hakkiuchay-vr.hakkiuchay.workers.dev 填在 `vr/config.js` 的 `ws`；`ws` 空白時書齋改用 Supabase。

- `_notify/Code.gs`：新文章電子郵件通知（Google Apps Script，裝在 khoguanlun@gmail.com 的試算表「學鳩齋訂閱名單」裡，部署成網頁應用程式；儲存庫這份是原始碼備份，改了要貼回 Apps Script 並「管理部署作業 › 編輯 › 新版本」）。Apps Script 專案：https://script.google.com/home/projects/1HzQGQWeAU8bg-rsUT-jYxsxuA3JKgvSvLUPFbBKtTUAoSjovOqTjIvj7/edit（瀏覽器若同時登入多個 Google 帳號，khoguanlun 要是第一個登入的，否則授權視窗會開錯帳號）。名單在試算表「訂閱者」分頁，寄送紀錄在「已寄文章」。每天晚上 8～9 點（台北時間）讀一次 `/notify.json`（Jekyll 產生，含最新 20 篇與 `_data/text.yml` 的 `mail_*` 信件文字），有新文章就從齋主 Gmail 寄給已確認的訂閱者；Gmail 每天 100 封額度用完會隔天續寄；第一次執行只記下現有文章。`_config.yml` 的 `notify_url` 填網頁應用程式網址後，每頁頁底才會出現訂閱欄（`_includes/subscribe.html`，頁底右側信封圖示，點開浮出信箱欄，由 `_layouts/default.html` 的 footer 引入），確認與退訂連結導到 `/subscribe/`。網頁呼叫時不設 content-type（純文字），Apps Script 才收得到。

## 線上書齋程式分段與共編
- `vr/vr-house.js` 只是一串 `{% include_relative _parts/… %}`，GitHub Pages 建置時由 Jekyll 依序接成一個檔；程式要改 `vr/_parts/` 裡的分段（一覽在 `vr/_parts/README.md`）。每個分段第一行 `// {% raw %}`、最後一行 `// {% endraw %}` 不能刪。
- 本機預覽：`python3 vr/_parts/serve.py`（根目錄的 `預覽書齋.bat`／`預覽書齋.command` 就是執行它），不用 Jekyll：即時組 `vr-house.js`、用 `_data/vr.yml` 產生 `data.json` 與 `gate.json`（需 PyYAML）、去掉 `index.html` 的 front matter，並開到測試房。只檢查語法：`python3 vr/_parts/build.py` 組出 `_site-vr/vr-house.js`（不進 git）並跑 `node --check`。以前用 file:// 測試頁直接載 `vr/vr-house.js` 的做法，現在要改載組好的檔，或直接用 serve.py。
- 齋主和朋友一起開發線上書齋，流程寫在根目錄 `CONTRIBUTING.md`：朋友在自己的分支改、開 Pull Request 合併進 main；測試時網址加 `?room=TEST-…` 進獨立房間，免得測試動作被線上的人看到。替朋友工作時也照這個流程，不要直接推 main。

## 自動流程
- `.github/workflows/compress-images.yml`：只處理每次新上傳或更動的照片（舊照片不重壓）：HEIC→JPG、副檔名改小寫、不透明的 PNG 照片轉 JPG 並同步改文章／資料裡的連結、大於 500KB 或過大的縮小（`home/`、`covers/` 長邊 2000，其餘文章用 1600，品質 82）；`assets/uploads/home/` 的新照片自動加進首頁輪播。它可能自己多推一個 commit，記得再 pull。
- `.github/workflows/cancel-stuck-pages.yml`：Pages 發布卡住時手動執行。
- `deploy.yml` 目前停用。
- 圖片上傳：Pages CMS 傳大檔（手機照片幾 MB）會失敗，文章裡留下 `blob:` 開頭的暫時連結、圖片顯示不出來。請齋主先用 `/admin/resize.html`（瀏覽器內縮成長邊 1600px 的 JPG）再上傳。看到文章裡有 `blob:` 連結，代表那張圖沒上傳成功，檔案不在 repo 裡，無法替換，只能請齋主重傳。
- 文章裡連續多張各自成段的圖，`_layouts/post.html` 的程式會自動排成兩欄相簿（`.gallery`）。

## 預覽與確認
- `baseurl` 是空字串（自訂網域），連結仍一律用 `relative_url`，以便日後換網址。
- 上線後用 `?v=<commit>` 加在網址後避開快取。
- 圖片版權：只用公有領域或齋主有權使用的圖（例：故宮開放資料、作者過世逾 50 年的作品）。
