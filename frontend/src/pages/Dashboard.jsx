import { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import AdminDashboard from './AdminDashboard';
import TeacherDashboard from './TeacherDashboard';
import StudentDashboard from './StudentDashboard';

const Dashboard = () => {
    const { user } = useContext(AuthContext);

    if (!user) return null;

    if (user.role === 'admin') {
        return <AdminDashboard />;
    } else if (user.role === 'teacher') {
        return <TeacherDashboard />;
    } else {
        return <StudentDashboard />;
    }
};

export default Dashboard;
