import { useState, useEffect, useContext } from 'react';
import Navbar from '../components/Navbar';
import AuthContext from '../context/AuthContext';
import FeedbackForm from '../components/FeedbackForm';
import LectureViewer from '../components/LectureViewer';
import CourseCard from '../components/CourseCard';
import QuizTaker from '../components/QuizTaker';
import axios from 'axios';

const StudentDashboard = () => {
    const { user } = useContext(AuthContext);
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCourseId, setSelectedCourseId] = useState(null); // Kept for FeedbackForm

    // Lectures & Quizzes state
    const [isMaterialsModalOpen, setIsMaterialsModalOpen] = useState(false);
    const [viewingCourseId, setViewingCourseId] = useState(null);
    const [viewingCourseName, setViewingCourseName] = useState('');
    const [viewingCourseStrategy, setViewingCourseStrategy] = useState('');
    const [courseLectures, setCourseLectures] = useState([]);
    const [courseQuizzes, setCourseQuizzes] = useState([]);

    // Viewer state
    const [activeLecture, setActiveLecture] = useState(null);
    const [activeQuiz, setActiveQuiz] = useState(null);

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
            const { data } = await axios.get('/api/courses/all', config);
            // Filter out courses that have already been submitted AND ensure teacher exists (double safety)
            const activeCourses = data.filter(course => !course.hasSubmitted && course.teacherId);
            setEnrolledCourses(activeCourses);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching courses:', error);
            setLoading(false);
        }
    };

    const loadMaterials = async (courseId) => {
        try {
            const token = localStorage.getItem('token');
            const [lecturesRes, quizzesRes] = await Promise.all([
                axios.get(`/api/lectures/course/${courseId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get(`/api/quizzes/course/${courseId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);
            setCourseLectures(lecturesRes.data);
            setCourseQuizzes(quizzesRes.data);
        } catch (error) {
            console.error('Error fetching materials:', error);
            alert('Failed to load course materials.');
        }
    };

    const handleViewMaterials = async (course) => {
        setViewingCourseId(course._id);
        setViewingCourseName(course.courseName);
        setViewingCourseStrategy(course.strategyType);
        setIsMaterialsModalOpen(true);
        await loadMaterials(course._id);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <Navbar />
            <div className="flex-1 pt-24 pb-10 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto">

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
                    ) : enrolledCourses.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {enrolledCourses.map((course) => (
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
                                    <div className="bg-gray-50 px-5 py-4 border-t border-gray-100 flex space-x-2">
                                        <button
                                            onClick={() => handleViewMaterials(course)}
                                            className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                                        >
                                            {course.strategyType === 'Gamified Learning' ? 'Take Quizzes' : 'View Materials'}
                                        </button>
                                        {!course.hasSubmitted && (
                                            <button
                                                onClick={() => setSelectedCourseId(course._id)}
                                                className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                                            >
                                                Course Feedback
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

            {/* Course Materials Modal */}
            {isMaterialsModalOpen && !activeLecture && !activeQuiz && (
                <div className="fixed z-40 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setIsMaterialsModalOpen(false)}></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                <div className="flex justify-between items-center mb-5">
                                    <h3 className="text-xl leading-6 font-bold text-gray-900" id="modal-title">
                                        Course Materials: {viewingCourseName}
                                    </h3>
                                    <button onClick={() => setIsMaterialsModalOpen(false)} className="text-gray-400 hover:text-gray-500">
                                        <span className="sr-only">Close</span>
                                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                {courseLectures.length > 0 || courseQuizzes.length > 0 ? (
                                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2"> {/* Added pr-2 for scrollbar */}
                                        {/* Lectures Section */}
                                        {courseLectures.length > 0 && viewingCourseStrategy !== 'Gamified Learning' && (
                                            <div className="mb-8">
                                                <h4 className="font-bold text-gray-800 text-lg mb-4 border-b pb-2">Lectures & Resources</h4>
                                                <div className="space-y-3">
                                                    {courseLectures.map(lecture => (
                                                        <div key={lecture._id} className="border border-gray-200 p-4 rounded-md flex justify-between items-center hover:bg-gray-50 transition-colors">
                                                            <div className="flex items-center space-x-4">
                                                                <div className={`p-2 rounded-full ${lecture.type === 'Video' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                                                                    {lecture.type === 'Video' ? (
                                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                                                    ) : (
                                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                                                                    )}
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-bold text-gray-900">{lecture.title}</h4>
                                                                    <p className="text-xs text-gray-500">Type: {lecture.type}</p>
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={() => setActiveLecture(lecture)}
                                                                className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-100 transition-colors"
                                                            >
                                                                {lecture.type === 'Video' ? 'Watch Video' : 'Read Text'}
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Quizzes Section */}
                                        {viewingCourseStrategy === 'Gamified Learning' && (
                                            <div className="mt-8">
                                                <h4 className="font-bold text-gray-800 text-lg mb-4 border-b pb-2">Course Assessments</h4>
                                                {courseQuizzes.length > 0 ? (
                                                    <div className="space-y-3">
                                                        {courseQuizzes.map(quiz => (
                                                            <div key={quiz._id} className={`p-4 border rounded-md flex justify-between items-center transition-colors ${quiz.hasSubmitted ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200 hover:border-indigo-300'}`}>
                                                                <div>
                                                                    <h5 className="font-bold text-gray-700">{quiz.title}</h5>
                                                                    <p className="text-xs text-gray-500">{quiz.questions.length} Questions</p>
                                                                </div>
                                                                {quiz.hasSubmitted ? (
                                                                    <div className="text-right">
                                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mb-1">
                                                                            Completed
                                                                        </span>
                                                                        <p className="text-sm font-bold text-gray-700">Score: {quiz.score}/{quiz.total}</p>
                                                                    </div>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => setActiveQuiz(quiz)}
                                                                        className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-100 transition-colors shadow-sm"
                                                                    >
                                                                        Take Quiz
                                                                    </button>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="p-4 border border-dashed border-gray-300 rounded-md bg-gray-50 text-center">
                                                        <p className="text-sm text-gray-500 italic">No assessments available for this course yet.</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-gray-500 italic bg-gray-50 rounded-md">
                                        No materials have been added to this course yet.
                                    </div>
                                )}
                            </div>
                            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-lg">
                                <button
                                    type="button"
                                    className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
                                    onClick={() => setIsMaterialsModalOpen(false)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Active Lecture Viewer */}
            {activeLecture && (
                <LectureViewer
                    lecture={activeLecture}
                    courseId={viewingCourseId}
                    onClose={() => {
                        setActiveLecture(null);
                        loadMaterials(viewingCourseId); // Refresh to get updated engagement status
                    }}
                />
            )}

            {/* Active Quiz Taker */}
            {activeQuiz && (
                <QuizTaker
                    quiz={activeQuiz}
                    courseId={viewingCourseId}
                    onClose={() => setActiveQuiz(null)}
                    onQuizComplete={() => {
                        setActiveQuiz(null);
                        loadMaterials(viewingCourseId); // Refresh to get score
                    }}
                />
            )}
        </div>
    );
};

export default StudentDashboard;
