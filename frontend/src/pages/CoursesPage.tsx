import { useMemo, useState } from 'react';
import { CalendarDays, Compass, LayoutDashboard, Library, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { skillCourseCatalog } from '../data/skillCourseCatalog';
import './CoursesPage.css';

const courseIcons: Record<string, LucideIcon> = {
  'skill-development': Sparkles,
  'career-counseling': Compass,
  'operational-excellence': LayoutDashboard,
  'basic-computer-applications': Library,
  'advanced-excel': CalendarDays,
};

type CourseSort = 'recommended' | 'title' | 'modules';

export default function CoursesPage() {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<CourseSort>('recommended');
  const visibleCourses = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const matches = skillCourseCatalog.filter((course) => (
      !query || [
        course.title,
        course.description,
        ...course.learningObjectives,
        ...course.modules,
      ].some((value) => value.toLocaleLowerCase().includes(query))
    ));

    if (sortBy === 'title') return [...matches].sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === 'modules') return [...matches].sort((a, b) => b.modules.length - a.modules.length || a.title.localeCompare(b.title));
    return matches;
  }, [search, sortBy]);

  return (
    <main className="course-catalog-page min-h-[calc(100vh-4rem)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="course-catalog-heading mb-8 rounded-3xl border border-teal-100 bg-gradient-to-br from-teal-950 via-slate-900 to-slate-800 px-6 py-10 text-white shadow-xl sm:px-10">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-teal-200">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Skill Development
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Explore Courses</h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-300">
            Browse practical learning paths in personal development, career planning, process improvement, and digital skills.
          </p>
        </header>

        <div className="course-catalog-toolbar mb-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Available courses</h2>
              <p className="mt-1 text-sm text-slate-500" aria-live="polite">
                {visibleCourses.length} {visibleCourses.length === 1 ? 'course' : 'courses'} to explore
              </p>
            </div>
            <Link to="/skills" className="text-sm font-bold text-teal-800 hover:text-teal-950">
              Back to Skill Development
            </Link>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
            <label className="course-catalog-control">
              <span className="sr-only">Search courses</span>
              <Search className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search courses, topics, or skills"
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
            </label>
            <label className="course-catalog-control">
              <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-500">Sort by</span>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as CourseSort)}
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-800 outline-none"
                aria-label="Sort courses"
              >
                <option value="recommended">Recommended</option>
                <option value="title">Course name</option>
                <option value="modules">Most modules</option>
              </select>
            </label>
          </div>
        </div>

        <section aria-label="Skill Development courses" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleCourses.map((course, index) => {
            const CourseIcon = courseIcons[course.id] || Sparkles;
            return (
              <article
                key={course.id}
                className="course-catalog-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
                    <CourseIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-800">Learning path · {index + 1}</p>
                    <h3 className="mt-1 text-lg font-bold leading-6 text-slate-900">{course.title}</h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">{course.description}</p>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-slate-900">Course outline</h4>
                    <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800">{course.modules.length} modules</span>
                  </div>
                  <ol className="mt-3 space-y-2">
                    {course.modules.slice(0, 3).map((module, moduleIndex) => (
                      <li key={module} className="flex gap-3 text-sm leading-5 text-slate-600">
                        <span className="font-bold text-teal-800">{String(moduleIndex + 1).padStart(2, '0')}</span>
                        {module}
                      </li>
                    ))}
                  </ol>
                  <details className="course-catalog-details mt-3">
                    <summary className="cursor-pointer text-sm font-bold text-teal-800 hover:text-teal-950">
                      View full course details
                    </summary>
                    <div className="mt-3 space-y-4 rounded-xl bg-slate-50 p-4">
                      {course.modules.length > 3 && (
                        <ol start={4} className="space-y-2">
                          {course.modules.slice(3).map((module, moduleIndex) => (
                            <li key={module} className="flex gap-3 text-sm leading-5 text-slate-600">
                              <span className="font-bold text-teal-800">{String(moduleIndex + 4).padStart(2, '0')}</span>
                              {module}
                            </li>
                          ))}
                        </ol>
                      )}
                      <div>
                        <h5 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">What you’ll learn</h5>
                        <ul className="mt-2 space-y-2">
                          {course.learningObjectives.map((objective) => (
                            <li key={objective} className="flex gap-2 text-sm leading-5 text-slate-600">
                              <span className="text-teal-700" aria-hidden="true">✓</span>{objective}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </details>
                </div>
              </article>
            );
          })}
          {visibleCourses.length === 0 && (
            <div className="course-catalog-empty col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <h3 className="font-bold text-slate-900">No courses match that search</h3>
              <p className="mt-2 text-sm text-slate-600">Try a different topic or clear your search to see all learning paths.</p>
              <button type="button" onClick={() => setSearch('')} className="mt-4 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-800">
                Clear search
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
