import type { LanguageId, RegionalVariantId, StudyLevel } from '../../languages/types.ts'
import type { LearningCourse } from './types.ts'
import { esArA1Course } from './es-ar-a1.ts'

export const learningCourses: readonly LearningCourse[] = Object.freeze([esArA1Course])
export function getLearningCourse(languageId: LanguageId, variantId: RegionalVariantId, level: StudyLevel): LearningCourse | undefined {
  return learningCourses.find((course) => course.languageId === languageId && course.variantId === variantId && course.level === level)
}
