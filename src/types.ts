export interface Country {
  name: {
    common: string;
    official: string;
  };
  flags: {
    png: string;
    svg: string;
    alt?: string;
  };
  capital?: string[];
  currencies?: {
    [key: string]: {
      name: string;
      symbol: string;
    };
  };
  cca3: string;
}

export type QuizMode = 'country' | 'capital' | 'currency';

export interface Question {
  country: Country;
  options: string[];
  correctAnswer: string;
  type: QuizMode;
}

export interface GameState {
  score: number;
  totalQuestions: number;
  currentQuestionIndex: number;
  isGameOver: boolean;
  questions: Question[];
}
