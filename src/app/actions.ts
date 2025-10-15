
'use server';

// AI FLOWS
import { generateLessonPlan, type GenerateLessonPlanInput, type GenerateLessonPlanOutput } from '@/ai/flows/generate-lesson-plan';
import { solveProblem, type SolveProblemInput, type SolveProblemOutput } from '@/ai/flows/solve-problem';
import { generatePracticeQuestion, type GeneratePracticeQuestionInput, type GeneratePracticeQuestionOutput } from '@/ai/flows/generate-practice-question';
import { dynamicallyAdjustDifficulty, type DynamicallyAdjustDifficultyInput, type DynamicallyAdjustDifficultyOutput } from '@/ai/flows/dynamically-adjust-difficulty';
import { generateCareerRoadmap, type GenerateCareerRoadmapInput, type GenerateCareerRoadmapOutput } from '@/ai/flows/generate-career-roadmap';
import { gradeEssay, type GradeEssayInput, type GradeEssayOutput } from '@/ai/flows/grade-essay';
import { languageTutor, type LanguageTutorInput, type LanguageTutorOutput } from '@/ai/flows/language-tutor';
import { generateLectureAudio, type GenerateLectureAudioInput, type GenerateLectureAudioOutput } from '@/ai/flows/generate-lecture-audio';


// Generic error handler for AI actions
async function handleAIAction<I, O>(action: (input: I) => Promise<O>, input: I, actionName: string): Promise<{ success: true, data: O } | { success: false, error: string }> {
  try {
    const result = await action(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(`Error in ${actionName}:`, error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return { success: false, error: `An unexpected error occurred while running ${actionName.replace(/([A-Z])/g, ' $1').toLowerCase()}: ${errorMessage}` };
  }
}

// AI Tutor
export async function handleGenerateLessonPlan(input: GenerateLessonPlanInput) {
  return handleAIAction(generateLessonPlan, input, 'generateLessonPlan');
}

// Solver
export async function handleSolveProblem(input: SolveProblemInput) {
  return handleAIAction(solveProblem, input, 'solveProblem');
}

// Practice
export async function handleGeneratePracticeQuestion(input: GeneratePracticeQuestionInput) {
  return handleAIAction(generatePracticeQuestion, input, 'generatePracticeQuestion');
}
export async function handleDynamicallyAdjustDifficulty(input: DynamicallyAdjustDifficultyInput) {
  return handleAIAction(dynamicallyAdjustDifficulty, input, 'dynamicallyAdjustDifficulty');
}

// Career
export async function handleGenerateCareerRoadmap(input: GenerateCareerRoadmapInput) {
  return handleAIAction(generateCareerRoadmap, input, 'generateCareerRoadmap');
}

// Essay
export async function handleGradeEssay(input: GradeEssayInput) {
  return handleAIAction(gradeEssay, input, 'gradeEssay');
}

// Language
export async function handleLanguageTutor(input: LanguageTutorInput) {
  return handleAIAction(languageTutor, input, 'languageTutor');
}

// Classroom
export async function handleGenerateLectureAudio(input: GenerateLectureAudioInput) {
  return handleAIAction(generateLectureAudio, input, 'generateLectureAudio');
}
