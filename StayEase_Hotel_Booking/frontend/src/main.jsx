import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

// Import Pages and Components
import Home from '../pages/Home';
import Dashboard from '../dashboards/Dashboard';
import Form from '../components/Form';

// Import API and Styles
import { api } from './api';
import './style.css';


// Main Application Component
function App() {

    // State Management
    const [user, setUser] = useState(() =>
        JSON.parse(sessionStorage.getItem('user') || 'null')
    );

    const [page, setPage] = useState('home');
    const [message, setMessage] = useState('');


    // Handle API Requests and Errors
    const run = async (callback) => {

        setMessage('');

        try {

            const result = await callback();

            if (typeof result === 'string') {
                setMessage(result);
            }

        } catch (error) {

            setMessage(error.message);

        }
    };


    // Handle User Logout
    const handleLogout = () => {

        sessionStorage.clear();

        setUser(null);
        setPage('home');

    };


    // Handle Login and Registration
    const handleAuthentication = (formData) => {

        return run(async () => {

            const response = await api(
                `/${page}`,
                'POST',
                formData
            );

            // Login Successful
            if (page === 'login') {

                sessionStorage.setItem(
                    'token',
                    response.token
                );

                sessionStorage.setItem(
                    'user',
                    JSON.stringify(response.user)
                );

                setUser(response.user);

                setPage('dashboard');

            } else {

                // Registration Successful
                setPage('login');

                return 'Account created. Please sign in.';

            }

        });
    };


    // Authentication Form Fields
    const authFields = [

        // Full Name for Registration
        ...(page === 'register'
            ? [
                ['name', 'Full name']
            ]
            : []
        ),

        // Common Authentication Fields
        ['email', 'Email', 'email'],

        ['password', 'Password', 'password'],

        // Account Type for Registration
        ...(page === 'register'
            ? [
                [
                    'role',
                    'Account type',
                    'text',
                    [
                        ['customer', 'Customer'],
                        ['owner', 'Hotel owner']
                    ]
                ]
            ]
            : []
        )

    ];


    return (
        <>

            {/* ============================= */}
            {/* Header and Navigation Section */}
            {/* ============================= */}

            <header>

                {/* Website Logo */}

                <a onClick={() => setPage('home')}>

                    Stay<span>Ease</span>

                </a>


                {/* Navigation Menu */}

                <nav>

                    <button
                        type="button"
                        onClick={() => setPage('home')}
                    >

                        Explore

                    </button>


                    {/* Logged-in User Navigation */}

                    {user ? (

                        <>

                            <button
                                type="button"
                                onClick={() =>
                                    setPage('dashboard')
                                }
                            >

                                Dashboard

                            </button>

                            <button
                                type="button"
                                onClick={handleLogout}
                            >

                                Logout

                            </button>

                        </>

                    ) : (

                        <>

                            {/* Guest Navigation */}

                            <button
                                type="button"
                                onClick={() =>
                                    setPage('login')
                                }
                            >

                                Sign in

                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setPage('register')
                                }
                            >

                                Register

                            </button>

                        </>

                    )}

                </nav>

            </header>


            {/* ============================= */}
            {/* Main Application Content      */}
            {/* ============================= */}

            <main>

                {/* Success and Error Notifications */}

                {message && (

                    <div
                        role="status"
                        className="notice"
                    >

                        {message}

                    </div>

                )}


                {/* Home Page */}

                {page === 'home' && (

                    <Home
                        user={user}
                        run={run}
                    />

                )}


                {/* User Dashboard */}

                {page === 'dashboard' && user && (

                    <Dashboard
                        user={user}
                        run={run}
                    />

                )}


                {/* Login and Registration Section */}

                {['login', 'register'].includes(page) && (

                    <section className="panel auth">

                        <h1>

                            {page === 'login'
                                ? 'Welcome back'
                                : 'Create your account'}

                        </h1>


                        {/* Authentication Form */}

                        <Form

                            key={page}

                            label={
                                page === 'login'
                                    ? 'Sign in'
                                    : 'Register'
                            }

                            fields={authFields}

                            submit={handleAuthentication}

                        />

                    </section>

                )}

            </main>


            {/* ============================= */}
            {/* Footer Section                */}
            {/* ============================= */}

            <footer>

                StayEase · Hotel booking platform · Demo

            </footer>

        </>
    );
}


// Render React Application
const root = createRoot(
    document.getElementById('root')
);

root.render(<App />);