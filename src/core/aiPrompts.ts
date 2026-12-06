export interface AiFilterPreset {
  id: string;
  name: string;
  category: string;
}

export const STICKER_ID_MAP: Record<string, string> = {
  stk_rose_flower: 'rose_flower',
  rose_flower: 'rose_flower',
  stk_shrek_ogre: 'shrek_ogre',
  shrek_ogre: 'shrek_ogre',
  stk_superhero_cape: 'superhero_cape',
  superhero_cape: 'superhero_cape',
  stk_spooky_ghost: 'spooky_ghost',
  spooky_ghost: 'spooky_ghost',
  stk_pirate_hat: 'pirate_hat',
  pirate_hat: 'pirate_hat',
  stk_volcano_lava: 'volcano_lava',
  volcano_lava: 'volcano_lava',
  stk_rain_storm: 'rain_storm',
  rain_storm: 'rain_storm',
  stk_fortnite_llama: 'fortnite_llama',
  fortnite_llama: 'fortnite_llama',
  stk_watercolor_art: 'watercolor_art',
  watercolor_art: 'watercolor_art',
  stk_golden_hour: 'golden_hour',
  golden_hour: 'golden_hour',
  stk_jungle_leaf: 'jungle_leaf',
  jungle_leaf: 'jungle_leaf',
  stk_cute_zombie: 'cute_zombie',
  cute_zombie: 'cute_zombie',
  stk_fireworks: 'fireworks',
  fireworks: 'fireworks',
  stk_new_year_2026: 'new_year_2026',
  new_year_2026: 'new_year_2026',
  stk_harry_potter: 'harry_potter',
  harry_potter: 'harry_potter',
  stk_minecraft: 'minecraft',
  minecraft: 'minecraft',
  stk_fire_flame: 'fire_flame',
  fire_flame: 'fire_flame',
  stk_giant_spider: 'giant_spider',
  giant_spider: 'giant_spider',
  stk_ocean_underwater: 'ocean_underwater',
  ocean_underwater: 'ocean_underwater',
  stk_ufo_alien: 'ufo_alien',
  ufo_alien: 'ufo_alien',
  stk_dio_disco: 'disco_lights',
  disco: 'disco_lights',
  disco_lights: 'disco_lights',
  stk_dio_pm2: 'locket',
  stk_dio_cash: 'cash_money',
  cash: 'cash_money',
  stk_dio_wedding: 'wedding',
  wedding: 'wedding',
  stk_dio_cowboy: 'cowboy_cowgirl',
  cowboy: 'cowboy_cowgirl',
  stk_dio_looksmaxing: 'looks_maxxing',
  looksmaxing: 'looks_maxxing',
  stk_dio_orange_wig: 'okay_wig',
  orange_wig: 'okay_wig',
  stk_dio_bleached_hair: 'blonde_bleached',
  bleached_hair: 'blonde_bleached',
  stk_dio_bob: 'bob_cut',
  bob: 'bob_cut',
  stk_dio_bearded: 'beard',
  bearded: 'beard',
  stk_dio_bearded_holiday: 'bearded',
  stk_dio_sweat_hearts: 'sweet_hearts',
  sweat_hearts: 'sweet_hearts',
  sweet_hearts: 'sweet_hearts',
  stk_dio_elf: 'elf_cutout',
  elf: 'elf_cutout',
  stk_dio_santa: 'santa_cutout',
  santa: 'santa_cutout',
  stk_dio_easter_bunny: 'easter_bunney_cutout',
  easter_bunny: 'easter_bunney_cutout',
  stk_dio_easter_chick: 'easter_chick_cutout',
  easter_chick: 'easter_chick_cutout',
  stk_dio_toothless: 'toothless',
  toothless: 'toothless',
  stk_dio_bye_brows: 'bye_brows',
  bye_brows: 'bye_brows',
  stk_dio_bowling_ball: 'bowling_ball',
  bowling_ball: 'bowling_ball',
  stk_dio_buns: 'buns',
  buns: 'buns',
  stk_dio_tatted: 'tatted',
  tatted: 'tatted',
  stk_dio_mohawk: 'mohawk',
  mohawk: 'mohawk',
  stk_dio_braces: 'braces',
  braces: 'braces',
  stk_dio_slimed: 'slimed',
  slimed: 'slimed',
  stk_dio_princess: 'princess',
  princess: 'princess',
  stk_dio_happy_birthday: 'happy_birthday',
  happy_birthday: 'happy_birthday',
  stk_dio_cutesy: 'cutesy',
  cutesy: 'cutesy',
  stk_dio_sticker_face: 'sticker_face',
  sticker_face: 'sticker_face',
  stk_dio_flower_crown: 'flower_crown',
  flower_crown: 'flower_crown',
  stk_dio_love_bug: 'love_bug',
  love_bug: 'love_bug',
  stk_dio_giraffe: 'giraffe',
  giraffe: 'giraffe',
  stk_dio_clown: 'clown',
  clown: 'clown',
  stk_dio_leprechaun: 'leprechaun',
  leprechaun: 'leprechaun',
  stk_dio_lucky_face: 'lucky_face',
  lucky_face: 'lucky_face',
  stk_dio_frosty: 'frosty',
  frosty: 'frosty',
  stk_dio_influencer: 'influencer',
  influencer: 'influencer',
  frame_berry_days: 'pb_strawberry',
  frame_happy_snap: 'pb_vintage',
  frame_sky_diary: 'pb_galaxy',
  frame_classic_pb: 'photoboot',
  ai_sweet_hearts: 'sweet_hearts',
};

