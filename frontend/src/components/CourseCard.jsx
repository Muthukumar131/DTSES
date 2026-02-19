const CourseCard = ({ course, onViewAnalytics }) => {
    return (
        <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">
                    {course.strategyType}
                </dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">
                    {course.courseName}
                </dd>
                <p className="mt-2 text-sm text-gray-600">
                    Created: {new Date(course.createdAt).toLocaleDateString()}
                </p>
            </div>
            <div className="bg-gray-50 px-4 py-4 sm:px-6">
                <div className="text-sm">
                    <button
                        onClick={() => onViewAnalytics(course._id, course.courseName)}
                        className="font-medium text-indigo-600 hover:text-indigo-500 focus:outline-none"
                    >
                        View analytics
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CourseCard;
