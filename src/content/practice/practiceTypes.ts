export type PracticeCategory = 'bugfix' | 'leetcode' | 'synthesis';

export interface PracticeTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  explanation?: string;
}

export interface PracticeAstRules {
  mustUseNodes?: string[];
  forbidNodes?: string[];
  forbidCalls?: string[];
  forbidHardcodedOutput?: boolean;
}

export interface PracticeExercise {
  id: string;
  stageId: number;
  moduleIds: string[];
  order: number;
  title: string;
  category: PracticeCategory;
  difficulty: number; // Thang 1 - 10
  estimatedMinutes: number;
  tags: string[];
  statementMarkdown: string;
  starterCode: string;
  solutionCode: string;
  hints: [string, string, string];
  testCases: PracticeTestCase[];
  astRules?: PracticeAstRules;
}

export interface PracticeStageMeta {
  stageId: number;
  title: string;
  subtitle: string;
  moduleIds: string[];
  difficultyRange: [number, number];
}
