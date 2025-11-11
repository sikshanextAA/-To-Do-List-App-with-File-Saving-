// --- DOM Elements ---
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const saveBtn = document.getElementById('saveBtn');
const fileInput = document.getElementById('fileInput');

// --- Application State ---
// The main array that holds all our task objects.
let tasks = [];

// --- Functions ---

// Function to render the tasks to the screen.
function renderTasks() {
    // Clear the existing list
    taskList.innerHTML = '';
    
    // If there are no tasks, show a message
    if (tasks.length === 0) {
        taskList.innerHTML = '<p style="text-align:center; color:#999;">Your to-do list is empty!</p>';
        return;
    }

    // Loop through each task and create an HTML list item for it
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${index})">
            <span class="task-text">${task.text}</span>
            <button class="delete-btn" onclick="deleteTask(${index})">&times;</button>
        `;
        
        taskList.appendChild(li);
    });
}

// Add a new task to the list.
function addTask() {
    const text = taskInput.value.trim();
    if (text === '') {
        alert('Please enter a task.');
        return;
    }
    
    tasks.push({ text: text, completed: false });
    taskInput.value = '';
    
    saveTasksToLocalStorage();
    renderTasks();
}

// Mark a task as completed or not completed.
function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasksToLocalStorage();
    renderTasks();
}

// Delete a task from the list.
function deleteTask(index) {
    // Remove 1 element at the specified index
    tasks.splice(index, 1);
    saveTasksToLocalStorage();
    renderTasks();
}

// --- Local Storage Persistence ---

function saveTasksToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasksFromLocalStorage() {
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
    renderTasks();
}

// --- File Saving and Loading ---

// Save tasks to a downloadable .json file.
function saveTasksToFile() {
    if (tasks.length === 0) {
        alert('Your list is empty. Nothing to save!');
        return;
    }
    // Convert the tasks array to a nicely formatted JSON string
    const data = JSON.stringify(tasks, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tasks.json';
    a.click();
    
    URL.revokeObjectURL(url);
}

// Load tasks from a user-selected .json file.
function loadTasksFromFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const loadedTasks = JSON.parse(e.target.result);
            // Basic validation to check if it's an array
            if (Array.isArray(loadedTasks)) {
                tasks = loadedTasks;
                saveTasksToLocalStorage(); // Save the newly loaded tasks to local storage
                renderTasks();
            } else {
                alert('Invalid file format.');
            }
        } catch (error) {
            alert('Error reading or parsing the file.');
        }
    };
    reader.readAsText(file);
}

// --- Event Listeners ---
addBtn.addEventListener('click', addTask);
// Allow adding a task by pressing the "Enter" key
taskInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        addTask();
    }
});

saveBtn.addEventListener('click', saveTasksToFile);
fileInput.addEventListener('change', loadTasksFromFile);

// --- Initial Load ---
// Load tasks from local storage when the page first loads.
loadTasksFromLocalStorage();