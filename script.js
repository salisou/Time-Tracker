// State variables
let activeTimers = [];
let timerIdCounter = 0;
let notificationEnabled = true;
let selectedSound = 'bell';
let soundEnabled = true;
let currentTheme = 'light'; // Add theme state
let isEditModalOpen = false; // For edit modal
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
let time = 0;
let isRunning = false;
let currentProject = '';
let currentTask = '';
let interval;

// localStorage functions
function saveData() {
  const data = {
    projects,
    tasks,
    timeEntries,
    selectedProjectId,
    notificationEnabled,
    soundEnabled,
    selectedSound,
    currentTheme
  };
  localStorage.setItem('timeTrackerData', JSON.stringify(data));
}

function loadData() {
  const savedData = localStorage.getItem('timeTrackerData');
  if (savedData) {
    const data = JSON.parse(savedData);
    projects = data.projects || projects;
    tasks = data.tasks || tasks;
    timeEntries = data.timeEntries || timeEntries;
    selectedProjectId = data.selectedProjectId || selectedProjectId;
    notificationEnabled = data.notificationEnabled !== undefined ? data.notificationEnabled : notificationEnabled;
    soundEnabled = data.soundEnabled !== undefined ? data.soundEnabled : soundEnabled;
    selectedSound = data.selectedSound || selectedSound;
    currentTheme = data.currentTheme || currentTheme;
  } else {
    // First time user - save default data
    saveData();
  }
}

function clearData() {
  localStorage.removeItem('timeTrackerData');
  // Reset to default data
  projects = [
    { id: 1, name: 'Nessun Progetto', isDefault: true },
    { id: 2, name: 'Progetto Tempest' },
    { id: 3, name: 'Refactoring input UI' },
    { id: 4, name: 'Creazione corsi di formazione' }
  ];
  tasks = [
    { id: 1, name: 'Revisione codice', projectId: null },
    { id: 2, name: 'Pausa caffè/pranzo', projectId: null },
    { id: 3, name: 'Documentazione', projectId: null },
    { id: 4, name: 'Riunioni', projectId: 2 },
    { id: 5, name: 'Ricerca', projectId: 2 },
    { id: 6, name: 'Scrittura codice', projectId: 3 },
    { id: 7, name: 'Architettura soluzione', projectId: null },
    { id: 8, name: 'Scrittura codice', projectId: null }
  ];
  timeEntries = [
    { project: 'Progetto Tempest', task: 'Riunioni', time: 2040 },
    { project: 'Progetto Tempest', task: 'Ricerca', time: 7380 },
    { project: 'Creazione corsi di formazione', task: 'Documentazione', time: 6180 },
    { project: 'Refactoring input UI', task: 'Scrittura codice', time: 8100 },
    { project: 'Nessun Progetto', task: 'Pausa caffè/pranzo', time: 3600 }
  ];
  selectedProjectId = 2;
  saveData();
}

// DOM elements (will be assigned in init functions)
let timerDisplay, currentProjectEl, separatorEl, currentTaskEl, pauseBtn, stopBtn;
let newProjectInput, addProjectBtn, newTaskInput, addTaskBtn;
let projectsList, tasksList, projectTotals, taskTotals, projectTaskTotals;
let currentDateEl, generatePdf, notificationToggle, soundToggle, soundSelect;
let editProjectModal, closeEditProjectModal, editProjectInput, saveEditProjectBtn, cancelEditProjectBtn;
let editTaskModal, closeEditTaskModal, editTaskInput, saveEditTaskBtn, cancelEditTaskBtn;

