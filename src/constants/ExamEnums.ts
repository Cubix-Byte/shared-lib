// Exam-related enums and constants for the education management system

/**
 * Exam Type Enum
 * Defines the type of exam being conducted
 */

export const EXAM_TYPES = {
  OFFICIAL: 'Official',
  PRACTICE: 'Practice',
  EXAM_REPOSITORY: 'Exam Repository'
} as const;

export type ExamType = typeof EXAM_TYPES[keyof typeof EXAM_TYPES];

export const EXAM_TYPE_ARRAY = [
  EXAM_TYPES.OFFICIAL,
  EXAM_TYPES.PRACTICE,
  EXAM_TYPES.EXAM_REPOSITORY
] as const;

/**
 * Exam Status Enum
 * Defines the current status of an exam
 */
export const EXAM_STATUS = {
  DRAFT: 'Draft',
  UNPUBLISHED: 'Unpublished',
  PUBLISHED: 'Published',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled'
} as const;

export type ExamStatus = typeof EXAM_STATUS[keyof typeof EXAM_STATUS];

export const EXAM_STATUS_ARRAY = [
  EXAM_STATUS.DRAFT,
  EXAM_STATUS.UNPUBLISHED,
  EXAM_STATUS.PUBLISHED,
  EXAM_STATUS.IN_PROGRESS,
  EXAM_STATUS.COMPLETED,
  EXAM_STATUS.CANCELLED
] as const;

/**
 * Question Type Enum
 * Defines the type of question in an exam
 */
export const QUESTION_TYPES = {
  MCQS: 'MCQs',
  FILL_IN_BLANKS: 'Fill in the Blanks',
  TRUE_FALSE: 'True/False',
  SHORT_ANSWERS: 'Short Answers',
  LONG_ANSWERS: 'Long Answers'
} as const;

export type QuestionType = typeof QUESTION_TYPES[keyof typeof QUESTION_TYPES];

export const QUESTION_TYPE_ARRAY = [
  QUESTION_TYPES.MCQS,
  QUESTION_TYPES.FILL_IN_BLANKS,
  QUESTION_TYPES.TRUE_FALSE,
  QUESTION_TYPES.SHORT_ANSWERS,
  QUESTION_TYPES.LONG_ANSWERS
] as const;

/**
 * Question Generate Type Enum
 * Defines how the question was generated
 */
export const QUESTION_GENERATE_TYPES = {
  MANUALLY: 'Manually',
  QUESTION_BANK: 'Question Bank',
  EXTERNAL_LIBRARY: 'External Library',
  AI_GENERATED: 'AI Generated',
  AI_MODIFIED_BY_TEACHER: 'AI Generated but modified by teacher'
} as const;

export type QuestionGenerateType = typeof QUESTION_GENERATE_TYPES[keyof typeof QUESTION_GENERATE_TYPES];

export const QUESTION_GENERATE_TYPE_ARRAY = [
  QUESTION_GENERATE_TYPES.MANUALLY,
  QUESTION_GENERATE_TYPES.QUESTION_BANK,
  QUESTION_GENERATE_TYPES.EXTERNAL_LIBRARY,
  QUESTION_GENERATE_TYPES.AI_GENERATED,
  QUESTION_GENERATE_TYPES.AI_MODIFIED_BY_TEACHER
] as const;

/**
 * Attempt Status Enum
 * Defines the status of a student's exam attempt
 */
export const ATTEMPT_STATUS = {
  IN_PROGRESS: 'In Progress',
  WAITING_FOR_GRADING: 'Waiting for Grading',
  COMPLETED: 'Completed',
  ABANDONED: 'Abandoned'
} as const;

export type AttemptStatus = typeof ATTEMPT_STATUS[keyof typeof ATTEMPT_STATUS];

export const ATTEMPT_STATUS_ARRAY = [
  ATTEMPT_STATUS.IN_PROGRESS,
  ATTEMPT_STATUS.WAITING_FOR_GRADING,
  ATTEMPT_STATUS.COMPLETED,
  ATTEMPT_STATUS.ABANDONED
] as const;

