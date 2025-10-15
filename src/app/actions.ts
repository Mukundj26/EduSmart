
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
export const handleGenerateLessonPlan = (input: GenerateLessonPlanInput) => handleAIAction(generateLessonPlan, input, 'generateLessonPlan');

// Solver
export const handleSolveProblem = (input: SolveProblemInput) => handleAIAction(solveProblem, input, 'solveProblem');

// Practice
export const handleGeneratePracticeQuestion = (input: GeneratePracticeQuestionInput) => handleAIAction(generatePracticeQuestion, input, 'generatePracticeQuestion');
export const handleDynamicallyAdjustDifficulty = (input: DynamicallyAdjustDifficultyInput) => handleAIAction(dynamicallyAdjustDifficulty, input, 'dynamicallyAdjustDifficulty');

// Career
export const handleGenerateCareerRoadmap = (input: GenerateCareerRoadmapInput) => handleAIAction(generateCareerRoadmap, input, 'generateCareerRoadmap');

// Essay
export const handleGradeEssay = (input: GradeEssayInput) => handleAIAction(gradeEssay, input, 'gradeEssay');

// Language
export const handleLanguageTutor = (input: LanguageTutorInput) => handleAIAction(languageTutor, input, 'languageTutor');

// Classroom
export const handleGenerateLectureAudio = (input: GenerateLectureAudioInput) => handleAIAction(generateLectureAudio, input, 'generateLectureAudio');
