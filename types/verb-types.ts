export interface Verb {
  infinitive: string
  past: string
  participle: string
  spanish: string
  id: string
}

export interface UserProgress {
  knownVerbs: string[]
  failedVerbs: string[]
  totalAttempts: number
  correctAttempts: number
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: string
  verb: Verb
  type: "translation" | "conjugation"
}
