export type Days = Array<{
  date: string;
  Personal: number;
  Professional: number;
  Combined: number;
}>;
export type Snapshot = {
  days: Days;
  languages: string[];
  personal: number[] | null;
  work: number[] | null;
  personalAsOf?: string;
};
