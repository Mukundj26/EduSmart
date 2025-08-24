'use server';

import { gradeEssay } from '@/ai/flows/grade-essay';
import { provideInstantFeedback } from '@/ai/flows/provide-instant-feedback';
import { generateQuestion } from '@/ai/flows/generate-question';
import { generateLearningContent } from '@/ai/flows/generate-learning-content';
import { solveImageProblem } from '@/ai/flows/solve-image-problem';
import { findYoutubeVideo } from '@/ai/flows/find-youtube-video';
import { generateCareerRoadmap } from '@/ai/flows/generate-career-roadmap';
import type { GradeEssayInput, GradeEssayOutput } from '@/ai/flows/grade-essay';
import type { ProvideInstantFeedbackInput, ProvideInstantFeedbackOutput } from '@/ai/flows/provide-instant-feedback';
import type { GenerateQuestionInput, GenerateQuestionOutput } from '@/ai/flows/generate-question';
import type { GenerateLearningContentInput, GenerateLearningContentOutput } from '@/ai/flows/generate-learning-content';
import type { SolveImageProblemInput, SolveImageProblemOutput } from '@/ai/flows/solve-image-problem';
import type { FindYoutubeVideoInput, FindYoutubeVideoOutput } from '@/ai/flows/find-youtube-video';
import type { GenerateCareerRoadmapInput, GenerateCareerRoadmapOutput } from '@/ai/flows/generate-career-roadmap';


export async function handleGradeEssay(input: GradeEssayInput): Promise<{ success: true, data: GradeEssayOutput } | { success: false, error: string }> {
  try {
    const result = await gradeEssay(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error grading essay:', error);
    return { success: false, error: 'An unexpected error occurred while grading the essay.' };
  }
}

export async function handleProvideFeedback(input: ProvideInstantFeedbackInput): Promise<{ success: true, data: ProvideInstantFeedbackOutput } | { success: false, error: string }> {
  try {
    const result = await provideInstantFeedback(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error providing feedback:', error);
    return { success: false, error: 'An unexpected error occurred while providing feedback.' };
  }
}

export async function handleGenerateQuestion(input: GenerateQuestionInput): Promise<{ success: true, data: GenerateQuestionOutput } | { success: false, error: string }> {
  try {
    const result = await generateQuestion(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error generating question:', error);
    return { success: false, error: 'An unexpected error occurred while generating the question.' };
  }
}

export async function handleGenerateLearningContent(input: GenerateLearningContentInput): Promise<{ success: true, data: GenerateLearningContentOutput } | { success: false, error: string }> {
  try {
    const result = await generateLearningContent(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error generating learning content:', error);
    return { success: false, error: 'An unexpected error occurred while generating learning content.' };
  }
}

export async function handleSolveImageProblem(input: SolveImageProblemInput): Promise<{ success: true, data: SolveImageProblemOutput } | { success: false, error: string }> {
  try {
    const result = await solveImageProblem(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error solving image problem:', error);
    return { success: false, error: 'An unexpected error occurred while solving the image problem.' };
  }
}

export async function handleFindYoutubeVideo(input: FindYoutubeVideoInput): Promise<{ success: true, data: FindYoutubeVideoOutput } | { success: false, error: string }> {
  try {
    const result = await findYoutubeVideo(input);
    return { success: true, data: result };
  } catch (e: any) {
    console.error('Error finding YouTube video:', e);
    const error = e as Error;
    return { success: false, error: error.message || 'An unexpected error occurred while finding the video.' };
  }
}

export async function handleGenerateCareerRoadmap(input: GenerateCareerRoadmapInput): Promise<{ success: true, data: GenerateCareerRoadmapOutput } | { success: false, error: string }> {
  try {
    const result = await generateCareerRoadmap(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error generating career roadmap:', error);
    return { success: false, error: 'An unexpected error occurred while generating the career roadmap.' };
  }
}
