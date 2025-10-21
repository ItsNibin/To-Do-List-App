// To-Do List App Logic
// Main DOM elements
const taskInput = document.getElementById('task-input'); // Input field for new tasks
const addBtn = document.getElementById('add-btn'); // Button to add a new task
const taskList = document.getElementById('task-list'); // UL element for task items
const filterBtns = document.querySelectorAll('.filter-btn'); // Filter buttons

// App state
let tasks = []; // Array of task objects: { text: string, completed: boolean }
let currentFilter = 'all'; // Current filter: 'all', 'completed', 'pending'

// Error message element setup
let errorMsg = document.getElementById('error-msg');
if (!errorMsg) {
    errorMsg = document.createElement('div');
    errorMsg.id = 'error-msg';
    errorMsg.style.color = '#dc3545';
    errorMsg.style.margin = '8px 0';
    errorMsg.style.fontSize = '0.98rem';
    errorMsg.style.textAlign = 'center';
    errorMsg.style.display = 'none';
    const container = document.querySelector('.container');
    container.insertBefore(errorMsg, container.querySelector('.filters'));
}

// Sanitize user input to prevent XSS and unwanted characters
function sanitizeInput(str) {
    // Remove any HTML tags
    str = str.replace(/<[^>]*>/g, '');
    // Encode angle brackets
    str = str.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // Remove dangerous Unicode (control chars, RTL, etc.)
    str = str.replace(/[\u200E-\u202E\u202A-\u202F\u2060-\u206F\uFEFF]/g, '');
    // Only allow basic punctuation, numbers, and letters
    str = str.replace(/[^\w\s.,!?@#\-_:;'"()]/g, '');
    return str;
}
// Warn if running in insecure context (not localhost or file:)
// if (!(location.hostname === 'localhost' || location.protocol === 'file:')) {
//   showError('Warning: You are running in an insecure context. Data may be accessible to others.');
// }

// Show error message
function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.style.display = 'block';
}
// Hide error message
function hideError() {
    errorMsg.textContent = '';
    errorMsg.style.display = 'none';
}

// Load tasks from localStorage, handle corruption
function loadTasks() {
    const stored = localStorage.getItem('tasks');
    try {
        const parsed = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(parsed)) throw new Error('Corrupted data');
        tasks = parsed.filter(t => typeof t.text === 'string' && typeof t.completed === 'boolean');
    } catch {
        tasks = [];
        localStorage.removeItem('tasks');
        showError('Task data was corrupted and has been reset.');
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Render tasks based on filter, using document fragment for efficiency
function renderTasks() {
    const fragment = document.createDocumentFragment();
    let filtered = tasks;
    if (currentFilter === 'completed') {
        filtered = tasks.filter(t => t.completed);
    } else if (currentFilter === 'pending') {
        filtered = tasks.filter(t => !t.completed);
    }
    filtered.forEach((task, idx) => {
        // Create task item
        const li = document.createElement('li');
        li.className = 'task-item' + (task.completed ? ' completed' : '');

        // Checkbox for completion
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'toggle';
        checkbox.setAttribute('aria-label', 'Toggle complete');
        checkbox.dataset.idx = idx;
        checkbox.checked = !!task.completed;

        // Task label
        const label = document.createElement('span');
        label.className = 'task-label';
        label.textContent = task.text;

        // Edit and delete buttons
        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'edit';
        editBtn.dataset.idx = idx;
        editBtn.setAttribute('aria-label', 'Edit task');
        editBtn.title = 'Edit';
        editBtn.innerHTML = '<svg width="18" height="18" aria-hidden="true"><use href="#icon-edit"></use></svg>';

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete';
        deleteBtn.dataset.idx = idx;
        deleteBtn.setAttribute('aria-label', 'Delete task');
        deleteBtn.title = 'Delete';
        deleteBtn.innerHTML = '<svg width="18" height="18" aria-hidden="true"><use href="#icon-delete"></use></svg>';

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(label);
        li.appendChild(actions);
        fragment.appendChild(li);
    });
    // Only update the DOM once
    taskList.innerHTML = '';
    taskList.appendChild(fragment);
}

// Add new task

// Add new task on button click
addBtn.addEventListener('click', () => {
    hideError();
    let text = taskInput.value.trim();
    text = sanitizeInput(text);
    if (!text) {
        showError('Task cannot be empty.');
        return;
    }
    if (text.length > 100) {
        showError('Task is too long (max 100 characters).');
        return;
    }
    if (tasks.length >= 100) {
        showError('Maximum number of tasks reached (100).');
        return;
    }
    // Prevent duplicate tasks
    if (tasks.some(t => t.text === text)) {
        showError('Task already exists.');
        return;
    }
    tasks.push({ text, completed: false });
    saveTasks();
    renderTasks();
    taskInput.value = '';
});

// Add new task on Enter key
taskInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') addBtn.click();
});

// Toggle, edit, delete actions
// Handle toggle, edit, and delete actions for tasks
taskList.addEventListener('click', e => {
    hideError();
    let target = e.target;
    // If SVG or use element is clicked, get the parent button
    if (target.tagName === 'svg' || target.tagName === 'use') {
        target = target.closest('button');
    }
    const idx = target && target.dataset ? Number(target.dataset.idx) : undefined;
    if (typeof idx !== 'number' || isNaN(idx) || idx < 0 || idx >= tasks.length) return;
    if (target && target.classList.contains('toggle')) {
        // Toggle completion status
        tasks[idx].completed = !tasks[idx].completed;
        saveTasks();
        renderTasks();
    } else if (target && target.classList.contains('delete')) {
        // Delete task
        tasks.splice(idx, 1);
        saveTasks();
        renderTasks();
    } else if (target && target.classList.contains('edit')) {
        // Edit task
        const currentText = tasks[idx].text;
        let newText = prompt('Edit task:', currentText);
        if (newText === null) return; // Cancelled
        newText = sanitizeInput(newText.trim());
        if (!newText) {
            showError('Task cannot be empty.');
            return;
        }
        if (newText.length > 100) {
            showError('Task is too long (max 100 characters).');
            return;
        }
        if (tasks.some((t, i) => t.text === newText && i !== idx)) {
            showError('Task already exists.');
            return;
        }
        tasks[idx].text = newText;
        saveTasks();
        renderTasks();
    }
});

// Filter buttons
// Handle filter button clicks
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        hideError();
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

// Initial load
loadTasks();
renderTasks();