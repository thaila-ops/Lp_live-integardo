import React from 'react';
import ReactDOM from 'react-dom/client';

import {
    BrowserRouter,
    Routes,
    Route
} from 'react-router-dom';

import App from './App';
import AdminApp from './admin/AdminApp';

import './styles/globals.css';

ReactDOM.createRoot(
    document.getElementById('root')!
).render(

    <React.StrictMode>

        <BrowserRouter basename={import.meta.env.BASE_URL}>

            <Routes>

                <Route
                    path="/"
                    element={<App />}
                />

                <Route
                    path="/admin/*"
                    element={<AdminApp />}
                />

                <Route
                    path="*"
                    element={
                        <div className="p-10">
                            Página não encontrada.
                        </div>
                    }
                />

            </Routes>

        </BrowserRouter>

    </React.StrictMode>
);