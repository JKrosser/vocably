import type { LanguageId, RegionalVariantId, StudyLevel } from '../../languages/types.ts'
import type { LearningCourse } from './types.ts'
import { esArA1Course } from './es-ar-a1.ts'
import { italianCourses } from './it-courses.ts'
import { germanCourses } from './de-courses.ts'
import { portugueseCourses } from './pt-courses.ts'
import { englishCourses } from './en-courses.ts'
import { frenchCourses } from './fr-courses.ts'

export const learningCourses: readonly LearningCourse[] = Object.freeze([esArA1Course, ...italianCourses, ...germanCourses, ...portugueseCourses, ...englishCourses, ...frenchCourses])
export function getLearningCourse(languageId: LanguageId, variantId: RegionalVariantId, level: StudyLevel): LearningCourse | undefined {
  return learningCourses.find((course) => course.languageId === languageId && course.variantId === variantId && course.level === level)
}
