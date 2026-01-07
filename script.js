 let students = JSON.parse(localStorage.getItem('students')) || [];
  let darkMode = localStorage.getItem('darkMode') === 'true';

     
        const studentForm = document.getElementById('studentForm');
        const studentName = document.getElementById('studentName');
        const studentCourse = document.getElementById('studentCourse');
        const studentStatus = document.getElementById('studentStatus');
        const studentTableBody = document.getElementById('studentTableBody');
        const filterCourse = document.getElementById('filterCourse');
        const darkModeToggle = document.getElementById('darkModeToggle');
        const emptyState = document.getElementById('emptyState');

      
        function init() {
            applyDarkMode();
            renderStudents();
            updateStats();
        }

    
        function applyDarkMode() {
            if (darkMode) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        }

        darkModeToggle.addEventListener('click', () => {
            darkMode = !darkMode;
            localStorage.setItem('darkMode', darkMode);
            applyDarkMode();
        });

     
        studentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const newStudent = {
                id: Date.now(),
                name: studentName.value.trim(),
                course: studentCourse.value,
                status: studentStatus.value,
                dateAdded: new Date().toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                })
            };

            students.push(newStudent);
            saveToLocalStorage();
            renderStudents();
            updateStats();
            
 
            studentForm.reset();
            studentName.focus();
        });

      
        function renderStudents() {
            const filter = filterCourse.value;
            const filteredStudents = filter === 'All' 
                ? students 
                : students.filter(s => s.course === filter);

            if (filteredStudents.length === 0) {
                studentTableBody.innerHTML = '';
                emptyState.classList.remove('hidden');
                return;
            }

            emptyState.classList.add('hidden');
            
            studentTableBody.innerHTML = filteredStudents.map(student => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors fade-in">
                    <td class="px-6 py-4">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full bg-blue-400 flex items-center justify-center text-white font-semibold">
                                ${student.name.charAt(0).toUpperCase()}
                            </div>
                            <span class="font-medium text-slate-800 dark:text-white">${escapeHtml(student.name)}</span>
                        </div>
                    </td>
                    <td class="px-6 py-4">
                        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-medium ${getCourseStyles(student.course)}">
                            ${getCourseIcon(student.course)}
                            ${student.course}
                        </span>
                    </td>
                    <td class="px-6 py-4">
                        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white ${getStatusClass(student.status)}">
                            ${getStatusIcon(student.status)}
                            ${student.status}
                        </span>
                    </td>
                    <td class="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm">
                        ${student.dateAdded}
                    </td>
                    <td class="px-6 py-4 text-center">
                        <div class="flex items-center justify-center gap-2">
                            <select 
                                onchange="updateStatus(${student.id}, this.value)" 
                                class="px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer outline-none"
                            >
                                <option value="Pending" ${student.status === 'Pending' ? 'selected' : ''}>Pending</option>
                                <option value="In Progress" ${student.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                                <option value="Completed" ${student.status === 'Completed' ? 'selected' : ''}>Completed</option>
                            </select>
                            <button 
                                onclick="deleteStudent(${student.id})" 
                                class="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors cursor-pointer"
                                title="Delete student"
                            >
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');
        }

  
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        function getStatusClass(status) {
            switch(status) {
                case 'Completed': return 'badge-completed';
                case 'In Progress': return 'badge-in-progress';
                default: return 'badge-pending';
            }
        }

        function getStatusIcon(status) {
            switch(status) {
                case 'Completed': return '<i class="fas fa-check"></i>';
                case 'In Progress': return '<i class="fas fa-clock"></i>';
                default: return '<i class="fas fa-hourglass-start"></i>';
            }
        }

        function getCourseStyles(course) {
            switch(course) {
                case 'HTML': return 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400';
                case 'CSS': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400';
                case 'JavaScript': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400';
                default: return 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300';
            }
        }

        function getCourseIcon(course) {
            switch(course) {
                case 'HTML': return '<i class="fab fa-html5"></i>';
                case 'CSS': return '<i class="fab fa-css3-alt"></i>';
                case 'JavaScript': return '<i class="fab fa-js-square"></i>';
                default: return '<i class="fas fa-code"></i>';
            }
        }


        function updateStats() {
            const total = students.length;
            const completed = students.filter(s => s.status === 'Completed').length;
            const inProgress = students.filter(s => s.status === 'In Progress').length;
            const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

            document.getElementById('totalStudents').textContent = total;
            document.getElementById('completedCount').textContent = completed;
            document.getElementById('inProgressCount').textContent = inProgress;
            document.getElementById('completionRate').textContent = `${rate}%`;
        }

     
        function updateStatus(id, newStatus) {
            const student = students.find(s => s.id === id);
            if (student) {
                student.status = newStatus;
                saveToLocalStorage();
                renderStudents();
                updateStats();
            }
        }


        function deleteStudent(id) {
            if (confirm('Are you sure you want to remove this student?')) {
                students = students.filter(s => s.id !== id);
                saveToLocalStorage();
                renderStudents();
                updateStats();
            }
        }

 
        filterCourse.addEventListener('change', renderStudents);

 
        function saveToLocalStorage() {
            localStorage.setItem('students', JSON.stringify(students));
        }

      // this is to initialize our app
        init();