// Initialize app
function init() {
  // Assign DOM elements for main page
  timerDisplay = document.getElementById('timerDisplay');
  currentProjectEl = document.getElementById('currentProject');
  separatorEl = document.getElementById('separator');
  currentTaskEl = document.getElementById('currentTask');
  pauseBtn = document.getElementById('pauseBtn');
  stopBtn = document.getElementById('stopBtn');
  newProjectInput = document.getElementById('newProjectInput');
  addProjectBtn = document.getElementById('addProjectBtn');
  newTaskInput = document.getElementById('newTaskInput');
  addTaskBtn = document.getElementById('addTaskBtn');
  projectsList = document.getElementById('projectsList');
  tasksList = document.getElementById('tasksList');
  projectTotals = document.getElementById('projectTotals');
  taskTotals = document.getElementById('taskTotals');
  projectTaskTotals = document.getElementById('projectTaskTotals');
  currentDateEl = document.getElementById('currentDate');
  generatePdf = document.getElementById('generatePdf');
  notificationToggle = document.getElementById('notificationToggle');
  soundToggle = document.getElementById('soundToggle');
  soundSelect = document.getElementById('soundSelect');
  editProjectModal = document.getElementById('editProjectModal');
  closeEditProjectModal = document.getElementById('closeEditProjectModal');
  editProjectInput = document.getElementById('editProjectInput');
  saveEditProjectBtn = document.getElementById('saveEditProjectBtn');
  cancelEditProjectBtn = document.getElementById('cancelEditProjectBtn');
  editTaskModal = document.getElementById('editTaskModal');
  closeEditTaskModal = document.getElementById('closeEditTaskModal');
  editTaskInput = document.getElementById('editTaskInput');
  saveEditTaskBtn = document.getElementById('saveEditTaskBtn');
  cancelEditTaskBtn = document.getElementById('cancelEditTaskBtn');

  loadData();
  updateDate();
  renderProjects();
  renderTasks();
  renderTotals();
  setupEventListeners();
  initializeSettingsUI();
  initializeSortable();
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

  // Settings event listeners
  notificationToggle.addEventListener('change', (e) => {
    notificationEnabled = e.target.checked;
    saveData();
    if (notificationEnabled) {
      requestNotificationPermission();
    }
  });

  soundToggle.addEventListener('change', (e) => {
    soundEnabled = e.target.checked;
    saveData();
  });

  soundSelect.addEventListener('change', (e) => {
    selectedSound = e.target.value;
    saveData();
  });

  // Modal event listeners
  const settingsBtn = document.getElementById('settingsBtn');
  const settingsModal = document.getElementById('settingsModal');
  const closeSettingsModal = document.getElementById('closeSettingsModal');

  if (settingsBtn && settingsModal && closeSettingsModal) {
    settingsBtn.addEventListener('click', () => {
      settingsModal.classList.remove('hidden');
    });

    closeSettingsModal.addEventListener('click', () => {
      settingsModal.classList.add('hidden');
    });

    // Close modal when clicking outside
    settingsModal.addEventListener('click', (e) => {
      if (e.target === settingsModal) {
        settingsModal.classList.add('hidden');
      }
    });
  }

  // Modal event listeners for edit modals
  if (editProjectModal && closeEditProjectModal && saveEditProjectBtn && cancelEditProjectBtn) {
    closeEditProjectModal.addEventListener('click', () => {
      editProjectModal.classList.add('hidden');
    });

    cancelEditProjectBtn.addEventListener('click', () => {
      editProjectModal.classList.add('hidden');
    });

    saveEditProjectBtn.addEventListener('click', saveEditProject);

    // Close modal when clicking outside
    editProjectModal.addEventListener('click', (e) => {
      if (e.target === editProjectModal) {
        editProjectModal.classList.add('hidden');
      }
    });
  }

  if (editTaskModal && closeEditTaskModal && saveEditTaskBtn && cancelEditTaskBtn) {
    closeEditTaskModal.addEventListener('click', () => {
      editTaskModal.classList.add('hidden');
    });

    cancelEditTaskBtn.addEventListener('click', () => {
      editTaskModal.classList.add('hidden');
    });

    saveEditTaskBtn.addEventListener('click', saveEditTask);

    // Close modal when clicking outside
    editTaskModal.addEventListener('click', (e) => {
      if (e.target === editTaskModal) {
        editTaskModal.classList.add('hidden');
      }
    });
  }

  // Reports event listeners
  setupReportsEventListeners();
}

function initializeSettingsUI() {
  notificationToggle.checked = notificationEnabled;
  soundToggle.checked = soundEnabled;
  soundSelect.value = selectedSound;
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.checked = currentTheme === 'dark';
    themeToggle.addEventListener('change', (e) => {
      currentTheme = e.target.checked ? 'dark' : 'light';
      applyTheme();
      saveData();
    });
  }
  applyTheme();
}

function applyTheme() {
  const body = document.body;
  const isDark = currentTheme === 'dark';

  if (isDark) {
    body.classList.add('dark');
  } else {
    body.classList.remove('dark');
  }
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
    saveData();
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
    saveData();
  }
}

function deleteProject(id) {
  projects = projects.filter(p => p.id !== id);
  renderProjects();
  renderTasks();
  saveData();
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
    saveData();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  renderTasks();
  saveData();
}

function editProject(id) {
  const project = projects.find(p => p.id === id);
  if (!project || !editProjectModal || !editProjectInput) return;

  editProjectInput.value = project.name;
  editProjectModal.classList.remove('hidden');
  editProjectModal.dataset.editingId = id;
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task || !editTaskModal || !editTaskInput) return;

  editTaskInput.value = task.name;
  editTaskModal.classList.remove('hidden');
  editTaskModal.dataset.editingId = id;
}

