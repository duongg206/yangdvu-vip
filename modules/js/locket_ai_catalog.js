// ============================================================
// YangDvu VIP · Locket AI Catalog + CamUI v2 (Unified)
// Endpoint : firebaseremoteconfig.googleapis.com (http-response)
// Gộp duy nhất 1 script trên firebase:fetch để tránh xung đột Shadowrocket.
// Nạp 48 AI Filters + Photobooth + Khung Trend + mở toàn bộ cờ CamUI v2.
// ============================================================

var SCAN_ONLY = false;
var NOTIFY = true;
var BUMP_DUR = 60;
var FORCE_EXPERIMENTS = true;
var MAX_LIST = 8;

var AI_CATALOG_DATA = {"allows_custom_filters":true,"show_filter_button":true,"sheet_enabled":true,"open_sheet_immediately":true,"sheet_filters":[{"id":"group_hot_ai_3d","title":{"en":"AI 3D Hot 🔥"},"filter_ids":["fireworks","harry_potter","minecraft","fire_flame","giant_spider","ocean_underwater","ufo_alien","sweat_hearts","volcano_lava","rain_storm","fortnite_llama","watercolor_art","golden_hour"]},{"id":"group_photobooth","title":{"en":"Khung & Photobooth 📸"},"filter_ids":["frame_berry_days","frame_happy_snap","frame_sky_diary","photobooth_4cut","photobooth_cute","pb_holo_4cut","pb_scrapbook_ripped_4cut","pb_ripped_paper_4cut","pb_denim_ripped_2x2"]},{"id":"group_frames","title":{"en":"Khung Viền & Hot Trend 🖼️"},"filter_ids":["frame_classic_pb","sticker_binh_luan_minh_tue","cmt_locket","khung_hello_kitty_pastel_ngot_ngao","khung_hello_kitty_hong_pastel","khung_pastel_vien_ren","khung_hoa_pastel_vien_xanh_xinh","khung_spiderred","khung_khong_gian_xanh_pastel","khung_ngoi_sao_hong_pastel","khung_pastel_so_hai_cau","khung_shin_chan","khung_anh_hellokitty_v_sao","khung_xanh_tay_sao_vang","sinh_nhat_hello_kitty","pb_single_y2k_silver_holo","pb_single_denim_ripped","pb_single_film_nostalgia"]},{"id":"group_mischief","title":{"en":"Hài hước"},"filter_ids":["okay_wig","influencer","looks_maxxing","toothless","bye_brows","spooky_ghost","cute_zombie"]},{"id":"group_appearance","title":{"en":"Ngoại hình"},"filter_ids":["bowling_ball","blonde_bleached","beard","bob_cut","buns","tatted","mohawk","braces","bye_brows","rose_flower","jungle_leaf"]},{"id":"group_event","title":{"en":"Sự kiện"},"filter_ids":["locket","slimed","princess","disco_lights","cash_money","happy_birthday"]},{"id":"group_cute","title":{"en":"Dễ thương"},"filter_ids":["cutesy","sticker_face","flower_crown","love_bug"]},{"id":"group_costume","title":{"en":"Trang phục"},"filter_ids":["wedding","cowboy_cowgirl","giraffe","clown","shrek_ogre","superhero_cape","pirate_hat"]},{"id":"group_holiday","title":{"en":"Ngày lễ"},"filter_ids":["easter_bunney_cutout","easter_chick_cutout","bearded","leprechaun","lucky_face","sweet_hearts","elf_cutout","santa_cutout","frosty"]}],"filter_groups":[{"id":"group_hot_ai_3d","title":{"en":"AI 3D Hot 🔥"},"filter_ids":["fireworks","harry_potter","minecraft","fire_flame","giant_spider","ocean_underwater","ufo_alien","sweat_hearts","volcano_lava","rain_storm","fortnite_llama","watercolor_art","golden_hour"]},{"id":"group_photobooth","title":{"en":"Khung & Photobooth 📸"},"filter_ids":["frame_berry_days","frame_happy_snap","frame_sky_diary","photobooth_4cut","photobooth_cute","pb_holo_4cut","pb_scrapbook_ripped_4cut","pb_ripped_paper_4cut","pb_denim_ripped_2x2"]},{"id":"group_frames","title":{"en":"Khung Viền & Hot Trend 🖼️"},"filter_ids":["frame_classic_pb","sticker_binh_luan_minh_tue","cmt_locket","khung_hello_kitty_pastel_ngot_ngao","khung_hello_kitty_hong_pastel","khung_pastel_vien_ren","khung_hoa_pastel_vien_xanh_xinh","khung_spiderred","khung_khong_gian_xanh_pastel","khung_ngoi_sao_hong_pastel","khung_pastel_so_hai_cau","khung_shin_chan","khung_anh_hellokitty_v_sao","khung_xanh_tay_sao_vang","sinh_nhat_hello_kitty","pb_single_y2k_silver_holo","pb_single_denim_ripped","pb_single_film_nostalgia"]},{"id":"group_mischief","title":{"en":"Hài hước"},"filter_ids":["okay_wig","influencer","looks_maxxing","toothless","bye_brows","spooky_ghost","cute_zombie"]},{"id":"group_appearance","title":{"en":"Ngoại hình"},"filter_ids":["bowling_ball","blonde_bleached","beard","bob_cut","buns","tatted","mohawk","braces","bye_brows","rose_flower","jungle_leaf"]},{"id":"group_event","title":{"en":"Sự kiện"},"filter_ids":["locket","slimed","princess","disco_lights","cash_money","happy_birthday"]},{"id":"group_cute","title":{"en":"Dễ thương"},"filter_ids":["cutesy","sticker_face","flower_crown","love_bug"]},{"id":"group_costume","title":{"en":"Trang phục"},"filter_ids":["wedding","cowboy_cowgirl","giraffe","clown","shrek_ogre","superhero_cape","pirate_hat"]},{"id":"group_holiday","title":{"en":"Ngày lễ"},"filter_ids":["easter_bunney_cutout","easter_chick_cutout","bearded","leprechaun","lucky_face","sweet_hearts","elf_cutout","santa_cutout","frosty"]}],"picker_filters":["okay_wig","influencer","looks_maxxing","toothless","bye_brows","bowling_ball","blonde_bleached","beard","bob_cut","buns","tatted","mohawk","braces","slimed","princess","disco_lights","cash_money","happy_birthday","cutesy","sticker_face","flower_crown","love_bug","wedding","cowboy_cowgirl","giraffe","clown","easter_bunney_cutout","easter_chick_cutout","bearded","leprechaun","lucky_face","sweet_hearts","elf_cutout","santa_cutout","frosty","frame_berry_days","frame_happy_snap","frame_sky_diary","photobooth_4cut","photobooth_cute","pb_holo_4cut","pb_scrapbook_ripped_4cut","pb_ripped_paper_4cut","pb_denim_ripped_2x2","frame_classic_pb","sticker_binh_luan_minh_tue","cmt_locket","khung_hello_kitty_pastel_ngot_ngao","khung_hello_kitty_hong_pastel","khung_pastel_vien_ren","khung_hoa_pastel_vien_xanh_xinh","khung_spiderred","khung_khong_gian_xanh_pastel","khung_ngoi_sao_hong_pastel","khung_pastel_so_hai_cau","khung_shin_chan","khung_anh_hellokitty_v_sao","khung_xanh_tay_sao_vang","sinh_nhat_hello_kitty","pb_single_y2k_silver_holo","pb_single_denim_ripped","pb_single_film_nostalgia","locket","fireworks","harry_potter","minecraft","fire_flame","giant_spider","ocean_underwater","ufo_alien","sweat_hearts","rose_flower","shrek_ogre","superhero_cape","spooky_ghost","pirate_hat","volcano_lava","rain_storm","fortnite_llama","watercolor_art","golden_hour","jungle_leaf","cute_zombie"],"remote_filters":[{"uid":"rose_flower","id":"rose_flower","name":"Ngậm Hoa Hồng","prompt":"Show the person in the photo with the exact same pose and background, but have them with a single rose in their mouth. If no person is present in the input, do not add anything to the output.","productUrl":null,"colors":["#E11D48","#FB7185"],"captureButtonColors":["#E11D48","#FB7185"],"icon":{"url":"https://cdn.upanhlaylink.com/i/BK4BNlDb.png","iconUrl":"https://cdn.upanhlaylink.com/i/BK4BNlDb.png","remoteImage":"https://cdn.upanhlaylink.com/i/BK4BNlDb.png","sfSymbol":"camera.macro","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/BK4BNlDb.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/BK4BNlDb.png","imageUrl":"https://cdn.upanhlaylink.com/i/BK4BNlDb.png","iconUrl":"https://cdn.upanhlaylink.com/i/BK4BNlDb.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"shrek_ogre","id":"shrek_ogre","name":"Tai Ogre Shrek","prompt":"Show the person in the photo with the exact same pose and background, but transform them into Shrek with rounded ears, and rustic clothing while preserving the pose. Keep their hairstyle, but make it look natural in the Shrek style.","productUrl":null,"colors":["#84CC16","#65A30D"],"captureButtonColors":["#84CC16","#65A30D"],"icon":{"url":"https://cdn.upanhlaylink.com/i/A7XjgjXm.png","iconUrl":"https://cdn.upanhlaylink.com/i/A7XjgjXm.png","remoteImage":"https://cdn.upanhlaylink.com/i/A7XjgjXm.png","sfSymbol":"ear","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/A7XjgjXm.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/A7XjgjXm.png","imageUrl":"https://cdn.upanhlaylink.com/i/A7XjgjXm.png","iconUrl":"https://cdn.upanhlaylink.com/i/A7XjgjXm.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"superhero_cape","id":"superhero_cape","name":"Siêu Anh Hùng","prompt":"Show the person in the photo with the exact same pose and background, but suit them up like a superhero in a blue and red outfit with a flowing cape while keeping their pose and framing identical.","productUrl":null,"colors":["#DC2626","#FBBF24"],"captureButtonColors":["#DC2626","#FBBF24"],"icon":{"url":"https://cdn.upanhlaylink.com/i/RAOMbtpc.png","iconUrl":"https://cdn.upanhlaylink.com/i/RAOMbtpc.png","remoteImage":"https://cdn.upanhlaylink.com/i/RAOMbtpc.png","sfSymbol":"shield.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/RAOMbtpc.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/RAOMbtpc.png","imageUrl":"https://cdn.upanhlaylink.com/i/RAOMbtpc.png","iconUrl":"https://cdn.upanhlaylink.com/i/RAOMbtpc.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"spooky_ghost","id":"spooky_ghost","name":"Bóng Ma Nhỏ","prompt":"Show the person in the photo with the exact same pose, expression, and background, but subtly insert a realistic-looking ghost somewhere in the background. If no person is present, do not add any people to the output.","productUrl":null,"colors":["#38BDF8","#818CF8"],"captureButtonColors":["#38BDF8","#818CF8"],"icon":{"url":"https://cdn.upanhlaylink.com/i/v6H7SoQw.png","iconUrl":"https://cdn.upanhlaylink.com/i/v6H7SoQw.png","remoteImage":"https://cdn.upanhlaylink.com/i/v6H7SoQw.png","sfSymbol":"moon.stars.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/v6H7SoQw.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/v6H7SoQw.png","imageUrl":"https://cdn.upanhlaylink.com/i/v6H7SoQw.png","iconUrl":"https://cdn.upanhlaylink.com/i/v6H7SoQw.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"pirate_hat","id":"pirate_hat","name":"Mũ Cướp Biển","prompt":"Show the person in the photo with the exact same pose and background, but dress them like a pirate from Pirates of the Caribbean while keeping their pose and facial expression identical.","productUrl":null,"colors":["#0F172A","#E2E8F0"],"captureButtonColors":["#0F172A","#E2E8F0"],"icon":{"url":"https://cdn.upanhlaylink.com/i/DgoIoU3M.png","iconUrl":"https://cdn.upanhlaylink.com/i/DgoIoU3M.png","remoteImage":"https://cdn.upanhlaylink.com/i/DgoIoU3M.png","sfSymbol":"flag.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/DgoIoU3M.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/DgoIoU3M.png","imageUrl":"https://cdn.upanhlaylink.com/i/DgoIoU3M.png","iconUrl":"https://cdn.upanhlaylink.com/i/DgoIoU3M.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"volcano_lava","id":"volcano_lava","name":"Núi Lửa Dung Nham","prompt":"Show the person in the photo with the exact same pose, background, and facial expression, but replace the ground with molten lava, glowing magma cracks, and volcanic sparks while keeping them rooted to the spot. If no face is present, do not show any people in the output, only ever show people who were in the original input image.","productUrl":null,"colors":["#EA580C","#EF4444"],"captureButtonColors":["#EA580C","#EF4444"],"icon":{"url":"https://cdn.upanhlaylink.com/i/q4nXD6Jo.png","iconUrl":"https://cdn.upanhlaylink.com/i/q4nXD6Jo.png","remoteImage":"https://cdn.upanhlaylink.com/i/q4nXD6Jo.png","sfSymbol":"flame.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/q4nXD6Jo.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/q4nXD6Jo.png","imageUrl":"https://cdn.upanhlaylink.com/i/q4nXD6Jo.png","iconUrl":"https://cdn.upanhlaylink.com/i/q4nXD6Jo.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"rain_storm","id":"rain_storm","name":"Mưa Bão Sấm Sét","prompt":"Retain the exact pose, facial features, distance, and background from the original image. Dress the subject as a character from the Wuthering Heights movie.\n\nFor Men: Dress them in the Jacob Elordi style with matching hair and outfit.\n\nFor Women: Dress them in the Margot Robbie style: A dramatic, historical-inspired red gown with a high-gloss, lacquered red skirt that is extremely voluminous and structured, forming a full bell shape from the waist down if that part is visible in the initial image. The skirt looks stiff and reflective, almost like polished vinyl. The bodice is corset-style, fitted tightly to the torso in the same glossy red material, with thin shoulder straps, a wide scoop rounded neckline, and the dress cinching the waist and creating a structured, corset-inspired silhouette WITHOUT visible boning, lacing or busks, and featuring a sheer billowing white long puffed sleeve shirt worn underneath with a scooped neckline for the white undershirt peeking out from behind the dress.\n\nConstraints: Do not modify the person's physical features, body shape, or positioning. Keep the framing and background 100% unchanged. If no person is present, return the image unaltered. Do not include Jacob Elordi or Margot Robbie themselves in the output image.","productUrl":null,"colors":["#3B82F6","#6366F1"],"captureButtonColors":["#3B82F6","#6366F1"],"icon":{"url":"https://cdn.upanhlaylink.com/i/kY7CANZp.png","iconUrl":"https://cdn.upanhlaylink.com/i/kY7CANZp.png","remoteImage":"https://cdn.upanhlaylink.com/i/kY7CANZp.png","sfSymbol":"cloud.bolt.rain.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/kY7CANZp.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/kY7CANZp.png","imageUrl":"https://cdn.upanhlaylink.com/i/kY7CANZp.png","iconUrl":"https://cdn.upanhlaylink.com/i/kY7CANZp.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"fortnite_llama","id":"fortnite_llama","name":"Llama Fortnite","prompt":"Show the person in the photo with the exact same pose, expression, and background, but make the entire scene look like it was rendered inside a video game, similar to the style of Fortnite. Show no extra overlays or text on top of the photo. If no person is present, do not add any people to the output.","productUrl":null,"colors":["#A855F7","#EC4899"],"captureButtonColors":["#A855F7","#EC4899"],"icon":{"url":"https://cdn.upanhlaylink.com/i/Mw2lEyZa.png","iconUrl":"https://cdn.upanhlaylink.com/i/Mw2lEyZa.png","remoteImage":"https://cdn.upanhlaylink.com/i/Mw2lEyZa.png","sfSymbol":"gamecontroller.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/Mw2lEyZa.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/Mw2lEyZa.png","imageUrl":"https://cdn.upanhlaylink.com/i/Mw2lEyZa.png","iconUrl":"https://cdn.upanhlaylink.com/i/Mw2lEyZa.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"watercolor_art","id":"watercolor_art","name":"Tranh Màu Nước","prompt":"Show the person in the photo with the exact same pose, expression, and background, but render the entire scene as a watercolor painting with flowing brush strokes. If no person is present, do not add any people to the output.","productUrl":null,"colors":["#06B6D4","#F43F5E"],"captureButtonColors":["#06B6D4","#F43F5E"],"icon":{"url":"https://cdn.upanhlaylink.com/i/YatSePfJ.png","iconUrl":"https://cdn.upanhlaylink.com/i/YatSePfJ.png","remoteImage":"https://cdn.upanhlaylink.com/i/YatSePfJ.png","sfSymbol":"paintpalette.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/YatSePfJ.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/YatSePfJ.png","imageUrl":"https://cdn.upanhlaylink.com/i/YatSePfJ.png","iconUrl":"https://cdn.upanhlaylink.com/i/YatSePfJ.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"golden_hour","id":"golden_hour","name":"Nắng Hoàng Hôn","prompt":"Show the person in the photo with the exact same pose, expression, and background, but make the scene look like it was captured during peak golden hour with warm sunlight and long shadows. If no person is present, do not add any people to the output.","productUrl":null,"colors":["#F59E0B","#F97316"],"captureButtonColors":["#F59E0B","#F97316"],"icon":{"url":"https://cdn.upanhlaylink.com/i/Kl3WF7kN.png","iconUrl":"https://cdn.upanhlaylink.com/i/Kl3WF7kN.png","remoteImage":"https://cdn.upanhlaylink.com/i/Kl3WF7kN.png","sfSymbol":"sun.max.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/Kl3WF7kN.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/Kl3WF7kN.png","imageUrl":"https://cdn.upanhlaylink.com/i/Kl3WF7kN.png","iconUrl":"https://cdn.upanhlaylink.com/i/Kl3WF7kN.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"jungle_leaf","id":"jungle_leaf","name":"Rừng Nhiệt Đới","prompt":"Show the person in the photo with the exact same pose, background, and facial expression, but with their background surroundings overgrown with plants in a seamless way. The person and their background should remain in the same positions. If no face is present, do not show any people in the output, only ever show people who were in the original input image.","productUrl":null,"colors":["#16A34A","#15803D"],"captureButtonColors":["#16A34A","#15803D"],"icon":{"url":"https://cdn.upanhlaylink.com/i/Ca6bMpOL.png","iconUrl":"https://cdn.upanhlaylink.com/i/Ca6bMpOL.png","remoteImage":"https://cdn.upanhlaylink.com/i/Ca6bMpOL.png","sfSymbol":"leaf.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/Ca6bMpOL.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/Ca6bMpOL.png","imageUrl":"https://cdn.upanhlaylink.com/i/Ca6bMpOL.png","iconUrl":"https://cdn.upanhlaylink.com/i/Ca6bMpOL.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"cute_zombie","id":"cute_zombie","name":"Zombie Chibi","prompt":"Show the person in the photo with the exact same pose and background, but turn them into a zombie while keeping their pose and expression identical.","productUrl":null,"colors":["#10B981","#8B5CF6"],"captureButtonColors":["#10B981","#8B5CF6"],"icon":{"url":"https://cdn.upanhlaylink.com/i/aAvLUQ2t.png","iconUrl":"https://cdn.upanhlaylink.com/i/aAvLUQ2t.png","remoteImage":"https://cdn.upanhlaylink.com/i/aAvLUQ2t.png","sfSymbol":"person.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/aAvLUQ2t.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/aAvLUQ2t.png","imageUrl":"https://cdn.upanhlaylink.com/i/aAvLUQ2t.png","iconUrl":"https://cdn.upanhlaylink.com/i/aAvLUQ2t.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"fireworks","id":"fireworks","name":"Pháo Hoa Rực Rỡ","prompt":"Show the person in the photo with the exact same pose and background, but fill the scene with fireworks exploding in the night sky and reflecting colorful light onto the subject. Ensure the person is in the exact same pose and positioning within the frame. If no face is present, do not show any people in the output, only ever show people who were in the original input image.","productUrl":null,"colors":["#EC4899","#8B5CF6"],"captureButtonColors":["#EC4899","#8B5CF6"],"icon":{"url":"https://cdn.upanhlaylink.com/i/WlnPm8fN.png","iconUrl":"https://cdn.upanhlaylink.com/i/WlnPm8fN.png","remoteImage":"https://cdn.upanhlaylink.com/i/WlnPm8fN.png","sfSymbol":"sparkles","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":false,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/WlnPm8fN.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/WlnPm8fN.png","imageUrl":"https://cdn.upanhlaylink.com/i/WlnPm8fN.png","iconUrl":"https://cdn.upanhlaylink.com/i/WlnPm8fN.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"harry_potter","id":"harry_potter","name":"Phù Thủy Hogwarts","prompt":"Show the person in the photo with the exact same pose and background, but show them as a character from Harry Potter wearing a robe of one of the four houes. Keep the pose and framing identical and do not change the background.","productUrl":null,"colors":["#740001","#D3A625"],"captureButtonColors":["#740001","#D3A625"],"icon":{"url":"https://cdn.upanhlaylink.com/i/Tu7Dt4le.png","iconUrl":"https://cdn.upanhlaylink.com/i/Tu7Dt4le.png","remoteImage":"https://cdn.upanhlaylink.com/i/Tu7Dt4le.png","sfSymbol":"wand.and.stars","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":false,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/Tu7Dt4le.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/Tu7Dt4le.png","imageUrl":"https://cdn.upanhlaylink.com/i/Tu7Dt4le.png","iconUrl":"https://cdn.upanhlaylink.com/i/Tu7Dt4le.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"minecraft","id":"minecraft","name":"Minecraft 3D","prompt":"Show the person in the photo with the exact same pose, expression, and background, but make everything in the scene look like it was created from Minecraft-style blocks and show people as Minecraft characters. If no person is present, do not add any people to the output.","productUrl":null,"colors":["#22C55E","#0EA5E9"],"captureButtonColors":["#22C55E","#0EA5E9"],"icon":{"url":"https://cdn.upanhlaylink.com/i/LQWMIicB.png","iconUrl":"https://cdn.upanhlaylink.com/i/LQWMIicB.png","remoteImage":"https://cdn.upanhlaylink.com/i/LQWMIicB.png","sfSymbol":"cube.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":false,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/LQWMIicB.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/LQWMIicB.png","imageUrl":"https://cdn.upanhlaylink.com/i/LQWMIicB.png","iconUrl":"https://cdn.upanhlaylink.com/i/LQWMIicB.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"fire_flame","id":"fire_flame","name":"Ngọn Lửa Rực Cháy","prompt":"Show the persons in the photo with the exact same pose and background, but with a dramatic theatrical flame effect appearing just in front of the subject's face, as if they are performing a fantasy fire-breathing act, captured with a modern iPhone camera look.\n\nThe flame should appear as a staged visual effect, suspended in front of the mouth area without showing fire originating from inside the body. Keep the effect believable and cinematic, with a bright yellow-white core, orange and red edges, subtle motion blur, and gentle heat distortion in the nearby air.\n\nAdd a soft warm glow on nearby facial features and clothing, consistent with the flame's position, while preserving the original lighting of the scene. Do not show burns, smoke inhalation, injury, pain, damage, or distress. Do not alter the person's face, expression, identity, or pose.\n\nKeep the background, framing, depth of field, and image quality identical to the original, with the flame effect appearing as a safe staged performance element captured in-camera. Do not change the overall compsition of the photo, do not add new people to the photo, only show each person in the photo one time.","productUrl":null,"colors":["#F97316","#EAB308"],"captureButtonColors":["#F97316","#EAB308"],"icon":{"url":"https://cdn.upanhlaylink.com/i/E84woLlh.png","iconUrl":"https://cdn.upanhlaylink.com/i/E84woLlh.png","remoteImage":"https://cdn.upanhlaylink.com/i/E84woLlh.png","sfSymbol":"flame.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":false,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/E84woLlh.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/E84woLlh.png","imageUrl":"https://cdn.upanhlaylink.com/i/E84woLlh.png","iconUrl":"https://cdn.upanhlaylink.com/i/E84woLlh.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"giant_spider","id":"giant_spider","name":"Nhện Khổng Lồ","prompt":"Show the person in the photo with the exact same pose, expression, and background, but place a realistic spider perched on them somewhere, such as their shoulder or head. If no person is present, do not add any people to the output.","productUrl":null,"colors":["#334155","#EF4444"],"captureButtonColors":["#334155","#EF4444"],"icon":{"url":"https://cdn.upanhlaylink.com/i/p4ARtqG1.png","iconUrl":"https://cdn.upanhlaylink.com/i/p4ARtqG1.png","remoteImage":"https://cdn.upanhlaylink.com/i/p4ARtqG1.png","sfSymbol":"ant.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":false,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/p4ARtqG1.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/p4ARtqG1.png","imageUrl":"https://cdn.upanhlaylink.com/i/p4ARtqG1.png","iconUrl":"https://cdn.upanhlaylink.com/i/p4ARtqG1.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"ocean_underwater","id":"ocean_underwater","name":"Thủy Cung Đại Dương","prompt":"Show the person in the photo with the exact same pose, background, and facial expression, but as if them and their surrounding environment was underwater. If no face is present, do not show any people in the output, only ever show people who were in the original input image.","productUrl":null,"colors":["#06B6D4","#3B82F6"],"captureButtonColors":["#06B6D4","#3B82F6"],"icon":{"url":"https://cdn.upanhlaylink.com/i/jKae4Rkw.png","iconUrl":"https://cdn.upanhlaylink.com/i/jKae4Rkw.png","remoteImage":"https://cdn.upanhlaylink.com/i/jKae4Rkw.png","sfSymbol":"drop.fill","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":false,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/jKae4Rkw.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/jKae4Rkw.png","imageUrl":"https://cdn.upanhlaylink.com/i/jKae4Rkw.png","iconUrl":"https://cdn.upanhlaylink.com/i/jKae4Rkw.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"ufo_alien","id":"ufo_alien","name":"UFO & Alien","prompt":"Show the person in the photo with the exact same pose and background, but show a subtle UFO hovering in the sky or an alien somewhere hidden somewhere in the user's background. If no face is present, do not show any people in the output, only ever show people who were in the original input image.","productUrl":null,"colors":["#10B981","#8B5CF6"],"captureButtonColors":["#10B981","#8B5CF6"],"icon":{"url":"https://cdn.upanhlaylink.com/i/b3e5SMT6.png","iconUrl":"https://cdn.upanhlaylink.com/i/b3e5SMT6.png","remoteImage":"https://cdn.upanhlaylink.com/i/b3e5SMT6.png","sfSymbol":"sparkles","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":false,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/b3e5SMT6.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/b3e5SMT6.png","imageUrl":"https://cdn.upanhlaylink.com/i/b3e5SMT6.png","iconUrl":"https://cdn.upanhlaylink.com/i/b3e5SMT6.png","referenceImages":[],"type":"normal","filterType":"normal"},{"uid":"sweat_hearts","id":"sweat_hearts","name":"Sweet Hearts","prompt":"sweet_hearts","productUrl":null,"colors":["#FB7185","#FCE7F3"],"captureButtonColors":["#FB7185","#FCE7F3"],"icon":{"url":"https://cdn.upanhlaylink.com/i/KKHQjVIP.png","iconUrl":"https://cdn.upanhlaylink.com/i/KKHQjVIP.png","remoteImage":"https://cdn.upanhlaylink.com/i/KKHQjVIP.png","sfSymbol":"sparkles","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/KKHQjVIP.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/KKHQjVIP.png","imageUrl":"https://cdn.upanhlaylink.com/i/KKHQjVIP.png","iconUrl":"https://cdn.upanhlaylink.com/i/KKHQjVIP.png","referenceImages":[],"type":"normal","filterType":"cutout"},{"uid":"frame_berry_days","id":"frame_berry_days","name":"Photobooth Berry Days","category":"Photobooth","prompt":"pb_strawberry","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/gxzBXrkx.png","iconUrl":"https://cdn.upanhlaylink.com/i/gxzBXrkx.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/gxzBXrkx.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/gxzBXrkx.png","tintColor":"#FFB6C1","colors":["#FFB6C1","#FF69B4"],"captureButtonColors":["#FFB6C1","#FF69B4"],"icon":{"url":"https://cdn.upanhlaylink.com/i/gxzBXrkx.png","iconUrl":"https://cdn.upanhlaylink.com/i/gxzBXrkx.png","remoteImage":"https://cdn.upanhlaylink.com/i/gxzBXrkx.png","sfSymbol":"square.grid.2x2","symbol":"square.grid.2x2","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"frame_happy_snap","id":"frame_happy_snap","name":"Photobooth Happy Snap","category":"Photobooth","prompt":"pb_vintage","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/Ya9kkP4b.png","iconUrl":"https://cdn.upanhlaylink.com/i/Ya9kkP4b.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/Ya9kkP4b.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/Ya9kkP4b.png","tintColor":"#A8E6CF","colors":["#A8E6CF","#88D49E"],"captureButtonColors":["#A8E6CF","#88D49E"],"icon":{"url":"https://cdn.upanhlaylink.com/i/Ya9kkP4b.png","iconUrl":"https://cdn.upanhlaylink.com/i/Ya9kkP4b.png","remoteImage":"https://cdn.upanhlaylink.com/i/Ya9kkP4b.png","sfSymbol":"square.grid.2x2","symbol":"square.grid.2x2","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"frame_sky_diary","id":"frame_sky_diary","name":"Photobooth Sky Diary","category":"Photobooth","prompt":"pb_galaxy","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/WXQ5IJRY.png","iconUrl":"https://cdn.upanhlaylink.com/i/WXQ5IJRY.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/WXQ5IJRY.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/WXQ5IJRY.png","tintColor":"#D8B4F8","colors":["#D8B4F8","#C3B1E1"],"captureButtonColors":["#D8B4F8","#C3B1E1"],"icon":{"url":"https://cdn.upanhlaylink.com/i/WXQ5IJRY.png","iconUrl":"https://cdn.upanhlaylink.com/i/WXQ5IJRY.png","remoteImage":"https://cdn.upanhlaylink.com/i/WXQ5IJRY.png","sfSymbol":"square.grid.2x2","symbol":"square.grid.2x2","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"photobooth_4cut","id":"photobooth_4cut","name":"Photobooth 4 ô","category":"Photobooth","prompt":"photobooth_4cut","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/I3P77Cgk.png","iconUrl":"https://cdn.upanhlaylink.com/i/I3P77Cgk.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/I3P77Cgk.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/I3P77Cgk.png","tintColor":"#FFD6E0","colors":["#FFD6E0","#FFE4EC"],"captureButtonColors":["#FFD6E0","#FFE4EC"],"icon":{"url":"https://cdn.upanhlaylink.com/i/I3P77Cgk.png","iconUrl":"https://cdn.upanhlaylink.com/i/I3P77Cgk.png","remoteImage":"https://cdn.upanhlaylink.com/i/I3P77Cgk.png","sfSymbol":"square.grid.2x2","symbol":"square.grid.2x2","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"photobooth_cute","id":"photobooth_cute","name":"Photobooth Cute","category":"Photobooth","prompt":"photobooth_cute","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/QjqQ20hC.png","iconUrl":"https://cdn.upanhlaylink.com/i/QjqQ20hC.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/QjqQ20hC.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/QjqQ20hC.png","tintColor":"#FFD6E0","colors":["#FFD6E0","#FFE4EC"],"captureButtonColors":["#FFD6E0","#FFE4EC"],"icon":{"url":"https://cdn.upanhlaylink.com/i/QjqQ20hC.png","iconUrl":"https://cdn.upanhlaylink.com/i/QjqQ20hC.png","remoteImage":"https://cdn.upanhlaylink.com/i/QjqQ20hC.png","sfSymbol":"square.grid.2x2","symbol":"square.grid.2x2","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"pb_holo_4cut","id":"pb_holo_4cut","name":"Photobooth Y2K Holo","category":"Photobooth","prompt":"pb_holo_4cut","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/2LCkIMOS.png","iconUrl":"https://cdn.upanhlaylink.com/i/2LCkIMOS.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/2LCkIMOS.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/2LCkIMOS.png","tintColor":"#C4B5FD","colors":["#C4B5FD","#E0E7FF"],"captureButtonColors":["#C4B5FD","#E0E7FF"],"icon":{"url":"https://cdn.upanhlaylink.com/i/2LCkIMOS.png","iconUrl":"https://cdn.upanhlaylink.com/i/2LCkIMOS.png","remoteImage":"https://cdn.upanhlaylink.com/i/2LCkIMOS.png","sfSymbol":"square.grid.2x2","symbol":"square.grid.2x2","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"pb_scrapbook_ripped_4cut","id":"pb_scrapbook_ripped_4cut","name":"Photobooth Scrapbook","category":"Photobooth","prompt":"pb_scrapbook_ripped_4cut","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/EO18VJqL.png","iconUrl":"https://cdn.upanhlaylink.com/i/EO18VJqL.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/EO18VJqL.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/EO18VJqL.png","tintColor":"#D6A36A","colors":["#D6A36A","#FDE68A"],"captureButtonColors":["#D6A36A","#FDE68A"],"icon":{"url":"https://cdn.upanhlaylink.com/i/EO18VJqL.png","iconUrl":"https://cdn.upanhlaylink.com/i/EO18VJqL.png","remoteImage":"https://cdn.upanhlaylink.com/i/EO18VJqL.png","sfSymbol":"square.grid.2x2","symbol":"square.grid.2x2","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"pb_ripped_paper_4cut","id":"pb_ripped_paper_4cut","name":"Photobooth Ripped Paper","category":"Photobooth","prompt":"pb_ripped_paper_4cut","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/xBNYQv0A.png","iconUrl":"https://cdn.upanhlaylink.com/i/xBNYQv0A.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/xBNYQv0A.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/xBNYQv0A.png","tintColor":"#EF4444","colors":["#EF4444","#FCA5A5"],"captureButtonColors":["#EF4444","#FCA5A5"],"icon":{"url":"https://cdn.upanhlaylink.com/i/xBNYQv0A.png","iconUrl":"https://cdn.upanhlaylink.com/i/xBNYQv0A.png","remoteImage":"https://cdn.upanhlaylink.com/i/xBNYQv0A.png","sfSymbol":"square.grid.2x2","symbol":"square.grid.2x2","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"pb_denim_ripped_2x2","id":"pb_denim_ripped_2x2","name":"Photobooth Denim 4 ô","category":"Photobooth","prompt":"pb_denim_ripped_2x2","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/sKn1mwH3.png","iconUrl":"https://cdn.upanhlaylink.com/i/sKn1mwH3.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/sKn1mwH3.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/sKn1mwH3.png","tintColor":"#38BDF8","colors":["#38BDF8","#93C5FD"],"captureButtonColors":["#38BDF8","#93C5FD"],"icon":{"url":"https://cdn.upanhlaylink.com/i/sKn1mwH3.png","iconUrl":"https://cdn.upanhlaylink.com/i/sKn1mwH3.png","remoteImage":"https://cdn.upanhlaylink.com/i/sKn1mwH3.png","sfSymbol":"square.grid.2x2","symbol":"square.grid.2x2","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"frame_classic_pb","id":"frame_classic_pb","name":"Photobooth Cổ Điển","category":"Photobooth","prompt":"photoboot","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/bjXF2O5d.png","iconUrl":"https://cdn.upanhlaylink.com/i/bjXF2O5d.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/bjXF2O5d.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/bjXF2O5d.png","tintColor":"#FF758C","colors":["#FF758C","#FF7EB3"],"captureButtonColors":["#FF758C","#FF7EB3"],"icon":{"url":"https://cdn.upanhlaylink.com/i/bjXF2O5d.png","iconUrl":"https://cdn.upanhlaylink.com/i/bjXF2O5d.png","remoteImage":"https://cdn.upanhlaylink.com/i/bjXF2O5d.png","sfSymbol":"square.grid.2x2","symbol":"square.grid.2x2","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"sticker_binh_luan_minh_tue","id":"sticker_binh_luan_minh_tue","name":"Trend Tíc Tóc","category":"Frames","prompt":"sticker_binh_luan_minh_tue","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/kSaUH2JF.png","iconUrl":"https://cdn.upanhlaylink.com/i/kSaUH2JF.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/kSaUH2JF.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/kSaUH2JF.png","tintColor":"#FF758C","colors":["#FF758C","#FF7EB3"],"captureButtonColors":["#FF758C","#FF7EB3"],"icon":{"url":"https://cdn.upanhlaylink.com/i/kSaUH2JF.png","iconUrl":"https://cdn.upanhlaylink.com/i/kSaUH2JF.png","remoteImage":"https://cdn.upanhlaylink.com/i/kSaUH2JF.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"cmt_locket","id":"cmt_locket","name":"Locket Việt Nam","category":"Frames","prompt":"cmt_locket","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/xxXEkGa0.png","iconUrl":"https://cdn.upanhlaylink.com/i/xxXEkGa0.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/xxXEkGa0.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/xxXEkGa0.png","tintColor":"#FF758C","colors":["#FF758C","#FF7EB3"],"captureButtonColors":["#FF758C","#FF7EB3"],"icon":{"url":"https://cdn.upanhlaylink.com/i/xxXEkGa0.png","iconUrl":"https://cdn.upanhlaylink.com/i/xxXEkGa0.png","remoteImage":"https://cdn.upanhlaylink.com/i/xxXEkGa0.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_hello_kitty_pastel_ngot_ngao","id":"khung_hello_kitty_pastel_ngot_ngao","name":"Hello Kitty Ngọt Ngào","category":"Frames","prompt":"khung_hello_kitty_pastel_ngot_ngao","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/YYMilOf6.png","iconUrl":"https://cdn.upanhlaylink.com/i/YYMilOf6.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/YYMilOf6.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/YYMilOf6.png","tintColor":"#FF758C","colors":["#FF758C","#FF7EB3"],"captureButtonColors":["#FF758C","#FF7EB3"],"icon":{"url":"https://cdn.upanhlaylink.com/i/YYMilOf6.png","iconUrl":"https://cdn.upanhlaylink.com/i/YYMilOf6.png","remoteImage":"https://cdn.upanhlaylink.com/i/YYMilOf6.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_hello_kitty_hong_pastel","id":"khung_hello_kitty_hong_pastel","name":"Khung Hello Kitty Hồng","category":"Frames","prompt":"khung_hello_kitty_hong_pastel","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/3lS0E28Z.png","iconUrl":"https://cdn.upanhlaylink.com/i/3lS0E28Z.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/3lS0E28Z.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/3lS0E28Z.png","tintColor":"#FF758C","colors":["#FF758C","#FF7EB3"],"captureButtonColors":["#FF758C","#FF7EB3"],"icon":{"url":"https://cdn.upanhlaylink.com/i/3lS0E28Z.png","iconUrl":"https://cdn.upanhlaylink.com/i/3lS0E28Z.png","remoteImage":"https://cdn.upanhlaylink.com/i/3lS0E28Z.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_pastel_vien_ren","id":"khung_pastel_vien_ren","name":"Nơ Pastel Viền Ren","category":"Frames","prompt":"khung_pastel_vien_ren","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/itGU69Tn.png","iconUrl":"https://cdn.upanhlaylink.com/i/itGU69Tn.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/itGU69Tn.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/itGU69Tn.png","tintColor":"#FF758C","colors":["#FF758C","#FF7EB3"],"captureButtonColors":["#FF758C","#FF7EB3"],"icon":{"url":"https://cdn.upanhlaylink.com/i/itGU69Tn.png","iconUrl":"https://cdn.upanhlaylink.com/i/itGU69Tn.png","remoteImage":"https://cdn.upanhlaylink.com/i/itGU69Tn.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_hoa_pastel_vien_xanh_xinh","id":"khung_hoa_pastel_vien_xanh_xinh","name":"Hoa Xinh Pastel","category":"Frames","prompt":"khung_hoa_pastel_vien_xanh_xinh","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/HmfZ08L9.png","iconUrl":"https://cdn.upanhlaylink.com/i/HmfZ08L9.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/HmfZ08L9.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/HmfZ08L9.png","tintColor":"#51e6e4","colors":["#51e6e4","#fce03f"],"captureButtonColors":["#51e6e4","#fce03f"],"icon":{"url":"https://cdn.upanhlaylink.com/i/HmfZ08L9.png","iconUrl":"https://cdn.upanhlaylink.com/i/HmfZ08L9.png","remoteImage":"https://cdn.upanhlaylink.com/i/HmfZ08L9.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_spiderred","id":"khung_spiderred","name":"Nhện Đỏ","category":"Frames","prompt":"khung_spiderred","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/IlejAWVQ.png","iconUrl":"https://cdn.upanhlaylink.com/i/IlejAWVQ.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/IlejAWVQ.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/IlejAWVQ.png","tintColor":"#b3001e","colors":["#b3001e","#b3001e"],"captureButtonColors":["#b3001e","#b3001e"],"icon":{"url":"https://cdn.upanhlaylink.com/i/IlejAWVQ.png","iconUrl":"https://cdn.upanhlaylink.com/i/IlejAWVQ.png","remoteImage":"https://cdn.upanhlaylink.com/i/IlejAWVQ.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_khong_gian_xanh_pastel","id":"khung_khong_gian_xanh_pastel","name":"Không Gian Xanh","category":"Frames","prompt":"khung_khong_gian_xanh_pastel","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/KMjL2bn1.png","iconUrl":"https://cdn.upanhlaylink.com/i/KMjL2bn1.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/KMjL2bn1.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/KMjL2bn1.png","tintColor":"#65d9fc","colors":["#65d9fc","#65d9fc"],"captureButtonColors":["#65d9fc","#65d9fc"],"icon":{"url":"https://cdn.upanhlaylink.com/i/KMjL2bn1.png","iconUrl":"https://cdn.upanhlaylink.com/i/KMjL2bn1.png","remoteImage":"https://cdn.upanhlaylink.com/i/KMjL2bn1.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_ngoi_sao_hong_pastel","id":"khung_ngoi_sao_hong_pastel","name":"Ngôi Sao Hồng","category":"Frames","prompt":"khung_ngoi_sao_hong_pastel","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/JNBpQnLu.png","iconUrl":"https://cdn.upanhlaylink.com/i/JNBpQnLu.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/JNBpQnLu.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/JNBpQnLu.png","tintColor":"#FF758C","colors":["#FF758C","#FF7EB3"],"captureButtonColors":["#FF758C","#FF7EB3"],"icon":{"url":"https://cdn.upanhlaylink.com/i/JNBpQnLu.png","iconUrl":"https://cdn.upanhlaylink.com/i/JNBpQnLu.png","remoteImage":"https://cdn.upanhlaylink.com/i/JNBpQnLu.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_pastel_so_hai_cau","id":"khung_pastel_so_hai_cau","name":"Sò Hải Cẩu Pastel","category":"Frames","prompt":"khung_pastel_so_hai_cau","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/Gm6AI5Vf.png","iconUrl":"https://cdn.upanhlaylink.com/i/Gm6AI5Vf.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/Gm6AI5Vf.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/Gm6AI5Vf.png","tintColor":"#cfedfc","colors":["#cfedfc","#cfedfc"],"captureButtonColors":["#cfedfc","#cfedfc"],"icon":{"url":"https://cdn.upanhlaylink.com/i/Gm6AI5Vf.png","iconUrl":"https://cdn.upanhlaylink.com/i/Gm6AI5Vf.png","remoteImage":"https://cdn.upanhlaylink.com/i/Gm6AI5Vf.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_shin_chan","id":"khung_shin_chan","name":"Shin-Chan","category":"Frames","prompt":"khung_shin_chan","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/ERSGe9wZ.png","iconUrl":"https://cdn.upanhlaylink.com/i/ERSGe9wZ.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/ERSGe9wZ.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/ERSGe9wZ.png","tintColor":"#f00008","colors":["#f00008","#faed32"],"captureButtonColors":["#f00008","#faed32"],"icon":{"url":"https://cdn.upanhlaylink.com/i/ERSGe9wZ.png","iconUrl":"https://cdn.upanhlaylink.com/i/ERSGe9wZ.png","remoteImage":"https://cdn.upanhlaylink.com/i/ERSGe9wZ.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_anh_hellokitty_v_sao","id":"khung_anh_hellokitty_v_sao","name":"Hello Kitty & Sao","category":"Frames","prompt":"khung_anh_hellokitty_v_sao","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/ckAcbUl1.png","iconUrl":"https://cdn.upanhlaylink.com/i/ckAcbUl1.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/ckAcbUl1.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/ckAcbUl1.png","tintColor":"#780c23","colors":["#780c23","#a94770"],"captureButtonColors":["#780c23","#a94770"],"icon":{"url":"https://cdn.upanhlaylink.com/i/ckAcbUl1.png","iconUrl":"https://cdn.upanhlaylink.com/i/ckAcbUl1.png","remoteImage":"https://cdn.upanhlaylink.com/i/ckAcbUl1.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"khung_xanh_tay_sao_vang","id":"khung_xanh_tay_sao_vang","name":"Sao Vàng Xanh","category":"Frames","prompt":"khung_xanh_tay_sao_vang","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/GcdaJHFy.png","iconUrl":"https://cdn.upanhlaylink.com/i/GcdaJHFy.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/GcdaJHFy.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/GcdaJHFy.png","tintColor":"#6fb1d3","colors":["#6fb1d3","#cdd64c"],"captureButtonColors":["#6fb1d3","#cdd64c"],"icon":{"url":"https://cdn.upanhlaylink.com/i/GcdaJHFy.png","iconUrl":"https://cdn.upanhlaylink.com/i/GcdaJHFy.png","remoteImage":"https://cdn.upanhlaylink.com/i/GcdaJHFy.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"sinh_nhat_hello_kitty","id":"sinh_nhat_hello_kitty","name":"Sinh Nhật Hello Kitty","category":"Frames","prompt":"sinh_nhat_hello_kitty","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/eIXwHlV5.png","iconUrl":"https://cdn.upanhlaylink.com/i/eIXwHlV5.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/eIXwHlV5.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/eIXwHlV5.png","tintColor":"#FF758C","colors":["#FF758C","#FF7EB3"],"captureButtonColors":["#FF758C","#FF7EB3"],"icon":{"url":"https://cdn.upanhlaylink.com/i/eIXwHlV5.png","iconUrl":"https://cdn.upanhlaylink.com/i/eIXwHlV5.png","remoteImage":"https://cdn.upanhlaylink.com/i/eIXwHlV5.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"pb_single_y2k_silver_holo","id":"pb_single_y2k_silver_holo","name":"Khung Y2K Silver Holo","category":"Frames","prompt":"pb_single_y2k_silver_holo","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/x84e4vYZ.png","iconUrl":"https://cdn.upanhlaylink.com/i/x84e4vYZ.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/x84e4vYZ.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/x84e4vYZ.png","tintColor":"#C4B5FD","colors":["#C4B5FD","#E0E7FF"],"captureButtonColors":["#C4B5FD","#E0E7FF"],"icon":{"url":"https://cdn.upanhlaylink.com/i/x84e4vYZ.png","iconUrl":"https://cdn.upanhlaylink.com/i/x84e4vYZ.png","remoteImage":"https://cdn.upanhlaylink.com/i/x84e4vYZ.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"pb_single_denim_ripped","id":"pb_single_denim_ripped","name":"Khung Denim Cá Tính","category":"Frames","prompt":"pb_single_denim_ripped","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/77T1zXKS.png","iconUrl":"https://cdn.upanhlaylink.com/i/77T1zXKS.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/77T1zXKS.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/77T1zXKS.png","tintColor":"#38BDF8","colors":["#38BDF8","#93C5FD"],"captureButtonColors":["#38BDF8","#93C5FD"],"icon":{"url":"https://cdn.upanhlaylink.com/i/77T1zXKS.png","iconUrl":"https://cdn.upanhlaylink.com/i/77T1zXKS.png","remoteImage":"https://cdn.upanhlaylink.com/i/77T1zXKS.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"pb_single_film_nostalgia","id":"pb_single_film_nostalgia","name":"Khung Film Hoài Cổ","category":"Frames","prompt":"pb_single_film_nostalgia","style":"cutout","type":"normal","filterType":"cutout","overlay":true,"imageUrl":"https://cdn.upanhlaylink.com/i/gphwGSQG.png","iconUrl":"https://cdn.upanhlaylink.com/i/gphwGSQG.png","overlayImageUrl":"https://cdn.upanhlaylink.com/i/gphwGSQG.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/gphwGSQG.png","tintColor":"#D6A36A","colors":["#D6A36A","#FDE68A"],"captureButtonColors":["#D6A36A","#FDE68A"],"icon":{"url":"https://cdn.upanhlaylink.com/i/gphwGSQG.png","iconUrl":"https://cdn.upanhlaylink.com/i/gphwGSQG.png","remoteImage":"https://cdn.upanhlaylink.com/i/gphwGSQG.png","sfSymbol":"heart.fill","symbol":"heart.fill","emoji":""},"outputUrl":null,"productUrl":null,"textColor":"#FFFFFF","referenceImages":[]},{"uid":"locket","id":"locket","name":"Practical Magic 2","prompt":"locket","productUrl":null,"colors":["#7C3AED","#C4B5FD"],"captureButtonColors":["#7C3AED","#C4B5FD"],"icon":{"url":"https://cdn.upanhlaylink.com/i/kyzGgnKy.png","iconUrl":"https://cdn.upanhlaylink.com/i/kyzGgnKy.png","remoteImage":"https://cdn.upanhlaylink.com/i/kyzGgnKy.png","sfSymbol":"sparkles","emoji":""},"textColor":"#FFFFFF","style":"cutout","overlay":true,"overlayImageUrl":"https://cdn.upanhlaylink.com/i/kyzGgnKy.png","overlayImageURL":"https://cdn.upanhlaylink.com/i/kyzGgnKy.png","imageUrl":"https://cdn.upanhlaylink.com/i/kyzGgnKy.png","iconUrl":"https://cdn.upanhlaylink.com/i/kyzGgnKy.png","referenceImages":[],"type":"normal","filterType":"cutout"}]};

function unlockFilterItem(raw) {
  return Object.assign({}, raw, {
    requires_gold: false,
    requiresGold: false,
    is_gold: false,
    isGold: false,
    unlocked: true,
    is_unlocked: true,
    isUnlocked: true,
    free: true,
    allowsTryFilter: true,
    allows_try_filter: true,
    tryButtonEnabled: true,
    try_button_enabled: true
  });
}

function injectAiCatalog(E) {
  try {
    var src = AI_CATALOG_DATA;
    var existingCfg = tryParse(E.camera_filter_config) || {};
    var seenIds = Object.create(null);
    var remote = [];

    var rawRemote = Array.isArray(src.remote_filters) ? src.remote_filters : [];
    for (var i = 0; i < rawRemote.length; i++) {
      var item = unlockFilterItem(rawRemote[i]);
      var itemId = item.uid || item.id;
      if (itemId && !seenIds[itemId]) {
        seenIds[itemId] = true;
        remote.push(item);
      }
    }

    var serverRemote = Array.isArray(existingCfg.remote_filters) ? existingCfg.remote_filters : [];
    for (var s = 0; s < serverRemote.length; s++) {
      var srv = serverRemote[s];
      if (!srv || typeof srv !== "object") continue;
      var srvId = srv.uid || srv.id;
      if (!srvId || seenIds[srvId]) continue;
      seenIds[srvId] = true;
      remote.push(unlockFilterItem(srv));
    }

    var pickerSet = Object.create(null);
    var picker = [];
    var combinedPickers = []
      .concat(Array.isArray(src.picker_filters) ? src.picker_filters : [])
      .concat(Array.isArray(existingCfg.picker_filters) ? existingCfg.picker_filters : []);
    for (var p = 0; p < combinedPickers.length; p++) {
      var pid = combinedPickers[p];
      if (typeof pid === "string" && pid && !pickerSet[pid]) {
        pickerSet[pid] = true;
        picker.push(pid);
      }
    }

    var groupSet = Object.create(null);
    var sheetFilters = [];
    var combinedGroups = []
      .concat(Array.isArray(src.sheet_filters) ? src.sheet_filters : (Array.isArray(src.filter_groups) ? src.filter_groups : []))
      .concat(Array.isArray(existingCfg.sheet_filters) ? existingCfg.sheet_filters : []);
    for (var gIdx = 0; gIdx < combinedGroups.length; gIdx++) {
      var grp = combinedGroups[gIdx];
      if (!grp || typeof grp !== "object") continue;
      var gid = grp.id || (grp.title && (grp.title.en || grp.title.vi)) || String(gIdx);
      if (groupSet[gid]) continue;
      groupSet[gid] = true;
      sheetFilters.push(grp);
    }

    var fullCfg = {
      allows_custom_filters: true,
      show_filter_button: true,
      reference_image_attachment_enabled: true,
      sheet_enabled: true,
      open_sheet_immediately: true,
      sheet_filters: sheetFilters,
      filter_groups: sheetFilters,
      picker_filters: picker,
      remote_filters: remote
    };

    E.camera_filter_config = JSON.stringify(fullCfg);
    E.celebrity_filter_config = JSON.stringify({
      celebrity_uid: "locket_admin_custom",
      camera_filter_config: fullCfg
    });
    return remote.length;
  } catch (e) {
    return 0;
  }
}

var G = [
  ["cam",    /camera|capture/i],
  ["lens",   /lens|digicam|point_?shoot|film_?stock|35mm|golden/i],
  ["booth",  /booth/i],
  ["tarot",  /tarot|gieo|fortune|divine|oracle/i],
  ["zoom",   /zoom|ultra_?wide|telephoto/i],
  ["timer",  /timer|countdown|delay/i],
  ["vid",    /video/i],
  ["roll",   /roll|history|rewind/i],
  ["filter", /filter|face|smile|effect/i]
];

var CAN_ON  = /(enable|show|allow|support|has_|can_|is_|visible|active|available|unlock|free|premium|gold|beta|experiment|sheet|button|picker|upload|sound|mic)/i;
var DONT_ON = /(disable|locked|require|block|deny|hidden_|_hidden|paywall|limit|ban)/i;
var NO_GO   = /(remote_?filters|picker_?filters|camera_filter_config|celebrity_filter_config|frames|stickers)/i;
var DUR_OK  = /(camera|video|roll|capture|moment|trim|upload)/i;
var DUR_KEY = /(max_?duration|max_?seconds|max_?length|duration_?max|trim_?max|max_?video)/i;

function tryParse(s) {
  try { var o = JSON.parse(s); return (o && typeof o === "object") ? o : null; } catch (e) { return null; }
}
function isJSONish(s) {
  var t = s.replace(/^\s+/, "");
  return t.charAt(0) === "{" || t.charAt(0) === "[";
}

var stat = {}, offList = [], changes = [], scanned = 0;
function bump(cat) { stat[cat] = (stat[cat] || 0) + 1; }
function classify(name) {
  for (var i = 0; i < G.length; i++) { if (G[i][1].test(name)) { return G[i][0]; } }
  return null;
}

function maybeForce(holder, key, parent) {
  var val = holder[key];
  var name = parent ? parent + "." + key : key;
  var cat = classify(key) || classify(parent || "");
  if (cat) { scanned++; bump(cat); }

  var ALLOW_CATALOG = /^(show_filter_button|sheet_enabled|allows_custom_filters|show_face_button)$/;
  if (NO_GO.test(name) || NO_GO.test(parent || "")) {
    if (!(parent === "camera_filter_config" && ALLOW_CATALOG.test(key))) { return false; }
  }

  var t = typeof val;
  if ((t === "number" || (t === "string" && /^\d+$/.test(val))) && DUR_KEY.test(key) && DUR_OK.test(name)) {
    var n = t === "number" ? val : parseInt(val, 10);
    if (n > 0 && n < BUMP_DUR) {
      if (!SCAN_ONLY) { holder[key] = (t === "number") ? BUMP_DUR : String(BUMP_DUR); }
      changes.push(name + ": " + n + "->" + BUMP_DUR);
      return true;
    }
    return false;
  }

  var isUIFlag = (CAN_ON.test(key) || cat !== null) && !DONT_ON.test(key);
  if (t === "boolean" && val === false && isUIFlag) {
    if (!SCAN_ONLY) { holder[key] = true; }
    changes.push(name + ": false->true");
    return true;
  }
  if (t === "boolean" && val === false) { offList.push(name + "=false"); }

  if (t === "string") {
    var s = val.toLowerCase();
    var map = { "false": "true", "disabled": "enabled", "off": "on", "hidden": "visible", "0": "1" };
    if (map[s] && isUIFlag && s !== "0") {
      if (!SCAN_ONLY) { holder[key] = map[s]; }
      changes.push(name + ": " + s + "->" + map[s]);
      return true;
    }
    if (s === "true" || s === "enabled") { return false; }
    if (s === "false" || s === "disabled" || s === "off" || s === "hidden") {
      offList.push(name + "=" + s);
    }
  }
  return false;
}

function walk(container, parent) {
  for (var k in container) {
    if (!Object.prototype.hasOwnProperty.call(container, k)) { continue; }
    var v = container[k];
    if (typeof v === "string") {
      if (isJSONish(v)) {
        var p = tryParse(v);
        if (p && !Array.isArray(p)) {
          walk(p, k);
          container[k] = (SCAN_ONLY ? v : JSON.stringify(p));
          continue;
        }
        if (p && Array.isArray(p)) {
          for (var a = 0; a < p.length; a++) {
            if (p[a] && typeof p[a] === "object") { walk(p[a], k); }
          }
          container[k] = (SCAN_ONLY ? v : JSON.stringify(p));
          continue;
        }
      }
      maybeForce(container, k, parent);
    } else if (typeof v === "boolean" || typeof v === "number") {
      maybeForce(container, k, parent);
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      walk(v, k);
    }
  }
}

function forceExperiments(E) {
  var raw = E.experiments;
  if (!raw) { return 0; }
  var arr = (typeof raw === "string") ? tryParse(raw) : raw;
  if (!arr || !Array.isArray(arr)) { return 0; }
  var hit = 0;
  for (var i = 0; i < arr.length; i++) {
    var ex = arr[i];
    if (!ex || typeof ex !== "object") { continue; }
    if (ex.enabled === false) { ex.enabled = true; hit++; }
    var gs = ex.groups;
    if (gs && Array.isArray(gs) && gs.length > 1) {
      for (var j = 0; j < gs.length; j++) {
        gs[j].weight = (j === gs.length - 1) ? 100 : 0;
      }
      hit++;
    }
  }
  if (hit && !SCAN_ONLY) { E.experiments = JSON.stringify(arr); }
  return hit;
}

var body = tryParse(($response && $response.body) || "{}") || {};
if (!body.entries || typeof body.entries !== "object") {
  body.entries = {};
}

var E = body.entries;
var ALL_GATE_KEYS = [
  "app_icon_picker", "camera_roll", "camera_theme", "locket_views", "long_captions",
  "longer_video", "unlimited_friends", "priority_support", "profile_badge", "remove_ads",
  "video", "custom_widget_frames", "camera_filter_sheet", "streak_recovery", "streak_reminders",
  "ai_looks", "aspect_ratio", "aspect_ratio_picker", "beauty_filter", "beauty_filters",
  "camera_color_filter", "camera_color_filters", "camera_controls", "camera_controls_redesign",
  "camera_controls_v2", "camera_filter", "camera_filter_palette", "camera_filters",
  "camera_looks", "camera_lut", "camera_luts", "camera_mode", "camera_mode_button",
  "camera_mode_picker", "camera_mode_selector", "camera_mode_toggle", "camera_modes",
  "camera_modes_picker", "camera_presets", "camera_style_filter", "camera_style_filters",
  "camera_timer", "camera_ultra_wide", "camera_viewfinder_controls", "camera_zoom",
  "countdown", "countdown_timer", "custom_looks", "direct_message_camera_reply",
  "face_filter", "face_filters", "grid_capture", "history_activity_reply",
  "history_photo_reply", "layout_picker", "locket_looks", "looks", "moment_photo_reply",
  "overlay_navigator", "overlay_navigator_enabled", "overlay_picker", "overlay_picker_enabled",
  "overlays", "photo_booth", "photo_reply", "photobooth", "photobooth_button",
  "photobooth_camera", "photobooth_icon", "photobooth_mode", "photobooth_strip", "presets",
  "reply_moment_photo", "reply_moment_with_photo", "self_timer", "style_filter",
  "style_filters", "timer", "viewfinder_controls", "viewfinder_redesign", "zoom",
  "zoom_controls", "zoom_selector"
];
var existingGates = tryParse(E.feature_gates) || {};
var existingGatesOverride = tryParse(E.feature_gates_override) || {};
for (var gk = 0; gk < ALL_GATE_KEYS.length; gk++) {
  existingGates[ALL_GATE_KEYS[gk]] = "enabled";
  existingGatesOverride[ALL_GATE_KEYS[gk]] = "enabled";
}

var existingCamera = tryParse(E.camera) || {};
Object.assign(existingCamera, {
  gold_max_duration: 60.0,
  goldMaxDuration: 60.0,
  max_duration: 60.0,
  maxDuration: 60.0,
  ultra_wide: true,
  ultraWide: true,
  volume_button: true,
  volumeButton: true,
  flash_button: true,
  flashButton: true,
  telephoto: true,
  srgb: true,
  lanczos: true,
  quality_mbps: 0.6,
  filters: true,
  looks: true,
  camera_filter: true,
  microphone: true,
  microphone_button: true,
  microphoneButton: true,
  camera_microphone: true,
  cameraMicrophone: true,
  camera_microphone_enabled: true,
  cameraMicrophoneEnabled: true,
  video_sound: true,
  videoSound: true,
  sound: true,
  audio: true,
  audio_enabled: true,
  sound_enabled: true,
  record_audio: true,
  timer: true,
  self_timer: true,
  countdown_timer: true
});

var existingCameraRoll = tryParse(E.camera_roll) || {};
Object.assign(existingCameraRoll, {
  gold_max_duration: 60.0,
  goldMaxDuration: 60.0,
  video_max_duration: 60.0,
  videoMaxDuration: 60.0,
  max_duration: 60.0,
  maxDuration: 60.0,
  trim_max_duration: 60.0,
  trimMaxDuration: 60.0,
  camera_roll_max_duration: 60.0,
  cameraRollMaxDuration: 60.0,
  quality_mbps: 0.6,
  flash_button: true,
  flashButton: true
});

Object.assign(E, {
  cache_ttl_seconds: "0",
  client_cache_ttl_sec: "0",
  refresh_interval: "60",
  camera_filter_fetch_cache_max_age_seconds: "0",
  camera_filter_storage_bucket: "gs://locket-filters",
  storage_bucket: "gs://locket-img",
  storage_bucket_video: "gs://locket-video",
  cdn_domain_replacements: JSON.stringify({ "firebasestorage.googleapis.com": "cdn.locketcamera.com" }),
  cdn_domain_replacements_video: "true",
  profile_badge_visible: "true",
  feature_gates: JSON.stringify(existingGates),
  feature_gates_override: JSON.stringify(existingGatesOverride),
  camera: JSON.stringify(existingCamera),
  camera_roll: JSON.stringify(existingCameraRoll),
  live_photos: JSON.stringify({
    capture: true,
    video: true,
    viewing: true,
    catch_up: true,
    widget_playback: true,
    widget_looping_mode: "unseen"
  }),
  capture_classification_config: JSON.stringify({
    detection: true,
    debug_caption: false,
    expanded_sheet_legacy_support: true,
    display_reaction_suggestions: true
  }),
  upsell_features: JSON.stringify({
    app_icon_picker: true,
    camera_roll: true,
    camera_theme: true,
    locket_views: true,
    remove_ads: true,
    custom_widget_frames: true
  }),
  paywall_presentation_config: JSON.stringify({
    uid: "paywall_testflight",
    onboarding: false,
    after_sent_moment: false,
    on_foreground: false,
    interval: 2592000,
    profile_banner: true
  }),
  ai_looks: "true",
  ai_looks_enabled: "true",
  ai_stickers: "true",
  ai_stickers_enabled: "true",
  ai_filter_upsell: "false",
  stickers_feature_enabled: "true",
  stickers_enabled: "true",
  camera_stickers: "true",
  camera_stickers_enabled: "true",
  camera_sticker_button_enabled: "true",
  camera_controls: "true",
  camera_controls_redesign: "true",
  camera_looks_enabled: "true",
  camera_lut: "true",
  camera_lut_enabled: "true",
  camera_luts: "true",
  camera_luts_enabled: "true",
  camera_mode: "true",
  camera_mode_button: "true",
  camera_mode_button_enabled: "true",
  camera_mode_enabled: "true",
  camera_mode_picker: "true",
  camera_mode_picker_enabled: "true",
  camera_mode_selector: "true",
  camera_mode_selector_enabled: "true",
  camera_modes: "true",
  camera_modes_enabled: "true",
  camera_mode_options: JSON.stringify(["normal", "dual", "photobooth", "video"]),
  camera_modes_list: JSON.stringify(["normal", "dual", "photobooth", "video"]),
  camera_presets_enabled: "true",
  camera_styles_enabled: "true",
  camera_style_filters: "true",
  style_filters: "true",
  style_filters_enabled: "true",
  camera_theme_enabled: "true",
  gold_camera_themes: "true",
  camera_themes: JSON.stringify([
    { uid: "gold", title: "Gold", background: "#1C1A17", foreground: "#FFFFFF", accent: "#E5C158" },
    { uid: "hotToGo", title: "Hot To Go", background: "#2A0B12", foreground: "#FFFFFF", accent: "#FF4D4D" },
    { uid: "sunrise", title: "Sunrise", background: "#2A120A", foreground: "#FFFFFF", accent: "#FF9E2C" },
    { uid: "jewelry", title: "Jewelry", background: "#241A08", foreground: "#FFFFFF", accent: "#FFB800" },
    { uid: "mist", title: "Mist", background: "#1E242B", foreground: "#FFFFFF", accent: "#94A3B8" },
    { uid: "sea", title: "Sea", background: "#082220", foreground: "#FFFFFF", accent: "#14B8A6" },
    { uid: "neptune", title: "Neptune", background: "#0A1931", foreground: "#FFFFFF", accent: "#38BDF8" },
    { uid: "goulash", title: "Goulash", background: "#28110B", foreground: "#FFFFFF", accent: "#EA580C" },
    { uid: "orbit", title: "Orbit", background: "#1B0B2E", foreground: "#FFFFFF", accent: "#A855F7" },
    { uid: "bubbleGum", title: "Bubble Gum", background: "#2B0C1E", foreground: "#FFFFFF", accent: "#F472B6" },
    { uid: "cloud", title: "Cloud", background: "#18222D", foreground: "#FFFFFF", accent: "#7DD3FC" },
    { uid: "crystal", title: "Crystal", background: "#082026", foreground: "#FFFFFF", accent: "#22D3EE" },
    { uid: "midnight", title: "Midnight", background: "#09090B", foreground: "#FFFFFF", accent: "#CBD5E1" }
  ]),
  camera_filter_palette: "true",
  camera_filter_palette_enabled: "true",
  overlay_picker_enabled: "true",
  presets_enabled: "true",
  camera_ultra_wide_enabled: "true",
  camera_viewfinder_controls: "true",
  camera_viewfinder_controls_enabled: "true",
  camera_volume_button_enabled: "true",
  camera_zoom_controls_enabled: "true",
  camera_zoom_enabled: "true",
  layout_picker_enabled: "true",
  locket_looks: "true",
  locket_looks_enabled: "true",
  looks: "true",
  looks_enabled: "true",
  viewfinder_controls: "true",
  viewfinder_controls_enabled: "true",
  viewfinder_redesign: "true",
  viewfinder_redesign_enabled: "true",
  zoom_controls: "true",
  zoom_controls_enabled: "true",
  zoom_selector_enabled: "true",
  photobooth: "true",
  photobooth_enabled: "true",
  photo_booth_enabled: "true",
  photobooth_camera_enabled: "true",
  photobooth_strip_enabled: "true",
  photobooth_button_enabled: "true",
  photobooth_icon_enabled: "true",
  grid_capture_enabled: "true",
  multishot_enabled: "true",
  multi_shot_enabled: "true",
  timer_enabled: "true",
  camera_timer: "true",
  camera_timer_enabled: "true",
  self_timer_enabled: "true",
  camera_self_timer_enabled: "true",
  photo_timer_enabled: "true",
  capture_timer_enabled: "true",
  countdown_timer: "true",
  countdown_timer_enabled: "true",
  countdown_enabled: "true",
  camera_countdown_options: JSON.stringify([3, 5, 10]),
  reply_moment_photo_enabled: "true",
  photo_reply_enabled: "true",
  moment_photo_reply_enabled: "true",
  history_camera_reply_enabled: "true",
  camera_roll_preview_enabled: "true",
  camera_roll_video_enabled: "true",
  camera_roll_video_upload_enabled: "true",
  internal_camera_roll_video_upload_enabled: "true",
  longer_camera_roll_videos_enabled: "true",
  camera_roll_video_trimming_enabled: "true",
  camera_roll_video_max_duration: String(BUMP_DUR),
  camera_roll_max_duration: String(BUMP_DUR),
  camera_roll_duration: String(BUMP_DUR),
  max_video_duration: String(BUMP_DUR),
  video_max_duration: String(BUMP_DUR),
  video_trim_max_duration: String(BUMP_DUR),
  trim_max_duration: String(BUMP_DUR),
  gold_max_duration: String(BUMP_DUR),
  goldMaxDuration: String(BUMP_DUR),
  zoom_enabled: "true",
  video_sound_enabled: "true",
  microphone_enabled: "true",
  camera_microphone_enabled: "true"
});

var filterCount = injectAiCatalog(E);
walk(E, "");
var exHit = FORCE_EXPERIMENTS ? forceExperiments(E) : 0;

if (NOTIFY && typeof $notification !== "undefined") {
  $notification.post(
    "YangDvu AI · " + filterCount + " filter + bật " + changes.length + " cờ",
    "CamUI v2" + (exHit ? " · exp " + exHit : ""),
    changes.slice(0, MAX_LIST).join("\n") || "Catalog AI đã sẵn sàng"
  );
}

body.state = "UPDATE";
body.templateVersion = String(Date.now());

$done({ body: JSON.stringify(body) });
