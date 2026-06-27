import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { FileUpload } from "./components/FileUpload";
import { DocumentList } from "./components/DocumentList";
import { FlashcardViewer } from "./components/FlashcardViewer";
import { useState } from "react";

export default function App() {
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'upload' | 'documents' | 'flashcards'>('upload');

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-4">
        <h2 className="text-xl font-semibold text-primary">AI Flashcard Generator</h2>
        <Authenticated>
          <div className="flex items-center gap-4">
            <nav className="flex gap-2">
              <button
                onClick={() => setCurrentView('upload')}
                className={`px-3 py-1 rounded ${currentView === 'upload' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-800'}`}
              >
                Upload
              </button>
              <button
                onClick={() => setCurrentView('documents')}
                className={`px-3 py-1 rounded ${currentView === 'documents' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-800'}`}
              >
                Documents
              </button>
              <button
                onClick={() => setCurrentView('flashcards')}
                className={`px-3 py-1 rounded ${currentView === 'flashcards' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-800'}`}
              >
                Flashcards
              </button>
            </nav>
            <SignOutButton />
          </div>
        </Authenticated>
        <Unauthenticated>
          <div></div>
        </Unauthenticated>
      </header>
      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          <Content 
            currentView={currentView}
            selectedDocumentId={selectedDocumentId}
            setSelectedDocumentId={setSelectedDocumentId}
            setCurrentView={setCurrentView}
          />
        </div>
      </main>
      <Toaster />
    </div>
  );
}

function Content({ 
  currentView, 
  selectedDocumentId, 
  setSelectedDocumentId, 
  setCurrentView 
}: {
  currentView: 'upload' | 'documents' | 'flashcards';
  selectedDocumentId: string | null;
  setSelectedDocumentId: (id: string | null) => void;
  setCurrentView: (view: 'upload' | 'documents' | 'flashcards') => void;
}) {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <Unauthenticated>
        <div className="text-center">
          <h1 className="text-5xl font-bold text-primary mb-4">AI Flashcard Generator</h1>
          <p className="text-xl text-secondary mb-8">
            Upload your documents and let AI generate smart flashcards for better learning
          </p>
          <SignInForm />
        </div>
      </Unauthenticated>

      <Authenticated>
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">Welcome back, {loggedInUser?.email?.split('@')[0]}!</h1>
          <p className="text-lg text-secondary">
            Upload documents to generate AI-powered flashcards for effective studying
          </p>
        </div>

        {currentView === 'upload' && (
          <FileUpload onUploadSuccess={() => setCurrentView('documents')} />
        )}

        {currentView === 'documents' && (
          <DocumentList 
            onSelectDocument={(id) => {
              setSelectedDocumentId(id);
              setCurrentView('flashcards');
            }}
          />
        )}

        {currentView === 'flashcards' && (
          <FlashcardViewer 
            documentId={selectedDocumentId}
            onBack={() => setCurrentView('documents')}
          />
        )}
      </Authenticated>
    </div>
  );
}