/**
 * Credential Type Enum
 * Defines the type of credential/achievement
 */
export const CREDENTIAL_TYPES = {
  BADGE: 'Badge',
  CERTIFICATE: 'Certificate',
  AWARD: 'Award',
  CPD: 'CPD'
} as const;

export type CredentialType = typeof CREDENTIAL_TYPES[keyof typeof CREDENTIAL_TYPES];

export const CREDENTIAL_TYPE_ARRAY = [
  CREDENTIAL_TYPES.BADGE,
  CREDENTIAL_TYPES.CERTIFICATE,
  CREDENTIAL_TYPES.AWARD,
  CREDENTIAL_TYPES.CPD
] as const;

/**
 * Difficulty Enum
 * Defines the difficulty level of a question
 */
export const DIFFICULTY_LEVELS = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard'
} as const;

export type DifficultyLevel = typeof DIFFICULTY_LEVELS[keyof typeof DIFFICULTY_LEVELS];

export const DIFFICULTY_LEVEL_ARRAY = [
  DIFFICULTY_LEVELS.EASY,
  DIFFICULTY_LEVELS.MEDIUM,
  DIFFICULTY_LEVELS.HARD
] as const;

/**
 * Feedback Type Enum
 * Defines the type of feedback provided to students
 */
export const FEEDBACK_TYPES = {
  MOTIVATIONAL: 'Motivational',
  CONSTRUCTIVE: 'Constructive',
  IMPROVEMENT: 'Improvement'
} as const;

export type FeedbackType = typeof FEEDBACK_TYPES[keyof typeof FEEDBACK_TYPES];

export const FEEDBACK_TYPE_ARRAY = [
  FEEDBACK_TYPES.MOTIVATIONAL,
  FEEDBACK_TYPES.CONSTRUCTIVE,
  FEEDBACK_TYPES.IMPROVEMENT
] as const;

/**
 * Resource Type Enum
 * Defines the type of learning resource
 */
export const RESOURCE_TYPES = {
  ARTICLE: 'Article',
  VIDEO: 'Video',
  COURSE: 'Course',
  DOCUMENT: 'Document'
} as const;

export type ResourceType = typeof RESOURCE_TYPES[keyof typeof RESOURCE_TYPES];

export const RESOURCE_TYPE_ARRAY = [
  RESOURCE_TYPES.ARTICLE,
  RESOURCE_TYPES.VIDEO,
  RESOURCE_TYPES.COURSE,
  RESOURCE_TYPES.DOCUMENT
] as const;

/**
 * Sender Type Enum
 * Defines the type of message sender in teacher inbox
 */
export const SENDER_TYPES = {
  ADMIN: 'Admin',
  PARENT: 'Parent',
  STUDENT: 'Student',
  SYSTEM: 'System'
} as const;

export type SenderType = typeof SENDER_TYPES[keyof typeof SENDER_TYPES];

export const SENDER_TYPE_ARRAY = [
  SENDER_TYPES.ADMIN,
  SENDER_TYPES.PARENT,
  SENDER_TYPES.STUDENT,
  SENDER_TYPES.SYSTEM
] as const;

/**
 * Priority Enum
 * Defines the priority level for messages and tasks
 */
export const PRIORITY_LEVELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent'
} as const;

export type PriorityLevel = typeof PRIORITY_LEVELS[keyof typeof PRIORITY_LEVELS];

export const PRIORITY_LEVEL_ARRAY = [
  PRIORITY_LEVELS.LOW,
  PRIORITY_LEVELS.MEDIUM,
  PRIORITY_LEVELS.HIGH,
  PRIORITY_LEVELS.URGENT
] as const;

/**
 * Performance Trend Enum
 * Defines the performance trend for analytics
 */
export const PERFORMANCE_TRENDS = {
  IMPROVING: 'Improving',
  DECLINING: 'Declining',
  STABLE: 'Stable'
} as const;

export type PerformanceTrend = typeof PERFORMANCE_TRENDS[keyof typeof PERFORMANCE_TRENDS];

