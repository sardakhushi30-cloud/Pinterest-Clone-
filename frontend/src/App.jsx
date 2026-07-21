import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import LandingPage from "./pages/LandingPage";
import ExploreSearch from "./pages/ExploreSearch";
import Create from "./pages/Create";
import PinPage from "./pages/PinPage";
import BoardDetails from "./pages/BoardDetails";
import UserProfile from "./pages/UserProfile";
import Account from "./pages/Account";
import ChatPage from "./pages/ChatPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Loading from "./components/Loading";
import { UserData } from "./context/UserContext";

const App = () => {
  const { isAuth, loading } = UserData();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-4">
        <Loading />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans selection:bg-purple-600 selection:text-white">
        <Navbar />
        <main className="flex-1 pb-16 md:pb-6">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/landing" element={<LandingPage />} />
            <Route path="/explore" element={<ExploreSearch />} />
            <Route path="/pin/:id" element={<PinPage />} />
            <Route path="/board/:id" element={isAuth ? <BoardDetails /> : <Navigate to="/login" replace />} />
            <Route path="/create" element={isAuth ? <Create /> : <Navigate to="/login" replace />} />
            <Route path="/account" element={isAuth ? <Account /> : <Navigate to="/login" replace />} />
            <Route path="/user/:id" element={isAuth ? <UserProfile /> : <Navigate to="/login" replace />} />
            <Route path="/chat" element={isAuth ? <ChatPage /> : <Navigate to="/login" replace />} />
            <Route path="/login" element={!isAuth ? <Login /> : <Navigate to="/" replace />} />
            <Route path="/register" element={!isAuth ? <Register /> : <Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;