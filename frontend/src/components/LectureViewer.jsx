import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const LectureViewer = ({ lecture, courseId, onClose }) => {
    const [timeSpent, setTimeSpent] = useState(0);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const timerRef = useRef(null);

    // Start engagement timer
    useEffect(() => {
        timerRef.current = setInterval(() => {
            setTimeSpent((prev) => prev + 1);
        }, 1000);

        return () => {
            clearInterval(timerRef.current);
            // Optionally, we could send partial engagement here if they close without submitting, 
            // but for simplicity, we'll only send on explicit submit or close action if needed.
        };
    }, []);

    const handleSubmitEngagement = async (e) => {
        if (e) e.preventDefault();
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(
                `/api/lectures/${lecture._id}/engage`,
                {
                    courseId,
                    timeSpent,
                    rating,
                    comment
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            setHasSubmitted(true);
            setTimeout(() => {
                onClose();
            }, 1500);
        } catch (error) {
            console.error('Error submitting engagement:', error);
            alert('Failed to submit feedback.');
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed z-[60] inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-900 bg-opacity-90 transition-opacity" aria-hidden="true"></div>
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">

                    <div className="bg-gray-800 px-4 py-3 border-b border-gray-700 flex justify-between items-center text-white">
                        <h3 className="text-lg leading-6 font-bold truncate">
                            {lecture.title}
                        </h3>
                        <button onClick={onClose} className="text-gray-400 hover:text-white focus:outline-none">
                            <span className="sr-only">Close</span>
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div className="bg-white">
                        {/* Content Area */}
                        <div className="p-6 bg-gray-50 flex justify-center border-b border-gray-200">
                            {lecture.type === 'Video' ? (
                                <video
                                    controls
                                    className="w-full max-h-[500px] bg-black rounded shadow"
                                    src={`${lecture.fileUrl}`}
                                >
                                    Your browser does not support the video tag.
                                </video>
                            ) : (
                                <div className="w-full max-h-[500px] overflow-y-auto bg-white p-6 rounded shadow text-gray-800 whitespace-pre-wrap font-sans leading-relaxed text-lg">
                                    {lecture.content}
                                </div>
                            )}
                        </div>

                        {/* Feedback / Engagement Form */}
                        <div className="p-6">
                            {hasSubmitted ? (
                                <div className="text-center py-8">
                                    <svg className="mx-auto h-12 w-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    <h3 className="mt-2 text-xl font-medium text-gray-900">Feedback Submitted!</h3>
                                    <p className="mt-1 flex justify-center items-center text-sm text-gray-500">
                                        Time tracked: {Math.floor(timeSpent / 60)}m {timeSpent % 60}s
                                    </p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmitEngagement}>
                                    <h4 className="text-lg font-bold text-gray-900 mb-4">Lecture Feedback</h4>

                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Rate this lecture (1-5)</label>
                                        <div className="flex space-x-2">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => setRating(star)}
                                                    className={`p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors ${rating >= star ? 'text-yellow-400' : 'text-gray-300'
                                                        }`}
                                                >
                                                    <svg className="h-8 w-8 fill-current" viewBox="0 0 20 20">
                                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                    </svg>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <label htmlFor="comment" className="block text-sm font-medium text-gray-700">Any comments or questions?</label>
                                        <textarea
                                            id="comment"
                                            rows="3"
                                            className="mt-1 block w-full shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border-gray-300 rounded-md p-2 border"
                                            placeholder="What did you learn? Was anything confusing?"
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                        ></textarea>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                                        <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full flex items-center">
                                            <svg className="h-4 w-4 mr-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Time Tracking: {Math.floor(timeSpent / 60)}m {timeSpent % 60}s
                                        </div>
                                        <div className="flex space-x-3">
                                            <button
                                                type="button"
                                                onClick={onClose}
                                                className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                            >
                                                Close
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                                            >
                                                {isSubmitting ? 'Submitting...' : 'Mark as Done & Submit Feedback'}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LectureViewer;
