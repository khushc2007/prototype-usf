import { BrowserRouter, Routes, Route } from "react-router-dom";
import Nav from "./components/Nav";
import Readings from "./pages/Readings";
import Pumps from "./pages/Pumps";

export default function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/" element={<Readings />} />
        <Route path="/pumps" element={<Pumps />} />
      </Routes>
    </BrowserRouter>
  );
}
