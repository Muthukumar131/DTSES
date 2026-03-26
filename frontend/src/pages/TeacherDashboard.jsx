import { useState, useEffect, useContext } from 'react';
import Navbar from '../components/Navbar';
import AuthContext from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import LectureManager from '../components/LectureManager';
import QuizManager from '../components/QuizManager';

const TeacherDashboard = () => {
    const { user } = useContext(AuthContext);
    const [courses, setCourses] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [courseName, setCourseName] = useState('');
    const [strategyType, setStrategyType] = useState('Lecture');
    const [loading, setLoading] = useState(true);

    const [isLectureManagerOpen, setIsLectureManagerOpen] = useState(false);
    const [isQuizManagerOpen, setIsQuizManagerOpen] = useState(false);
    const [managingCourseId, setManagingCourseId] = useState(null);
    const [managingCourseName, setManagingCourseName] = useState('');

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
            const { data } = await axios.get('/api/courses', config);
            setCourses(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching courses:', error);
            setLoading(false);
        }
    };

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            const { data } = await axios.post(
                '/api/courses',
                { courseName, strategyType },
                config
            );

            setCourses([...courses, data]);
            setCourseName('');
            setStrategyType('Lecture');
            setIsModalOpen(false);
            alert('Course created successfully!');
        } catch (error) {
            console.error('Error creating course:', error);
            alert('Failed to create course');
        }
    };



    const [feedbackList, setFeedbackList] = useState([]);
    const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
    const [viewingCourseName, setViewingCourseName] = useState('');

    // Analytics State
    const [analyticsData, setAnalyticsData] = useState(null);
    const [lectureAnalyticsData, setLectureAnalyticsData] = useState(null);
    const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);

    // Import charts (assuming Recharts is installed)
    // Note: In a real file, imports go at top. Since we are inside component, we will rely on top-level imports.
    // I will add the imports via a separate edit or ensure they are present.
    // For now, I'll assume I need to add them to top of file.

    // ... logic for handlers ...

    const handleViewFeedback = async (courseId, courseName) => {
        setViewingCourseName(courseName);
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };
            const { data } = await axios.get(`/api/feedback/course/${courseId}`, config);
            setFeedbackList(data);
            setIsFeedbackModalOpen(true);
        } catch (error) {
            console.error('Error fetching feedback:', error);
            alert('Failed to fetch feedback details.');
        }
    };

    const handleManageLectures = (courseId, courseName) => {
        setManagingCourseId(courseId);
        setManagingCourseName(courseName);
        setIsLectureManagerOpen(true);
    };

    const handleManageQuizzes = (courseId, courseName) => {
        setManagingCourseId(courseId);
        setManagingCourseName(courseName);
        setIsQuizManagerOpen(true);
    };

    const handleViewAnalytics = async (courseId, courseName) => {
        setViewingCourseName(courseName);
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            // Fetch Analytics
            const analyticsReq = axios.get(`/api/feedback/course/${courseId}/analytics`, config);
            // Fetch Feedback List
            const feedbackReq = axios.get(`/api/feedback/course/${courseId}`, config);
            // Fetch Lecture Analytics
            const lectureAnalyticsReq = axios.get(`/api/lectures/course/${courseId}/analytics`, config);

            const [analyticsRes, feedbackRes, lectureAnalyticsRes] = await Promise.all([analyticsReq, feedbackReq, lectureAnalyticsReq]);

            setAnalyticsData(analyticsRes.data);
            setFeedbackList(feedbackRes.data);
            setLectureAnalyticsData(lectureAnalyticsRes.data);
            setIsAnalyticsModalOpen(true);
        } catch (error) {
            console.error('Error fetching data:', error);
            alert('Failed to fetch course details.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <Navbar />
            <div className="flex-1 pt-24 pb-10 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto">

                {/* Header Section */}
                <div className="md:flex md:items-center md:justify-between px-4 sm:px-0 mb-8 text-left">
                    <div className="flex-1 min-w-0">
                        <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
                            Teacher Dashboard
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Manage your courses and evaluate teaching strategies.
                        </p>
                    </div>
                    <div className="mt-4 flex md:mt-0 md:ml-4">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            className="ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Create New Course
                        </button>
                    </div>
                </div>

                {/* Course Grid */}
                <div className="px-4 sm:px-0">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Your Active Courses</h3>

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : courses.length > 0 ? (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {courses.map((course) => (
                                <div key={course._id} className="relative">
                                    <CourseCard
                                        course={course}
                                        onViewAnalytics={handleViewAnalytics}
                                        onManageLectures={course.strategyType !== 'Gamified Learning' ? handleManageLectures : undefined}
                                        onManageQuizzes={course.strategyType === 'Gamified Learning' ? handleManageQuizzes : undefined}
                                    />
                                    {/* Button removed */}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No courses yet</h3>
                            <p className="mt-1 text-sm text-gray-500">Get started by creating a new course.</p>
                            <div className="mt-6">
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    Create Course
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Course Modal */}
            {isModalOpen && (
                <div className="fixed z-50 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setIsModalOpen(false)}></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <form onSubmit={handleCreateCourse}>
                                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                    <div className="sm:flex sm:items-start">
                                        <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                                            <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                                                Create New Course
                                            </h3>
                                            <div className="mt-4 space-y-4">
                                                <div>
                                                    <label htmlFor="courseName" className="block text-sm font-medium text-gray-700">Course Name</label>
                                                    <input
                                                        type="text"
                                                        name="courseName"
                                                        id="courseName"
                                                        className="mt-1 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                                                        placeholder="e.g. Introduction to Psychology"
                                                        value={courseName}
                                                        onChange={(e) => setCourseName(e.target.value)}
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label htmlFor="strategyType" className="block text-sm font-medium text-gray-700">Teaching Strategy</label>
                                                    <select
                                                        id="strategyType"
                                                        name="strategyType"
                                                        className="mt-1 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
                                                        value={strategyType}
                                                        onChange={(e) => setStrategyType(e.target.value)}
                                                    >
                                                        <option value="Lecture">Lecture</option>
                                                        <option value="Flipped Classroom">Flipped Classroom</option>
                                                        <option value="Gamified Learning">Gamified Learning</option>
                                                        <option value="Project-Based Learning">Project-Based Learning</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                    <button
                                        type="submit"
                                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
                                    >
                                        Create
                                    </button>
                                    <button
                                        type="button"
                                        className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                        onClick={() => setIsModalOpen(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Consolidated Analytics & Feedback Modal */}
            {isAnalyticsModalOpen && analyticsData && (
                <div className="fixed z-50 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setIsAnalyticsModalOpen(false)}></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                <h3 className="text-xl leading-6 font-bold text-gray-900 mb-4">
                                    Analytics: {viewingCourseName}
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                    {/* Bar Chart */}
                                    <div className="h-64">
                                        <h4 className="text-sm font-medium text-gray-500 text-center mb-2">Performance Metrics (0-100)</h4>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart
                                                data={[
                                                    { name: 'SEI', value: analyticsData.avgSEI },
                                                    { name: 'Engage', value: analyticsData.avgEngagement },
                                                    { name: 'Clarity', value: analyticsData.avgClarity },
                                                    { name: 'Learning', value: analyticsData.avgLearning },
                                                ]}
                                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                            >
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="name" />
                                                <YAxis domain={[0, 100]} />
                                                <Tooltip />
                                                <Legend />
                                                <Bar dataKey="value" fill="#4F46E5" name="Score" />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Pie Chart */}
                                    <div className="h-64">
                                        <h4 className="text-sm font-medium text-gray-500 text-center mb-2">Sentiment Analysis</h4>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={[
                                                        { name: 'Positive', value: analyticsData.positiveSentiment },
                                                        { name: 'Negative', value: analyticsData.negativeSentiment },
                                                        { name: 'Neutral', value: analyticsData.neutralSentiment },
                                                    ]}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                    label
                                                >
                                                    <Cell fill="#10B981" />
                                                    <Cell fill="#EF4444" />
                                                    <Cell fill="#6B7280" />
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="text-center mb-6">
                                    <p className="text-sm text-gray-500">Total Feedbacks: <span className="font-bold">{analyticsData.feedbackCount}</span></p>
                                </div>

                                {/* Detailed Feedback List */}
                                <div className="border-t border-gray-200 pt-6">
                                    <h4 className="text-lg leading-6 font-medium text-gray-900 mb-4">Student Comments</h4>
                                    <div className="max-h-64 overflow-y-auto bg-gray-50 rounded-md p-4">
                                        {feedbackList.length > 0 ? (
                                            <ul className="divide-y divide-gray-200">
                                                {feedbackList.map((fb) => (
                                                    <li key={fb._id} className="py-4">
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <p className="text-sm font-medium text-indigo-600">{fb.studentId ? fb.studentId.name : 'Unknown Student'}</p>
                                                                <p className="text-xs text-gray-500">{new Date(fb.createdAt).toLocaleDateString()}</p>
                                                            </div>
                                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${fb.sentiment === 'Positive' ? 'bg-green-100 text-green-800' : fb.sentiment === 'Negative' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                                                                {fb.sentiment}
                                                            </span>
                                                        </div>
                                                        <p className="mt-2 text-sm text-gray-700 italic">"{fb.comment || 'No comment provided'}"</p>
                                                        <div className="mt-1 text-xs text-gray-500">
                                                            Ratings: Engage {fb.ratings?.engagement} | Clarity {fb.ratings?.clarity}
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-gray-500 italic text-center">No feedback submitted yet.</p>
                                        )}
                                    </div>
                                </div>

                                {/* Lecture Analytics Section */}
                                <div className="border-t border-gray-200 pt-6 mt-8">
                                    <h4 className="text-lg leading-6 font-medium text-gray-900 mb-4">Lecture Engagement</h4>
                                    {lectureAnalyticsData && lectureAnalyticsData.length > 0 ? (
                                        <div className="space-y-4">
                                            {lectureAnalyticsData.map(la => (
                                                <div key={la.lecture._id} className="bg-gray-50 p-4 rounded-md border border-gray-200">
                                                    <h5 className="font-bold text-indigo-700">{la.lecture.title} <span className="text-sm font-normal text-gray-500">({la.lecture.type})</span></h5>
                                                    <div className="grid grid-cols-3 gap-4 mt-3">
                                                        <div className="bg-white p-3 rounded shadow-sm text-center">
                                                            <p className="text-xs text-gray-500 uppercase tracking-wide">Avg Time</p>
                                                            <p className="font-semibold text-lg">{(la.avgTimeSpent / 60).toFixed(1)} min</p>
                                                        </div>
                                                        <div className="bg-white p-3 rounded shadow-sm text-center">
                                                            <p className="text-xs text-gray-500 uppercase tracking-wide">Students</p>
                                                            <p className="font-semibold text-lg">{la.totalStudents}</p>
                                                        </div>
                                                        <div className="bg-white p-3 rounded shadow-sm text-center">
                                                            <p className="text-xs text-gray-500 uppercase tracking-wide">Avg Rating</p>
                                                            <p className="font-semibold text-lg">{la.avgRating ? la.avgRating.toFixed(1) + '/5' : 'N/A'}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 italic">No lecture engagement data available.</p>
                                    )}
                                </div>
                            </div>
                            <div className="bg-gray-50 px-4 py-3 sm:px-6 flex justify-between">
                                <div className="text-sm text-indigo-600 self-center font-medium">
                                    Tip: Review engaging lectures to identify best practices.
                                </div>
                                <button
                                    type="button"
                                    className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:w-auto sm:text-sm"
                                    onClick={() => setIsAnalyticsModalOpen(false)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {isLectureManagerOpen && managingCourseId && (
                <LectureManager
                    courseId={managingCourseId}
                    courseName={managingCourseName}
                    onClose={() => setIsLectureManagerOpen(false)}
                />
            )}

            {isQuizManagerOpen && managingCourseId && (
                <QuizManager
                    courseId={managingCourseId}
                    courseName={managingCourseName}
                    onClose={() => setIsQuizManagerOpen(false)}
                />
            )}

        </div>
    );
};

export default TeacherDashboard;
