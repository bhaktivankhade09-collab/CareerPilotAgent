export const TARGET_ROLES = [
  'AI/ML Engineer',
  'Data Analyst',
  'Data Scientist',
  'Generative AI Engineer',
  'Python Developer',
  'Full Stack Developer',
  'Software Engineer',
  'Cloud Engineer',
  'Cybersecurity Engineer',
  'Custom',
];

export const PROFICIENCY_LEVELS = ['Not Learned', 'Beginner', 'Intermediate', 'Advanced'];

export const LEARNING_STYLES = [
  'Project-first with targeted documentation',
  'Structured courses and guided exercises',
  'Balanced theory and implementation',
];

export const DURATION_OPTIONS = ['3 months', '6 months', '9 months', '12 months'];

export const DAILY_HOURS_OPTIONS = [
  '1 hour / day',
  '2 hours / day',
  '3 hours / day',
  '4+ hours / day',
];

export const ROLE_SKILLS_MAP = {
  'AI/ML Engineer': [
    { name: 'Python', def: 'Intermediate' },
    { name: 'SQL & Relational Databases', def: 'Beginner' },
    { name: 'PyTorch / Deep Learning', def: 'Beginner' },
    { name: 'Docker & Containerization', def: 'Not Learned' },
    { name: 'Technical Communication', def: 'Intermediate' },
  ],
  'Data Analyst': [
    { name: 'SQL (Window Functions & CTEs)', def: 'Beginner' },
    { name: 'Python (Pandas & NumPy)', def: 'Intermediate' },
    { name: 'Data Visualization (Tableau / Power BI)', def: 'Beginner' },
    { name: 'Statistics & A/B Testing', def: 'Beginner' },
    { name: 'Stakeholder Communication', def: 'Intermediate' },
  ],
  'Data Scientist': [
    { name: 'Python & Scikit-learn', def: 'Intermediate' },
    { name: 'SQL & Data Modeling', def: 'Beginner' },
    { name: 'Statistical Modeling & Inference', def: 'Beginner' },
    { name: 'Experimentation & Feature Engineering', def: 'Not Learned' },
    { name: 'Technical Storytelling', def: 'Intermediate' },
  ],
  'Generative AI Engineer': [
    { name: 'Python & FastAPI', def: 'Intermediate' },
    { name: 'LLM Prompting & Evaluation', def: 'Beginner' },
    { name: 'RAG & Vector Databases', def: 'Not Learned' },
    { name: 'PyTorch / Transformers', def: 'Beginner' },
    { name: 'System Design & Latency Tuning', def: 'Not Learned' },
  ],
  'Python Developer': [
    { name: 'Python Core & Asyncio', def: 'Intermediate' },
    { name: 'FastAPI / Django REST', def: 'Beginner' },
    { name: 'PostgreSQL & ORM', def: 'Beginner' },
    { name: 'Pytest & CI/CD', def: 'Not Learned' },
    { name: 'Git & Code Review', def: 'Intermediate' },
  ],
  'Full Stack Developer': [
    { name: 'TypeScript & React', def: 'Intermediate' },
    { name: 'Node.js / REST APIs', def: 'Beginner' },
    { name: 'PostgreSQL / SQL', def: 'Beginner' },
    { name: 'HTML5, CSS & Accessibility', def: 'Intermediate' },
    { name: 'Git & Deployment Workflows', def: 'Beginner' },
  ],
  'Software Engineer': [
    { name: 'Data Structures & Algorithms', def: 'Intermediate' },
    { name: 'Object-Oriented Design', def: 'Intermediate' },
    { name: 'SQL & Distributed Storage', def: 'Beginner' },
    { name: 'Automated Testing', def: 'Beginner' },
    { name: 'System Design Fundamentals', def: 'Not Learned' },
  ],
  'Cloud Engineer': [
    { name: 'Linux & Networking', def: 'Beginner' },
    { name: 'AWS / GCP Core Services', def: 'Beginner' },
    { name: 'Docker & Kubernetes', def: 'Not Learned' },
    { name: 'Terraform / Infrastructure as Code', def: 'Not Learned' },
    { name: 'CI/CD Pipelines', def: 'Beginner' },
  ],
  'Cybersecurity Engineer': [
    { name: 'Networking & TCP/IP', def: 'Intermediate' },
    { name: 'Linux & Shell Scripting', def: 'Beginner' },
    { name: 'Web Application Security (OWASP)', def: 'Beginner' },
    { name: 'IAM & Cloud Security', def: 'Not Learned' },
    { name: 'Incident Triage & Logging', def: 'Not Learned' },
  ],
  Custom: [
    { name: 'Core Programming Language', def: 'Intermediate' },
    { name: 'Databases & Data Modeling', def: 'Beginner' },
    { name: 'System Architecture & Tooling', def: 'Beginner' },
    { name: 'Testing & Debugging', def: 'Beginner' },
    { name: 'Technical Communication', def: 'Intermediate' },
  ],
};
