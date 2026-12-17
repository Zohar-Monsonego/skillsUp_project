// Owner: Dev C (ג)

import SummaryCards from "./SummaryCards.jsx";
import CourseCard from "./CourseCard.jsx";
import JoinCourse from "./JoinCourse.jsx";
import MaterialsModal from "./MaterialsModal.jsx";
import SkillProgress from "./SkillProgress.jsx";
import styles from "./StudentDashboard.module.css";
import Sidebar from "../../components/Sidebar.jsx";
import { House } from "lucide-react";
import EmptyState from "../../components/EmptyState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

// TODO: replace this with the real page. For now it only shows that its parts load.
export default function StudentDashboard() {
  const { logout } = useAuth();
  const items = [
    {
      label: "Home",
      icon: House,
      active: true,
    },
    {
      label: "My Progress",
      active: false,
    },
  ];
  return (
    <div className="layout">
      <Sidebar items={items} roleLabel={"Student"} onLogout={logout} />
      <main className={`page ${styles.root}`}>
        <h1>Student home</h1>
        <SummaryCards />
        <CourseCard />
        <JoinCourse />
        <MaterialsModal />
        <SkillProgress />
      </main>
    </div>
  );
}
