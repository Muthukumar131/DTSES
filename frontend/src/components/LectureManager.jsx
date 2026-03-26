import { useState, useEffect } from 'react';
import axios from 'axios';

const LectureManager = ({ courseId, courseName, onClose }) => {
    const [lectures, setLectures] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [type, setType] = useState('Text');
    const [content, setContent] = useState('');
    const [videoFile, setVideoFile] = useState(null);

    useEffect(() => {
        fetchLectures();
    }, [courseId]);

    const fetchLectures = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get(`/api/lectures/course/${courseId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLectures(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching lectures:', error);
            setLoading(false);
        }
    };

    const handleAddLecture = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('courseId', courseId);
            formData.append('title', title);
            formData.append('type', type);
            if (type === 'Text') {
                formData.append('content', content);
            } else if (type === 'Video' && videoFile) {
                formData.append('video', videoFile);
            }

            const { data } = await axios.post('/api/lectures', formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            setLectures([...lectures, data]);
            setIsAdding(false);
            setTitle('');
            setContent('');
            setVideoFile(null);
            alert('Lecture added successfully!');
        } catch (error) {
            console.error('Error adding lecture:', error);
            alert('Failed to add lecture.');
        }
    };

    return (
        <div className="fixed z-50 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl leading-6 font-bold text-gray-900" id="modal-title">
                                Manage Lectures: {courseName}
                            </h3>
                            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                                <span className="sr-only">Close</span>
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {!isAdding ? (
                            <div>
                                <div className="flex justify-end mb-4">
                                    <button
                                        onClick={() => setIsAdding(true)}
                                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                                    >
                                        Add New Lecture
                                    </button>
                                </div>
                                {loading ? (
                                    <p className="text-center text-gray-500">Loading lectures...</p>
                                ) : lectures.length > 0 ? (
                                    <ul className="divide-y divide-gray-200 border rounded-md max-h-96 overflow-y-auto">
                                        {lectures.map(lecture => (
                                            <li key={lecture._id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                                                <div>
                                                    <p className="font-semibold text-gray-900">{lecture.title}</p>
                                                    <p className="text-sm text-gray-500">Type: {lecture.type}</p>
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {new Date(lecture.createdAt).toLocaleDateString()}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-center text-gray-500 py-4">No lectures added yet.</p>
                                )}
                            </div>
                        ) : (
                            <form onSubmit={handleAddLecture} className="space-y-4 border-t pt-4">
                                <h4 className="text-lg font-medium">Add New Lecture</h4>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Lecture Title</label>
                                    <input
                                        type="text"
                                        required
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                        value={title}
                                        onChange={e => setTitle(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Type</label>
                                    <select
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                        value={type}
                                        onChange={e => setType(e.target.value)}
                                    >
                                        <option value="Text">Text (Notes/Content)</option>
                                        <option value="Video">Video (Upload)</option>
                                    </select>
                                </div>

                                {type === 'Text' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Content</label>
                                        <textarea
                                            required
                                            rows={4}
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                            value={content}
                                            onChange={e => setContent(e.target.value)}
                                        ></textarea>
                                    </div>
                                )}

                                {type === 'Video' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Video File (mp4, mov, avi)</label>
                                        <input
                                            type="file"
                                            accept="video/*"
                                            required
                                            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                            onChange={e => setVideoFile(e.target.files[0])}
                                        />
                                    </div>
                                )}

                                <div className="flex justify-end space-x-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsAdding(false)}
                                        className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700"
                                    >
                                        Save Lecture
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

export default LectureManager;
