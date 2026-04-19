import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, BookOpen, Search, Play, Globe, RotateCcw, Home, Coins } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import { Country, QuizMode, GameState } from './types';
import { fetchCountries, getRandomCountries } from './services/countryService';
import QuizView from './components/QuizView';
import LearnView from './components/LearnView';

type View = 'start' | 'quiz-select' | 'quiz' | 'learn';

export default function App() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [view, setView] = useState<View>('start');
  const [quizMode, setQuizMode] = useState<QuizMode>('country');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const data = await fetchCountries();
      setCountries(data);
      setLoading(false);
    };
    load();
  }, []);

  const startQuiz = (mode: QuizMode) => {
    setQuizMode(mode);
    setView('quiz');
  };

  const backToHome = () => setView('start');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
        >
          <Globe className="w-12 h-12 text-primary" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans max-w-md mx-auto relative overflow-hidden flex flex-col">
      <AnimatePresence mode="wait">
        {view === 'start' && (
          <motion.div
            key="start"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-8"
          >
            <div className="space-y-2">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 10 }}
                className="bg-primary/10 p-6 rounded-full inline-block mb-4"
              >
                <Globe className="w-16 h-16 text-primary" />
              </motion.div>
              <h1 className="text-4xl font-serif italic text-primary font-medium tracking-tight">FlagQuest</h1>
              <p className="text-muted-foreground font-sans">Master world flags, capitals and currencies</p>
            </div>

            <div className="grid grid-cols-1 w-full gap-4 pt-8">
              <Button size="lg" className="h-16 text-lg gap-2 shadow-sm rounded-2xl" onClick={() => setView('quiz-select')}>
                <Play className="w-6 h-6 fill-current" />
                Start Quiz
              </Button>
              <Button size="lg" variant="outline" className="h-16 text-lg gap-2 rounded-2xl border-primary/20 bg-card" onClick={() => setView('learn')}>
                <BookOpen className="w-6 h-6" />
                Learn Mode
              </Button>
            </div>
            
            <Badge variant="secondary" className="mt-8 bg-card text-primary border border-primary/10 px-4 py-1.5 rounded-full shadow-sm">
              {countries.length} Countries Available
            </Badge>
          </motion.div>
        )}

        {view === 'quiz-select' && (
          <motion.div
            key="quiz-select"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex-1 flex flex-col p-6 space-y-6"
          >
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={backToHome} className="text-primary hover:bg-primary/5">
                <Home className="w-6 h-6" />
              </Button>
              <h2 className="text-2xl font-serif italic text-primary">Select Quiz Mode</h2>
            </div>
            
            <div className="space-y-4 pt-4">
              <Card className="p-5 cursor-pointer hover:border-primary/40 border-2 border-transparent transition-all shadow-sm rounded-[24px]" onClick={() => startQuiz('country')}>
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-4 rounded-2xl"><Globe className="text-primary w-6 h-6" /></div>
                  <div>
                    <h3 className="font-serif italic text-xl text-foreground">Identify Country</h3>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">Guess the name from the flag</p>
                  </div>
                </div>
              </Card>

              <Card className="p-5 cursor-pointer hover:border-secondary/40 border-2 border-transparent transition-all shadow-sm rounded-[24px]" onClick={() => startQuiz('capital')}>
                <div className="flex items-center gap-4">
                  <div className="bg-secondary/10 p-4 rounded-2xl"><Trophy className="text-secondary w-6 h-6" /></div>
                  <div>
                    <h3 className="font-serif italic text-xl text-foreground">Capital Cities</h3>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">Guess the capital city</p>
                  </div>
                </div>
              </Card>

              <Card className="p-5 cursor-pointer hover:border-success/40 border-2 border-transparent transition-all shadow-sm rounded-[24px]" onClick={() => startQuiz('currency')}>
                <div className="flex items-center gap-4">
                  <div className="bg-[#7D8F69]/10 p-4 rounded-2xl"><Coins className="text-[#606C38] w-6 h-6" /></div>
                  <div>
                    <h3 className="font-serif italic text-xl text-foreground">Currencies</h3>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest">Guess the currency</p>
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        )}

        {view === 'quiz' && (
          <QuizView 
            mode={quizMode} 
            countries={countries} 
            onExit={backToHome} 
          />
        )}

        {view === 'learn' && (
          <LearnView 
            countries={countries} 
            onExit={backToHome} 
          />
        )}
      </AnimatePresence>
      <Toaster position="top-center" />
    </div>
  );
}
