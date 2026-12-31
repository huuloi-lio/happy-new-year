export interface WishSlide {
  id: string;
  mobileLines: string[];
  desktopLines: string[];
  heroTop?: string;
  fontStyle: 'display' | 'sans';
  holdSeconds: number;
  withCrestRing?: boolean;
  fullText: string;
}

export const CLASS_8A4_SLIDES: WishSlide[] = [
  {
    id: 'welcome',
    mobileLines: ['Chúc mừng năm mới', '8A4!'],
    desktopLines: ['Chúc mừng năm mới 8A4!'],
    fontStyle: 'display',
    holdSeconds: 4.0,
    fullText: 'Chúc mừng năm mới 8A4!',
  },
  {
    id: 'tet-lixi',
    mobileLines: ['Chúc cả lớp ăn Tết', 'vui hết nấc,', 'lì xì đầy túi,', 'bài tập vơi dần!'],
    desktopLines: ['Chúc cả lớp ăn Tết vui hết nấc,', 'lì xì đầy túi, bài tập vơi dần!'],
    fontStyle: 'sans',
    holdSeconds: 4.9,
    fullText: 'Chúc cả lớp ăn Tết vui hết nấc, lì xì đầy túi, bài tập vơi dần!',
  },
  {
    id: 'good-grades',
    mobileLines: ['Năm mới chúc', 'điểm cao tới tấp,', 'kiểm tra gặp đúng', 'bài đã ôn!'],
    desktopLines: ['Năm mới chúc điểm cao tới tấp,', 'kiểm tra gặp đúng bài đã ôn!'],
    fontStyle: 'sans',
    holdSeconds: 4.8,
    fullText: 'Năm mới chúc điểm cao tới tấp, kiểm tra gặp đúng bài đã ôn!',
  },
  {
    id: 'teamwork',
    mobileLines: ['Chúc cả lớp', 'luôn đoàn kết —', 'kể cả lúc chia nhóm', 'làm bài.'],
    desktopLines: ['Chúc cả lớp luôn đoàn kết —', 'kể cả lúc chia nhóm làm bài.'],
    fontStyle: 'sans',
    holdSeconds: 4.9,
    fullText: 'Chúc cả lớp luôn đoàn kết — kể cả lúc chia nhóm làm bài.',
  },
  {
    id: 'memories',
    mobileLines: ['Mong 8A4 năm nay', 'vừa học tốt,', 'vừa có thật nhiều', 'chuyện vui để nhớ!'],
    desktopLines: ['Mong 8A4 năm nay vừa học tốt,', 'vừa có thật nhiều chuyện vui để nhớ!'],
    fontStyle: 'sans',
    holdSeconds: 5.0,
    fullText: 'Mong 8A4 năm nay vừa học tốt, vừa có thật nhiều chuyện vui để nhớ!',
  },
  {
    id: 'finale-slogan',
    heroTop: '8A4',
    mobileLines: ['năm mới vui vẻ,', 'học hành “vào form”,', 'tình bạn bền lâu!'],
    desktopLines: ['năm mới vui vẻ, học hành “vào form”,', 'tình bạn bền lâu!'],
    fontStyle: 'display',
    holdSeconds: 5.2,
    fullText: '8A4 — năm mới vui vẻ, học hành “vào form”, tình bạn bền lâu!',
  },
  {
    id: 'eternal-crest',
    heroTop: '8A4',
    mobileLines: [],
    desktopLines: [],
    fontStyle: 'display',
    holdSeconds: 999,
    withCrestRing: true,
    fullText: '8A4',
  },
];
