import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Footer from '../components/Footer';

const LandingPage = () => {
    return (
        <div className="flex flex-col min-h-screen">
            <Navbar />
            <div className="flex-grow pt-16"> {/* Add padding top to account for fixed navbar */}
                <Hero />
                <Features />
            </div>
            <Footer />
        </div>
    );
};

export default LandingPage;
