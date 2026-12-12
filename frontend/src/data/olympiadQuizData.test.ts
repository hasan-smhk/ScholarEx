import {
  buildEligibilityQuestions,
  buildOlympiadQuestions,
  buildSelfAssessmentQuestions,
} from './olympiadQuizData';

describe('Olympiad quiz question sets', () => {
  it('builds 25 eligibility questions across the required sections in progressive difficulty', () => {
    const questions = buildEligibilityQuestions('foundation');

    expect(questions).toHaveLength(25);
    expect(questions.filter(({ section }) => section === 'Mental Maths')).toHaveLength(9);
    expect(questions.filter(({ section }) => section === 'Simple Maths')).toHaveLength(8);
    expect(questions.filter(({ section }) => section === 'Aptitude & Olympiad Thinking')).toHaveLength(8);
    expect(questions.map(({ difficulty }) => difficulty)).toEqual(
      [...questions].map(({ difficulty }) => difficulty).sort((a, b) => a - b)
    );
    expect(questions.every(({ answer, options }) => answer >= 0 && answer < options.length)).toBe(true);
  });

  it.each(['Maths', 'English', 'Science'] as const)(
    'builds a 50-question %s Olympiad with increasing challenge',
    (subject) => {
      const questions = buildOlympiadQuestions('intermediate', subject);

      expect(questions).toHaveLength(50);
      expect(questions.every(({ section }) => section === subject)).toBe(true);
      expect(questions[0].difficulty).toBeLessThan(questions[questions.length - 1].difficulty);
    }
  );

  it('builds a 60-question self-assessment with 20 questions per subject in sections', () => {
    const questions = buildSelfAssessmentQuestions('advanced');

    expect(questions).toHaveLength(60);
    expect(questions.filter(({ section }) => section === 'Maths')).toHaveLength(20);
    expect(questions.filter(({ section }) => section === 'English')).toHaveLength(20);
    expect(questions.filter(({ section }) => section === 'Science')).toHaveLength(20);
    expect(questions.every(({ answer, options }) => answer >= 0 && answer < options.length)).toBe(true);
  });
});