export const AI_PROMPTS: Record<string, string> = {
  rose_flower:
    'Show the person in the photo with the exact same pose and background, but have them with a single rose in their mouth. If no person is present in the input, do not add anything to the output.',
  shrek_ogre:
    'Show the person in the photo with the exact same pose and background, but transform them into Shrek with rounded ears, and rustic clothing while preserving the pose. Keep their hairstyle, but make it look natural in the Shrek style.',
  superhero_cape:
    'Show the person in the photo with the exact same pose and background, but suit them up like a superhero in a blue and red outfit with a flowing cape while keeping their pose and framing identical.',
  spooky_ghost:
    'Show the person in the photo with the exact same pose, expression, and background, but subtly insert a realistic-looking ghost somewhere in the background. If no person is present, do not add any people to the output.',
  pirate_hat:
    'Show the person in the photo with the exact same pose and background, but dress them like a pirate from Pirates of the Caribbean while keeping their pose and facial expression identical.',
  volcano_lava:
    'Show the person in the photo with the exact same pose, background, and facial expression, but replace the ground with molten lava, glowing magma cracks, and volcanic sparks while keeping them rooted to the spot. If no face is present, do not show any people in the output, only ever show people who were in the original input image.',
  rain_storm:
    "Retain the exact pose, facial features, distance, and background from the original image. Dress the subject as a character from the Wuthering Heights movie. For Men: Dress them in the Jacob Elordi style with matching hair and outfit. For Women: Dress them in the Margot Robbie style with a dramatic historical-inspired glossy red gown and white puffed sleeve undershirt. Do not modify the person's physical features, body shape, or positioning.",
  fortnite_llama:
    'Show the person in the photo with the exact same pose, expression, and background, but make the entire scene look like it was rendered inside a video game, similar to the style of Fortnite. Show no extra overlays or text on top of the photo. If no person is present, do not add any people to the output.',
  watercolor_art:
    'Show the person in the photo with the exact same pose, expression, and background, but render the entire scene as a watercolor painting with flowing brush strokes. If no person is present, do not add any people to the output.',
  golden_hour:
    'Show the person in the photo with the exact same pose, expression, and background, but make the scene look like it was captured during peak golden hour with warm sunlight and long shadows. If no person is present, do not add any people to the output.',
  jungle_leaf:
    'Show the person in the photo with the exact same pose, background, and facial expression, but with their background surroundings overgrown with plants in a seamless way. The person and their background should remain in the same positions. If no face is present, do not show any people in the output, only ever show people who were in the original input image.',
  cute_zombie:
    'Show the person in the photo with the exact same pose and background, but turn them into a zombie while keeping their pose and expression identical.',
  fireworks:
    'Show the person in the photo with the exact same pose and background, but fill the scene with fireworks exploding in the night sky and reflecting colorful light onto the subject. Ensure the person is in the exact same pose and positioning within the frame.',
  new_year_2026:
    'Show the person in the photo with the exact same pose and background, but have them wearing decorative glasses that say Happy New Year 2026. Ensure the person is in the exact same pose and positioning within the frame.',
  harry_potter:
    'Show the person in the photo with the exact same pose and background, but show them as a character from Harry Potter wearing a robe of one of the four houses. Keep the pose and framing identical and do not change the background.',
  minecraft:
    'Show the person in the photo with the exact same pose, expression, and background, but make everything in the scene look like it was created from Minecraft-style blocks and show people as Minecraft characters.',
  fire_flame:
    'Show the persons in the photo with the exact same pose and background, but with a dramatic theatrical flame effect appearing just in front of the subject face, casting a soft warm glow without altering the person face or pose.',
  giant_spider:
    'Show the person in the photo with the exact same pose, expression, and background, but place a realistic spider perched on their shoulder or head. If no person is present, do not add any people to the output.',
  ocean_underwater:
    'Show the person in the photo with the exact same pose, background, and facial expression, but as if them and their surrounding environment were underwater with caustic blue light rays and bubbles.',
  ufo_alien:
    'Show the person in the photo with the exact same pose and background, but show a subtle UFO hovering in the sky or an alien hidden in the background.',
  disco_lights:
    'Show the persons in the photo with the exact same pose and background, with dynamic multicolored disco light spots and party beams cast naturally across the subject and room, modern iPhone HDR look.',
  influencer:
    'Show the persons in the photo with the exact same pose and background, with sculpted high-definition eyebrows, dramatic eyelashes, and glossy fuller lips in a photorealistic modern iPhone selfie style.',
  princess:
    'Show the person in the photo with the exact same pose and background, but portray them as a prince charming or a beautiful fairytale princess wearing royal attire.',
  looks_maxxing:
    'Show the persons in the photo with the exact same pose and background, keeping exact facial identity, with dramatic chiseled model lighting and studio portrait polish.',
  beard:
    'Show the persons in the photo with the exact same pose and background, with a dense natural full-length beard and mustache matching the subject natural hair color.',
  slimed:
    'Show the persons in the photo with the exact same pose and background, with thick glossy green slime splashing dynamically over shoulders and clothing, modern iPhone camera look.',
  cowboy_cowgirl:
    'Show the persons in the photo with the exact same pose and background, dressed in Western cowboy or cowgirl attire with a felt or spotted cowhide hat.',
  clown:
    'Show the persons in the photo with the exact same pose and background, styled playfully with a colorful curly clown wig, round red clown nose, and bright costume.',
  tatted:
    'Show the persons in the photo with the exact same pose and background, with a subtle Old English forehead tattoo reading Locket and a small heart tattoo below the cheek.',
  bye_brows:
    'Show the persons in the photo with the exact same pose and background, with eyebrow hair cleanly removed while preserving natural skin pores and expression.',
  bowling_ball:
    'Show the persons in the photo with the exact same pose and background, with a completely smooth bald head matching scene lighting.',
  blonde_bleached:
    'Show the persons in the photo with the exact same pose and background, with a short buzzed bleached blonde hairstyle following the natural head contour.',
  bob_cut:
    'Show the persons in the photo with the exact same pose and background, with hair styled into a neat chin-length bob cut framing the face.',
  mohawk:
    'Show the persons in the photo with the exact same pose and background, with a stylish mohawk hairstyle featuring closely shaved sides and raised textured center strip.',
  braces:
    'Show the persons in the photo with the exact same pose and background, smiling naturally to reveal colorful orthodontic braces on the teeth.',
  flower_crown:
    'Show the persons in the photo with the exact same pose and background, wearing a delicate mixed wildflower and greenery crown resting naturally on the hair.',
  giraffe:
    'Show the persons in the photo with the exact same pose and background, wearing a cozy plush giraffe onesie costume with the giraffe hood above their forehead.',
  leprechaun:
    'Show the person in the photo with the exact same pose and background, dressed in a green leprechaun costume with a buckled green top hat.',
  lucky_face:
    'Show the person in the photo with the exact same pose and background, adding subtle freckles across the nose and tiny green clover sticker decals on both cheeks.',
  elf_cutout:
    'Show the person in the photo with the exact same pose and background, dressed in a festive holiday Elf outfit and pointed hat.',
  santa_cutout:
    'Show the person in the photo with the exact same pose and background, dressed in a cozy red and white Santa Claus outfit and hat.',
  easter_chick_cutout:
    'Show the persons in the photo with the exact same pose and background, wearing a fluffy yellow Easter chick onesie hood costume.',
  easter_bunney_cutout:
    'Show the persons in the photo with the exact same pose and background, wearing a pastel Easter bunny plush hood and costume.',
  sweet_hearts:
    'Show the person in the photo with the exact same pose and background, surrounded by cute floating pink pastel hearts and soft romantic rosy glow.',
  okay_wig:
    'Show the person in the photo with the exact same pose and background, wearing a vibrant stylish orange bob wig.',
  toothless:
    'Show the person in the photo with the exact same pose and background, wearing playful Halloween toothless/vampire cutout styling.',
  buns:
    'Show the person in the photo with the exact same pose and background, with cute double space-bun hairstyles.',
  happy_birthday:
    'Show the person in the photo with the exact same pose and background, wearing a festive party hat surrounded by floating birthday confetti.',
  cutesy:
    'Show the person in the photo with the exact same pose and background, with soft pastel kawaii blush, sparkles, and dreamy film glow.',
  sticker_face:
    'Show the person in the photo with the exact same pose and background, adorned with playful colorful star and heart face stickers on both cheeks.',
  love_bug:
    'Show the person in the photo with the exact same pose and background, with cute pink ladybug blush and floating tiny hearts.',
  frosty:
    'Show the person in the photo with the exact same pose and background, in a crisp winter wonderland scene with gentle falling snowflakes and cool frosty tones.',
  cash_money:
    'Show the person in the photo with the exact same pose and background, surrounded by crisp falling dollar bills and golden studio rim light.',
  wedding:
    'Show the person in the photo with the exact same pose and background, dressed in elegant classic white wedding formal attire with soft floral bokeh.',
  bearded:
    'Show the person in the photo with the exact same pose and background, with a festive snowy holiday beard and warm cozy lighting.',
  locket:
    'Show the person in the photo with the exact same pose and background, styled with enchanting warm twilight Practical Magic 2 cinema lighting, subtle golden sparkles, and film grain.',
  photobooth:
    'Show the persons in the photo with the exact same pose and background, captured with a Korean photobooth 4-cut aesthetic, soft pastel studio lighting, clean skin tones, modern iPhone camera look.',
  photobooth_4cut:
    'Show the persons in the photo with the exact same pose and background, captured with a Korean photobooth 4-cut aesthetic, crisp softbox lighting, modern iPhone camera look.',
  photobooth_cute:
    'Show the persons in the photo with the exact same pose and background, captured with a cute pastel photobooth aesthetic, soft dreamy glow, modern iPhone camera look.',
  pb_strawberry:
    'Show the persons in the photo with the exact same pose and background, captured with a cute pastel strawberry pink photobooth aesthetic, soft rosy lighting, modern iPhone camera look.',
  pb_vintage:
    'Show the persons in the photo with the exact same pose and background, captured with vintage 90s film aesthetic, warm nostalgic tones, subtle film grain, modern iPhone camera look.',
  pb_galaxy:
    'Show the persons in the photo with the exact same pose and background, captured with dreamy galaxy stars lighting, soft violet-blue ambient glow, modern iPhone camera look.',
  pb_holo_4cut:
    'Show the persons in the photo with the exact same pose and background, captured with holographic Y2K aesthetic, iridescent chrome shine, cool neon highlights.',
  pb_scrapbook_ripped_4cut:
    'Show the persons in the photo with the exact same pose and background, captured with scrapbook vintage warm paper aesthetic and nostalgic analog color grading.',
  pb_ripped_paper_4cut:
    'Show the persons in the photo with the exact same pose and background, captured with artistic editorial collage lighting and soft studio shadows.',
  pb_denim_ripped_2x2:
    'Show the persons in the photo with the exact same pose and background, captured with stylish 90s denim blue aesthetic and cool studio tone.',
  photoboot:
    'Show the persons in the photo with the exact same pose and background, captured with classic black and white film photobooth aesthetic, dramatic soft contrast, crisp monochrome grain.',
  sticker_binh_luan_minh_tue:
    'Keep the person in the photo with the exact same pose and background, enhancing crisp modern social-video lighting and clean pastel highlights.',
  cmt_locket:
    'Keep the person in the photo with the exact same pose and background, styled with clean golden-warm Locket Vietnam portrait color grading.',
  khung_hello_kitty_pastel_ngot_ngao:
    'Show the person in the photo with the exact same pose and background, framed softly in a sweet pastel pink kawaii atmosphere with subtle sparkles and creamy dreamy lighting.',
  khung_hello_kitty_hong_pastel:
    'Show the person in the photo with the exact same pose and background, enhanced with soft baby-pink pastel bloom lighting and cute bow accents in the background.',
  khung_pastel_vien_ren:
    'Show the person in the photo with the exact same pose and background, with a delicate lace pastel vignette glow and gentle dreamy portrait lighting.',
  khung_hoa_pastel_vien_xanh_xinh:
    'Show the person in the photo with the exact same pose and background, surrounded by soft pastel blue floral bokeh accents and fresh airy daylight.',
  khung_spiderred:
    'Show the person in the photo with the exact same pose and background, with dynamic crimson red and cobalt comic-book rim lighting and subtle web motif energy.',
  khung_khong_gian_xanh_pastel:
    'Show the person in the photo with the exact same pose and background, in a serene pastel sky-blue dreamscape glow with soft clouds.',
  khung_ngoi_sao_hong_pastel:
    'Show the person in the photo with the exact same pose and background, surrounded by glowing pink pastel star bokeh and soft fairytale illumination.',
  khung_pastel_so_hai_cau:
    'Show the person in the photo with the exact same pose and background, with soft pastel coastal aesthetic lighting and gentle pearlescent highlights.',
  khung_shin_chan:
    'Show the person in the photo with the exact same pose and background, with cheerful playful warm pastel daylight and crisp comic-inspired vibrant colors.',
  khung_anh_hellokitty_v_sao:
    'Show the person in the photo with the exact same pose and background, with dreamy pastel pink and tiny golden star sparkles floating softly around the edges.',
  khung_xanh_tay_sao_vang:
    'Show the person in the photo with the exact same pose and background, bathed in soft mint-teal light with golden starlight shimmer.',
  sinh_nhat_hello_kitty:
    'Show the person in the photo with the exact same pose and background, in a joyful pastel pink birthday aesthetic with delicate bokeh confetti.',
  pb_single_y2k_silver_holo:
    'Show the person in the photo with the exact same pose and background, with sleek Y2K silver chrome metallic reflections and cool editorial flash lighting.',
  pb_single_denim_ripped:
    'Show the person in the photo with the exact same pose and background, with cool indigo 90s denim film tones and crisp street-snap contrast.',
  pb_single_film_nostalgia:
    'Show the person in the photo with the exact same pose and background, with warm 35mm analog film nostalgia, creamy highlights, and natural Kodak Portra color palette.',
  ai_tai_tho:
    'Show the person in the photo with the exact same pose, facial features, and background, wearing cute fluffy pastel bunny ears headband on top of their head, modern iPhone selfie lighting.',
  ai_mu_ngu_khoc:
    'Show the person in the photo with the exact same pose and background, wearing a funny cozy oversized blue-white striped sleeping cap with dramatic anime-style sparkle tears under the eyes.',
  ai_jollibee:
    'Show the person in the photo with the exact same pose and background, wearing a cheerful red-and-gold fast-food mascot cap and warm restaurant-bright iPhone camera lighting.',
  ai_nak_ve_than:
    'Show the person in the photo with the exact same pose and background, styled as an epic fantasy cyberpunk warrior wearing sleek glowing futuristic armor shoulders and subtle neon aura.',
  ai_gojo_satoru:
    'Show the person in the photo with the exact same pose and background, styled like Satoru Gojo from Jujutsu Kaisen wearing dark navy high-collar jujutsu attire, round dark sunglasses, spiky silver-white hair, and glowing blue infinity energy aura.',
  ai_shopee_food:
    'Show the person in the photo with the exact same pose and background, wearing a bright orange food delivery helmet and orange jacket with crisp outdoor daylight.',
};

