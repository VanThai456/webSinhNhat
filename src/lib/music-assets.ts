export type MusicCategory = "birthday" | "happy" | "gentle" | "festive" | "system";

export type MusicId =
  | "none"
  | "custom"
  | "happy-birthday"
  | "bday-nastelbom-1"
  | "bday-nastelbom-2"
  | "bday-nastelbom-3"
  | "bday-saavane"
  | "bday-subclair-1"
  | "bday-subclair-2"
  | "bday-mountain"
  | "happy-atlas-bg"
  | "happy-cheerful"
  | "happy-ukulele"
  | "happy-groza"
  | "happy-kulishov"
  | "happy-nastelbom-0"
  | "happy-nastelbom-1"
  | "happy-nastelbom-2"
  | "happy-kids"
  | "happy-vibes"
  | "gentle-piano"
  | "gentle-romantic-1"
  | "gentle-romantic-2"
  | "festive-party"
  | "festive-christmas"
  | "festive-flame"
  | "festive-spring-1"
  | "festive-spring-2"
  | "festive-lunar"
  | "festive-starostin"
  | "festive-bright"
  | "festive-gala";

export interface StudioMusicOption {
  category: MusicCategory;
  description: string;
  id: Exclude<MusicId, "custom">;
  name: string;
  src: string | null;
}

export const STUDIO_MUSIC_CATEGORIES: { id: "all" | Exclude<MusicCategory, "system">; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "birthday", label: "Sinh nhật" },
  { id: "happy", label: "Vui tươi" },
  { id: "gentle", label: "Nhẹ nhàng" },
  { id: "festive", label: "Lễ hội" },
];

