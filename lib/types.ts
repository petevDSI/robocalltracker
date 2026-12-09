export type Phone = {
  number: string;
  lineType: string;
  carrier: string;
  dncDate: string; // YYYY-MM-DD
  dncProofId: string;
  consent: string;
  state?: string; // two letters, optional
};

export type Note = { text: string; at: string; source?: "machine" };

export type Call = {
  id: string;
  when: string; // wall-clock time on the user's phone: YYYY-MM-DDTHH:mm[:ss]
  timeZone: string;
  timeConfirmed: boolean;
  shown: string;
  callback: string;
  cnam: string;
  duration: string;
  outcome: string;
  voice: string;
  askedStop: boolean; // true only when the user answered Yes
  stopMethod: string;
  stopStatus?: "yes" | "no" | "unsure"; // absent = never answered (older calls, bulk imports)
  stopDate?: string; // when the stop request was made: YYYY-MM-DDTHH:mm, may be before this call
  stopRecipient?: string; // who or what number it went to
  autoFilled?: string[]; // form fields filled by automatic reading and left as read (names like "shown", "when")
  signs: string[];
  company: string;
  nameSource: string;
  pitch: string;
  web: string;
  askedFor: string[];
  money: string;
  disruption: string[];
  notes: Note[]; // first entry is never edited; corrections are appended
  fileIds: string[];
  createdAt: string;
};

export type EvidenceFile = {
  id: string;
  name: string;
  type: string;
  size: number;
  sha256: string;
  lastModified: number;
  addedAt: string;
  blob: Blob;
};

export type Filing = { id: string; where: string; ref: string; date: string };

export const EMPTY_PHONE: Phone = {
  number: "",
  lineType: "Wireless",
  carrier: "",
  dncDate: "",
  dncProofId: "",
  consent: "None that I know of",
};
