import { BookOpen, CalendarDays, CheckCircle2, Compass, LayoutDashboard, Library, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PageBackground from '../components/PageBackground';
import { skillCourseCatalog } from '../data/skillCourseCatalog';
import './SkillDevelopmentPage.css';

type SkillSectionId = 'overview' | 'learning' | 'catalog' | 'schedule' | 'resources' | 'certificates';

interface SkillSection {
  id: SkillSectionId;
  label: string;
  path: string;
  icon: LucideIcon;
  description: string;
}

const sections: SkillSection[] = [
  { id: 'overview', label: 'Dashboard', path: '/skills', icon: LayoutDashboard, description: 'Your learning at a glance' },
  { id: 'learning', label: 'My Learning', path: '/skills/learning', icon: BookOpen, description: 'Courses you are enrolled in' },
  { id: 'catalog', label: 'Explore Courses', path: '/skills/catalog', icon: Compass, description: 'Find your next learning path' },
  { id: 'schedule', label: 'Schedule', path: '/skills/schedule', icon: CalendarDays, description: 'Upcoming learning activities' },
  { id: 'resources', label: 'Resources', path: '/skills/resources', icon: Library, description: 'Your study materials' },
  { id: 'certificates', label: 'Certificates', path: '/skills/certificates', icon: CheckCircle2, description: 'Achievements you have earned' },
];

const EmptySection = ({ title, detail }: { title: string; detail: string }) => (
  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-12 text-center sm:px-10">
    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-300/10 text-teal-200">
      <BookOpen className="h-7 w-7" aria-hidden="true" />
    </div>
    <h3 className="text-lg font-bold text-white">{title}</h3>
    <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-400">{detail}</p>
  </div>
);

const SkillDevelopmentPage: React.FC = () => {
  const { user } = useAuth();
  const pathname = useLocation().pathname.replace(/\/+$/, '');
  const activeSection = sections.find((section) => section.path === pathname) || sections[0];
  const ActiveIcon = activeSection.icon;

  return (
    <PageBackground theme="skills" texture="grid">
      <main className="min-h-[calc(100vh-4rem)] px-4 py-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <header className="mb-8 flex flex-col gap-5 border-b border-white/10 pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-teal-200">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Skill Development Portal
              </p>
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                {activeSection.id === 'overview' ? `Welcome${user?.name ? `, ${user.name.split(' ')[0]}` : ''}` : activeSection.label}
              </h1>
              <p className="mt-2 text-slate-300">{activeSection.description}</p>
            </div>
            <span className="w-fit rounded-full border border-amber-200/20 bg-amber-200/10 px-3 py-1.5 text-xs font-bold text-amber-100">
              Learning portal foundation
            </span>
          </header>

          <div className="grid gap-7 lg:grid-cols-[230px_minmax(0,1fr)]">
            <nav aria-label="Skill Development sections" className="flex gap-2 overflow-x-auto pb-2 lg:block lg:space-y-2 lg:overflow-visible lg:pb-0">
              {sections.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection.id === section.id;
                return (
                  <Link
                    key={section.id}
                    to={section.path}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors lg:w-full ${
                      isActive
                        ? 'bg-teal-300 text-[#082b33] shadow-lg shadow-teal-950/20'
                        : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {section.label}
                  </Link>
                );
              })}
            </nav>

            <section aria-labelledby="skill-section-heading" className="min-w-0">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-300/10 text-teal-200">
                  <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="skill-section-heading" className="text-xl font-bold text-white">{activeSection.label}</h2>
                  <p className="text-sm text-slate-400">{activeSection.description}</p>
                </div>
              </div>

              {activeSection.id === 'overview' ? (
                <>
                  <div className="mb-6 grid gap-4 sm:grid-cols-3">
                    {[
                      { label: 'Enrolled courses', value: '—' },
                      { label: 'Learning hours', value: '—' },
                      { label: 'Certificates earned', value: '—' },
                    ].map((stat) => (
                      <article key={stat.label} className="rounded-2xl border border-white/10 bg-[#102e38]/80 p-5">
                        <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                        <p className="mt-2 text-3xl font-black text-white">{stat.value}</p>
                      </article>
                    ))}
                  </div>
                  <div className="mb-6 rounded-2xl border border-teal-200/15 bg-teal-300/[0.06] p-5 text-sm leading-6 text-teal-50/90">
                    The catalog includes practical courses in personal development, career planning, process improvement, computer applications, and Excel. Enrollment and progress tracking will appear here when connected to student learning data.
                  </div>
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-white">Pick up where you left off</h3>
                      <p className="mt-1 text-sm text-slate-400">Your enrolled skill courses will be listed here.</p>
                    </div>
                    <Link to="/courses" className="text-sm font-bold text-teal-200 hover:text-teal-100">
                      Explore courses
                    </Link>
                  </div>
                  <EmptySection title="Your learning space is ready" detail="There are no skill courses connected to your account yet. Explore the catalog to see the course area." />
                </>
              ) : activeSection.id === 'catalog' ? (
                <div className="skill-course-grid grid gap-5 xl:grid-cols-2">
                  {skillCourseCatalog.map((course, index) => {
                    const CourseIcon = [Sparkles, Compass, LayoutDashboard, Library, CalendarDays][index];
                    return (
                      <article
                        key={course.id}
                        className="skill-course-card rounded-2xl border border-white/10 bg-[#102e38]/80 p-5 sm:p-6"
                        style={{ animationDelay: `${index * 90}ms` }}
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-300/10 text-teal-200">
                            <CourseIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-teal-200">Course {index + 1}</p>
                            <h3 className="mt-1 text-lg font-bold text-white">{course.title}</h3>
                            <p className="mt-2 text-sm leading-6 text-slate-300">{course.description}</p>
                          </div>
                        </div>
                        <div className="mt-5">
                          <h4 className="text-sm font-bold text-white">Course outline</h4>
                          <ol className="mt-2 space-y-2">
                            {course.modules.slice(0, 3).map((module, moduleIndex) => (
                              <li key={module} className="flex gap-3 text-sm leading-5 text-slate-300">
                                <span className="font-bold text-teal-200">{String(moduleIndex + 1).padStart(2, '0')}</span>
                                {module}
                              </li>
                            ))}
                          </ol>
                        </div>
                        <details className="skill-course-details mt-4 border-t border-white/10 pt-4">
                          <summary className="cursor-pointer text-sm font-bold text-teal-200 hover:text-teal-100">
                            View learning objectives and full outline
                          </summary>
                          <div className="mt-4">
                            <h4 className="text-sm font-bold text-white">Learning objectives</h4>
                            <ul className="mt-2 space-y-2">
                              {course.learningObjectives.map((objective) => (
                                <li key={objective} className="flex gap-2 text-sm leading-5 text-slate-300">
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-200" aria-hidden="true" />
                                  {objective}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="mt-4">
                            <h4 className="text-sm font-bold text-white">Full course outline</h4>
                            <ol className="mt-2 space-y-2">
                              {course.modules.map((module, moduleIndex) => (
                                <li key={module} className="flex gap-3 text-sm leading-5 text-slate-300">
                                  <span className="font-bold text-teal-200">{String(moduleIndex + 1).padStart(2, '0')}</span>
                                  {module}
                                </li>
                              ))}
                            </ol>
                          </div>
                        </details>
                      </article>
                    );
                  })}
                </div>
              ) : activeSection.id === 'learning' ? (
                <EmptySection title="No courses to show yet" detail="When you enroll in a skill course, lessons, progress, and continue-learning actions will appear here." />
              ) : activeSection.id === 'schedule' ? (
                <EmptySection title="Nothing scheduled yet" detail="Upcoming live sessions, deadlines, and learning activities will be collected here." />
              ) : activeSection.id === 'resources' ? (
                <EmptySection title="Your resources will live here" detail="Course materials, lesson notes, and downloadable resources will be organized in this section." />
              ) : (
                <EmptySection title="No certificates yet" detail="Certificates earned from completed skill courses will be available here." />
              )}
            </section>
          </div>
        </div>
      </main>
    </PageBackground>
  );
};

export default SkillDevelopmentPage;
