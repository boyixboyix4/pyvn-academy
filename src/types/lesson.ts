import { z } from 'zod';

export const ExerciseModeSchema = z.enum([
  'predict_output',
  'parsons',
  'faded_parsons',
  'code_editor',
  'mini_project',
]);
export type ExerciseMode = z.infer<typeof ExerciseModeSchema>;

export const RuntimeRequirementSchema = z.enum([
  'core',
  'stdin_sync',
  'sleep_async',
  'vfs_memfs',
  'vfs_idbfs',
  'http_fetch',
  'web_audio',
]);
export type RuntimeRequirement = z.infer<typeof RuntimeRequirementSchema>;

export const LessonTestCaseSchema = z.object({
  id: z.string().min(1),
  descriptionVi: z.string().min(1),
  isHidden: z.boolean(),
  stdinLines: z.array(z.string()).optional(),
  expectedStdoutContains: z.array(z.string()).optional(),
  pythonAssertCode: z.string().optional(),
});
export type LessonTestCase = z.infer<typeof LessonTestCaseSchema>;

export const AstRulesSchema = z.object({
  mustUseNodes: z.array(z.string()).optional(),
  forbidHardcodedOutput: z.boolean().optional(),
});

export const GuidedStepSchema = z.object({
  id: z.string().min(1),
  titleVi: z.string().min(1),
  instructionVi: z.string().min(5),
  syntaxTipVi: z.string().min(1).optional(),
  focusMarker: z.string().min(1).optional(),
  starterCode: z.string().optional(),
  scaffoldAppendCode: z.string().optional(),
  hintVi: z.string().min(1),
  solutionSnippet: z.string().min(1),
  astRules: AstRulesSchema.optional(),
  testCases: z.array(LessonTestCaseSchema).min(1),
});
export type GuidedStepSpec = z.infer<typeof GuidedStepSchema>;

export const LessonSpecSchema = z.object({
  id: z.string().regex(/^m\d{2}-(l|p)\d{2}-[a-z0-9-]+$/),
  moduleId: z.string().regex(/^m\d{2}-[a-z0-9-]+$/),
  order: z.number().int().positive(),
  titleVi: z.string().min(1),
  broCodeRef: z
    .object({
      chapter: z.number().int().positive(),
      topic: z.string().min(1),
    })
    .optional(),
  estimatedMinutes: z.number().int().min(3).max(90),
  runtimeRequirements: z.array(RuntimeRequirementSchema).min(1),
  learningObjectives: z.array(z.string().min(1)).min(1),
  conceptMarkdownVi: z.string().min(20),
  predictQuiz: z.object({
    code: z.string().min(1),
    options: z.array(z.string().min(1)).min(2).max(5),
    correctIndex: z.number().int().min(0),
    explanationVi: z.string().min(10),
  }),
  parsonsTask: z
    .object({
      promptVi: z.string().min(1),
      blocks: z.array(z.string().min(1)).min(3),
      distractors: z.array(z.string()).optional(),
      fadedBlanks: z.record(z.coerce.number().int().min(0), z.string()).optional(),
    })
    .optional(),
  codingChallenge: z.object({
    promptVi: z.string().min(10),
    starterFiles: z.record(z.string(), z.string()),
    solutionCode: z.string().min(1),
    progressiveHintsVi: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
    astRules: AstRulesSchema.optional(),
    testCases: z.array(LessonTestCaseSchema).min(1),
    guidedSteps: z.array(GuidedStepSchema).min(2).optional(),
  }),
});

export type LessonSpec = z.infer<typeof LessonSpecSchema>;