export const PERFORMANCE_TREND_ARRAY = [
  PERFORMANCE_TRENDS.IMPROVING,
  PERFORMANCE_TRENDS.DECLINING,
  PERFORMANCE_TRENDS.STABLE
] as const;

/**
 * Activity Type Enum
 * Defines the type of student activity
 */
export const ACTIVITY_TYPES = {
  EXAM_COMPLETED: 'ExamCompleted',
  PRACTICE_COMPLETED: 'PracticeCompleted',
  BADGE_EARNED: 'BadgeEarned',
  CERTIFICATE_EARNED: 'CertificateEarned'
} as const;

export type ActivityType = typeof ACTIVITY_TYPES[keyof typeof ACTIVITY_TYPES];

export const ACTIVITY_TYPE_ARRAY = [
  ACTIVITY_TYPES.EXAM_COMPLETED,
  ACTIVITY_TYPES.PRACTICE_COMPLETED,
  ACTIVITY_TYPES.BADGE_EARNED,
  ACTIVITY_TYPES.CERTIFICATE_EARNED
] as const;

/**
 * Recommendation Type Enum
 * Defines the type of recommendation for students
 */
export const RECOMMENDATION_TYPES = {
  RETRY_QUESTIONS: 'RetryQuestions',
  REVISE_TOPIC: 'ReviseTopic',
  PRACTICE_EXAM: 'PracticeExam',
  WATCH_VIDEO: 'WatchVideo',
  READ_ARTICLE: 'ReadArticle'
} as const;

export type RecommendationType = typeof RECOMMENDATION_TYPES[keyof typeof RECOMMENDATION_TYPES];

export const RECOMMENDATION_TYPE_ARRAY = [
  RECOMMENDATION_TYPES.RETRY_QUESTIONS,
  RECOMMENDATION_TYPES.REVISE_TOPIC,
  RECOMMENDATION_TYPES.PRACTICE_EXAM,
  RECOMMENDATION_TYPES.WATCH_VIDEO,
  RECOMMENDATION_TYPES.READ_ARTICLE
] as const;

/**
 * Exam Mode Enum
 * Defines the mode in which exam is being taken
 */
export const EXAM_MODES = {
  PRACTICE: 'Practice',
  OFFICIAL: 'Official',
  EXAM_LIBRARY: 'Exam Library'
} as const;

export type ExamMode = typeof EXAM_MODES[keyof typeof EXAM_MODES];

export const EXAM_MODE_ARRAY = [
  EXAM_MODES.PRACTICE,
  EXAM_MODES.OFFICIAL,
  EXAM_MODES.EXAM_LIBRARY
] as const;

/**
 * Exam Status Tag Enum
 * Defines tags for exam status visualization
 */
export const EXAM_STATUS_TAGS = {
  IN_PROGRESS: 'In Progress',
  ADAPTIVE_DIFFICULTY: 'Adaptive Difficulty',
  WARNING_SCORE: 'Warning Score',
  RECENT: 'Recent',
  NEW_HIGH_SCORE: 'New High Score',
  FIRST_TIME: 'First Time',
  RECOMMENDED: 'Recommended',
  NEED_IMPROVEMENT: 'Need Improvement'
} as const;

export type ExamStatusTag = typeof EXAM_STATUS_TAGS[keyof typeof EXAM_STATUS_TAGS];

export const EXAM_STATUS_TAG_ARRAY = [
  EXAM_STATUS_TAGS.IN_PROGRESS,
  EXAM_STATUS_TAGS.ADAPTIVE_DIFFICULTY,
  EXAM_STATUS_TAGS.WARNING_SCORE,
  EXAM_STATUS_TAGS.RECENT,
  EXAM_STATUS_TAGS.NEW_HIGH_SCORE,
  EXAM_STATUS_TAGS.FIRST_TIME,
  EXAM_STATUS_TAGS.RECOMMENDED,
  EXAM_STATUS_TAGS.NEED_IMPROVEMENT
] as const;

