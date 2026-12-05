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

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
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
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
