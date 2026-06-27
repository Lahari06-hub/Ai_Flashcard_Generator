import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface FlashcardViewerProps {
  documentId: string | null;
  onBack: () => void;
}

export function FlashcardViewer({ documentId, onBack }: FlashcardViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [studyMode, setStudyMode] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');

  const flashcards = useQuery(
    api.flashcards.getFlashcardsByDocument,
    documentId ? { documentId: documentId as Id<"documents"> } : "skip"
  );

  const document = useQuery(
    api.documents.getDocument,
    documentId ? { documentId: documentId as Id<"documents"> } : "skip"
  );

  if (!documentId) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No document selected</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Back to Documents
        </button>
      </div>
    );
  }

  if (flashcards === undefined || document === undefined) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const filteredFlashcards = studyMode === 'all' 
    ? flashcards 
    : flashcards.filter(card => card.difficulty === studyMode);

  if (filteredFlashcards.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">No flashcards available</h3>
        <p className="text-gray-500 mb-4">
          {studyMode === 'all' 
            ? "Flashcards are still being generated or there was an error."
            : `No ${studyMode} difficulty flashcards found.`
          }
        </p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Back to Documents
        </button>
      </div>
    );
  }

  const currentCard = filteredFlashcards[currentIndex];

  const nextCard = () => {
    setCurrentIndex((prev) => (prev + 1) % filteredFlashcards.length);
    setShowAnswer(false);
  };

  const prevCard = () => {
    setCurrentIndex((prev) => (prev - 1 + filteredFlashcards.length) % filteredFlashcards.length);
    setShowAnswer(false);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <button
            onClick={onBack}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-2"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Documents
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{document.fileName}</h1>
          <p className="text-gray-500">
            {currentIndex + 1} of {filteredFlashcards.length} flashcards
          </p>
        </div>

        {/* Difficulty Filter */}
        <div className="flex gap-2">
          {['all', 'easy', 'medium', 'hard'].map((mode) => (
            <button
              key={mode}
              onClick={() => {
                setStudyMode(mode as typeof studyMode);
                setCurrentIndex(0);
                setShowAnswer(false);
              }}
              className={`px-3 py-1 rounded text-sm font-medium ${
                studyMode === mode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Flashcard */}
      <div className="bg-white rounded-lg shadow-lg p-8 mb-6 min-h-[400px] flex flex-col justify-center">
        <div className="flex justify-between items-start mb-4">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(
              currentCard.difficulty
            )}`}
          >
            {currentCard.difficulty}
          </span>
        </div>

        <div className="text-center flex-1 flex flex-col justify-center">
          <div className="mb-8">
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              {showAnswer ? 'Answer' : 'Question'}
            </h3>
            <p className="text-xl text-gray-900 leading-relaxed">
              {showAnswer ? currentCard.answer : currentCard.question}
            </p>
          </div>

          <button
            onClick={() => setShowAnswer(!showAnswer)}
            className="mx-auto px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {showAnswer ? 'Show Question' : 'Show Answer'}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button
          onClick={prevCard}
          className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Previous
        </button>

        <div className="flex space-x-2">
          {filteredFlashcards.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentIndex(index);
                setShowAnswer(false);
              }}
              className={`w-3 h-3 rounded-full ${
                index === currentIndex ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>

        <button
          onClick={nextCard}
          className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800"
        >
          Next
          <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mt-6">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / filteredFlashcards.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
