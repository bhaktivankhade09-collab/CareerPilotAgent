import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ComparePage from './ComparePage';

const mocks = vi.hoisted(() => ({ useCareerPilot: vi.fn() }));

vi.mock('../context/CareerPilotContext', () => ({ useCareerPilot: mocks.useCareerPilot }));
vi.mock('../components/WorkspaceLayout', () => ({
  default: ({ title, children }) => <div><h1>{title}</h1>{children}</div>,
}));

const savedJobs = [
  { id: 'a', company: 'North', jobTitle: 'Analyst', extractedRequirements: {} },
  { id: 'b', company: 'South', jobTitle: 'Engineer', extractedRequirements: {} },
];

const comparison = {
  common_skills: ['Python'],
  company_unique_skills: { North: ['SQL'], South: ['React'] },
  companies: [
    { id: 'a', label: 'North — Analyst', experience_requirements: 'Entry', education_requirements: [], tools_and_platforms: [] },
    { id: 'b', label: 'South — Engineer', experience_requirements: 'Not specified', education_requirements: [], tools_and_platforms: [] },
  ],
  matrix: [{
    skill: 'Python',
    company_statuses: { a: 'Mandatory', b: 'Mandatory' },
    student_status: 'Not yet verified',
  }],
};

describe('Company comparison page', () => {
  beforeEach(() => {
    mocks.useCareerPilot.mockReturnValue({
      jds: savedJobs,
      profile: {},
      compareCompanies: vi.fn().mockResolvedValue(comparison),
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders comparison matrix after the service returns its expected schema', async () => {
    render(<ComparePage />);
    expect((await screen.findAllByText('Python')).length).toBe(2);
    expect(screen.getByText('North — Analyst')).toBeInTheDocument();
    expect(screen.getByText('Not yet verified')).toBeInTheDocument();
  });

  it('shows a recoverable error instead of crashing when comparison fails', async () => {
    mocks.useCareerPilot.mockReturnValue({
      jds: savedJobs,
      profile: {},
      compareCompanies: vi.fn().mockRejectedValue(new Error('Comparison service unavailable')),
    });
    render(<ComparePage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Comparison service unavailable');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cross-Company Requirement Matrix' })).toBeInTheDocument();
  });
});
