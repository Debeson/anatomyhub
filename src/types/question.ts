export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type ChoiceType = 'single' | 'multi';

export interface AnatomyOption {
  key: OptionKey;
  text: string;
}

export interface RawMedMCQARow {
  id?: unknown;
  question?: unknown;
  opa?: unknown;
  opb?: unknown;
  opc?: unknown;
  opd?: unknown;
  cop?: unknown;
  choice_type?: unknown;
  exp?: unknown;
  subject_name?: unknown;
  topic_name?: unknown;
}

export interface AnatomyQuestion {
  id: string;
  question: string;
  options: AnatomyOption[];
  correctAnswers: OptionKey[];
  choiceType: ChoiceType;
  explanation: string | null;
  subjectName: 'Anatomy';
  topicName: string;
  rawTopicName: string | null;
}

export interface TopicSummary {
  name: string;
  count: number;
}

export type ApiErrorKind =
  | 'network'
  | 'rate_limit'
  | 'server'
  | 'invalid_response'
  | 'empty';

export interface ApiErrorInfo {
  kind: ApiErrorKind;
  message: string;
  retryAfterSeconds?: number;
}
