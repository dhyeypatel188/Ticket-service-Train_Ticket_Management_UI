import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import HomePage from './components/HomePage';
import BookingFlow from './components/BookingFlow';
import TrainList from './components/TrainList';
import MyTickets from './components/MyTickets';
import UserTicketsPlaceholder from './components/UserTicketsPlaceholder';
import UserBookedTickets from './components/UserBookedTickets';
import StationList from './components/StationList';
import ToastContainerCustom from './components/ToastContainerCustom';

function App() {
  const location = useLocation();
  // Hide Navbar on login and register pages
  const hideNavbar = location.pathname === '/' || location.pathname === '/register';
  return (
    <div className="light-mode">
      <ToastContainerCustom />
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/book-ticket" element={<BookingFlow />} />
        <Route path="/my-tickets" element={<MyTickets />} />
        <Route path="/my-booked-tickets" element={<UserBookedTickets />} />
        <Route path="/trains" element={<TrainList />} />
        <Route path="/user-tickets" element={<UserTicketsPlaceholder />} />
        <Route path="/stations" element={<StationList />} />
      </Routes>
    </div>
  );
}

export default App;
