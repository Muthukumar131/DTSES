import { useState, useEffect, useContext } from 'react';
import Navbar from '../components/Navbar';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [analytics, setAnalytics] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };
            const { data } = await axios.get('/api/feedback/analytics', config);
            setAnalytics(data.analytics);
            setSuggestions(data.suggestions);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching analytics:', error);
            setLoading(false);
        }
    };

    // Prepare data for charts
    const barData = analytics.map(item => ({
        name: item._id,
        SEI: item.avgSEI.toFixed(1),
        Engagement: item.avgEngagement.toFixed(1),
        Clarity: item.avgClarity.toFixed(1),
        Learning: item.avgLearning.toFixed(1),
    }));

    const totalPositive = analytics.reduce((acc, item) => acc + item.positiveSentiment, 0);
    const totalNegative = analytics.reduce((acc, item) => acc + item.negativeSentiment, 0);
    const totalNeutral = analytics.reduce((acc, item) => acc + item.neutralSentiment, 0);

    const totalFeedbacks = analytics.reduce((acc, item) => acc + item.feedbackCount, 0);
    const avgOverallSEI = analytics.length > 0
        ? (analytics.reduce((acc, item) => acc + item.avgSEI, 0) / analytics.length).toFixed(1)
        : 0;

    const pieData = [
        { name: 'Positive', value: totalPositive },
        { name: 'Negative', value: totalNegative },
        { name: 'Neutral', value: totalNeutral },
    ];

    const COLORS = ['#10B981', '#EF4444', '#F59E0B'];

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <Navbar />
            <div className="flex-1 pt-24 pb-10 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto">
                <div className="px-4 sm:px-0 mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Admin Overview</h1>
                    <p className="mt-2 text-sm text-gray-600">Analyze the effectiveness of teaching strategies across the institute.</p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : analytics.length > 0 ? (
                    <div className="space-y-8">

                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                                <dt className="text-sm font-medium text-gray-500 truncate">Total Feedbacks</dt>
                                <dd className="mt-1 text-3xl font-semibold text-gray-900">{totalFeedbacks}</dd>
                            </div>
                            <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                                <dt className="text-sm font-medium text-gray-500 truncate">Avg Institute SEI</dt>
                                <dd className="mt-1 text-3xl font-semibold text-gray-900">{avgOverallSEI}<span className="text-sm text-gray-400 font-normal"> / 100</span></dd>
                            </div>
                            <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                                <dt className="text-sm font-medium text-gray-500 truncate">Active Strategies</dt>
                                <dd className="mt-1 text-3xl font-semibold text-gray-900">{analytics.length}</dd>
                            </div>
                        </div>

                        {/* Charts Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Bar Chart: Strategy Comparison */}
                            <div className="bg-white p-6 rounded-lg shadow">
                                <h3 className="text-lg font-medium text-gray-900 mb-6">Strategy Performance Comparison</h3>
                                <div className="h-80">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={barData}
                                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                            <YAxis tick={{ fontSize: 12 }} />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="SEI" fill="#6366F1" name="SEI Score" radius={[4, 4, 0, 0]} />
                                            <Bar dataKey="Engagement" fill="#34D399" name="Engagement" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Pie Chart: Sentiment Distribution */}
                            <div className="bg-white p-6 rounded-lg shadow">
                                <h3 className="text-lg font-medium text-gray-900 mb-6">Student Sentiment Analysis</h3>
                                <div className="h-80 relative">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={90}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend verticalAlign="bottom" height={36} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <div className="text-center">
                                            <span className="block text-2xl font-bold text-gray-900">{totalPositive + totalNegative + totalNeutral}</span>
                                            <span className="block text-xs text-gray-500">Comments</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* AI Suggestions Section */}
                        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-lg overflow-hidden text-white">
                            <div className="p-6">
                                <div className="flex items-center mb-4">
                                    <svg className="h-6 w-6 text-indigo-100 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                    <h3 className="text-lg font-bold">AI Recommendations</h3>
                                </div>
                                {suggestions.length > 0 ? (
                                    <div className="grid gap-3">
                                        {suggestions.map((suggestion, index) => (
                                            <div key={index} className="bg-white bg-opacity-10 backdrop-filter backdrop-blur-sm p-3 rounded-md border border-white border-opacity-20 flex items-start">
                                                <div className="flex-shrink-0 mt-0.5">
                                                    <svg className="h-5 w-5 text-yellow-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                    </svg>
                                                </div>
                                                <div className="ml-3">
                                                    <h4 className="text-sm font-semibold">{suggestion.strategy}: {suggestion.type}</h4>
                                                    <p className="text-sm text-indigo-100 mt-1">{suggestion.message}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-indigo-100">All strategies are performing optimally. Keep up the good work!</p>
                                )}
                            </div>
                        </div>

                        {/* Data Table */}
                        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                            <div className="px-6 py-5 border-b border-gray-200">
                                <h3 className="text-lg leading-6 font-medium text-gray-900">Strategy Performance Data</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Strategy</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg SEI</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Engagement</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Learning</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Feedback Count</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {analytics.map((item) => (
                                            <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item._id}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${item.avgSEI >= 80 ? 'bg-green-100 text-green-800' : item.avgSEI >= 60 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                                        {item.avgSEI.toFixed(1)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.avgEngagement.toFixed(1)}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.avgLearning.toFixed(1)}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.feedbackCount}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                    </div>
                ) : (
                    <div className="text-gray-500 text-center py-20 bg-white rounded-lg shadow">
                        <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No Analytics Data</h3>
                        <p className="mt-2 text-gray-500 max-w-sm mx-auto">It looks like there's no feedback data yet. Wait for students to submit evaluations to see insights here.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
