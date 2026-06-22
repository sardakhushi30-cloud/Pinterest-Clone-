import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Create from "./pages/Create";
import PinPage from "./pages/PinPage";
import UserProfile from "./pages/UserProfile";
import Account from "./pages/Account";
import { useUser } from "./context/useUser.jsx";
import { Loading } from "./components/Loading.jsx";
import { PinsProvider } from "./context/PinsContext.jsx";
import Navbar from "./components/Navbar.jsx";

const App = () => {
  const { isAuth, loading: authLoading, user } = useUser();

  if (authLoading) {
    return <Loading />;
  }

  return (
    <PinsProvider key={user?._id || user?.email || "guest"}>
      <BrowserRouter>
        {isAuth && user && <Navbar user={user} />}
        <div className={isAuth ? "bg-gray-50 min-h-screen" : ""}>
          <Routes>
            <Route path="/" element={isAuth ? <Home /> : <Navigate to="/login" replace />} />
            <Route path="/create" element={isAuth ? <Create /> : <Navigate to="/login" replace />} />
            <Route path="/pin/:pinId" element={isAuth ? <PinPage /> : <Navigate to="/login" replace />} />
            <Route path="/account" element={isAuth ? <Account user={user} /> : <Navigate to="/login" replace />} />
            <Route path="/user/:id" element={isAuth ? <UserProfile /> : <Navigate to="/login" replace />} />
            <Route path="/register" element={isAuth ? <Navigate to="/" replace /> : <Register />} />
            <Route path="/login" element={isAuth ? <Navigate to="/" replace /> : <Login />} />
            <Route path="*" element={<Navigate to={isAuth ? "/" : "/login"} replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </PinsProvider>
  );
};

export default App;