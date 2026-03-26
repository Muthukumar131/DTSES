import { useState } from 'react';

const CourseCard = ({ course, onViewAnalytics, onManageLectures, onManageQuizzes }) => {
    const [showActionsModal, setShowActionsModal] = useState(false);

    return (
        <>
            <div
                className="bg-white group overflow-hidden shadow-sm hover:shadow-md rounded-xl transition-all duration-300 cursor-pointer border border-gray-100 hover:border-indigo-200 block"
                onClick={() => setShowActionsModal(true)}
            >
                <div className="p-6 pointer-events-none text-left flex flex-col h-full min-h-[160px]">
                    <div className="flex justify-between items-start mb-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100">
                            {course.strategyType}
                        </span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 leading-tight mb-2 line-clamp-2 flex-grow">
                        {course.courseName}
                    </h3>
                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-50">
                        <p className="text-xs text-gray-400 flex items-center">
                            <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {new Date(course.createdAt).toLocaleDateString()}
                        </p>
                        <span className="text-xs font-medium text-indigo-600 flex items-center group-hover:text-indigo-700 transition-colors">
                            Options
                            <svg className="ml-1 h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                            </svg>
                        </span>
                    </div>
                </div>
            </div>

            {/* Actions Modal */}
            {showActionsModal && (
                <div className="fixed z-[100] inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div
                            className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity backdrop-blur-sm"
                            aria-hidden="true"
                            onClick={(e) => { e.stopPropagation(); setShowActionsModal(false); }}
                        ></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div
                            className="inline-block align-middle bg-white rounded-xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:max-w-md sm:w-full"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="bg-indigo-600 px-6 py-4 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-white truncate pr-4" id="modal-title">
                                    {course.courseName} Actions
                                </h3>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowActionsModal(false); }}
                                    className="text-indigo-200 hover:text-white transition-colors"
                                >
                                    <span className="sr-only">Close</span>
                                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <div className="px-6 py-8 bg-gray-50 flex flex-col space-y-4">
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowActionsModal(false); onViewAnalytics(course._id, course.courseName); }}
                                    className="w-full flex items-center justify-center px-4 py-4 border border-indigo-200 shadow-sm text-base font-bold rounded-lg text-indigo-700 bg-white hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all"
                                >
                                    <svg className="mr-3 h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                                    View Analytics
                                </button>

                                {onManageLectures && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setShowActionsModal(false); onManageLectures(course._id, course.courseName); }}
                                        className="w-full flex items-center justify-center px-4 py-4 border border-green-200 shadow-sm text-base font-bold rounded-lg text-green-700 bg-white hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all"
                                    >
                                        <svg className="mr-3 h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                        Manage Lectures
                                    </button>
                                )}

                                {onManageQuizzes && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setShowActionsModal(false); onManageQuizzes(course._id, course.courseName); }}
                                        className="w-full flex items-center justify-center px-4 py-4 border border-purple-200 shadow-sm text-base font-bold rounded-lg text-purple-700 bg-white hover:bg-purple-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all"
                                    >
                                        <svg className="mr-3 h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                                        Manage Quizzes
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default CourseCard;