export const AI_FILTER_PRESETS: AiFilterPreset[] = [
  { id: 'rose_flower', name: 'Ngậm Hoa Hồng', category: 'AI 3D Hot' },
  { id: 'shrek_ogre', name: 'Tai Ogre Shrek', category: 'Hóa trang' },
  { id: 'superhero_cape', name: 'Siêu Anh Hùng', category: 'Hóa trang' },
  { id: 'spooky_ghost', name: 'Bóng Ma Nhỏ', category: 'AI 3D Hot' },
  { id: 'pirate_hat', name: 'Mũ Cướp Biển', category: 'Hóa trang' },
  { id: 'volcano_lava', name: 'Núi Lửa Dung Nham', category: 'AI 3D Hot' },
  { id: 'rain_storm', name: 'Mưa Bão / Wuthering Heights', category: 'Hóa trang' },
  { id: 'fortnite_llama', name: 'Llama Fortnite 3D', category: 'AI 3D Hot' },
  { id: 'watercolor_art', name: 'Tranh Màu Nước', category: 'Nghệ thuật' },
  { id: 'golden_hour', name: 'Nắng Hoàng Hôn', category: 'Ánh sáng' },
  { id: 'jungle_leaf', name: 'Rừng Nhiệt Đới', category: 'Bối cảnh' },
  { id: 'cute_zombie', name: 'Zombie Chibi', category: 'Hóa trang' },
  { id: 'fireworks', name: 'Pháo Hoa Rực Rỡ', category: 'Sự kiện' },
  { id: 'harry_potter', name: 'Phù Thủy Hogwarts', category: 'Hóa trang' },
  { id: 'minecraft', name: 'Minecraft 3D', category: 'AI 3D Hot' },
  { id: 'fire_flame', name: 'Ngọn Lửa Rực Cháy', category: 'AI 3D Hot' },
  { id: 'giant_spider', name: 'Nhện Khổng Lồ', category: 'Hài hước' },
  { id: 'ocean_underwater', name: 'Thủy Cung Đại Dương', category: 'Bối cảnh' },
  { id: 'ufo_alien', name: 'UFO & Alien', category: 'AI 3D Hot' },
  { id: 'sweat_hearts', name: 'Sweet Hearts', category: 'Dễ thương' },
  { id: 'disco_lights', name: 'Đèn Disco Party', category: 'Ánh sáng' },
  { id: 'influencer', name: 'Makeup Influencer', category: 'Ngoại hình' },
  { id: 'princess', name: 'Công Chúa / Hoàng Tử', category: 'Hóa trang' },
  { id: 'beard', name: 'Râu Quai Nón', category: 'Ngoại hình' },
  { id: 'slimed', name: 'Slime Xanh', category: 'Hài hước' },
  { id: 'cowboy_cowgirl', name: 'Cao Bồi Viễn Tây', category: 'Hóa trang' },
  { id: 'clown', name: 'Chú Hề Vui Nhộn', category: 'Hóa trang' },
  { id: 'tatted', name: 'Hình Xăm Locket', category: 'Ngoại hình' },
  { id: 'bye_brows', name: 'Bay Lông Mày', category: 'Hài hước' },
  { id: 'bowling_ball', name: 'Trọc Đầu Bóng Loáng', category: 'Hài hước' },
  { id: 'blonde_bleached', name: 'Tóc Tẩy Buzz Cut', category: 'Ngoại hình' },
  { id: 'bob_cut', name: 'Tóc Bob Ngang Cằm', category: 'Ngoại hình' },
  { id: 'mohawk', name: 'Tóc Mohawk Cá Tính', category: 'Ngoại hình' },
  { id: 'braces', name: 'Niềng Răng Đủ Màu', category: 'Ngoại hình' },
  { id: 'flower_crown', name: 'Vương Miện Hoa Dại', category: 'Dễ thương' },
  { id: 'giraffe', name: 'Đồ Thú Hươu Cao Cổ', category: 'Hóa trang' },
  { id: 'leprechaun', name: 'Yêu Tinh Xanh', category: 'Ngày lễ' },
  { id: 'lucky_face', name: 'Tàn Nhang Cỏ 4 Lá', category: 'Dễ thương' },
  { id: 'frame_berry_days', name: 'Photobooth Berry Days', category: 'Photobooth' },
  { id: 'frame_happy_snap', name: 'Photobooth Happy Snap', category: 'Photobooth' },
  { id: 'frame_sky_diary', name: 'Photobooth Sky Diary', category: 'Photobooth' },
  { id: 'photobooth_4cut', name: 'Photobooth 4 Ô Hàn Quốc', category: 'Photobooth' },
  { id: 'photobooth_cute', name: 'Photobooth Cute Pastel', category: 'Photobooth' },
  { id: 'pb_holo_4cut', name: 'Photobooth Y2K Holo', category: 'Photobooth' },
  { id: 'pb_single_y2k_silver_holo', name: 'Khung Y2K Silver Holo', category: 'Photobooth' },
  { id: 'pb_single_film_nostalgia', name: 'Khung Film Hoài Cổ', category: 'Photobooth' },
  { id: 'khung_hello_kitty_pastel_ngot_ngao', name: 'Hello Kitty Ngọt Ngào', category: 'Khung Trend' },
  { id: 'locket', name: 'Practical Magic 2', category: 'Sự kiện' },
  { id: 'ai_tai_tho', name: 'Tai Thỏ Cute', category: 'AI 3D Hot' },
  { id: 'ai_gojo_satoru', name: 'Gojo Satoru', category: 'AI 3D Hot' },
  { id: 'ai_jollibee', name: 'Jollibee Vibe', category: 'Hóa trang' },
  { id: 'ai_nak_ve_than', name: 'Chiến Thần Neon', category: 'AI 3D Hot' },
  { id: 'ai_mu_ngu_khoc', name: 'Mũ Ngủ Khóc Nhè', category: 'Hài hước' },
  { id: 'ai_shopee_food', name: 'Shipper Cam', category: 'Hài hước' },
];

