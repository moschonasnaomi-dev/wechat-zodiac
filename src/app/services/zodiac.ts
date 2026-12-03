import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

const ANIMALS = [
  'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
  'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig',
] as const;

const ELEMENTS = ['Metal', 'Water', 'Wood', 'Fire', 'Earth'] as const;

export interface ZodiacProfile {
  chineseName: string;
  pinyin: string;
  traits: string;
  luckyNumbers: number[];
}

const ZODIAC_PROFILES: Record<(typeof ANIMALS)[number], ZodiacProfile> = {
  Rat: { chineseName: '鼠', pinyin: 'Shǔ', traits: 'Quick, clever, and resourceful', luckyNumbers: [2, 3] },
  Ox: { chineseName: '牛', pinyin: 'Niú', traits: 'Patient, dependable, and strong', luckyNumbers: [1, 9] },
  Tiger: { chineseName: '虎', pinyin: 'Hǔ', traits: 'Brave, confident, and passionate', luckyNumbers: [1, 3, 4] },
  Rabbit: { chineseName: '兔', pinyin: 'Tù', traits: 'Gentle, thoughtful, and diplomatic', luckyNumbers: [3, 4, 6] },
  Dragon: { chineseName: '龙', pinyin: 'Lóng', traits: 'Ambitious, energetic, and charismatic', luckyNumbers: [1, 6, 7] },
  Snake: { chineseName: '蛇', pinyin: 'Shé', traits: 'Wise, graceful, and intuitive', luckyNumbers: [2, 8, 9] },
  Horse: { chineseName: '马', pinyin: 'Mǎ', traits: 'Energetic, independent, and warm', luckyNumbers: [2, 3, 7] },
  Goat: { chineseName: '羊', pinyin: 'Yáng', traits: 'Creative, kind, and peace-loving', luckyNumbers: [2, 7] },
  Monkey: { chineseName: '猴', pinyin: 'Hóu', traits: 'Curious, adaptable, and inventive', luckyNumbers: [1, 7, 8] },
  Rooster: { chineseName: '鸡', pinyin: 'Jī', traits: 'Honest, punctual, and observant', luckyNumbers: [5, 7, 8] },
  Dog: { chineseName: '狗', pinyin: 'Gǒu', traits: 'Loyal, sincere, and protective', luckyNumbers: [3, 4, 9] },
  Pig: { chineseName: '猪', pinyin: 'Zhū', traits: 'Kind, generous, and optimistic', luckyNumbers: [2, 5, 8] },
};

// Exact dates are listed for this range; dates outside it use the fallback below.
const LUNAR_NEW_YEAR = {
  1999: '1999-02-16', 2000: '2000-02-05', 2001: '2001-01-24',
  2002: '2002-02-12', 2003: '2003-02-01', 2004: '2004-01-22',
  2005: '2005-02-09', 2006: '2006-01-29', 2007: '2007-02-18',
  2008: '2008-02-07', 2009: '2009-01-26', 2010: '2010-02-14',
  2011: '2011-02-03', 2012: '2012-01-23', 2013: '2013-02-10',
  2014: '2014-01-31', 2015: '2015-02-19', 2016: '2016-02-08',
  2017: '2017-01-28', 2018: '2018-02-16', 2019: '2019-02-05',
  2020: '2020-01-25', 2021: '2021-02-12', 2022: '2022-02-01',
  2023: '2023-01-22', 2024: '2024-02-10', 2025: '2025-01-29',
  2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26',
  2029: '2029-02-13', 2030: '2030-02-03',
} as const;

export interface ZodiacQuote {
  chinese: string;
  pinyin: string;
  english: string;
}

