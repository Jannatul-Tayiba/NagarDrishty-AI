import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1>Hello, {user.name.split(' ')[0]} 👋</h1>
            <p>Here are the problems you've reported.</p>
          </div>
          <Link to="/report/new" className="btn btn-primary">+ New report</Link>
        </div>

        <div className="empty">
          <div className="icon">📭</div>
          <p>You haven't reported anything yet.</p>
          <Link to="/report/new" className="btn btn-primary">Report your first problem</Link>
        </div>
      </div>
    </div>
  );
}