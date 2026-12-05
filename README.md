# YangDvu VIP — Locket Gold & Clean Shadowrocket Studio

Thư mục độc lập tổng hợp các kỹ thuật sạch nhất từ các bộ code đã kiểm chứng:
- **Up Gold bằng `@username` / link Locket / UID**: kết hợp phân giải đa tầng từ `locketgold-wt` (cào `locket.cam/<user>` + invite link) và tùy chọn `accounts.txt` Firebase `getUserByUsername` từ `LocketGold-Username`.
- **Tạo Split-DNS `.mobileconfig` riêng**: hỗ trợ Basic (23 domain) và VIP 3-in-1 (53 domain), kèm tùy chọn loại trừ VNeID & Ngân hàng VN học từ bản Cloudflare Zero Trust. Không gắn cứng NextDNS ID của bên thứ ba.
- **Bộ Shadowrocket Module sạch (`modules/`)**:
  - `YangDvu_Locket_Gold.sgmodule`: dùng `locket_camui` tự bật UI/Video 60s/Zoom/Lenses mà không ghi đè `remote_filters`, kết hợp `locket_revenuecat` (`Gold` + `effect_pack_20`) và `locket_badge_local` (100% cục bộ, không gọi Worker ngoài).
  - `YangDvu_3in1_VIP.sgmodule`: Locket Gold + YouTube No Ads/PiP + Spotify VIP (bản không obfuscate).
  - `YangDvu_Sniffer.sgmodule`: sniffer chỉ đọc tự che token & probe catalog mới.

## Chạy an toàn (Node.js Permission Sandbox)
- Chỉ localhost (trên PC): chạy `start-safe.bat` (mở `http://127.0.0.1:8787`).
- Chia sẻ qua Wi-Fi cho iPhone cài thẳng `.mobileconfig` / `.sgmodule`: chạy `start-lan-safe.bat`.
- Build lại nếu sửa TypeScript: `npm install && npm run build`.