const ANIMAL_WISDOM: Record<(typeof ANIMALS)[number], ZodiacQuote & { proverb: string }> = {
  Rat: {
    chinese: '见微知著',
    pinyin: 'jiàn wēi zhī zhù',
    english: 'See the great in the small; notice what others overlook.',
    proverb: 'Look beyond the immediate and plan for lasting success.',
  },
  Ox: {
    chinese: '勤能补拙',
    pinyin: 'qín néng bǔ zhuō',
    english: 'Hard work can make up for a lack of talent.',
    proverb: 'Steady effort turns difficult work into achievement.',
  },
  Tiger: {
    chinese: '虎虎生威',
    pinyin: 'hǔ hǔ shēng wēi',
    english: 'A tiger brings vigor and commanding strength.',
    proverb: 'Meet each challenge with courage and momentum.',
  },
  Rabbit: {
    chinese: '守得云开见月明',
    pinyin: 'shǒu de yún kāi jiàn yuè míng',
    english: 'When the clouds clear, the moon shines again.',
    proverb: 'Patience brings clarity; cherish what is close to you.',
  },
  Dragon: {
    chinese: '鲤鱼跃龙门',
    pinyin: 'lǐ yú yuè lóng mén',
    english: 'A carp leaping over the Dragon Gate achieves a great transformation.',
    proverb: 'Great transformation begins with a bold leap.',
  },
  Snake: {
    chinese: '深谋远虑',
    pinyin: 'shēn móu yuǎn lǜ',
    english: 'Plan deeply and consider the distant future.',
    proverb: 'Thoughtful planning finds a way forward.',
  },
  Horse: {
    chinese: '马到成功',
    pinyin: 'mǎ dào chéng gōng',
    english: 'Arrive like a galloping horse and achieve success at once.',
    proverb: 'A thousand-mile journey begins with the step you take today.',
  },
  Goat: {
    chinese: '和气生财',
    pinyin: 'hé qì shēng cái',
    english: 'Harmony and goodwill create prosperity.',
    proverb: 'Harmony and cooperation make the whole stronger.',
  },
  Monkey: {
    chinese: '聪明机智',
    pinyin: 'cōng míng jī zhì',
    english: 'Meet every challenge with intelligence and wit.',
    proverb: 'Stay curious, adaptable, and ready to find another way.',
  },
  Rooster: {
    chinese: '闻鸡起舞',
    pinyin: 'wén jī qǐ wǔ',
    english: 'Rise at the rooster call and practice with determined purpose.',
    proverb: 'Consistent effort brings a brighter tomorrow.',
  },
  Dog: {
    chinese: '忠诚为本',
    pinyin: 'zhōng chéng wéi běn',
    english: 'Let loyalty and integrity be the foundation.',
    proverb: 'Trust and loyalty are built through daily actions.',
  },
  Pig: {
    chinese: '知足常乐',
    pinyin: 'zhī zú cháng lè',
    english: 'Those who are content will always find happiness.',
    proverb: 'Contentment makes room for lasting happiness.',
  },
};

const ANIMAL_CHINESE_NAMES: Record<(typeof ANIMALS)[number], string> = {
  Rat: '鼠', Ox: '牛', Tiger: '虎', Rabbit: '兔', Dragon: '龙',
  Snake: '蛇', Horse: '马', Goat: '羊', Monkey: '猴', Rooster: '鸡',
  Dog: '狗', Pig: '猪',
};

@Injectable({ providedIn: 'root' })
export class ZodiacService {
  private readonly router = inject(Router);

  // Source signals initialized from the shareable URL.
  private readonly _birthDate = signal<string>(this.readBirthDateFromUrl());
  private readonly _quoteIndex = signal<number>(this.readQuoteIndexFromUrl());
  readonly birthDate = this._birthDate.asReadonly();
  readonly quoteIndex = this._quoteIndex.asReadonly();
  readonly birthday = this.birthDate;

  readonly birthYear = computed<number | null>(() => {
    const value = this._birthDate();
    if (!this.isValidBirthday(value)) return null;

    const calendarYear = Number(value.slice(0, 4));
    // The zodiac year changes at Lunar New Year, not at January 1.
    const boundary = LUNAR_NEW_YEAR[calendarYear as keyof typeof LUNAR_NEW_YEAR];
    if (boundary) return value < boundary ? calendarYear - 1 : calendarYear;

    // Outside the lookup range, use an approximate February boundary.
    const fallbackBoundary = `${calendarYear}-02-${calendarYear % 2 === 0 ? '12' : '02'}`;
    return value < fallbackBoundary ? calendarYear - 1 : calendarYear;
  });

  readonly lunarZodiacYear = computed<number | null>(() => this.birthYear());

  readonly chineseName = computed<string>(() => {
    const animal = this.animal();
    return ZODIAC_PROFILES[animal as (typeof ANIMALS)[number]]?.chineseName ?? '—';
  });

  readonly pinyin = computed<string>(() =>
    ZODIAC_PROFILES[this.animal() as (typeof ANIMALS)[number]]?.pinyin ?? '—'
  );

  readonly traits = computed<string>(() =>
    ZODIAC_PROFILES[this.animal() as (typeof ANIMALS)[number]]?.traits ?? '—'
  );

  readonly luckyNumbers = computed<number[]>(() =>
    ZODIAC_PROFILES[this.animal() as (typeof ANIMALS)[number]]?.luckyNumbers ?? []
  );

  readonly animal = computed<string>(() => {
    const year = this.birthYear();
    if (year === null) return '—';
    // The zodiac is a repeating 12-year cycle, with year 4 corresponding to the Rat.
    const index = (((year - 4) % 12) + 12) % 12;
    return ANIMALS[index];
  });

  readonly element = computed<string>(() => {
    const year = this.birthYear();
    if (year === null) return '—';
    // The birth year's final digit determines its Heavenly Stem element.
    const lastDigit = ((year % 10) + 10) % 10;
    if (lastDigit === 0 || lastDigit === 1) return 'Metal';
    if (lastDigit === 2 || lastDigit === 3) return 'Water';
    if (lastDigit === 4 || lastDigit === 5) return 'Wood';
    if (lastDigit === 6 || lastDigit === 7) return 'Fire';
    return 'Earth';
  });

  readonly elementHanzi = computed<string>(() => {
    const elements: Record<string, string> = {
      Metal: '金', Water: '水', Wood: '木', Fire: '火', Earth: '土',
    };
    return elements[this.element()] ?? '—';
  });

