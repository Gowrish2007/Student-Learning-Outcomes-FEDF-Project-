import { useMemo } from "react";
import MainLayout from "../layout/MainLayout";
import { useSubmissions } from "../context/SubmissionsContext";
import { useAuth } from "../context/AuthContext";

function formatDate(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function getDurationWeeks(firstTs, lastTs) {
  if (!firstTs || !lastTs || lastTs <= firstTs) return null;
  const weeks = Math.max(1, Math.round((lastTs - firstTs) / (7 * 24 * 60 * 60 * 1000)));
  return weeks;
}

function Courses() {
  const { submissions } = useSubmissions();
  const { user } = useAuth();

  const { registeredCourses, completedCourses } = useMemo(() => {
    const mine = submissions.filter(
      (s) => s.studentEmail && user?.email && s.studentEmail === user.email
    );
    const byCourse = {};
    mine.forEach((s) => {
      const name = s.course || "Unnamed course";
      if (!byCourse[name]) {
        byCourse[name] = { submissions: [], name };
      }
      byCourse[name].submissions.push(s);
    });
    const registered = Object.values(byCourse).map(({ name, submissions: subs }) => {
      const sorted = [...subs].sort((a, b) => (a.submittedAt || 0) - (b.submittedAt || 0));
      const firstTs = sorted[0]?.submittedAt;
      const lastTs = sorted[sorted.length - 1]?.submittedAt;
      const graded = subs.filter((s) => s.marks && String(s.marks).trim()).length;
      const total = subs.length;
      const progress = total > 0 ? Math.round((graded / total) * 100) : 0;
      const weeks = getDurationWeeks(firstTs, lastTs);
      const duration = weeks ? `${weeks} week${weeks !== 1 ? "s" : ""}` : "Ongoing";
      return {
        name,
        started: firstTs,
        duration,
        total,
        graded,
        progress,
        completed: progress === 100,
      };
    });
    registered.sort((a, b) => (b.started || 0) - (a.started || 0));
    const completed = registered.filter((c) => c.completed);
    const inProgress = registered.filter((c) => !c.completed);
    return {
      registeredCourses: [...inProgress, ...completed],
      completedCourses: completed,
    };
  }, [submissions, user?.email]);

  return (
    <MainLayout>
      <div className="courses-page">
        <h1 className="page-title">Courses</h1>
        <p className="page-subtitle">
          Your registered courses with learning path progress and completion status.
        </p>

        <section className="courses-section">
          <h2 className="courses-section__title">Registered courses</h2>
          <p className="courses-section__desc">
            Time, duration, and how much of the learning path you have completed.
          </p>
          {registeredCourses.length === 0 ? (
            <p className="courses-empty">
              No registered courses yet. Submit assignments from the Add submission page to see your courses here.
            </p>
          ) : (
            <div className="courses-grid">
              {registeredCourses.map((course) => (
                <article
                  key={course.name}
                  className={`courses-card ${course.completed ? "courses-card--completed" : ""}`}
                >
                  <div className="courses-card__header">
                    <h3 className="courses-card__name">{course.name}</h3>
                    {course.completed && (
                      <span className="courses-card__badge">Completed</span>
                    )}
                  </div>
                  <dl className="courses-card__meta">
                    <div className="courses-card__meta-row">
                      <dt>Started</dt>
                      <dd>{formatDate(course.started)}</dd>
                    </div>
                    <div className="courses-card__meta-row">
                      <dt>Duration</dt>
                      <dd>{course.duration}</dd>
                    </div>
                    <div className="courses-card__meta-row">
                      <dt>Assignments</dt>
                      <dd>{course.graded} of {course.total} graded</dd>
                    </div>
                  </dl>
                  <div className="courses-card__progress-wrap">
                    <div className="courses-card__progress-label">
                      <span>Learning path completed</span>
                      <strong>{course.progress}%</strong>
                    </div>
                    <div className="courses-card__progress-bar">
                      <div
                        className="courses-card__progress-fill"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="courses-section courses-section--completed">
          <h2 className="courses-section__title">Completed courses</h2>
          <p className="courses-section__desc">
            Courses where all assignments have been graded (100% learning path).
          </p>
          {completedCourses.length === 0 ? (
            <p className="courses-empty courses-empty--muted">
              No completed courses yet. Complete and get feedback on all assignments in a course to see it here.
            </p>
          ) : (
            <ul className="courses-completed-list">
              {completedCourses.map((course) => (
                <li key={course.name} className="courses-completed-item">
                  <span className="courses-completed-item__name">{course.name}</span>
                  <span className="courses-completed-item__meta">
                    {course.duration} · {course.graded}/{course.total} graded
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </MainLayout>
  );
}

export default Courses;