export function resolveAiPrompt(input: { filterId?: string; prompt?: string }): {
  canonicalFilterId: string;
  prompt: string;
  source: 'custom' | 'preset' | 'fallback';
} {
  const rawFilterId = (input.filterId || '').trim();
  const normalizedFilter = rawFilterId.toLowerCase();
  const unprefixedFilter = normalizedFilter.replace(/^(stk_dio_|stk_|ai_)/, '');
  const mappedId =
    STICKER_ID_MAP[normalizedFilter] ||
    (AI_PROMPTS[normalizedFilter] ? normalizedFilter : '') ||
    STICKER_ID_MAP[unprefixedFilter] ||
    unprefixedFilter ||
    'watercolor_art';

  const rawPrompt = (input.prompt || '').trim();
  if (rawPrompt) {
    const rawPromptLower = rawPrompt.toLowerCase();
    const unprefixedPrompt = rawPromptLower.replace(/^(stk_dio_|stk_|ai_)/, '');
    const mappedFromPrompt =
      STICKER_ID_MAP[rawPromptLower] ||
      (AI_PROMPTS[rawPromptLower] ? rawPromptLower : '') ||
      STICKER_ID_MAP[unprefixedPrompt] ||
      unprefixedPrompt;
    if (AI_PROMPTS[mappedFromPrompt]) {
      return { canonicalFilterId: mappedId, prompt: AI_PROMPTS[mappedFromPrompt], source: 'preset' };
    }
    if (AI_PROMPTS[rawPrompt]) {
      return { canonicalFilterId: mappedId, prompt: AI_PROMPTS[rawPrompt], source: 'preset' };
    }
    const looksLikeSlug = /^[a-z0-9_]+$/i.test(rawPrompt);
    if (!looksLikeSlug && rawPrompt.length >= 6) {
      return { canonicalFilterId: mappedId, prompt: rawPrompt, source: 'custom' };
    }
  }

  if (AI_PROMPTS[normalizedFilter]) {
    return { canonicalFilterId: normalizedFilter, prompt: AI_PROMPTS[normalizedFilter], source: 'preset' };
  }
  if (AI_PROMPTS[mappedId]) {
    return { canonicalFilterId: mappedId, prompt: AI_PROMPTS[mappedId], source: 'preset' };
  }

  const readable = mappedId.replace(/^(stk_|ai_)/, '').replace(/_/g, ' ');
  return {
    canonicalFilterId: mappedId,
    prompt: `Show the person in the photo with the exact same pose and background, styled with a ${readable} aesthetic and modern iPhone camera look.`,
    source: 'fallback',
  };
}
