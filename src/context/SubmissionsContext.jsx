import { createContext, useContext, useState, useEffect, useCallback } from "react";

const SubmissionsContext = createContext(null);

const STORAGE_KEY = "sms_submissions_v2";

// Minimal valid PDF (1 page) as data URL so seed submissions can be viewed/downloaded
const MINIMAL_PDF_DATA =
  "data:application/pdf;base64,JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL01lZGlhQm94IFswIDAgNjEyIDc5Ml0KL1BhcmVudCAyIDAgUgo+PgplbmRvYmoKeHJlZgowIDQKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDAwNTIgMDAwMDAgbiAKMDAwMDAwMDAxMDEgMDAwMDAgbiAKdHJhaWxlcgo8PAovU2l6ZSA0Ci9Sb290IDEgMCBSCj4+CnN0YXJ0eHJlZgoxNzYKJTlF";

function seedSubmissions() {
  const now = Date.now();
  const oneDay = 86400000;
  const demoStudentEmail = "student1@uni.edu";
  return [
    { id: "1", course: "Mathematics", idNumber: "2400087234", name: "Rahul Sharma", fileName: "math_assignment.pdf", fileData: MINIMAL_PDF_DATA, marks: "85", gradedBy: "", studentEmail: demoStudentEmail, submittedAt: now - oneDay * 2 },
    { id: "2", course: "Mathematics", idNumber: "2400115892", name: "Priya Patel", fileName: "math_hw.pdf", fileData: MINIMAL_PDF_DATA, marks: "92", gradedBy: "", studentEmail: demoStudentEmail, submittedAt: now - oneDay },
    { id: "3", course: "Science", idNumber: "2400072156", name: "Arjun Singh", fileName: "science_lab.pdf", marks: "78", submittedAt: now - oneDay },
    { id: "4", course: "Science", idNumber: "2400123890", name: "Ananya Reddy", fileName: "science_report.pdf", marks: "", submittedAt: now },
    { id: "5", course: "English", idNumber: "2400087234", name: "Rahul Sharma", fileName: "essay.pdf", marks: "88", submittedAt: now - oneDay * 3 },
    { id: "6", course: "Mathematics", idNumber: "2400087234", name: "Rahul Sharma", fileName: "math_quiz.pdf", marks: "90", submittedAt: now - oneDay },
    { id: "7", course: "Science", idNumber: "2400115892", name: "Priya Patel", fileName: "lab_report.pdf", marks: "95", submittedAt: now - oneDay * 2 },
    { id: "8", course: "English", idNumber: "2400115892", name: "Priya Patel", fileName: "english_hw.pdf", marks: "", submittedAt: now },
    { id: "9", course: "Mathematics", idNumber: "2400098765", name: "Vikram Kumar", fileName: "math_final.pdf", marks: "72", submittedAt: now - oneDay },
    { id: "10", course: "Science", idNumber: "2400098765", name: "Vikram Kumar", fileName: "science_project.pdf", marks: "81", submittedAt: now - oneDay * 2 },
    { id: "11", course: "English", idNumber: "2400102341", name: "Sneha Nair", fileName: "essay_draft.pdf", marks: "79", submittedAt: now },
    { id: "12", course: "Mathematics", idNumber: "2400102341", name: "Sneha Nair", fileName: "math_assign.pdf", marks: "", submittedAt: now },
    { id: "13", course: "Science", idNumber: "2400072156", name: "Arjun Singh", fileName: "chemistry_lab.pdf", marks: "82", submittedAt: now - oneDay * 4 },
    { id: "14", course: "English", idNumber: "2400123890", name: "Ananya Reddy", fileName: "creative_writing.pdf", marks: "91", submittedAt: now - oneDay },
  ];
}

export function SubmissionsProvider({ children }) {
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSubmissions(JSON.parse(stored));
      } else {
        setSubmissions(seedSubmissions());
      }
    } catch (_) {
      setSubmissions(seedSubmissions());
    }
  }, []);

  const save = useCallback((next) => {
    setSubmissions(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (_) {}
  }, []);

  const addSubmission = useCallback(({ course, idNumber, name, fileName, studentEmail, fileData }) => {
    const id = String(Date.now());
    const newOne = {
      id,
      course,
      idNumber,
      name,
      fileName: fileName || "file",
      fileData: fileData || null,
      marks: "",
      gradedBy: "",
      studentEmail: studentEmail || "",
      submittedAt: Date.now(),
    };
    setSubmissions((prev) => {
      const next = [...prev, newOne];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (_) {}
      return next;
    });
    return id;
  }, []);

  const updateMarks = useCallback((id, marks, gradedBy = "") => {
    setSubmissions((prev) => {
      const next = prev.map((s) =>
        s.id === id
          ? { ...s, marks, gradedBy: marks && String(marks).trim() ? gradedBy : "" }
          : s
      );
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  }, []);

  const deleteSubmission = useCallback((id) => {
    setSubmissions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  }, []);

  return (
    <SubmissionsContext.Provider value={{ submissions, addSubmission, updateMarks, deleteSubmission }}>
      {children}
    </SubmissionsContext.Provider>
  );
}

export function useSubmissions() {
  const ctx = useContext(SubmissionsContext);
  if (!ctx) throw new Error("useSubmissions must be used within SubmissionsProvider");
  return ctx;
}
