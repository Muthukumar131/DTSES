const Features = () => {
    return (
        <div className="py-12 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="lg:text-center">
                    <h2 className="text-base text-indigo-600 font-semibold tracking-wide uppercase">Comparison</h2>
                    <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                        Why Choose DTSES?
                    </p>
                    <p className="mt-4 max-w-2xl text-xl text-gray-500 lg:mx-auto">
                        Transforming the way feedback is collected and analyzed.
                    </p>
                </div>

                <div className="mt-10">
                    <dl className="space-y-10 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-10">
                        {/* Problem Side */}
                        <div className="relative bg-white p-6 rounded-lg shadow-md border border-red-100">
                            <dt>
                                <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-red-500 text-white">
                                    {/* Icon for Warning/Problem */}
                                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                                <p className="ml-16 text-lg leading-6 font-medium text-gray-900">Traditional Methods</p>
                            </dt>
                            <dd className="mt-2 ml-16 text-base text-gray-500">
                                <ul className="list-disc pl-5 space-y-1">
                                    <li>Tedious paper-based forms</li>
                                    <li>Prone to biased responses</li>
                                    <li>No actionable analytics</li>
                                    <li>Difficult to compare strategies</li>
                                </ul>
                            </dd>
                        </div>

                        {/* Solution Side */}
                        <div className="relative bg-white p-6 rounded-lg shadow-md border border-green-100">
                            <dt>
                                <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-green-500 text-white">
                                    {/* Icon for Check/Solution */}
                                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <p className="ml-16 text-lg leading-6 font-medium text-gray-900">Digital Platform</p>
                            </dt>
                            <dd className="mt-2 ml-16 text-base text-gray-500">
                                <ul className="list-disc pl-5 space-y-1">
                                    <li>Efficient digital feedback</li>
                                    <li>Anonymous & structured data</li>
                                    <li>Real-time performance analytics</li>
                                    <li>Data-driven improvements</li>
                                </ul>
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    );
};

export default Features;