function saveEditProject() {
  if (!editProjectModal || !editProjectInput) return;

  const id = parseInt(editProjectModal.dataset.editingId);
  const project = projects.find(p => p.id === id);
  if (!project) return;

  const newName = editProjectInput.value.trim();
  if (newName && newName !== project.name) {
    project.name = newName;
    renderProjects();
    renderTotals();
    saveData();
  }

  editProjectModal.classList.add('hidden');
}

function saveEditTask() {
  if (!editTaskModal || !editTaskInput) return;

  const id = parseInt(editTaskModal.dataset.editingId);
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const newName = editTaskInput.value.trim();
  if (newName && newName !== task.name) {
    task.name = newName;
    renderTasks();
    renderTotals();
    saveData();
  }

  editTaskModal.classList.add('hidden');
}

function startTimer(projectName, taskName) {
  // Check if timer already exists for this project/task combination
  const existingTimer = activeTimers.find(t => t.project === projectName && t.task === taskName && !t.targetTime);
  if (existingTimer) {
    // If timer exists but is paused, resume it
    if (!existingTimer.isRunning) {
      startTimer(existingTimer.id);
    }
    return;
  }

  // Create new timer
  const timerId = createTimer(projectName, taskName);
  startTimer(timerId);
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
      saveData();
    };
    div.innerHTML = `
      <span class="font-medium text-sm sm:text-base truncate">${project.name}</span>
      <div class="flex items-center gap-2 ml-2">
        ${project.isDefault ? '<span class="text-xs px-2 py-1 bg-blue-500 text-white rounded whitespace-nowrap">Predefinito</span>' : ''}
        ${!project.isDefault ? `<button onclick="event.stopPropagation(); editProject(${project.id})" class="p-1 hover:bg-blue-100 rounded flex-shrink-0"><svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg></button>` : ''}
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
        <button onclick="event.stopPropagation(); editTask(${task.id})" class="p-1 hover:bg-blue-100 rounded flex-shrink-0">
          <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
          </svg>
        </button>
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

// Initialize sortable for projects and tasks
function initializeSortable() {
  // Make projects sortable
  const projectsList = document.getElementById('projectsList');
  if (projectsList) {
    new Sortable(projectsList, {
      animation: 150,
      ghostClass: 'sortable-ghost',
      onEnd: function(evt) {
        // Reorder projects array based on new order
        const movedProject = projects.splice(evt.oldIndex, 1)[0];
        projects.splice(evt.newIndex, 0, movedProject);
        saveData();
      }
    });
  }

  // Make tasks sortable
  const tasksList = document.getElementById('tasksList');
  if (tasksList) {
    new Sortable(tasksList, {
      animation: 150,
      ghostClass: 'sortable-ghost',
      onEnd: function(evt) {
        // Reorder tasks array based on new order
        const movedTask = tasks.splice(evt.oldIndex, 1)[0];
        tasks.splice(evt.newIndex, 0, movedTask);
        saveData();
      }
    });
  }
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

// Notification and Sound functions
function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

function showNotification(title, body) {
  if (notificationEnabled && 'Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      body: body,
      icon: '/favicon.ico'
    });
  }
}

function playSound(soundType) {
  if (!soundEnabled) return;

  const audioContext = new (window.AudioContext || window.webkitAudioContext)();

  // Resume AudioContext if suspended (required by modern browsers)
  if (audioContext.state === 'suspended') {
    audioContext.resume().then(() => {
      playTone(audioContext, soundType);
    });
  } else {
    playTone(audioContext, soundType);
  }
}

function playTone(audioContext, soundType) {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  switch (soundType) {
    case 'bell':
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
      break;
    case 'chime':
      oscillator.frequency.setValueAtTime(523, audioContext.currentTime); // C5
      oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.2); // E5
      oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.4); // G5
      break;
    case 'beep':
      oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
      break;
  }

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
}

// Multiple Timer functions
function createTimer(projectName, taskName, targetTime = null) {
  const timerId = ++timerIdCounter;
  const timer = {
    id: timerId,
    project: projectName,
    task: taskName,
    time: 0,
    isRunning: false,
    interval: null,
    targetTime: targetTime,
    startTime: null
  };

  activeTimers.push(timer);
  return timerId;
}

function startTimer(timerId) {
  const timer = activeTimers.find(t => t.id === timerId);
  if (!timer || timer.isRunning) return;

  timer.isRunning = true;
  timer.startTime = Date.now() - (timer.time * 1000);

  timer.interval = setInterval(() => {
    timer.time = Math.floor((Date.now() - timer.startTime) / 1000);

    // Check if target time reached
    if (timer.targetTime && timer.time >= timer.targetTime) {
      stopTimer(timerId);
      showNotification('Timer Completato!', `Hai completato: ${timer.project} - ${timer.task}`);
      playSound(selectedSound);
    }

    renderActiveTimers();
  }, 1000);
}

function pauseTimer(timerId) {
  const timer = activeTimers.find(t => t.id === timerId);
  if (!timer || !timer.isRunning) return;

  timer.isRunning = false;
  clearInterval(timer.interval);
  renderActiveTimers();
}

function stopTimer(timerId) {
  const timer = activeTimers.find(t => t.id === timerId);
  if (!timer) return;

  // Save time entry if time > 0
  if (timer.time > 0) {
    const entry = {
      project: timer.project,
      task: timer.task,
      time: timer.time
    };
    timeEntries.push(entry);
    renderTotals();
    saveData();
  }

  clearInterval(timer.interval);
  activeTimers = activeTimers.filter(t => t.id !== timerId);
  renderActiveTimers();
}

function renderActiveTimers() {
  // Create or update active timers display
  let timersContainer = document.getElementById('activeTimers');
  if (!timersContainer) {
    timersContainer = document.createElement('div');
    timersContainer.id = 'activeTimers';
    timersContainer.className = 'mt-6 space-y-3';

    // Insert after the main timer section
    const mainTimerSection = document.querySelector('.bg-white.rounded-2xl.shadow-lg.p-4');
    mainTimerSection.parentNode.insertBefore(timersContainer, mainTimerSection.nextSibling);
  }

  if (activeTimers.length === 0) {
    timersContainer.innerHTML = '';
    return;
  }

  timersContainer.innerHTML = `
    <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
      <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
      Timer Attivi
    </h3>
    <div class="space-y-3">
      ${activeTimers.map(timer => `
        <div class="bg-gray-50 rounded-lg p-3 border">
          <div class="flex items-center justify-between mb-2">
            <span class="font-medium text-sm">${timer.project} › ${timer.task}</span>
            <div class="flex items-center gap-2">
              <button onclick="pauseTimer(${timer.id})" class="p-1 hover:bg-gray-200 rounded ${timer.isRunning ? 'text-orange-500' : 'text-gray-400'}">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </button>
              <button onclick="stopTimer(${timer.id})" class="p-1 hover:bg-red-100 rounded text-red-500">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </button>
            </div>
          </div>
          <div class="flex items-center justify-between">
            <span class="font-mono text-lg font-bold text-purple-600">${formatTime(timer.time)}</span>
            ${timer.targetTime ? `<span class="text-sm text-gray-500">di ${formatTime(timer.targetTime)}</span>` : ''}
          </div>
          ${timer.isRunning ? '<div class="w-full bg-gray-200 rounded-full h-2 mt-2"><div class="bg-purple-600 h-2 rounded-full animate-pulse" style="width: 100%"></div></div>' : ''}
        </div>
      `).join('')}
    </div>
  `;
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

// Reports and Analysis variables
let currentFilter = 'today';
let projectChart = null;
let taskChart = null;
let trendChart = null;

// Reports and Analysis functions
function setupReportsEventListeners() {
  document.getElementById('filterToday').addEventListener('click', () => {
    setActiveFilter('today');
    updateCharts();
  });

  document.getElementById('filterWeek').addEventListener('click', () => {
    setActiveFilter('week');
    updateCharts();
  });

  document.getElementById('filterMonth').addEventListener('click', () => {
    setActiveFilter('month');
    updateCharts();
  });

  document.getElementById('generateExcel').addEventListener('click', generateExcel);
}

function setActiveFilter(filter) {
  currentFilter = filter;

  // Update button styles
  document.getElementById('filterToday').className = filter === 'today'
    ? 'px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors'
    : 'px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors';

  document.getElementById('filterWeek').className = filter === 'week'
    ? 'px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors'
    : 'px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors';

  document.getElementById('filterMonth').className = filter === 'month'
    ? 'px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors'
    : 'px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors';
}

function getFilteredData() {
  const now = new Date();
  let startDate;

  switch (currentFilter) {
    case 'today':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'week':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - now.getDay());
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  // For demo purposes, we'll use all data since we don't have actual dates
  // In a real app, you'd filter by entry dates
  return timeEntries;
}

function updateCharts() {
  const filteredData = getFilteredData();

  updateProjectChart(filteredData);
  updateTaskChart(filteredData);
  updateTrendChart(filteredData);
}

function updateProjectChart(data) {
  const projectTotals = {};
  data.forEach(entry => {
    projectTotals[entry.project] = (projectTotals[entry.project] || 0) + entry.time;
  });

  const labels = Object.keys(projectTotals);
  const values = Object.values(projectTotals).map(time => time / 3600); // Convert to hours

  // Debug info
  const debugEl = document.getElementById('projectChartDebug');
  if (debugEl) {
    debugEl.textContent = `Dati: ${labels.length} progetti, Totale: ${values.reduce((a,b) => a+b, 0).toFixed(1)} ore`;
  }

  if (projectChart) {
    projectChart.destroy();
  }

  const ctx = document.getElementById('projectChart').getContext('2d');
  projectChart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: values,
        backgroundColor: [
          '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444',
          '#EC4899', '#6366F1', '#14B8A6', '#84CC16', '#F97316'
        ],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 20,
            usePointStyle: true
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.label}: ${context.parsed.toFixed(1)} ore`;
            }
          }
        }
      }
    }
  });
}