  readonly yinYang = computed<'Yin' | 'Yang' | '—'>(() => {
    const year = this.birthYear();
    if (year === null) return '—';
    return year % 2 === 0 ? 'Yang' : 'Yin';
  });

  readonly force = computed<'阴 Yin' | '阳 Yang' | '—'>(() => {
    const year = this.birthYear();
    if (year === null) return '—';
    return year % 2 === 0 ? '阳 Yang' : '阴 Yin';
  });

  readonly forceDescription = computed<string>(() => {
    if (this.force() === '—') return 'Choose a valid birthday.';
    const isYang = this.force().includes('Yang');
    return isYang
      ? `${this.element()} energy is expressed outwardly with confidence and initiative.`
      : `${this.element()} energy is expressed quietly through reflection and careful timing.`;
  });

  readonly quote = computed<ZodiacQuote>(() => {
    const animal = this.animal();
    const wisdom = ANIMAL_WISDOM[animal as (typeof ANIMALS)[number]];
    return wisdom
      ? { chinese: wisdom.chinese, pinyin: wisdom.pinyin, english: wisdom.english }
      : { chinese: '—', pinyin: '', english: 'Choose a valid birthday to discover your zodiac wisdom.' };
  });

  readonly proverb = computed<string>(() => {
    const animal = this.animal();
    return ANIMAL_WISDOM[animal as (typeof ANIMALS)[number]]?.proverb
      ?? 'Choose a valid birthday to discover your zodiac proverb.';
  });

  readonly chineseQuote = computed<string>(() => this.quote().chinese);
  readonly englishQuote = computed<string>(() => this.quote().english);

  readonly currentQuote = computed<ZodiacQuote>(() => {
    const wisdom = this.quote();
    const elementQuotes: Record<string, ZodiacQuote> = {
      Wood: { chinese: '青出于蓝而胜于蓝', pinyin: 'qīng chữ yú lán ér shèng yú lán', english: 'Growth comes from building beyond those who taught you.' },
      Fire: { chinese: '星星之火可以燎原', pinyin: 'xīngxīng zhī huǒ kě yǐ liáo yuán', english: 'Small courage and momentum can create lasting change.' },
      Earth: { chinese: '厚积薄发', pinyin: 'hòu jī bó fā', english: 'Patient preparation makes success ready to emerge.' },
      Metal: { chinese: '百炼成钢', pinyin: 'bǎi liàn chéng gāng', english: 'Repeated effort reveals your strongest qualities.' },
      Water: { chinese: '上善若水', pinyin: 'shàng shàn ruò shuǐ', english: 'Adaptability and wisdom flow around every obstacle.' },
    };
    const quotes = [wisdom, elementQuotes[this.element()]].filter(
      (item): item is ZodiacQuote => Boolean(item),
    );
    // Normalize negative or out-of-range URL indices into the available quote list.
    return quotes[((this._quoteIndex() % quotes.length) + quotes.length) % quotes.length];
  });

  setBirthDate(date: string, updateUrl = true): void {
    if (!this.isValidBirthday(date)) return;
    this._birthDate.set(date);
    // A changed birthday starts the insight cycle over; route hydration skips URL writes.
    this._quoteIndex.set(0);
    if (updateUrl) {
      const year = this.birthYear();
      const q = year === null
        ? 1
        : (((year - 4) % 12) + 12) % 12 + 1;
      this.router.navigate([], {
        queryParams: { bday: date, q, birthday: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
  }

  setBirthday(date: string, updateUrl = true): void {
    this.setBirthDate(date, updateUrl);
  }

  stepYear(delta: 1 | -1): void {
    const [year, month, day] = this._birthDate().split('-').map(Number);
    if (!year) return;
    // UTC avoids timezone shifts, and the month check rejects invalid dates such as Feb 29.
    const next = new Date(Date.UTC(year + delta, month - 1, day));
    if (next.getUTCMonth() !== month - 1) return;
    this.setBirthDate(next.toISOString().slice(0, 10));
  }

  nextRandomQuote(): void {
    const count = 2;
    let next = this._quoteIndex();
    // Keep the button visibly changing the insight when multiple choices exist.
    if (count > 1) {
      do {
        next = Math.floor(Math.random() * count);
      } while (next === this._quoteIndex());
    }
    this._quoteIndex.set(next);
  }

  private readBirthDateFromUrl(): string {
    if (typeof window === 'undefined') return '2000-01-01';
    const params = new URLSearchParams(window.location.search);
    const param = params.get('bday') ?? params.get('birthday');
    return param && this.isValidBirthday(param) ? param : '2000-01-01';
  }

  private readQuoteIndexFromUrl(): number {
    if (typeof window === 'undefined') return 0;
    const value = Number(new URLSearchParams(window.location.search).get('q'));
    return Number.isInteger(value) && value >= 0 ? value : 0;
  }

  private isValidBirthday(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1
      && date.getUTCDate() === day;
  }
}
