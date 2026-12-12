import { skillCourseCatalog } from './skillCourseCatalog';

describe('skill development course catalog', () => {
  it('provides the five requested course areas with objectives and ordered modules', () => {
    expect(skillCourseCatalog.map(({ id }) => id)).toEqual([
      'skill-development',
      'career-counseling',
      'operational-excellence',
      'basic-computer-applications',
      'advanced-excel',
    ]);

    skillCourseCatalog.forEach((course) => {
      expect(course.title.trim()).not.toBe('');
      expect(course.description.trim()).not.toBe('');
      expect(course.learningObjectives.length).toBeGreaterThanOrEqual(3);
      expect(course.modules.length).toBeGreaterThanOrEqual(5);
      expect(course.learningObjectives.every((objective) => objective.trim().length > 0)).toBe(true);
      expect(course.modules.every((module) => module.trim().length > 0)).toBe(true);
    });
  });
});