export const STUDIO_MUSIC_OPTIONS: StudioMusicOption[] = [
  {
    category: "birthday",
    description: "Giai điệu Happy Birthday kinh điển, rộn ràng và ấm áp.",
    id: "happy-birthday",
    name: "Happy Birthday Truyền Thống",
    src: "/assets/music/andriig-birthday-happy-birthday-471211.mp3",
  },
  {
    category: "birthday",
    description: "Nhịp điệu chúc mừng sinh nhật tươi vui, dễ thương.",
    id: "bday-saavane",
    name: "Sinh Nhật Dễ Thương",
    src: "/assets/music/saavane-happy-birthday-happy-birthday-music-254480.mp3",
  },
  {
    category: "birthday",
    description: "Giai điệu sinh nhật hiện đại, sôi nổi cho mọi lứa tuổi.",
    id: "bday-nastelbom-1",
    name: "Happy Birthday Rộn Ràng",
    src: "/assets/music/nastelbom-happy-birthday-469282.mp3",
  },
  {
    category: "birthday",
    description: "Nhạc nền sinh nhật ấm áp, phù hợp tiệc gia đình.",
    id: "bday-nastelbom-2",
    name: "Happy Birthday Ấm Áp",
    src: "/assets/music/nastelbom-happy-birthday-471481.mp3",
  },
  {
    category: "birthday",
    description: "Phối khí trong trẻo, trẻ trung cho buổi tiệc tối.",
    id: "bday-nastelbom-3",
    name: "Happy Birthday Hiện Đại",
    src: "/assets/music/nastelbom-happy-birthday-495860.mp3",
  },
  {
    category: "birthday",
    description: "Âm sắc tươi sáng, mang lại không khí hân hoan.",
    id: "bday-subclair-1",
    name: "Sinh Nhật Tươi Sáng",
    src: "/assets/music/sub_clair-happy-birthday-578363.mp3",
  },
  {
    category: "birthday",
    description: "Giai điệu sinh nhật lung linh, nhẹ nhàng khoe ảnh.",
    id: "bday-subclair-2",
    name: "Sinh Nhật Lung Linh",
    src: "/assets/music/sub_clair-happy-birthday-592177.mp3",
  },
  {
    category: "birthday",
    description: "Nhạc chúc mừng ngọt ngào, dễ nghe suốt cả thiệp.",
    id: "bday-mountain",
    name: "Sinh Nhật Ngọt Ngào",
    src: "/assets/music/the_mountain-happy-birthday-508020.mp3",
  },
  {
    category: "happy",
    description: "Đàn ukulele mộc mạc, tươi tắn dưới ánh nắng mai.",
    id: "happy-ukulele",
    name: "Ukulele Nắng Mai",
    src: "/assets/music/atlasaudio-happy-ukulele-617574.mp3",
  },
  {
    category: "happy",
    description: "Nhịp nhạc vui nhộn, tinh nghịch dành cho bé yêu.",
    id: "happy-kids",
    name: "Tuổi Thơ Tinh Nghịch",
    src: "/assets/music/the_mountain-happy-kids-639596.mp3",
  },
  {
    category: "happy",
    description: "Giai điệu trẻ trung, chill nhẹ nhàng cho tiệc bạn bè.",
    id: "happy-vibes",
    name: "Happy Vibes Trẻ Trung",
    src: "/assets/music/velariomusic-happy-vibes-591803.mp3",
  },
  {
    category: "happy",
    description: "Nhạc nền tươi vui, nhịp đều dễ chịu khi cuộn thiệp.",
    id: "happy-atlas-bg",
    name: "Nền Tiệc Tươi Vui",
    src: "/assets/music/atlasaudio-background-happy-562628.mp3",
  },
  {
    category: "happy",
    description: "Âm thanh rộn ràng, tràn đầy năng lượng tích cực.",
    id: "happy-cheerful",
    name: "Năng Lượng Rộn Ràng",
    src: "/assets/music/atlasaudio-happy-cheerful-606260.mp3",
  },
  {
    category: "happy",
    description: "Tiết tấu hân hoan cho khoảnh khắc thổi nến.",
    id: "happy-groza",
    name: "Nhịp Điệu Hân Hoan",
    src: "/assets/music/gr0za-happy-happy-music-569345.mp3",
  },
  {
    category: "happy",
    description: "Giai điệu hứng khởi, phù hợp thiệp nhiều ảnh kỷ niệm.",
    id: "happy-kulishov",
    name: "Vũ Điệu Ngày Vui",
    src: "/assets/music/kulishov-happy-happy-music-625402.mp3",
  },
  {
    category: "happy",
    description: "Nhạc nền sáng trong cho ngày đặc biệt.",
    id: "happy-nastelbom-0",
    name: "Khoảnh Khắc Rạng Rỡ",
    src: "/assets/music/nastelbom-happy-490158.mp3",
  },
  {
    category: "happy",
    description: "Âm nhạc sôi nổi mở đầu bữa tiệc ấm cúng.",
    id: "happy-nastelbom-1",
    name: "Bữa Tiệc Sức Sống",
    src: "/assets/music/nastelbom-happy-happy-music-481659.mp3",
  },
  {
    category: "happy",
    description: "Giai điệu tươi mới lưu giữ ngày đáng nhớ.",
    id: "happy-nastelbom-2",
    name: "Ngày Vui Đáng Nhớ",
    src: "/assets/music/nastelbom-happy-happy-music-647403.mp3",
  },
  {
    category: "gentle",
    description: "Tiếng piano du dương, tinh tế và sang trọng.",
    id: "gentle-piano",
    name: "Piano Sinh Nhật Dịu Êm",
    src: "/assets/music/nastelbom-happy-happy-piano-513420.mp3",
  },
  {
    category: "gentle",
    description: "Giai điệu êm ái, sâu lắng cho tiệc người trưởng thành.",
    id: "gentle-romantic-1",
    name: "Giai Điệu Thanh Lịch",
    src: "/assets/music/atlasaudio-happy-wedding-645981.mp3",
  },
  {
    category: "gentle",
    description: "Âm hưởng ngọt ngào, thư thái và trang nhã.",
    id: "gentle-romantic-2",
    name: "Khúc Nhạc Ngọt Ngào",
    src: "/assets/music/atlasaudio-wedding-happy-648370.mp3",
  },
  {
    category: "festive",
    description: "Nhịp đếm ngược sôi động cho buổi tiệc tối hoành tráng.",
    id: "festive-party",
    name: "Đêm Tiệc Sôi Động",
    src: "/assets/music/alex-morgan-party-new-year-countdown-celebration-587385.mp3",
  },
  {
    category: "festive",
    description: "Âm thanh chuông vui tươi, ấm áp mùa lễ hội.",
    id: "festive-christmas",
    name: "Chuông Vui Lung Linh",
    src: "/assets/music/atlasaudio-happy-christmas-617573.mp3",
  },
  {
    category: "festive",
    description: "Giai điệu bùng nổ rực rỡ như pháo hoa chúc mừng.",
    id: "festive-flame",
    name: "Pháo Hoa Rực Rỡ",
    src: "/assets/music/bombinsound-new-year-holidays-new-yearx27s-flame-642088.mp3",
  },
  {
    category: "festive",
    description: "Không khí lễ hội Á Đông rộn ràng, sum vầy.",
    id: "festive-spring-1",
    name: "Sắc Xuân Rộn Ràng",
    src: "/assets/music/alivetunesmusic-chinese-new-year-118593.mp3",
  },
  {
    category: "festive",
    description: "Âm hưởng truyền thống tươi vui chúc phúc tuổi mới.",
    id: "festive-spring-2",
    name: "Hội Xuân Tưng Bừng",
    src: "/assets/music/hitslab-chinese-new-year-457514.mp3",
  },
  {
    category: "festive",
    description: "Nhạc lễ hội ấm áp cho tiệc đoàn viên gia đình.",
    id: "festive-lunar",
    name: "Á Đông Sum Vầy",
    src: "/assets/music/mfcc-chinese-lunar-new-year-484363.mp3",
  },
  {
    category: "festive",
    description: "Giai điệu hân hoan mang sắc thái truyền thống.",
    id: "festive-starostin",
    name: "Khúc Chúc Mừng",
    src: "/assets/music/starostin-chinese-new-year-482000.mp3",
  },
  {
    category: "festive",
    description: "Nhạc nền tươi sáng cho phần mở màn ấn tượng.",
    id: "festive-bright",
    name: "Mở Màn Tưng Bừng",
    src: "/assets/music/viacheslavstarostin-new-year-advertising-645414.mp3",
  },
  {
    category: "festive",
    description: "Khúc nhạc gala trang trọng và rộn ràng.",
    id: "festive-gala",
    name: "Dạ Tiệc Hoành Tráng",
    src: "/assets/music/viacheslavstarostin-new-year-new-year-music-645442.mp3",
  },
  {
    category: "system",
    description: "Không phát nhạc tự động.",
    id: "none",
    name: "Không có nhạc",
    src: null,
  },
];

export function isSafeAudioSource(value?: string): value is string {
  if (!value) return false;
  if (value.startsWith("/assets/music/")) return true;
  if (value.startsWith("data:audio/")) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function resolveInvitationMusicSrc(theme: {
  musicCustomDataUrl?: string;
  musicId?: MusicId;
}): string | null {
  const musicId = theme.musicId ?? "happy-birthday";
  if (musicId === "none") {
    return null;
  }
  if (musicId === "custom") {
    return isSafeAudioSource(theme.musicCustomDataUrl)
      ? theme.musicCustomDataUrl
      : null;
  }
  const matched = STUDIO_MUSIC_OPTIONS.find((item) => item.id === musicId);
  if (matched) {
    return matched.src;
  }
  return STUDIO_MUSIC_OPTIONS[0]?.src ?? null;
}
