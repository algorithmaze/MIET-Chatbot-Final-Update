import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './components/Home'
import Admin from './components/Admin'
import AdmissionForm from './components/AdmissionForm'
import About from './components/About'
import Academics from './components/Academics'
import Placements from './components/Placements'
import Contact from './components/Contact'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="academics" element={<Academics />} />
          <Route path="placements" element={<Placements />} />
          <Route path="contact" element={<Contact />} />
          <Route path="admissions" element={<AdmissionForm />} />
        </Route>
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  )
}

export default App
