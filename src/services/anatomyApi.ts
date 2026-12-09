import type {
  AnatomyQuestion,
  ApiErrorInfo,
  ChoiceType,
  OptionKey,
  RawMedMCQARow,
  TopicSummary,
} from '../types/question';

export const MEDMCQA_DATASET = 'openlifescienceai/medmcqa';
export const MEDMCQA_CONFIG = 'default';
export const MEDMCQA_SPLIT = 'train';
export const DEFAULT_BATCH_SIZE = 100;

const FILTER_BASE_URL = 'https://datasets-server.huggingface.co/filter';
const ROWS_BASE_URL = 'https://datasets-server.huggingface.co/rows';

export interface FetchBatchResult {
  questions: AnatomyQuestion[];
  newlyAddedCount: number;
  totalDatasetMatches: number | null;
  hasMore: boolean;
  usedFilterEndpoint: boolean;
}

export class AnatomyApiError extends Error {
  readonly info: ApiErrorInfo;

  constructor(info: ApiErrorInfo) {
    super(info.message);
    this.name = 'AnatomyApiError';
    this.info = info;
  }
}

interface DatasetViewerResponse {
  rows?: Array<{
    row_idx?: number;
    row?: RawMedMCQARow;
  }>;
  num_rows_total?: number;
  partial?: boolean;
  error?: string;
}

const INDEX_TO_OPTION: Record<number, OptionKey> = {
  0: 'A',
  1: 'B',
  2: 'C',
  3: 'D',
};

const LETTER_TO_OPTION: Record<string, OptionKey> = {
  a: 'A',
  b: 'B',
  c: 'C',
  d: 'D',
};

const OPTION_ORDER: OptionKey[] = ['A', 'B', 'C', 'D'];

export function parseCopField(rawCop: unknown): OptionKey[] {
  const collected = new Set<OptionKey>();

  const handleSingle = (val: unknown) => {
    if (typeof val === 'number' && Number.isInteger(val)) {
      const mapped = INDEX_TO_OPTION[val];
      if (mapped) collected.add(mapped);
      return;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed.includes(',')) {
        trimmed.split(',').forEach((part) => handleSingle(part));
        return;
      }
      if (/^[0-3]$/.test(trimmed)) {
        const mapped = INDEX_TO_OPTION[Number(trimmed)];
        if (mapped) collected.add(mapped);
        return;
      }
      const lower = trimmed.toLowerCase();
      if (LETTER_TO_OPTION[lower]) {
        collected.add(LETTER_TO_OPTION[lower]);
      }
    }
  };

  if (Array.isArray(rawCop)) {
    rawCop.forEach(handleSingle);
  } else {
    handleSingle(rawCop);
  }

  return OPTION_ORDER.filter((key) => collected.has(key));
}

export function normalizeTopicName(rawTopic: unknown): {
  topicName: string;
  rawTopicName: string | null;
} {
  if (typeof rawTopic === 'string') {
    const trimmed = rawTopic.trim();
    if (trimmed.length > 0) {
      return { topicName: trimmed, rawTopicName: rawTopic };
    }
  }
  return { topicName: 'Unspecified Topic', rawTopicName: null };
}

export function parseAndValidateAnatomyRow(
  raw: RawMedMCQARow | undefined | null
): AnatomyQuestion | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  // Strict requirement: ONLY display questions where subject_name === "Anatomy"
  if (raw.subject_name !== 'Anatomy') {
    return null;
  }

  if (typeof raw.id !== 'string' || raw.id.trim().length === 0) {
    return null;
  }

  if (typeof raw.question !== 'string' || raw.question.trim().length === 0) {
    return null;
  }

  const opa = typeof raw.opa === 'string' ? raw.opa.trim() : '';
  const opb = typeof raw.opb === 'string' ? raw.opb.trim() : '';
  const opc = typeof raw.opc === 'string' ? raw.opc.trim() : '';
  const opd = typeof raw.opd === 'string' ? raw.opd.trim() : '';

  if (!opa || !opb || !opc || !opd) {
    return null;
  }

  const correctAnswers = parseCopField(raw.cop);
  if (correctAnswers.length === 0) {
    return null;
  }

  const rawChoiceType =
    typeof raw.choice_type === 'string' ? raw.choice_type.trim().toLowerCase() : 'single';
  const choiceType: ChoiceType =
    rawChoiceType === 'multi' || correctAnswers.length > 1 ? 'multi' : 'single';

  const explanation =
    typeof raw.exp === 'string' && raw.exp.trim().length > 0
      ? raw.exp.trim()
      : null;

  const { topicName, rawTopicName } = normalizeTopicName(raw.topic_name);

  return {
    id: raw.id.trim(),
    question: raw.question.trim(),
    options: [
      { key: 'A', text: opa },
      { key: 'B', text: opb },
      { key: 'C', text: opc },
      { key: 'D', text: opd },
    ],
    correctAnswers,
    choiceType,
    explanation,
    subjectName: 'Anatomy',
    topicName,
    rawTopicName,
  };
}

