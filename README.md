# YangDvu VIP — Locket Gold & Clean Shadowrocket Studio

Thư mục độc lập tổng hợp các kỹ thuật sạch nhất từ các bộ code đã kiểm chứng:
- **Up Gold bằng `@username` / link Locket / UID**: kết hợp phân giải đa tầng từ `locketgold-wt` (cào `locket.cam/<user>` + invite link) và tùy chọn `accounts.txt` Firebase `getUserByUsername` từ `LocketGold-Username`.
- **Tạo Split-DNS `.mobileconfig` riêng**: hỗ trợ Basic (23 domain) và VIP 3-in-1 (53 domain), kèm tùy chọn loại trừ VNeID & Ngân hàng VN học từ bản Cloudflare Zero Trust. Không gắn cứng NextDNS ID của bên thứ ba.
- **Bộ Shadowrocket Module sạch (`modules/`)**:
  - `YangDvu_Locket_Gold.sgmodule`: dùng `locket_camui` tự bật UI/Video 60s/Zoom/Lenses mà không ghi đè `remote_filters`, kết hợp `locket_revenuecat` (`Gold` + `effect_pack_20`) và `locket_badge_local` (100% cục bộ, không gọi Worker ngoài).
  - `YangDvu_Locket_AI.sgmodule`: combo Locket Gold + CamUI v2 + 48 AI Filters/Photobooth/Khung Trend + tự động chuyển hướng `/generateFilteredImage` về AI Engine riêng (`/generateFilteredImage`).
  - `YangDvu_3in1_VIP.sgmodule`: Locket Gold + YouTube No Ads/PiP + Spotify VIP (bản không obfuscate).
  - `YangDvu_Sniffer.sgmodule`: sniffer chỉ đọc tự che token & probe catalog mới.
- **Multi-Provider AI Image Engine (`POST /generateFilteredImage`, `POST /api/ai/edit`, Tab 4 AI Filter Studio)**:
  - Tier 1: Google Gemini multi-key (`GEMINI_API_KEYS` hoặc `GEMINI_API_KEY_1..10`), mặc định `gemini-2.5-flash-image`.
  - Tier 2: OpenAI / ChatGPT multi-key (`OPENAI_API_KEYS` hoặc `OPENAI_API_KEY_1..10`), mặc định `gpt-image-1`.
  - Tier 3: Cloudflare Workers AI `@cf/black-forest-labs/flux-2-klein-4b` (fallback `@cf/black-forest-labs/flux-2-klein-9b`, không cần API key ngoài), lưu ảnh tạm vào KV `AI_CACHE` (`GET /ai-img/<id>`).

## Bảo mật Admin & nạp nhiều API key trên Web / Workers
- Khi đặt mật khẩu `ADMIN_PASSWORD` (`npx wrangler secret put ADMIN_PASSWORD` trên Workers hoặc trong `.env` khi chạy local), toàn bộ bảng điều khiển web (`/`), các API Up Gold / tạo DNS / quản lý Key đều yêu cầu đăng nhập cookie HMAC (`ydv_admin_session`), còn các endpoint cho iPhone khách (`/modules/*`, `/dns/download`, `/generateFilteredImage`, `/ai-img/*`) vẫn chạy bình thường.
- Sau khi đăng nhập Admin, vào **Tab 4: AI Filter Studio** để dán nhiều key Gemini / OpenAI trực tiếp trên Web (lưu vĩnh viễn vào Cloudflare KV `AI_CACHE` hoặc `out/ai-keys.json` khi chạy local), hoặc nạp qua CLI:
```bash
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put GEMINI_API_KEYS
npx wrangler secret put OPENAI_API_KEYS
```

## Chạy an toàn (Node.js Permission Sandbox)
- Chỉ localhost (trên PC): chạy `start-safe.bat` (mở `http://127.0.0.1:8787`).
- Chia sẻ qua Wi-Fi cho iPhone cài thẳng `.mobileconfig` / `.sgmodule`: chạy `start-lan-safe.bat`.
- Build lại nếu sửa TypeScript: `npm install && npm run build`.
