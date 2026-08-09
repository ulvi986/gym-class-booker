import React, { useEffect, useState, useCallback } from 'react';
import api from './api';
import Nav from './components/Nav';
import Home from './components/Home';
import Classes from './components/Classes';
import SessionDetail from './components/SessionDetail';
import Trainers from './components/Trainers';
import TrainerProfile from './components/TrainerProfile';
import Account from './components/Account';
import Login from './components/Login';
import Register from './components/Register';
import Admin from './components/Admin';
import Toast from './components/Toast';

function useRoute() {
  const getPath = () => window.location.pathname || '/';
  const [path, setPath] = useState(getPath());
  useEffect(() => {
    const onPop = () => setPath(getPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = useCallback((to) => {
    if (to !== path) {
      window.history.pushState({}, '', to);
      setPath(to);
    }
  }, [path]);
  return { path, navigate };
}

export default function App() {
  const { path, navigate } = useRoute();
  const [toast, setToast] = useState(null);
  const [apiStatus, setApiStatus] = useState('unknown');

  useEffect(() => {
    api.health().then(r => setApiStatus(r.status)).catch(() => setApiStatus('offline'));
  }, []);

  function showToast(message, type = 'info') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  }

  // Simple route parsing
  const segments = path.split('/').filter(Boolean);

  let view = null;
  if (segments.length === 0) {
    view = <Home navigate={navigate} showToast={showToast} apiStatus={apiStatus} />;
  } else if (segments[0] === 'classes' && segments.length === 1) {
    view = <Classes navigate={navigate} showToast={showToast} />;
  } else if (segments[0] === 'classes' && segments[1]) {
    view = <SessionDetail id={segments[1]} navigate={navigate} showToast={showToast} />;
  } else if (segments[0] === 'trainers' && segments.length === 1) {
    view = <Trainers navigate={navigate} showToast={showToast} />;
  } else if (segments[0] === 'trainers' && segments[1]) {
    view = <TrainerProfile id={segments[1]} navigate={navigate} showToast={showToast} />;
  } else if (segments[0] === 'account') {
    view = <Account navigate={navigate} showToast={showToast} />;
  } else if (segments[0] === 'login') {
    view = <Login onLogin={() => { showToast('Logged in (demo)'); navigate('/account'); }} showToast={showToast} />;
  } else if (segments[0] === 'register') {
    view = <Register onRegister={() => { showToast('Registered (demo)'); navigate('/account'); }} showToast={showToast} />;
  } else if (segments[0] === 'admin') {
    view = <Admin showToast={showToast} />;
  } else {
    view = (
      <div className="container">
        <h2>Not Found</h2>
        <p>We couldn't find that page.</p>
      </div>
    );
  }

  return (
    <div className="app">
      <Nav navigate={navigate} apiStatus={apiStatus} />
      <main className="container">{view}</main>
      <footer className="footer">
        <div>© {new Date().getFullYear()} Gym Class Booker — Demo</div>
      </footer>
      {toast && <Toast {...toast} />}
    </div>
  );
}