export function extractTopicsFromQuestions(
  questions: readonly AnatomyQuestion[]
): TopicSummary[] {
  const counts = new Map<string, number>();

  for (const q of questions) {
    if (q.subjectName !== 'Anatomy') continue;
    counts.set(q.topicName, (counts.get(q.topicName) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

// In-memory session cache so previously retrieved questions are reused across pages and quizzes
interface SessionCacheState {
  questionsMap: Map<string, AnatomyQuestion>;
  nextOffset: number;
  totalDatasetMatches: number | null;
  usingFallbackRowsEndpoint: boolean;
  hasReachedEnd: boolean;
  inFlight: Promise<FetchBatchResult> | null;
}

const sessionCache: SessionCacheState = {
  questionsMap: new Map<string, AnatomyQuestion>(),
  nextOffset: 0,
  totalDatasetMatches: null,
  usingFallbackRowsEndpoint: false,
  hasReachedEnd: false,
  inFlight: null,
};

export function resetAnatomyApiCache(): void {
  sessionCache.questionsMap.clear();
  sessionCache.nextOffset = 0;
  sessionCache.totalDatasetMatches = null;
  sessionCache.usingFallbackRowsEndpoint = false;
  sessionCache.hasReachedEnd = false;
  sessionCache.inFlight = null;
}

export function getCachedAnatomyQuestions(): AnatomyQuestion[] {
  return Array.from(sessionCache.questionsMap.values());
}

export function getAnatomyCacheStatus() {
  return {
    cachedCount: sessionCache.questionsMap.size,
    nextOffset: sessionCache.nextOffset,
    totalDatasetMatches: sessionCache.totalDatasetMatches,
    hasMore: !sessionCache.hasReachedEnd,
    usingFallbackRowsEndpoint: sessionCache.usingFallbackRowsEndpoint,
  };
}

function buildFilterUrl(offset: number, length: number): string {
  const params = new URLSearchParams({
    dataset: MEDMCQA_DATASET,
    config: MEDMCQA_CONFIG,
    split: MEDMCQA_SPLIT,
    where: '"subject_name"=\'Anatomy\'',
    offset: String(offset),
    length: String(length),
  });
  return `${FILTER_BASE_URL}?${params.toString()}`;
}

function buildRowsUrl(offset: number, length: number): string {
  const params = new URLSearchParams({
    dataset: MEDMCQA_DATASET,
    config: MEDMCQA_CONFIG,
    split: MEDMCQA_SPLIT,
    offset: String(offset),
    length: String(length),
  });
  return `${ROWS_BASE_URL}?${params.toString()}`;
}

async function fetchJsonWithHandling(url: string): Promise<DatasetViewerResponse> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
  } catch {
    throw new AnatomyApiError({
      kind: 'network',
      message:
        'Unable to reach the Hugging Face question service. Please check your internet connection and try again.',
    });
  }

  if (response.status === 429) {
    const retryAfterHeader = response.headers.get('Retry-After');
    const retrySeconds = retryAfterHeader ? Number.parseInt(retryAfterHeader, 10) : NaN;
    throw new AnatomyApiError({
      kind: 'rate_limit',
      message: Number.isFinite(retrySeconds)
        ? `The Hugging Face API rate limit was reached. Please wait about ${retrySeconds} seconds before loading more questions.`
        : 'The Hugging Face API rate limit was reached. Please wait a moment before loading more questions.',
      retryAfterSeconds: Number.isFinite(retrySeconds) ? retrySeconds : undefined,
    });
  }

  if (!response.ok) {
    throw new AnatomyApiError({
      kind: 'server',
      message:
        'The Hugging Face dataset service is temporarily unavailable. Please try again shortly.',
    });
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new AnatomyApiError({
      kind: 'invalid_response',
      message: 'Received an unexpected response format from the question service.',
    });
  }

  if (!data || typeof data !== 'object' || !Array.isArray((data as DatasetViewerResponse).rows)) {
    throw new AnatomyApiError({
      kind: 'invalid_response',
      message: 'The question service returned an incomplete dataset payload.',
    });
  }

  return data as DatasetViewerResponse;
}

export async function fetchNextAnatomyBatch(
  batchSize: number = DEFAULT_BATCH_SIZE
): Promise<FetchBatchResult> {
  if (sessionCache.hasReachedEnd) {
    return {
      questions: getCachedAnatomyQuestions(),
      newlyAddedCount: 0,
      totalDatasetMatches: sessionCache.totalDatasetMatches,
      hasMore: false,
      usedFilterEndpoint: !sessionCache.usingFallbackRowsEndpoint,
    };
  }

  if (sessionCache.inFlight) {
    return sessionCache.inFlight;
  }

  const runFetch = async (): Promise<FetchBatchResult> => {
    const length = Math.min(Math.max(1, batchSize), DEFAULT_BATCH_SIZE);
    let data: DatasetViewerResponse;
    let usedFilter = !sessionCache.usingFallbackRowsEndpoint;

    if (!sessionCache.usingFallbackRowsEndpoint) {
      try {
        data = await fetchJsonWithHandling(
          buildFilterUrl(sessionCache.nextOffset, length)
        );
      } catch (err) {
        // Only fall back to /rows if /filter fails with a non-rate-limit server/endpoint error
        if (err instanceof AnatomyApiError && err.info.kind === 'rate_limit') {
          throw err;
        }
        if (err instanceof AnatomyApiError && err.info.kind === 'network') {
          throw err;
        }
        sessionCache.usingFallbackRowsEndpoint = true;
        sessionCache.nextOffset = 0;
        usedFilter = false;
        data = await fetchJsonWithHandling(buildRowsUrl(sessionCache.nextOffset, length));
      }
    } else {
      data = await fetchJsonWithHandling(buildRowsUrl(sessionCache.nextOffset, length));
    }

    const rawRows = data.rows ?? [];
    if (usedFilter && typeof data.num_rows_total === 'number') {
      sessionCache.totalDatasetMatches = data.num_rows_total;
    }

    let newlyAddedCount = 0;
    for (const item of rawRows) {
      const parsed = parseAndValidateAnatomyRow(item?.row);
      if (parsed && !sessionCache.questionsMap.has(parsed.id)) {
        sessionCache.questionsMap.set(parsed.id, parsed);
        newlyAddedCount += 1;
      }
    }

    sessionCache.nextOffset += rawRows.length;

    if (
      rawRows.length === 0 ||
      rawRows.length < length ||
      (typeof data.num_rows_total === 'number' &&
        sessionCache.nextOffset >= data.num_rows_total)
    ) {
      sessionCache.hasReachedEnd = true;
    }

    if (sessionCache.questionsMap.size === 0 && sessionCache.hasReachedEnd) {
      throw new AnatomyApiError({
        kind: 'empty',
        message: 'No valid Anatomy questions were returned by the dataset service.',
      });
    }

    return {
      questions: getCachedAnatomyQuestions(),
      newlyAddedCount,
      totalDatasetMatches: sessionCache.totalDatasetMatches,
      hasMore: !sessionCache.hasReachedEnd,
      usedFilterEndpoint: usedFilter,
    };
  };

  sessionCache.inFlight = runFetch().finally(() => {
    sessionCache.inFlight = null;
  });

  return sessionCache.inFlight;
}

export async function ensureAnatomyQuestionCount(
  targetCount: number,
  maxBatches: number = 5
): Promise<FetchBatchResult> {
  let batchesRun = 0;
  let lastResult: FetchBatchResult = {
    questions: getCachedAnatomyQuestions(),
    newlyAddedCount: 0,
    totalDatasetMatches: sessionCache.totalDatasetMatches,
    hasMore: !sessionCache.hasReachedEnd,
    usedFilterEndpoint: !sessionCache.usingFallbackRowsEndpoint,
  };

  while (
    sessionCache.questionsMap.size < targetCount &&
    !sessionCache.hasReachedEnd &&
    batchesRun < maxBatches
  ) {
    lastResult = await fetchNextAnatomyBatch(DEFAULT_BATCH_SIZE);
    batchesRun += 1;
  }

  return lastResult;
}