function updateTaskChart(data) {
  const taskTotals = {};
  data.forEach(entry => {
    taskTotals[entry.task] = (taskTotals[entry.task] || 0) + entry.time;
  });

  const labels = Object.keys(taskTotals);
  const values = Object.values(taskTotals).map(time => time / 3600); // Convert to hours

  if (taskChart) {
    taskChart.destroy();
  }

  const ctx = document.getElementById('taskChart').getContext('2d');
  taskChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Ore',
        data: values,
        backgroundColor: '#8B5CF6',
        borderColor: '#7C3AED',
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return value + 'h';
            }
          }
        },
        x: {
          ticks: {
            maxRotation: 45,
            minRotation: 45
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.parsed.y.toFixed(1)} ore`;
            }
          }
        }
      }
    }
  });
}

function updateTrendChart(data) {
  // For demo purposes, create a 7-day trend
  const days = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
  const dailyTotals = [2.5, 3.2, 1.8, 4.1, 2.9, 0.5, 1.2]; // Mock data

  // Debug info
  const debugEl = document.getElementById('trendChartDebug');
  if (debugEl) {
    debugEl.textContent = `Dati: ${days.length} giorni, Totale: ${dailyTotals.reduce((a,b) => a+b, 0).toFixed(1)} ore`;
  }

  if (trendChart) {
    trendChart.destroy();
  }

  const ctx = document.getElementById('trendChart').getContext('2d');
  trendChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: days,
      datasets: [{
        label: 'Ore giornaliere',
        data: dailyTotals,
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#8B5CF6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return value + 'h';
            }
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.parsed.y.toFixed(1)} ore`;
            }
          }
        }
      }
    }
  });
}

