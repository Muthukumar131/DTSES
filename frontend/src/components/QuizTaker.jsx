import { useState } from 'react';
import axios from 'axios';

const QuizTaker = ({ courseId, quiz, onClose, onQuizComplete }) => {
    const [answers, setAnswers] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    const handleOptionSelect = (questionIndex, optionIndex) => {
        setAnswers({
            ...answers,
            [questionIndex]: optionIndex
        });
    };

    const handleSubmit = async () => {
        // Validation: Ensure all questions are answered
        if (Object.keys(answers).length !== quiz.questions.length) {
            alert('Please answer all questions before submitting.');
            return;
        }

        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.post(
                `/api/quizzes/${quiz._id}/submit`,
                { courseId, answers },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setResult({ score: data.score, total: data.total });
            if (onQuizComplete) {
                onQuizComplete();
            }
        } catch (error) {
            console.error('Error submitting quiz:', error);
            alert(error.response?.data?.message || 'Failed to submit quiz');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed z-50 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">

                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 border-b">
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-2xl leading-6 font-bold text-gray-900" id="modal-title">
                                    {quiz.title}
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">{quiz.questions.length} questions</p>
                            </div>
                            <button onClick={onClose} className="text-gray-400 hover:text-gray-500" disabled={isSubmitting}>
                                <span className="sr-only">Close</span>
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    <div className="bg-gray-50 px-4 py-5 sm:p-6 max-h-[60vh] overflow-y-auto">
                        {result ? (
                            <div className="text-center py-8">
                                <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-green-100 mb-4">
                                    <svg className="h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Quiz Complete!</h2>
                                <p className="text-lg text-gray-600 mb-6">You scored</p>
                                <div className="inline-block bg-white border border-gray-200 rounded-lg px-8 py-4 shadow-sm">
                                    <span className="text-4xl font-bold text-indigo-600">{result.score}</span>
                                    <span className="text-xl text-gray-500 mx-2">/</span>
                                    <span className="text-2xl font-medium text-gray-700">{result.total}</span>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {quiz.questions.map((q, qIndex) => (
                                    <div key={qIndex} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                                        <h4 className="text-lg font-medium text-gray-900 mb-4">
                                            <span className="text-indigo-600 font-bold mr-2">{qIndex + 1}.</span>
                                            {q.text}
                                        </h4>
                                        <div className="space-y-3 pl-6">
                                            {q.options.map((opt, oIndex) => (
                                                <label
                                                    key={oIndex}
                                                    className={`flex items-center p-3 rounded-md border cursor-pointer transition-colors ${answers[qIndex] === oIndex ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'}`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name={`question-${qIndex}`}
                                                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 mr-3"
                                                        checked={answers[qIndex] === oIndex}
                                                        onChange={() => handleOptionSelect(qIndex, oIndex)}
                                                    />
                                                    <span className={`text-base ${answers[qIndex] === oIndex ? 'text-indigo-900 font-medium' : 'text-gray-700'}`}>
                                                        {opt}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="bg-white px-4 py-4 sm:px-6 border-t flex justify-end">
                        <button
                            type="button"
                            className="mr-3 inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            {result ? 'Close' : 'Cancel'}
                        </button>

                        {!result && (
                            <button
                                type="button"
                                className={`inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white ${isSubmitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                                onClick={handleSubmit}
                                disabled={isSubmitting || Object.keys(answers).length !== quiz.questions.length}
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuizTaker;
