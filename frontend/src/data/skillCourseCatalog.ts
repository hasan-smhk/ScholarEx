export interface SkillCourse {
  id: string;
  title: string;
  description: string;
  learningObjectives: string[];
  modules: string[];
}

export const skillCourseCatalog: SkillCourse[] = [
  {
    id: 'skill-development',
    title: 'Skill Development: Personal and Professional Foundations',
    description: 'Build practical habits and transferable skills for learning, collaboration, and future work.',
    learningObjectives: [
      'Set achievable goals and plan learning tasks independently.',
      'Communicate ideas clearly and collaborate respectfully.',
      'Apply problem-solving, time-management, and feedback skills to everyday tasks.',
    ],
    modules: [
      'Self-awareness, strengths, and goal setting',
      'Learning strategies and time management',
      'Clear communication and active listening',
      'Teamwork, collaboration, and constructive feedback',
      'Creative thinking and structured problem-solving',
      'Digital responsibility and a personal development plan',
    ],
  },
  {
    id: 'career-counseling',
    title: 'Career Counseling: Explore and Plan Your Path',
    description: 'A guided introduction to understanding personal interests and making informed education and career choices.',
    learningObjectives: [
      'Identify personal interests, strengths, values, and areas to develop.',
      'Compare career and education options using reliable information.',
      'Create practical next steps for exploring and preparing for a chosen pathway.',
    ],
    modules: [
      'Interests, strengths, values, and self-reflection',
      'Career families and changing workplaces',
      'Researching roles, qualifications, and study pathways',
      'Comparing options and making informed decisions',
      'Setting education and experience goals',
      'Building a flexible career exploration plan',
    ],
  },
  {
    id: 'operational-excellence',
    title: 'Operational Excellence: Better Processes, Better Results',
    description: 'Learn foundational methods for understanding workflows, reducing avoidable friction, and improving quality.',
    learningObjectives: [
      'Describe how a process creates value for the people it serves.',
      'Map a simple workflow and identify delays, errors, or unnecessary steps.',
      'Use basic measures and structured problem-solving to suggest improvements.',
    ],
    modules: [
      'Customer needs, value, and process thinking',
      'Mapping workflows and clarifying handoffs',
      'Finding bottlenecks, waste, and common causes of errors',
      'Root-cause analysis and evidence-based problem-solving',
      'Small experiments and continuous improvement',
      'Quality measures, standard work, and sustaining improvements',
    ],
  },
  {
    id: 'basic-computer-applications',
    title: 'Basic Computer Applications: Essential Digital Skills',
    description: 'Develop confidence with everyday computer tasks, common productivity applications, and safe online practices.',
    learningObjectives: [
      'Navigate a computer, manage files, and use common settings confidently.',
      'Create and organize simple documents, spreadsheets, and presentations.',
      'Communicate online and protect personal information using safe practices.',
    ],
    modules: [
      'Computer basics, operating systems, and device care',
      'Keyboard, mouse, accessibility, and desktop navigation',
      'Files, folders, storage, and working with common file types',
      'Word processing and document formatting',
      'Spreadsheet and presentation application fundamentals',
      'Web browsing, email, privacy, and digital safety',
    ],
  },
  {
    id: 'advanced-excel',
    title: 'Advanced Excel: Analysis, Automation, and Reporting',
    description: 'Move beyond spreadsheet basics to organize, analyze, and communicate information efficiently.',
    learningObjectives: [
      'Combine advanced formulas and lookup techniques to solve practical data tasks.',
      'Clean, validate, and summarize datasets with tables, PivotTables, and charts.',
      'Build clear, reusable reports and streamline repeatable spreadsheet work.',
    ],
    modules: [
      'Structured tables, data types, and workbook design',
      'Logical, text, date, and dynamic array formulas',
      'Lookup and reference techniques for joining information',
      'Data validation, conditional formatting, and error checking',
      'PivotTables, PivotCharts, and interactive summaries',
      'Data import and transformation with Power Query',
      'Dashboard design, reporting, and workflow automation options',
    ],
  },
];
