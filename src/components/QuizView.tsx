import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Home, Trophy, Info } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Country, QuizMode, Question } from '../types';
import { getRandomCountries } from '../services/countryService';
import { toast } from 'sonner';

interface QuizViewProps {
  mode: QuizMode;
  countries: Country[];
  onExit: () => void;
}

export default function QuizView({ mode, countries, onExit }: QuizViewProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  const generateQuestions = useCallback(() => {
    const quizCountries = getRandomCountries(countries, 10);
    const newQuestions: Question[] = quizCountries.map(country => {
      let correctAnswer = '';
      if (mode === 'country') correctAnswer = country.name.common;
      else if (mode === 'capital') correctAnswer = country.capital?.[0] || 'N/A';
      else if (mode === 'currency') correctAnswer = (Object.values(country.currencies || {})[0] as any)?.name || 'N/A';

      // Get 3 wrong options
      const otherCountries = countries.filter(c => c.cca3 !== country.cca3);
      const wrongOptions = getRandomCountries(otherCountries, 3).map(c => {
        if (mode === 'country') return c.name.common;
        if (mode === 'capital') return c.capital?.[0] || 'Unknown';
        if (mode === 'currency') return (Object.values(c.currencies || {})[0] as any)?.name || 'Unknown';
        return '';
      });

      const options = [...wrongOptions, correctAnswer].sort(() => Math.random() - 0.5);

      return {
        country,
        options,
        correctAnswer,
        type: mode
      };
    });
    setQuestions(newQuestions);
    setCurrentIndex(0);
    setScore(0);
    setIsFinished(false);
    setSelectedAnswer(null);
    setIsCorrect(null);
  }, [mode, countries]);

  useEffect(() => {
    generateQuestions();
  }, [generateQuestions]);

  const handleAnswer = (answer: string) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(answer);
    const correct = answer === questions[currentIndex].correctAnswer;
    setIsCorrect(correct);
    if (correct) {
      setScore(prev => prev + 1);
      toast.success('Correct!', { duration: 1000 });
    } else {
      toast.error(`Wrong! Correct: ${questions[currentIndex].correctAnswer}`, { duration: 1500 });
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsCorrect(null);
    } else {
      setIsFinished(true);
    }
  };

  if (questions.length === 0) return null;

  if (isFinished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-6"
      >
        <div className="relative">
          <div className="bg-primary/20 p-8 rounded-full">
            <Trophy className="w-20 h-20 text-primary" />
          </div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 }}
            className="absolute -top-2 -right-2 bg-secondary text-white w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-md"
          >
            {Math.round((score / questions.length) * 100)}%
          </motion.div>
        </div>
        
        <div className="space-y-2">
          <h2 className="text-3xl font-serif italic text-primary">Quiz Finished!</h2>
          <p className="text-xl text-muted-foreground font-sans">
            You scored <span className="text-secondary font-bold font-serif italic text-2xl">{score}</span> out of {questions.length}
          </p>
        </div>

        <div className="grid grid-cols-1 w-full gap-3 pt-6 max-w-[280px]">
          <Button size="lg" className="h-14 gap-2 rounded-2xl shadow-sm" onClick={generateQuestions}>
            <RotateCcw className="w-5 h-5" />
            Try Again
          </Button>
          <Button size="lg" variant="outline" className="h-14 gap-2 rounded-2xl bg-card border-primary/20" onClick={onExit}>
            <Home className="w-5 h-5" />
            Home
          </Button>
        </div>
      </motion.div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col p-6 space-y-6"
    >
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={onExit}>
          <Home className="w-5 h-5" />
        </Button>
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Question</span>
          <span className="font-bold">{currentIndex + 1} / {questions.length}</span>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </div>

      <Progress value={progress} className="h-2" />

      <Card className="flex-1 flex flex-col p-8 items-center justify-center space-y-8 bg-card shadow-sm border-0 rounded-[32px]">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-[320px] aspect-[1.6/1] rounded-2xl overflow-hidden shadow-md border-4 border-background cursor-pointer"
        >
          <img
            src={currentQuestion.country.flags.png}
            alt="Country Flag"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        <div className="w-full text-center space-y-2">
          <Badge variant="outline" className="uppercase tracking-widest text-[10px] mb-2 font-sans border-primary/20 text-primary">
            {mode === 'country' ? 'Which country is this?' :
             mode === 'capital' ? 'What is the capital?' :
             'What is the currency?'}
          </Badge>
          {mode !== 'country' && (
            <h3 className="text-2xl font-serif italic text-foreground"> {currentQuestion.country.name.common} </h3>
          )}
          {mode === 'country' && (
            <h2 className="text-2xl font-serif italic text-foreground"> Which country does this flag belong to? </h2>
          )}
        </div>

        <div className="grid grid-cols-1 w-full gap-3 pt-2">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedAnswer === option;
            const isCorrectOption = option === currentQuestion.correctAnswer;
            const showCorrect = selectedAnswer !== null && isCorrectOption;
            const showWrong = selectedAnswer === option && !isCorrect;

            return (
              <Button
                key={idx}
                variant={showCorrect ? "default" : showWrong ? "destructive" : "outline"}
                className={`h-14 text-left justify-between px-6 text-base transition-all duration-200 rounded-2xl ${
                   selectedAnswer === null ? 'bg-background hover:border-primary border-2 border-transparent' : 
                   (isSelected || isCorrectOption) ? 'border-2 opacity-100' : 'opacity-40'
                }`}
                onClick={() => handleAnswer(option)}
                disabled={selectedAnswer !== null}
              >
                <span className="truncate font-sans font-medium">{option}</span>
                {showCorrect && <CheckCircle2 className="w-5 h-5 ml-2 shrink-0" />}
                {showWrong && <XCircle className="w-5 h-5 ml-2 shrink-0" />}
              </Button>
            );
          })}
        </div>
      </Card>

      <div className="h-16">
        <AnimatePresence>
          {selectedAnswer !== null && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="w-full"
            >
              <Button size="lg" className="w-full h-14 text-lg items-center gap-2 group" onClick={nextQuestion}>
                {currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