function generateExcel() {
  const filteredData = getFilteredData();

  // Prepare data for Excel
  const excelData = [
    ['Time Tracker Report'],
    [`Periodo: ${currentFilter === 'today' ? 'Oggi' : currentFilter === 'week' ? 'Questa settimana' : 'Questo mese'}`],
    [''],
    ['Progetto', 'Attività', 'Tempo (ore)', 'Tempo (minuti)']
  ];

  filteredData.forEach(entry => {
    excelData.push([
      entry.project,
      entry.task,
      (entry.time / 3600).toFixed(2),
      Math.floor(entry.time / 60)
    ]);
  });

  // Add totals
  excelData.push(['']);
  excelData.push(['RIEPILOGO']);
  excelData.push(['']);

  const projectTotals = getTotalByProject();
  excelData.push(['Totali per Progetto']);
  Object.entries(projectTotals).forEach(([project, time]) => {
    excelData.push([project, '', (time / 3600).toFixed(2), Math.floor(time / 60)]);
  });

  excelData.push(['']);
  const taskTotals = getTotalByTask();
  excelData.push(['Totali per Attività']);
  Object.entries(taskTotals).forEach(([task, time]) => {
    excelData.push([task, '', (time / 3600).toFixed(2), Math.floor(time / 60)]);
  });

  // Create workbook and worksheet
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(excelData);

  // Set column widths
  ws['!cols'] = [
    { width: 20 },
    { width: 20 },
    { width: 15 },
    { width: 15 }
  ];

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Time Tracker Report');

  // Save file
  XLSX.writeFile(wb, `time-tracker-report-${currentFilter}.xlsx`);
}

// Initialize reports
function initReports() {
  loadData();
  setupReportsEventListeners();
  setActiveFilter('today');
  updateCharts();
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  // Check if we're on the main timer page
  if (document.getElementById('timerDisplay')) {
    init();
  }

  // Check if we're on the reports page
  if (document.getElementById('projectChart')) {
    initReports();
  }
});
