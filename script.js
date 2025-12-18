// State variables
let time = 0;
let isRunning = false;
let currentProject = '';
let currentTask = '';
let projects = [
  { id: 1, name: 'Nessun Progetto', isDefault: true },
  { id: 2, name: 'Progetto Tempest' },
  { id: 3, name: 'Refactoring input UI' },
  { id: 4, name: 'Creazione corsi di formazione' }
];
let tasks = [
  { id: 1, name: 'Revisione codice', projectId: null },
  { id: 2, name: 'Pausa caffè/pranzo', projectId: null },
  { id: 3, name: 'Documentazione', projectId: null },
  { id: 4, name: 'Riunioni', projectId: 2 },
  { id: 5, name: 'Ricerca', projectId: 2 },
  { id: 6, name: 'Scrittura codice', projectId: 3 },
  { id: 7, name: 'Architettura soluzione', projectId: null },
  { id: 8, name: 'Scrittura codice', projectId: null }
];
let timeEntries = [
  { project: 'Progetto Tempest', task: 'Riunioni', time: 2040 },
  { project: 'Progetto Tempest', task: 'Ricerca', time: 7380 },
  { project: 'Creazione corsi di formazione', task: 'Documentazione', time: 6180 },
  { project: 'Refactoring input UI', task: 'Scrittura codice', time: 8100 },
  { project: 'Nessun Progetto', task: 'Pausa caffè/pranzo', time: 3600 }
];
let newProjectName = '';
let newTaskName = '';
let selectedProjectId = 2;
let interval;

// DOM elements
const timerDisplay = document.getElementById('timerDisplay');
const currentProjectEl = document.getElementById('currentProject');
const separatorEl = document.getElementById('separator');
const currentTaskEl = document.getElementById('currentTask');
const pauseBtn = document.getElementById('pauseBtn');
const stopBtn = document.getElementById('stopBtn');
const newProjectInput = document.getElementById('newProjectInput');
const addProjectBtn = document.getElementById('addProjectBtn');
const newTaskInput = document.getElementById('newTaskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const projectsList = document.getElementById('projectsList');
const tasksList = document.getElementById('tasksList');
const projectTotals = document.getElementById('projectTotals');
const taskTotals = document.getElementById('taskTotals');
const projectTaskTotals = document.getElementById('projectTaskTotals');
const currentDateEl = document.getElementById('currentDate');
const generatePdf = document.getElementById('generatePdf');

// Initialize app
function init() {
  updateDate();
  renderProjects();
  renderTasks();
  renderTotals();
  setupEventListeners();
}

function setupEventListeners() {
  pauseBtn.addEventListener('click', handlePause);
  stopBtn.addEventListener('click', handleStop);
  addProjectBtn.addEventListener('click', addProject);
  addTaskBtn.addEventListener('click', addTask);
  generatePdf.addEventListener('click', generatePDF);
  newProjectInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addProject();
  });
  newTaskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
  });
  newProjectInput.addEventListener('input', (e) => {
    newProjectName = e.target.value;
  });
  newTaskInput.addEventListener('input', (e) => {
    newTaskName = e.target.value;
  });
}

// Timer functions
function handlePause() {
  isRunning = !isRunning;
  if (isRunning) {
    interval = setInterval(() => {
      time++;
      updateTimerDisplay();
    }, 1000);
    pauseBtn.innerHTML = `
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
      Pausa
    `;
  } else {
    clearInterval(interval);
    pauseBtn.innerHTML = `
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.586a1 1 0 01.707.293l.707.707A1 1 0 0012.414 11H15m2 0h1.586a1 1 0 01.707.293l.707.707A1 1 0 0020.414 12H21m-6-6h1.586a1 1 0 01.707.293l.707.707A1 1 0 0018.414 7H21"></path>
      </svg>
      Riprendi
    `;
  }
}

function handleStop() {
  if (time > 0 && currentProject && currentTask) {
    const entry = {
      project: currentProject,
      task: currentTask,
      time: time
    };
    timeEntries.push(entry);
    renderTotals();
  }
  isRunning = false;
  clearInterval(interval);
  time = 0;
  currentProject = '';
  currentTask = '';
  updateTimerDisplay();
  updateCurrentActivity();
  pauseBtn.innerHTML = `
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.586a1 1 0 01.707.293l.707.707A1 1 0 0012.414 11H15m2 0h1.586a1 1 0 01.707.293l.707.707A1 1 0 0020.414 12H21m-6-6h1.586a1 1 0 01.707.293l.707.707A1 1 0 0018.414 7H21"></path>
    </svg>
    Riprendi
  `;
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(time);
}

