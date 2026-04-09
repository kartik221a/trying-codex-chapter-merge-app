export type SeparatorMode = 'stars' | 'image' | 'none';

export type FormattingSettings = {
  bodyFont: string;
  bodySize: number;
  headingSize: number;
  subheadingBold: boolean;
  subheadingAlign: 'left' | 'center';
  pageSize: '6x9';
  marginTop: number;
  marginBottom: number;
  marginInside: number;
  marginOutside: number;
  pageBreakPerChapter: boolean;
  separatorMode: SeparatorMode;
  separatorImagePath?: string;
  oddEvenHeaders: boolean;
};

export type Project = {
  id: string;
  name: string;
  files: string[];
  updatedAt: string;
};
