import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, BookOpen, Calendar, Award } from 'lucide-react';

const CourseRegistrationSystem = () => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const fileContent = await window.fs.readFile('rit_courses.json', { encoding: 'utf8' });
      const data = JSON.parse(fileContent);
      setCourses(data.courses);
      setFilteredCourses(data.courses);
      
      const uniqueDepts = [...new Set(data.courses.map(c => c.department))].sort();
      setDepartments(uniqueDepts);
    } catch (error) {
      console.error('Error loading courses:', error);
    }
  };

  useEffect(() => {
    if (selectedDepartment === 'all') {
      setFilteredCourses(courses);
    } else {
      setFilteredCourses(courses.filter(c => c.department === selectedDepartment));
    }
  }, [selectedDepartment, courses]);

  const addToSchedule = (course) => {
    if (!schedule.find(c => c.id === course.id)) {
      setSchedule([...schedule, course]);
    }
  };

  const removeFromSchedule = (courseId) => {
    setSchedule(schedule.filter(c => c.id !== courseId));
  };

  const getTotalCredits = () => {
    return schedule.reduce((sum, course) => sum + course.credits, 0);
  };

  const isInSchedule = (courseId) => {
    return schedule.some(c => c.id === courseId);
  };

  const getPrerequisiteNames = (prereqs) => {
    return prereqs.map(prereqCode => {
      const course = courses.find(c => c.courseCode === prereqCode);
      return course ? `${prereqCode}: ${course.title}` : prereqCode;
    });
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FBF7F4', color: '#4A3428' }}>
      {/* Header */}
      <header className="shadow-md" style={{ backgroundColor: '#B85C38' }}>
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-white">RIT Saunders College of Business</h1>
          <p className="text-white text-opacity-90 mt-1">Course Registration System</p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - Course List */}
          <div className="lg:col-span-2">
            {/* Filter Section */}
            <div className="rounded-lg shadow-md p-4 mb-6" style={{ backgroundColor: '#F0E6DC' }}>
              <label className="block text-sm font-semibold mb-2">
                Filter by Department
              </label>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="w-full p-2 rounded border-2 focus:outline-none focus:ring-2"
                style={{ 
                  borderColor: '#D4A574',
                  backgroundColor: '#FBF7F4'
                }}
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* Course List */}
            <div className="space-y-4">
              {filteredCourses.map(course => (
                <div
                  key={course.id}
                  className="rounded-lg shadow-md p-4 cursor-pointer transition-all hover:shadow-lg"
                  style={{ backgroundColor: 'white' }}
                  onClick={() => setSelectedCourse(course)}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-bold text-lg" style={{ color: '#B85C38' }}>
                          {course.courseCode}
                        </h3>
                        <span 
                          className="px-2 py-1 rounded text-xs font-semibold text-white"
                          style={{ backgroundColor: '#7FC8BD' }}
                        >
                          {course.credits} Credits
                        </span>
                      </div>
                      <p className="font-semibold mt-1">{course.title}</p>
                      <p className="text-sm mt-1 opacity-75">{course.department}</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToSchedule(course);
                      }}
                      disabled={isInSchedule(course.id)}
                      className="px-4 py-2 rounded font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      style={{ 
                        backgroundColor: isInSchedule(course.id) ? '#D4A574' : '#7FC8BD'
                      }}
                    >
                      <Plus size={16} />
                      {isInSchedule(course.id) ? 'Added' : 'Add'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Schedule Sidebar */}
          <div className="lg:col-span-1">
            <div className="rounded-lg shadow-md p-4 sticky top-4" style={{ backgroundColor: 'white' }}>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ color: '#B85C38' }}>
                <Calendar size={24} />
                My Schedule
              </h2>
              
              {schedule.length === 0 ? (
                <p className="text-center opacity-75 py-8">
                  No courses added yet. Click "Add" to build your schedule.
                </p>
              ) : (
                <>
                  <div className="space-y-3 mb-4">
                    {schedule.map(course => (
                      <div
                        key={course.id}
                        className="p-3 rounded border-2"
                        style={{ borderColor: '#F0E6DC', backgroundColor: '#FBF7F4' }}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-bold text-sm" style={{ color: '#B85C38' }}>
                              {course.courseCode}
                            </p>
                            <p className="text-sm font-semibold mt-1">{course.title}</p>
                            <p className="text-xs opacity-75 mt-1">{course.credits} credits</p>
                          </div>
                          <button
                            onClick={() => removeFromSchedule(course.id)}
                            className="p-1 rounded hover:opacity-70 transition-all"
                            style={{ color: '#B85C38' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div 
                    className="p-4 rounded-lg font-bold text-center text-white"
                    style={{ backgroundColor: '#B85C38' }}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Award size={20} />
                      <span>Total Credits: {getTotalCredits()}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Course Detail Modal */}
      {selectedCourse && (
        <div 
          className="fixed inset-0 flex items-center justify-center p-4 z-50"
          style={{ backgroundColor: 'rgba(74, 52, 40, 0.7)' }}
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="rounded-lg shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            style={{ backgroundColor: 'white' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold" style={{ color: '#B85C38' }}>
                    {selectedCourse.courseCode}
                  </h2>
                  <h3 className="text-xl font-semibold mt-2">{selectedCourse.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="p-2 rounded hover:opacity-70 transition-all"
                  style={{ color: '#B85C38' }}
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3 flex-wrap">
                  <span 
                    className="px-3 py-1 rounded font-semibold text-white"
                    style={{ backgroundColor: '#7FC8BD' }}
                  >
                    {selectedCourse.credits} Credits
                  </span>
                  <span 
                    className="px-3 py-1 rounded font-semibold"
                    style={{ backgroundColor: '#F0E6DC', color: '#4A3428' }}
                  >
                    Level {selectedCourse.level}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold mb-2 flex items-center gap-2" style={{ color: '#B85C38' }}>
                    <BookOpen size={18} />
                    Department
                  </h4>
                  <p>{selectedCourse.department}</p>
                </div>

                <div>
                  <h4 className="font-bold mb-2" style={{ color: '#B85C38' }}>Description</h4>
                  <p className="leading-relaxed">{selectedCourse.description}</p>
                </div>

                {selectedCourse.prerequisites.length > 0 && (
                  <div>
                    <h4 className="font-bold mb-2" style={{ color: '#B85C38' }}>Prerequisites</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {getPrerequisiteNames(selectedCourse.prerequisites).map((prereq, idx) => (
                        <li key={idx}>{prereq}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h4 className="font-bold mb-2 flex items-center gap-2" style={{ color: '#B85C38' }}>
                    <Calendar size={18} />
                    Terms Offered
                  </h4>
                  <div className="flex gap-2">
                    {selectedCourse.terms.map(term => (
                      <span
                        key={term}
                        className="px-3 py-1 rounded font-semibold"
                        style={{ backgroundColor: '#D4A574', color: 'white' }}
                      >
                        {term}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    addToSchedule(selectedCourse);
                    setSelectedCourse(null);
                  }}
                  disabled={isInSchedule(selectedCourse.id)}
                  className="w-full py-3 rounded-lg font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  style={{ 
                    backgroundColor: isInSchedule(selectedCourse.id) ? '#D4A574' : '#7FC8BD'
                  }}
                >
                  <Plus size={20} />
                  {isInSchedule(selectedCourse.id) ? 'Already in Schedule' : 'Add to Schedule'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseRegistrationSystem;