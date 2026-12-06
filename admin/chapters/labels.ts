import type { Locale } from 'immerslides';

/* The text of the follow switch and the chapter switches, in the two interface locales. */
export type ChapterLabels = {
  panel: string;
  chapters: string;
  shownCount: (shown: number, total: number) => string;
  loading: string;
  allOn: string;
  allOff: string;
  shown: string;
  hidden: string;
  switching: string;
  followTitle: string;
  followOn: string;
  followOff: string;
  hiddenWarning: string;
  showChapter: string;
};

const zhHant: ChapterLabels = {
  panel: '章節開關與跟隨',
  chapters: '章節開關',
  shownCount: (shown, total) => `已開放 ${shown} / ${total} 章`,
  loading: '載入中…',
  allOn: '全部開啟',
  allOff: '全部關閉',
  shown: '顯示中',
  hidden: '已隱藏',
  switching: '切換中…',
  followTitle: '觀眾跟著主控台',
  followOn: '開啟：觀眾畫面鎖定在主控台目前的投影片',
  followOff: '關閉：觀眾自己翻頁，看得到哪些章節由章節開關決定',
  hiddenWarning: '觀眾看不到這一頁，因為它所在的章節已隱藏。',
  showChapter: '顯示這一章',
};

const en: ChapterLabels = {
  panel: 'Chapter switches and follow',
  chapters: 'Chapters',
  shownCount: (shown, total) => `${shown} / ${total} shown`,
  loading: 'Loading…',
  allOn: 'All on',
  allOff: 'All off',
  shown: 'shown',
  hidden: 'hidden',
  switching: 'switching…',
  followTitle: 'Audience follows the presenter',
  followOn: 'On: the audience is locked to the presenter’s slide',
  followOff:
    'Off: the audience turns pages itself, and the chapter switches decide which chapters they see',
  hiddenWarning: 'The audience cannot see this slide: its chapter is hidden.',
  showChapter: 'Show this chapter',
};

/* Chinese is the default, as it is for the player and the console. */
export function chapterLabels(locale?: Locale): ChapterLabels {
  return locale === 'en' ? en : zhHant;
}
