import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MainLayout } from "./Components/layout/MainLayout";
import Home from "./Pages/Home";
import Trials from "./Pages/Trials";
import Completed from "./Pages/Completed";
import Failed from "./Pages/Failed";
import Paused from "./Pages/Paused";
export default function App() {
  return (
    <div className="App bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 text-gray-900 dark:text-white ">

      <div className="container">
  <BrowserRouter>
        <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/trials" element={<Trials />} />
              <Route path="/completed" element={<Completed />} />
              <Route path="/failed" element={<Failed />} />
              <Route path="/paused" element={<Paused />} />
            </Route>
        </Routes>
      </BrowserRouter>
      </div>
    
    </div>
  );
}
