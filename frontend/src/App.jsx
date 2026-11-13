import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import StudentDashboard from "./pages/StudentDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import PlacementDashboard from "./pages/PlacementDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import StudentProfile from "./pages/StudentProfile";
import ManageMentors from "./pages/ManageMentors";
import MentorDashboard from "./pages/MentorDashboard";
import ResumeBuilder from "./pages/ResumeBuilder";
import ResumeTailor from "./pages/ResumeTailor";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import MentorInterviews from "./pages/MentorInterviews";
import StudentInterviews from "./pages/StudentInterviews";
import UploadQuestionBank from "./pages/UploadQuestionBank";
import AptitudePractice from "./pages/AptitudePractice";
import ManageRecruiters from "./pages/ManageRecruiters";
import ApplicantsReport from "./pages/ApplicantsReport";
// ...

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/student-dashboard"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter-dashboard"
        element={
          <ProtectedRoute allowedRoles={["recruiter"]}>
            <RecruiterDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/placement-dashboard"
        element={
          <ProtectedRoute allowedRoles={["placement_cell"]}>
            <PlacementDashboard />
          </ProtectedRoute>
        }
      />
      <Route
  path="/student-profile"
  element={
    <ProtectedRoute>
      <StudentProfile />
    </ProtectedRoute>
  }
/>
<Route path="/manage-mentors" element={<ProtectedRoute><ManageMentors /></ProtectedRoute>} />
<Route path="/mentor-dashboard" element={<ProtectedRoute><MentorDashboard /></ProtectedRoute>} />
<Route path="/resume-builder" element={<ProtectedRoute><ResumeBuilder /></ProtectedRoute>} />  
<Route path="/resume-tailor" element={<ProtectedRoute><ResumeTailor /></ProtectedRoute>} />
<Route path="/resume-analyzer" element={<ProtectedRoute><ResumeAnalyzer /></ProtectedRoute>} />
<Route path="/mentor-interviews" element={<ProtectedRoute><MentorInterviews /></ProtectedRoute>} />
<Route path="/student-interviews" element={<ProtectedRoute><StudentInterviews /></ProtectedRoute>} />
<Route path="/upload-questions" element={<ProtectedRoute><UploadQuestionBank /></ProtectedRoute>} />
<Route path="/aptitude-practice" element={<ProtectedRoute><AptitudePractice /></ProtectedRoute>} />
<Route path="/manage-recruiters" element={<ProtectedRoute><ManageRecruiters /></ProtectedRoute>} />
<Route path="/applicants-report" element={<ProtectedRoute><ApplicantsReport /></ProtectedRoute>} />


    </Routes>
    
  );
}


export default App;
