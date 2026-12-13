import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Words from './pages/Words';
import WordForm from './pages/WordForm';
import WordDetail from './pages/WordDetail';
import Flashcards from './pages/Flashcards';
import Quiz from './pages/Quiz';
import Statistics from './pages/Statistics';
import IELTSTips from './pages/IELTSTips';
import Auth from './pages/Auth';
import WritingPractice from './pages/WritingPractice';
import { useStore } from './store/useStore';
import ieltsWords, { TOPIC_MAP } from './data/ieltsWords';

export default function App() {
  const initAuth = useStore((s) => s.initAuth);
  const seedIELTS = useStore((s) => s.seedIELTS);
  const deduplicateWords = useStore((s) => s.deduplicateWords);
  const migrateTopics = useStore((s) => s.migrateTopics);

  useEffect(() => {
    initAuth();
    deduplicateWords();
    seedIELTS(ieltsWords);
    migrateTopics(TOPIC_MAP); // assign topics to any existing words missing them
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="words" element={<Words />} />
          <Route path="words/add" element={<WordForm />} />
          <Route path="words/:id" element={<WordDetail />} />
          <Route path="words/:id/edit" element={<WordForm />} />
          <Route path="flashcards" element={<Flashcards />} />
          <Route path="quiz" element={<Quiz />} />
          <Route path="stats" element={<Statistics />} />
          <Route path="ielts" element={<IELTSTips />} />
          <Route path="practice" element={<WritingPractice />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