function updateCurrentActivity() {
  currentProjectEl.textContent = currentProject || 'Seleziona un progetto';
  separatorEl.style.display = currentProject && currentTask ? 'inline' : 'none';
  currentTaskEl.textContent = currentTask || '';
}

// Project functions
function addProject() {
  if (newProjectName.trim()) {
    projects.push({
      id: Date.now(),
      name: newProjectName,
      isDefault: false
    });
    newProjectName = '';
    newProjectInput.value = '';
    renderProjects();
  }
}

function deleteProject(id) {
  projects = projects.filter(p => p.id !== id);
  renderProjects();
  renderTasks();
}

// Task functions
function addTask() {
  if (newTaskName.trim()) {
    tasks.push({
      id: Date.now(),
      name: newTaskName,
      projectId: selectedProjectId
    });
    newTaskName = '';
    newTaskInput.value = '';
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  renderTasks();
}

function startTimer(projectName, taskName) {
  if (isRunning) {
    handleStop();
  }
  currentProject = projectName;
  currentTask = taskName;
  time = 0;
  isRunning = true;
  updateCurrentActivity();
  updateTimerDisplay();
  interval = setInterval(() => {
    time++;
    updateTimerDisplay();
  }, 1000);
  pauseBtn.innerHTML = `
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
    </svg>
    Pausa
  `;
}

// Render functions
function renderProjects() {
  projectsList.innerHTML = '';
  projects.forEach(project => {
    const div = document.createElement('div');
    div.className = `flex items-center justify-between p-2 sm:p-3 rounded-lg cursor-pointer transition-colors ${
      selectedProjectId === project.id
        ? 'bg-purple-600 text-white'
        : 'bg-gray-50 hover:bg-gray-100'
    }`;
    div.onclick = () => {
      selectedProjectId = project.id;
      renderProjects();
      renderTasks();
    };
    div.innerHTML = `
      <span class="font-medium text-sm sm:text-base truncate">${project.name}</span>
      <div class="flex items-center gap-2 ml-2">
        ${project.isDefault ? '<span class="text-xs px-2 py-1 bg-blue-500 text-white rounded whitespace-nowrap">Predefinito</span>' : ''}
        ${!project.isDefault ? `<button onclick="event.stopPropagation(); deleteProject(${project.id})" class="p-1 hover:bg-red-100 rounded flex-shrink-0"><svg class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>` : ''}
      </div>
    `;
    projectsList.appendChild(div);
  });
}

function renderTasks() {
  tasksList.innerHTML = '';
  const filteredTasks = tasks.filter(t => !t.projectId || t.projectId === selectedProjectId);
  filteredTasks.forEach(task => {
    const projectName = task.projectId ? projects.find(p => p.id === task.projectId)?.name || '' : 'Nessun Progetto';
    const isActive = currentTask === task.name && currentProject === projectName;
    const div = document.createElement('div');
    div.className = `flex items-center justify-between p-2 sm:p-3 rounded-lg transition-colors ${
      isActive
        ? 'bg-teal-500 text-white'
        : 'bg-gray-50 hover:bg-gray-100 cursor-pointer'
    }`;
    div.onclick = () => startTimer(projectName, task.name);
    div.innerHTML = `
      <span class="font-medium text-sm sm:text-base truncate">${task.name}</span>
      <div class="flex items-center gap-2 ml-2">
        <button onclick="event.stopPropagation(); deleteTask(${task.id})" class="p-1 hover:bg-red-100 rounded flex-shrink-0">
          <svg class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>
      </div>
    `;
    tasksList.appendChild(div);
  });
}

function renderTotals() {
  const projectTotalsData = getTotalByProject();
  const taskTotalsData = getTotalByTask();
  const projectTaskTotalsData = getTotalByProjectTask();

  projectTotals.innerHTML = '';
  Object.entries(projectTotalsData).forEach(([project, time]) => {
    const div = document.createElement('div');
    div.className = 'flex justify-between items-center gap-2';
    div.innerHTML = `
      <span class="text-xs sm:text-sm truncate">${project}</span>
      <span class="font-mono font-bold text-sm sm:text-base whitespace-nowrap">${formatTimeDisplay(time)}</span>
    `;
    projectTotals.appendChild(div);
  });

  taskTotals.innerHTML = '';
  Object.entries(taskTotalsData).forEach(([task, time]) => {
    const div = document.createElement('div');
    div.className = 'flex justify-between items-center gap-2';
    div.innerHTML = `
      <span class="text-xs sm:text-sm truncate">${task}</span>
      <span class="font-mono font-bold text-sm sm:text-base whitespace-nowrap">${formatTimeDisplay(time)}</span>
    `;
    taskTotals.appendChild(div);
  });

  projectTaskTotals.innerHTML = '';
  Object.entries(projectTaskTotalsData).forEach(([project, tasks]) => {
    const projectDiv = document.createElement('div');
    projectDiv.innerHTML = `
      <p class="text-xs sm:text-sm font-semibold mb-2 truncate">${project}</p>
      <div class="space-y-1 ml-2 sm:ml-3">
        ${Object.entries(tasks).map(([task, time]) => `
          <div class="flex justify-between items-center gap-2">
            <span class="text-xs sm:text-sm opacity-90 truncate">${task}</span>
            <span class="font-mono text-xs sm:text-sm whitespace-nowrap">${formatTimeDisplay(time)}</span>
          </div>
        `).join('')}
      </div>
    `;
    projectTaskTotals.appendChild(projectDiv);
  });
}

// Utility functions
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatTimeDisplay(seconds) {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function getTotalByProject() {
  const totals = {};
  timeEntries.forEach(entry => {
    totals[entry.project] = (totals[entry.project] || 0) + entry.time;
  });
  return totals;
}

function getTotalByTask() {
  const totals = {};
  timeEntries.forEach(entry => {
    totals[entry.task] = (totals[entry.task] || 0) + entry.time;
  });
  return totals;
}

function getTotalByProjectTask() {
  const totals = {};
  timeEntries.forEach(entry => {
    if (!totals[entry.project]) totals[entry.project] = {};
    totals[entry.project][entry.task] = (totals[entry.project][entry.task] || 0) + entry.time;
  });
  return totals;
}

function updateDate() {
  const days = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  const months = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const today = new Date();
  currentDateEl.textContent = `${days[today.getDay()]}, ${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;
}

function generatePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.text('Time Tracker Report', 20, 30);

  // Date
  doc.setFontSize(12);
  doc.text(`Data: ${currentDateEl.textContent}`, 20, 45);

  let yPosition = 65;

  // Project Totals
  doc.setFontSize(16);
  doc.text('Totali per Progetto', 20, yPosition);
  yPosition += 15;

  const projectTotalsData = getTotalByProject();
  Object.entries(projectTotalsData).forEach(([project, time]) => {
    doc.setFontSize(12);
    doc.text(`${project}: ${formatTimeDisplay(time)}`, 30, yPosition);
    yPosition += 10;
  });

  yPosition += 10;

  // Task Totals
  doc.setFontSize(16);
  doc.text('Totali per Attività', 20, yPosition);
  yPosition += 15;

  const taskTotalsData = getTotalByTask();
  Object.entries(taskTotalsData).forEach(([task, time]) => {
    doc.setFontSize(12);
    doc.text(`${task}: ${formatTimeDisplay(time)}`, 30, yPosition);
    yPosition += 10;
  });

  yPosition += 10;

  // Project-Task Totals
  doc.setFontSize(16);
  doc.text('Totali per Attività per Progetto', 20, yPosition);
  yPosition += 15;

  const projectTaskTotalsData = getTotalByProjectTask();
  Object.entries(projectTaskTotalsData).forEach(([project, tasks]) => {
    doc.setFontSize(14);
    doc.text(project, 20, yPosition);
    yPosition += 12;

    Object.entries(tasks).forEach(([task, time]) => {
      doc.setFontSize(12);
      doc.text(`  ${task}: ${formatTimeDisplay(time)}`, 30, yPosition);
      yPosition += 10;
    });
    yPosition += 5;
  });

  // Save the PDF
  doc.save('time-tracker-report.pdf');
}

// Initialize the app
init();
