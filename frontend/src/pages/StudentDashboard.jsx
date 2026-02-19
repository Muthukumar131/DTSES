import { useState, useEffect, useContext } from 'react';
import Navbar from '../components/Navbar';
import AuthContext from '../context/AuthContext';
import FeedbackForm from '../components/FeedbackForm';
import axios from 'axios';

const StudentDashboard = () => {
    const { user } = useContext(AuthContext);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCourseId, setSelectedCourseId] = useState(null);

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };
            const { data } = await axios.get('http://localhost:5000/api/courses/all', config);
            // Filter out courses that have already been submitted AND ensure teacher exists (double safety)
            const activeCourses = data.filter(course => !course.hasSubmitted && course.teacherId);
            setCourses(activeCourses);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching courses:', error);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto py-10 sm:px-6 lg:px-8 mt-16">

                {/* Header */}
                <div className="px-4 sm:px-0 mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
                    <p className="mt-2 text-sm text-gray-600">Browse available courses and provide your valuable feedback to help improve teaching strategies.</p>
                </div>

                {/* Content */}
                <div className="px-4 sm:px-0">
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : courses.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {courses.map((course) => (
                                <div key={course._id} className="bg-white overflow-hidden shadow-sm rounded-lg flex flex-col hover:shadow-md transition-shadow duration-200 border border-gray-100">
                                    <div className="px-5 py-6 flex-grow">
                                        <div className="flex items-center justify-between mb-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                          ${course.strategyType === 'Gamified Learning' ? 'bg-purple-100 text-purple-800' :
                                                    course.strategyType === 'Project-Based Learning' ? 'bg-green-100 text-green-800' :
                                                        course.strategyType === 'Flipped Classroom' ? 'bg-blue-100 text-blue-800' :
                                                            'bg-gray-100 text-gray-800'}`}>
                                                {course.strategyType}
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                                            {course.courseName}
                                        </h3>
                                        <div className="flex items-center text-sm text-gray-500">
                                            <svg className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                            {course.teacherId ? course.teacherId.name : 'Unknown Instructor'}
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 px-5 py-4 border-t border-gray-100">
                                        {course.hasSubmitted ? (
                                            <button
                                                disabled
                                                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-gray-500 bg-gray-200 cursor-not-allowed"
                                            >
                                                <svg className="mr-2 h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                                Submitted
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => setSelectedCourseId(course._id)}
                                                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                                            >
                                                Give Feedback
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No courses available</h3>
                            <p className="mt-1 text-sm text-gray-500">Check back later for new courses to review.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Feedback Modal */}
            {selectedCourseId && (
                <div className="fixed z-50 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity backdrop-filter backdrop-blur-sm" aria-hidden="true" onClick={() => setSelectedCourseId(null)}></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                <div className="sm:flex sm:items-start">
                                    <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                                        <h3 className="text-lg leading-6 font-bold text-gray-900 mb-2" id="modal-title">
                                            Rate Course Strategy
                                        </h3>
                                        <p className="text-sm text-gray-500 mb-6">
                                            Your feedback helps us understand the effectiveness of different teaching methods.
                                        </p>
                                        <FeedbackForm
                                            courseId={selectedCourseId}
                                            onCancel={() => setSelectedCourseId(null)}
                                            onSuccess={() => {
                                                setSelectedCourseId(null);
                                                fetchCourses();
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentDashboard;
