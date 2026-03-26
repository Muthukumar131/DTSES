import { useState, useEffect } from 'react';
import axios from 'axios';

const QuizManager = ({ courseId, courseName, onClose }) => {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isAddingQuiz, setIsAddingQuiz] = useState(false);
    const [title, setTitle] = useState('');
    const [questions, setQuestions] = useState([{ text: '', options: ['', '', '', ''], correctOptionIndex: 0 }]);
    const [jsonInput, setJsonInput] = useState('');
    useEffect(() => {
        fetchQuizzes();
    }, [courseId]);

    const fetchQuizzes = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get(`/api/quizzes/course/${courseId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setQuizzes(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching quizzes:', error);
            setLoading(false);
        }
    };

    const handleAddQuestion = () => {
        setQuestions([...questions, { text: '', options: ['', '', '', ''], correctOptionIndex: 0 }]);
    };

    const handleRemoveQuestion = (index) => {
        const newQuestions = [...questions];
        newQuestions.splice(index, 1);
        setQuestions(newQuestions);
    };

    const handleQuestionChange = (index, field, value, optionIndex = null) => {
        const newQuestions = [...questions];
        if (field === 'text') {
            newQuestions[index].text = value;
        } else if (field === 'option') {
            newQuestions[index].options[optionIndex] = value;
        } else if (field === 'correctOptionIndex') {
            newQuestions[index].correctOptionIndex = parseInt(value, 10);
        }
        setQuestions(newQuestions);
    };

    const handleParseJson = () => {
        if (!jsonInput.trim()) return;
        try {
            const parsed = JSON.parse(jsonInput);
            if (!Array.isArray(parsed)) throw new Error("JSON must be an array of questions.");
            setQuestions(parsed);
            setJsonInput('');
            alert('Questions imported successfully!');
        } catch (error) {
            alert('Invalid JSON format: ' + error.message);
        }
    };

    const handleSubmitQuiz = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post(
                '/api/quizzes',
                { courseId, title, questions },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setIsAddingQuiz(false);
            setTitle('');
            setQuestions([{ text: '', options: ['', '', '', ''], correctOptionIndex: 0 }]);
            fetchQuizzes();
        } catch (error) {
            console.error('Error creating quiz:', error);
            alert('Failed to create quiz');
        }
    };

    return (
        <div className="fixed z-50 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">

                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <h3 className="text-2xl leading-6 font-bold text-gray-900" id="modal-title">
                                Quizzes: {courseName}
                            </h3>
                            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                                <span className="sr-only">Close</span>
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {!isAddingQuiz ? (
                            <>
                                <div className="mb-6 flex justify-between items-center">
                                    <h4 className="text-lg font-medium text-gray-700">Existing Quizzes</h4>
                                    <button
                                        onClick={() => setIsAddingQuiz(true)}
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none"
                                    >
                                        <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                                        </svg>
                                        Create New Quiz
                                    </button>
                                </div>

                                {loading ? (
                                    <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div></div>
                                ) : quizzes.length > 0 ? (
                                    <ul className="divide-y divide-gray-200 border rounded-md">
                                        {quizzes.map((quiz) => (
                                            <li key={quiz._id} className="p-4 hover:bg-gray-50">
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <h5 className="font-bold text-purple-700">{quiz.title}</h5>
                                                        <p className="text-sm text-gray-500">{quiz.questions.length} questions</p>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="text-center py-8 bg-gray-50 rounded-md border border-dashed border-gray-300">
                                        <p className="text-gray-500 italic">No quizzes created for this course yet.</p>
                                    </div>
                                )}
                            </>
                        ) : (
                            <form onSubmit={handleSubmitQuiz} className="space-y-6">
                                <div className="flex items-center justify-between border-b pb-4">
                                    <h4 className="text-lg font-medium text-gray-900">Create New Quiz</h4>
                                    <button
                                        type="button"
                                        onClick={() => setIsAddingQuiz(false)}
                                        className="text-sm text-gray-500 hover:text-gray-700"
                                    >
                                        &larr; Back to List
                                    </button>
                                </div>

                                <div className="mb-6 bg-indigo-50 p-4 rounded-md border border-indigo-200">
                                    <h5 className="text-sm font-bold text-indigo-800 mb-2">Bulk Import (JSON)</h5>
                                    <textarea
                                        className="w-full text-xs p-2 border border-indigo-200 rounded font-mono h-24 mb-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        placeholder='[
  {
    "text": "What is the primary function of a router?",
    "options": ["To route traffic", "To store files", "To print", "To compile code"],
    "correctOptionIndex": 0
  }
]'
                                        value={jsonInput}
                                        onChange={(e) => setJsonInput(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={handleParseJson}
                                        className="text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded disabled:opacity-50 transition-colors"
                                        disabled={!jsonInput.trim()}
                                    >
                                        Import JSON
                                    </button>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Quiz Title</label>
                                    <input
                                        type="text"
                                        required
                                        className="mt-1 shadow-sm focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="e.g. Midterm Assessment"
                                    />
                                </div>

                                <div className="space-y-6">
                                    {questions.map((q, qIndex) => (
                                        <div key={qIndex} className="bg-gray-50 p-4 rounded-md border border-gray-200 relative">
                                            {questions.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveQuestion(qIndex)}
                                                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                                                >
                                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            )}
                                            <label className="block text-sm font-medium text-gray-700">Question {qIndex + 1}</label>
                                            <input
                                                type="text"
                                                required
                                                className="mt-1 mb-4 shadow-sm focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                                                value={q.text}
                                                onChange={(e) => handleQuestionChange(qIndex, 'text', e.target.value)}
                                                placeholder="Enter question text"
                                            />

                                            <p className="text-xs font-medium text-gray-500 uppercase mb-2">Options</p>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {q.options.map((opt, oIndex) => (
                                                    <div key={oIndex} className="flex items-center space-x-2">
                                                        <input
                                                            type="radio"
                                                            name={`correct-${qIndex}`}
                                                            checked={q.correctOptionIndex === oIndex}
                                                            onChange={() => handleQuestionChange(qIndex, 'correctOptionIndex', oIndex)}
                                                            className="focus:ring-purple-500 h-4 w-4 text-purple-600 border-gray-300"
                                                        />
                                                        <input
                                                            type="text"
                                                            required
                                                            className="shadow-sm focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border bg-white"
                                                            value={opt}
                                                            onChange={(e) => handleQuestionChange(qIndex, 'option', e.target.value, oIndex)}
                                                            placeholder={`Option ${oIndex + 1}`}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                            <p className="text-xs text-gray-500 mt-2">Select the radio button next to the correct answer.</p>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleAddQuestion}
                                    className="inline-flex items-center px-3 py-1.5 border border-purple-300 text-sm font-medium rounded-md text-purple-700 bg-purple-50 hover:bg-purple-100"
                                >
                                    + Add Another Question
                                </button>

                                <div className="border-t pt-4 flex justify-end">
                                    <button
                                        type="button"
                                        className="mr-3 inline-flex justify-center py-2 px-4 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white border border-gray-300 hover:bg-gray-50"
                                        onClick={() => setIsAddingQuiz(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                                    >
                                        Save Quiz
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuizManager;
