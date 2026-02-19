import { useState } from 'react';
import axios from 'axios';

const FeedbackForm = ({ courseId, onCancel, onSuccess }) => {
    const [ratings, setRatings] = useState({
        clarity: 5,
        engagement: 5,
        interaction: 5,
        usefulness: 5,
        satisfaction: 5
    });
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setRatings({ ...ratings, [e.target.name]: parseInt(e.target.value) });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            await axios.post(
                'http://localhost:5000/api/feedback',
                { courseId, ratings, comment },
                config
            );

            setLoading(false);
            alert('Feedback submitted successfully!');
            onSuccess();
        } catch (error) {
            console.error('Error submitting feedback:', error);
            setLoading(false);
            alert('Failed to submit feedback');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-4">
                {Object.keys(ratings).map((key) => (
                    <div key={key}>
                        <label htmlFor={key} className="block text-sm font-medium text-gray-700 capitalize">
                            {key} (1-5)
                        </label>
                        <select
                            id={key}
                            name={key}
                            value={ratings[key]}
                            onChange={handleChange}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border"
                        >
                            {[1, 2, 3, 4, 5].map(val => (
                                <option key={val} value={val}>{val}</option>
                            ))}
                        </select>
                    </div>
                ))}
            </div>

            <div>
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
                    Comments (Optional)
                </label>
                <div className="mt-1">
                    <textarea
                        id="comment"
                        name="comment"
                        rows={3}
                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                        placeholder="Share your thoughts..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                </div>
            </div>

            <div className="flex justify-end space-x-3">
                <button
                    type="button"
                    onClick={onCancel}
                    className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
                >
                    {loading ? 'Submitting...' : 'Submit Feedback'}
                </button>
            </div>
        </form>
    );
};

export default FeedbackForm;
