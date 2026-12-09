import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AnatomyApiError,
  extractTopicsFromQuestions,
  fetchNextAnatomyBatch,
  getCachedAnatomyQuestions,
  parseAndValidateAnatomyRow,
  parseCopField,
  resetAnatomyApiCache,
} from '../services/anatomyApi';

describe('anatomyApi parsing & strict Anatomy filtering', () => {
  beforeEach(() => {
    resetAnatomyApiCache();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('parses cop values from indices, strings, letters, and arrays', () => {
    expect(parseCopField(0)).toEqual(['A']);
    expect(parseCopField(2)).toEqual(['C']);
    expect(parseCopField('1')).toEqual(['B']);
    expect(parseCopField('d')).toEqual(['D']);
    expect(parseCopField([2, 0])).toEqual(['A', 'C']);
    expect(parseCopField('3,1')).toEqual(['B', 'D']);
    expect(parseCopField(99)).toEqual([]);
  });

  it('accepts valid Anatomy questions and rejects non-Anatomy subjects', () => {
    const anatomyRow = parseAndValidateAnatomyRow({
      id: 'anat-1',
      question: 'Superior vena cava is derived from:',
      opa: 'Aortic arch',
      opb: 'Pharyngeal arch',
      opc: 'Cardinal vein',
      opd: 'Vitelline vein',
      cop: 2,
      choice_type: 'single',
      exp: 'Derived from cardinal vein.',
      subject_name: 'Anatomy',
      topic_name: 'Embryology',
    });

    expect(anatomyRow).not.toBeNull();
    expect(anatomyRow?.subjectName).toBe('Anatomy');
    expect(anatomyRow?.correctAnswers).toEqual(['C']);
    expect(anatomyRow?.topicName).toBe('Embryology');

    for (const nonAnatomy of ['Physiology', 'Pathology', 'Pharmacology', 'Medicine', 'Surgery']) {
      const rejected = parseAndValidateAnatomyRow({
        id: `non-${nonAnatomy}`,
        question: 'Sample question',
        opa: 'A',
        opb: 'B',
        opc: 'C',
        opd: 'D',
        cop: 0,
        choice_type: 'single',
        exp: null,
        subject_name: nonAnatomy,
        topic_name: 'General',
      });
      expect(rejected).toBeNull();
    }
  });

  it('rejects rows missing required fields or options and handles null explanations', () => {
    expect(
      parseAndValidateAnatomyRow({
        id: 'missing-opt',
        question: 'Question?',
        opa: 'Opt A',
        opb: '',
        opc: 'Opt C',
        opd: 'Opt D',
        cop: 0,
        subject_name: 'Anatomy',
      })
    ).toBeNull();

    const noExp = parseAndValidateAnatomyRow({
      id: 'no-exp-1',
      question: 'Lymph vessel draining posterior 1/3 of tongue:',
      opa: 'Basal',
      opb: 'Marginal',
      opc: 'Central',
      opd: 'Lateral',
      cop: 0,
      choice_type: 'multi',
      exp: null,
      subject_name: 'Anatomy',
      topic_name: null,
    });

    expect(noExp).not.toBeNull();
    expect(noExp?.explanation).toBeNull();
    expect(noExp?.choiceType).toBe('multi');
    expect(noExp?.topicName).toBe('Unspecified Topic');
  });

  it('extracts and counts topics from Anatomy questions only', () => {
    const q1 = parseAndValidateAnatomyRow({
      id: '1',
      question: 'Q1',
      opa: 'A',
      opb: 'B',
      opc: 'C',
      opd: 'D',
      cop: 0,
      subject_name: 'Anatomy',
      topic_name: 'Thorax',
    })!;
    const q2 = parseAndValidateAnatomyRow({
      id: '2',
      question: 'Q2',
      opa: 'A',
      opb: 'B',
      opc: 'C',
      opd: 'D',
      cop: 1,
      subject_name: 'Anatomy',
      topic_name: 'Thorax',
    })!;
    const q3 = parseAndValidateAnatomyRow({
      id: '3',
      question: 'Q3',
      opa: 'A',
      opb: 'B',
      opc: 'C',
      opd: 'D',
      cop: 2,
      subject_name: 'Anatomy',
      topic_name: 'Neuroanatomy',
    })!;

    expect(extractTopicsFromQuestions([q1, q2, q3])).toEqual([
      { name: 'Thorax', count: 2 },
      { name: 'Neuroanatomy', count: 1 },
    ]);
  });

  it('deduplicates records across batches and falls back to /rows when /filter fails', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        headers: new Headers(),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({
          num_rows_total: 3,
          rows: [
            {
              row_idx: 0,
              row: {
                id: 'dup-1',
                question: 'Anatomy Q1',
                opa: 'A',
                opb: 'B',
                opc: 'C',
                opd: 'D',
                cop: 0,
                subject_name: 'Anatomy',
                topic_name: 'Upper Limb',
              },
            },
            {
              row_idx: 1,
              row: {
                id: 'phys-1',
                question: 'Physiology Q',
                opa: 'A',
                opb: 'B',
                opc: 'C',
                opd: 'D',
                cop: 1,
                subject_name: 'Physiology',
                topic_name: 'Renal',
              },
            },
            {
              row_idx: 2,
              row: {
                id: 'dup-1',
                question: 'Anatomy Q1 Duplicate',
                opa: 'A',
                opb: 'B',
                opc: 'C',
                opd: 'D',
                cop: 0,
                subject_name: 'Anatomy',
                topic_name: 'Upper Limb',
              },
            },
          ],
        }),
      });

    vi.stubGlobal('fetch', mockFetch);

    const res = await fetchNextAnatomyBatch(100);
    expect(res.usedFilterEndpoint).toBe(false);
    expect(res.questions).toHaveLength(1);
    expect(res.questions[0].id).toBe('dup-1');
    expect(getCachedAnatomyQuestions()).toHaveLength(1);
  });

  it('throws friendly AnatomyApiError on HTTP 429 rate limit', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: new Headers({ 'Retry-After': '30' }),
      })
    );

    await expect(fetchNextAnatomyBatch(100)).rejects.toMatchObject({
      name: 'AnatomyApiError',
      info: {
        kind: 'rate_limit',
        retryAfterSeconds: 30,
      },
    });
    expect(AnatomyApiError).toBeDefined();
  });
});
