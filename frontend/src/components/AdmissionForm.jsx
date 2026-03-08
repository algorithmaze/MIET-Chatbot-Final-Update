import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  User, Mail, Phone, GraduationCap, MapPin,
  CheckCircle, ChevronRight, ChevronLeft,
  School, Award, Book, AlertCircle, Loader2,
  Calendar, Users, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './Admission.css';
import confetti from 'canvas-confetti';

const AdmissionForm = () => {
  const [step, setStep] = useState(1);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [applicationId, setApplicationId] = useState(null);
  const [error, setError] = useState(null);

  // Hardcoded mapping for Department-wise logic as requested
  const DEPARTMENT_MAPPING = {
    "Computer Science": ["B.Sc Computer Science", "B.Sc Data Science", "B.C.A", "M.Sc Computer Science", "M.C.A"],
    "Commerce & Management": ["B.Com", "B.Com (Computer Applications)", "B.B.A", "M.Com", "Ph.D. in Commerce (Full-time)", "Ph.D. in Commerce (Part-time)"],
    "English": ["B.A. English", "M.A. English"],
    "Science": ["B.Sc Physics", "B.Sc Mathematics", "B.Sc Biochemistry", "B.Sc Microbiology", "M.Sc Biochemistry"],
    "Tamil": ["B.A. Tamil", "M.A. Tamil"]
  };

  const [formData, setFormData] = useState({
    // Personal
    fullName: '',
    dateOfBirth: '',
    gender: '',
    fatherName: '',
    email: '',
    phone: '',
    address: '',

    // Academic Interest
    category: '', // UG, PG, Research
    department: '',
    course: '',

    // Past Record
    prevCollege: '',
    sslcMarks: '', // 10th
    hscMarks: '',  // 12th (for UG)
    ugMarks: '',   // (for PG)
    marks: '',     // Aggregate (legacy/simple)
  });

  const [availableCourses, setAvailableCourses] = useState([]);

  useEffect(() => {
    // Simulate fetching or just acknowledge options are ready
    setTimeout(() => setLoadingOptions(false), 500);
  }, []);

  // Update available courses when Department or Category changes
  useEffect(() => {
    if (formData.department) {
      let courses = DEPARTMENT_MAPPING[formData.department] || [];

      // Filter based on Category if selected
      if (formData.category) {
        if (formData.category.includes("Undergraduate")) {
          courses = courses.filter(c => c.startsWith("B.") || c.startsWith("B"));
        } else if (formData.category.includes("Postgraduate")) {
          courses = courses.filter(c => c.startsWith("M.") || c.startsWith("M"));
        } else if (formData.category.includes("Research")) {
          courses = courses.filter(c => c.startsWith("Ph.D"));
        }
      }
      setAvailableCourses(courses);
    } else {
      setAvailableCourses([]);
    }
  }, [formData.department, formData.category]);

  const calculateAge = (dobString) => {
    if (!dobString) return 0;
    const [year, month, day] = dobString.split('-').map(Number);
    const dob = new Date(year, month - 1, day);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Live Validation for Age
    if (name === 'dateOfBirth') {
      const age = calculateAge(value);
      if (age < 17) {
        setError(`You must be at least 17 years old to apply. (Current Age: ${age})`);
      } else {
        setError(null);
      }
    } else if (name === 'phone') {
      // Live Validation for Phone
      if (value.length > 0 && (value.length !== 10 || !/^\d+$/.test(value))) {
        setError("Phone number must be exactly 10 digits.");
      } else {
        setError(null);
      }
    } else {
      setError(null);
    }

    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Reset dependent fields
      ...(name === 'department' ? { course: '' } : {}),
      ...(name === 'category' ? { course: '' } : {})
    }));
  };

  const nextStep = () => {
    // Validation Step 1
    if (step === 1) {
      if (!formData.fullName || !formData.dateOfBirth || !formData.gender || !formData.fatherName || !formData.email || !formData.phone) {
        return setError("Please fill all required personal details (Name, DOB, Gender, Father's Name, Contact).");
      }

      const age = calculateAge(formData.dateOfBirth);
      if (age < 17) {
        return setError(`You cannot proceed. You must be at least 17 years old. (Current Age: ${age})`);
      }

      if (formData.phone.length !== 10 || !/^\d+$/.test(formData.phone)) {
        return setError("Invalid Phone Number. It must be exactly 10 digits.");
      }
    }
    // Validation Step 2
    if (step === 2) {
      if (!formData.category || !formData.department || !formData.course) {
        return setError("Please select Category, Department, and Course.");
      }
    }
    setStep(prev => prev + 1);
    setError(null);
  };

  const prevStep = () => {
    setStep(prev => prev - 1);
    setError(null);
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#0A2647', '#B48E2F', '#ffffff']
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    // Final validation
    if (!formData.sslcMarks || (!formData.hscMarks && formData.category.includes("Undergraduate"))) {
      setError("Please enter your academic marks details.");
      setSubmitting(false);
      return;
    }

    // Prepare payload (map aggregate marks for legacy backend support if needed)
    const payload = {
      ...formData,
      marks: formData.category.includes("Postgraduate") ? formData.ugMarks : formData.hscMarks // Use relevant marks as main aggregate
    };

    try {
      console.log("Submitting application:", payload);
      const response = await axios.post('http://localhost:8000/submit-admission', payload);

      if (response.data.status === 'success') {
        localStorage.setItem('user_full_name', formData.fullName);
        setApplicationId(response.data.application_id);
        setSubmitted(true);
        triggerConfetti();
      } else {
        setError(response.data.message || "Failed to submit application.");
      }
    } catch (err) {
      console.error("Submission error:", err);
      setError("Server connection failed. Is the backend running at :8000?");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="admission-container">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="admission-card"
          style={{ textAlign: 'center' }}
        >
          <div style={{ background: '#10b981', color: 'white', width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 30px' }}>
            <CheckCircle size={40} />
          </div>
          <h1 style={{ color: '#0A2647' }}>Application Received!</h1>
          <p style={{ fontSize: '1.2rem', color: '#64748b', marginBottom: 20, lineHeight: 1.6 }}>
            Thank you, <b>{formData.fullName}</b>. Your application for <b>{formData.course}</b> in the <b>Department of {formData.department}</b> has been received.
          </p>

          <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '30px' }}>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>Application Reference ID</p>
            <h2 style={{ margin: '5px 0 0', color: '#0A2647', fontSize: '2rem', letterSpacing: '1px' }}>#MIET-{applicationId}</h2>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '10px' }}>Keep this ID safe for tracking your status.</p>
          </div>

          <button className="submit-btn" style={{ width: '100%' }} onClick={() => window.location.href = '/'}>
            Return to Homepage
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="admission-container">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="admission-card"
      >
        {/* Progress Bar */}
        <div className="stepper">
          {['Personal', 'Course', 'Academic'].map((label, idx) => {
            const s = idx + 1;
            return (
              <div key={s} className="step-container">
                <div className={`step ${step === s ? 'active' : ''} ${step > s ? 'completed' : ''}`}>
                  {step > s ? '✓' : s}
                </div>
                <span className="step-label">{label}</span>
              </div>
            );
          })}
        </div>

        <div className="admission-header">
          <h1 style={{ color: '#0A2647' }}>Online Application Form</h1>
          <p style={{ fontSize: '1rem', color: '#64748b', marginTop: '10px' }}>
            {step === 1 && "Start your journey - Personal Details"}
            {step === 2 && "Select your Department & Program"}
            {step === 3 && "Academic Records & Marks"}
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ background: '#fef2f2', border: '1px solid #fee2e2', color: '#b91c1c', padding: '12px', borderRadius: '12px', marginBottom: '20px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <AlertCircle size={16} /> {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="form-grid"
              >
                <div className="section-title"><User size={20} /> Personal Information</div>

                <div className="form-group">
                  <label>Full Name *</label>
                  <input name="fullName" required value={formData.fullName} onChange={handleChange} placeholder="As per 10th Marksheet" />
                </div>
                <div className="form-group">
                  <label><Users size={16} /> Gender *</label>
                  <select name="gender" required value={formData.gender} onChange={handleChange}>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label><Calendar size={16} /> Date of Birth *</label>
                  <input name="dateOfBirth" type="date" required value={formData.dateOfBirth} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Father/Guardian Name *</label>
                  <input name="fatherName" required value={formData.fatherName} onChange={handleChange} placeholder="Father's Name" />
                </div>

                <div className="form-group">
                  <label><Mail size={16} /> Email Address *</label>
                  <input name="email" type="email" required value={formData.email} onChange={handleChange} placeholder="example@mail.com" />
                </div>
                <div className="form-group">
                  <label><Phone size={16} /> Phone Number *</label>
                  <input name="phone" required value={formData.phone} onChange={handleChange} placeholder="10-digit mobile" />
                </div>

                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label><MapPin size={16} /> Residential Address *</label>
                  <textarea name="address" rows="2" required value={formData.address} onChange={handleChange} placeholder="Door No, Street, City, Pincode" />
                </div>

                <div className="btn-container" style={{ gridColumn: '1/-1' }}>
                  <button type="button" className="submit-btn" onClick={nextStep} style={{ width: '100%' }}>
                    Save & Continue <ChevronRight size={20} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="form-grid"
              >
                <div className="section-title"><Book size={20} /> Department & Course Selection</div>

                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label><GraduationCap size={18} /> Scholarship Category / Level *</label>
                  <select name="category" required value={formData.category} onChange={handleChange}>
                    <option value="">Select Level</option>
                    <option value="Undergraduate (UG)">Undergraduate (UG)</option>
                    <option value="Postgraduate (PG)">Postgraduate (PG)</option>
                    <option value="Research Programs">Research Programs</option>
                  </select>
                </div>

                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label><School size={18} /> Department *</label>
                  <select name="department" required value={formData.department} onChange={handleChange}>
                    <option value="">Select Department</option>
                    {Object.keys(DEPARTMENT_MAPPING).map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                {formData.department && (
                  <div className="form-group" style={{ gridColumn: '1/-1' }}>
                    <label>Preferred Course *</label>
                    <select name="course" required value={formData.course} onChange={handleChange}>
                      <option value="">Select Course</option>
                      {availableCourses.length > 0 ? (
                        availableCourses.map(c => <option key={c} value={c}>{c}</option>)
                      ) : (
                        <option disabled>No courses available for this level/dept combination</option>
                      )}
                    </select>
                  </div>
                )}

                <div className="btn-container" style={{ gridColumn: '1/-1' }}>
                  <button type="button" className="back-btn" onClick={prevStep}><ChevronLeft size={20} /> Back</button>
                  <button type="button" className="submit-btn" onClick={nextStep}>
                    Next Step <ChevronRight size={20} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="form-grid"
              >
                <div className="section-title"><Award size={20} /> Academic Marks & Records</div>

                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Last Institution / School Name *</label>
                  <input name="prevCollege" required value={formData.prevCollege} onChange={handleChange} placeholder="School or College Name" />
                </div>

                <h3 style={{ gridColumn: '1/-1', fontSize: '1rem', color: '#10b981', marginTop: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '5px' }}>SSLC / 10th Standard Details (Mandatory)</h3>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>SSLC Marks (Total / Percentage) *</label>
                  <input name="sslcMarks" required value={formData.sslcMarks} onChange={handleChange} placeholder="e.g., 450/500 or 90%" />
                </div>

                {formData.category.includes("Undergraduate") && (
                  <>
                    <h3 style={{ gridColumn: '1/-1', fontSize: '1rem', color: '#10b981', marginTop: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '5px' }}>HSC / 12th Standard Details</h3>
                    <div className="form-group" style={{ gridColumn: '1/-1' }}>
                      <label>HSC Marks (Total / Percentage) *</label>
                      <input name="hscMarks" required value={formData.hscMarks} onChange={handleChange} placeholder="e.g., 1100/1200 or 92%" />
                    </div>
                  </>
                )}

                {formData.category.includes("Postgraduate") && (
                  <>
                    <h3 style={{ gridColumn: '1/-1', fontSize: '1rem', color: '#10b981', marginTop: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '5px' }}>Undergraduate Degree Details</h3>
                    <div className="form-group" style={{ gridColumn: '1/-1' }}>
                      <label>UG Aggregated Percentage / CGPA *</label>
                      <input name="ugMarks" required value={formData.ugMarks} onChange={handleChange} placeholder="e.g., 8.5 CGPA or 85%" />
                    </div>
                  </>
                )}

                <div className="btn-container" style={{ gridColumn: '1/-1', marginTop: '20px' }}>
                  <button type="button" className="back-btn" onClick={prevStep}><ChevronLeft size={20} /> Back</button>
                  <button type="submit" className="submit-btn" disabled={submitting}>
                    {submitting ? <Loader2 className="animate-spin" size={20} /> : 'Submit Application'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </motion.div>
    </div>
  );
};

export default AdmissionForm;
