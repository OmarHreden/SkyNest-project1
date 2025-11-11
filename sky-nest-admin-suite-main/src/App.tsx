import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AdminLayout } from "./components/layout/AdminLayout";
import Dashboard from "./pages/Dashboard";
import Hotels from "./pages/Hotels";
import Airports from "./pages/Airports";
import Rooms from "./pages/Rooms";
import NotFound from "./pages/NotFound";


import Login from "./SA-pages/Login.jsx";
import Verifi from "./SA-pages/verifiction.jsx";
import Ver2 from "./SA-pages/Vierfi.jsx";
import Dash from "./SA-pages/Dashpord.jsx";
import User from "./SA-pages/Dashpord_page/User.jsx";
import DashHome from "./SA-pages/Dashpord_page/HomeDashpord.jsx";
import Admain from "./SA-pages/Dashpord_page/AdmainDash.jsx";
import AdmainRegester from "./SA-pages/Dashpord_page/AdmainRegester.jsx";
import Hotel from "./SA-pages/Dashpord_page/AddHotel.jsx";
import ShowHotel from "./SA-pages/Dashpord_page/Hotel2.jsx";
import Profile from "./SA-pages/profileSA.jsx";
import ShowAirpot from "./SA-pages/Dashpord_page/AaiPot.jsx";
import AddAirpot from "./SA-pages/Dashpord_page/AddAirpot.jsx";
// import { ThemeProvider } from "./SA-pages/ThemeContext.jsx";
import ManageHotel from "./pages/ManageHotel";
import ManageAirport from "./pages/ManageAirport";
import AdminProfile from "./pages/AdminProfile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {/* <ThemeProvider> */}
        <BrowserRouter>
          <Routes>
          
            <Route path="/login" element={<Login />} />
            <Route path="/verifi" element={<Verifi />} />
            <Route path="/verifi2" element={<Ver2 />} />
            <Route path="/profile-sa" element={<Profile />} />

            <Route path="/dash" element={<Dash />}>
             
              <Route path="user" element={<User />} />
              <Route path="home" element={<DashHome />} />
              <Route path="admain" element={<Admain />} />
              <Route path="add-admain" element={<AdmainRegester />} />
              <Route path="add-hotel" element={<Hotel />} />
              <Route path="add-airport" element={<AddAirpot />} />
              <Route path="show-hotel" element={<ShowHotel />} />
              <Route path="show-airport" element={<ShowAirpot />} />
            </Route>

          
            <Route path="/" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="hotels" element={<Hotels />} />
              <Route path="hotels/:hotelId/rooms" element={<Rooms />} />
              <Route path="hotels/:hotelId/manage" element={<ManageHotel />} />
              <Route path="airports" element={<Airports />} />
              <Route path="airports/:airportId/manage" element={<ManageAirport />} />
              <Route path="rooms" element={<Dashboard />} />
              <Route path="bookings" element={<Dashboard />} />
              <Route path="analytics" element={<Dashboard />} />
              <Route path="users" element={<Dashboard />} />
              <Route path="media" element={<Dashboard />} />
              <Route path="pricing" element={<Dashboard />} />
              <Route path="settings" element={<Dashboard />} />
              <Route path="profile" element={<AdminProfile />} />
            </Route>

           
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      {/* </ThemeProvider> */}
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
