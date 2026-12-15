import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import InterviewCoachPage from './InterviewCoachPage';

const mocks = vi.hoisted(() => ({
  useCareerPilot: vi.fn(),
  generate: vi.fn(),
  evaluate: vi.fn(),
}));

vi.mock('../context/CareerPilotContext', () => ({ useCareerPilot: mocks.useCareerPilot }));
vi.mock('../components/WorkspaceLayout', () => ({
  default: ({ title, children }) => <div><h1>{title}</h1>{children}</div>,
}));
vi.mock('../lib/apiClient', () => ({
  generateInterviewQuestionsApi: mocks.generate,
  evaluateInterviewAnswerApi: mocks.evaluate,
}));

const questionSet = {
  questions: [
    { question: 'How would you test an API endpoint for invalid input?', category: 'technical' },
    { question: 'Which data structure would you choose for fast lookups, and why?', category: 'technical' },
    { question: 'How would you investigate a slow database query?', category: 'technical' },
  ],
};

const evaluation = {
  rubric: {
    technical_correctness: 4,
    conceptual_understanding: 4,
    completeness: 3,
    clarity: 5,
    relevant_examples: 3,
  },
  strengths: ['Clear explanation'],
  mistakes: [],
  missing_concepts: ['Query plan'],
  suggested_answer: 'A more complete answer with a concrete example.',
  revision_topics: ['Database query plans'],
};

describe('Interview Coach workflow', () => {
  beforeEach(() => {
    mocks.useCareerPilot.mockReturnValue({
      profile: { targetRole: 'Backend Developer', currentLevel: 'Intermediate', existingSkills: { Python: 'Intermediate' } },
      latestAnalysis: { items: [{ skill: 'SQL', category: 'Missing' }] },
    });
    mocks.generate.mockResolvedValue(questionSet);
    mocks.evaluate.mockResolvedValue({ evaluation });
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('generates role-aware questions, lets the student switch questions, and evaluates an answer', async () => {
    render(<InterviewCoachPage />);
    expect(screen.getByText('Prepare for interviews with questions tailored to your career goals.')).toBeInTheDocument();
    expect(screen.queryByText(/configured local model/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Generate questions' }));
    const selector = await screen.findByLabelText('Practice question');
    await waitFor(() => expect(mocks.generate).toHaveBeenCalledWith(expect.objectContaining({
      target_role: 'Backend Developer',
      current_level: 'Intermediate',
      category: 'technical',
      skills: expect.arrayContaining(['Python', 'SQL']),
    })));
    expect(selector.options).toHaveLength(3);

    fireEvent.change(selector, { target: { value: questionSet.questions[1].question } });
    fireEvent.change(screen.getByLabelText('Your answer'), { target: { value: 'I would use a hash map because it offers average constant-time lookup.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Evaluate my answer' }));

    await screen.findByRole('heading', { name: 'Feedback' });
    expect(mocks.evaluate).toHaveBeenCalledWith({ question: questionSet.questions[1].question, answer: expect.any(String) });
    expect(screen.getByText('Clear explanation')).toBeInTheDocument();
    expect(screen.getByText('A more complete answer with a concrete example.')).toBeInTheDocument();
  });

  it('sends the selected HR category and recovers when question generation fails', async () => {
    mocks.generate.mockRejectedValueOnce(new Error('private backend detail')).mockResolvedValueOnce(questionSet);
    render(<InterviewCoachPage />);
    fireEvent.change(screen.getByLabelText('Interview category'), { target: { value: 'hr' } });
    fireEvent.click(screen.getByRole('button', { name: 'Generate questions' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't generate your interview questions right now. Please try again.");
    expect(screen.queryByText('private backend detail')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Generate questions' }));
    await screen.findByLabelText('Practice question');
    expect(mocks.generate).toHaveBeenLastCalledWith(expect.objectContaining({ category: 'hr' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
