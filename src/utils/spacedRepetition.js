// SM-2 spaced repetition algorithm
// quality: 0 = blackout, 1 = wrong, 2 = wrong but familiar, 3 = correct with difficulty, 4 = correct, 5 = perfect

export function calculateNextReview(word, quality) {
  let { repetitions = 0, easeFactor = 2.5, interval = 0 } = word;

  if (quality >= 3) {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  } else {
    repetitions = 0;
    interval = 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;
  if (easeFactor > 3.0) easeFactor = 3.0;

  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);
  nextReviewDate.setHours(0, 0, 0, 0);

  return {
    repetitions,
    easeFactor: Math.round(easeFactor * 100) / 100,
    interval,
    nextReviewDate: nextReviewDate.toISOString(),
  };
}

export function isDue(word) {
  if (!word.nextReviewDate) return true;
  const reviewDate = new Date(word.nextReviewDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return reviewDate <= today;
}

export function getDaysUntilReview(word) {
  if (!word.nextReviewDate) return 0;
  const reviewDate = new Date(word.nextReviewDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = reviewDate - today;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getInitialWordState() {
  return {
    repetitions: 0,
    easeFactor: 2.5,
    interval: 0,
    nextReviewDate: new Date().toISOString(),
    lastReviewDate: null,
  };
}
