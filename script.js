// --- Elements Selection ---
const input = document.querySelector('#todo-input');
const hourSelect = document.querySelector('#hours-select');
const minSelect = document.querySelector('#mins-select');
const ampmSelect = document.querySelector('#ampm-select');
const addBtn = document.querySelector('#add-btn');
const todoList = document.querySelector('#todo-list');
const currentTimeDisplay = document.getElementById('current-time');

let tasks = [];

// --- 1. Auto-Populate Time Selectors (Alarm Style) ---
function populateTimePickers() {
    // Hours 01-12
    for (let i = 1; i <= 12; i++) {
        let val = i < 10 ? '0' + i : i;
        hourSelect.innerHTML += `<option value="${val}">${val}</option>`;
    }
    // Minutes 00-59
    for (let i = 0; i < 60; i++) {
        let val = i < 10 ? '0' + i : i;
        minSelect.innerHTML += `<option value="${val}">${val}</option>`;
    }
}
populateTimePickers();

// --- 2. Live Clock & Reminder Checker ---
setInterval(() => {
    const now = new Date();
    currentTimeDisplay.innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    checkReminders(now);
}, 1000);

// --- 3. Add New Task ---
function addTask() {
    const taskText = input.value.trim();
    const selectedTime = `${hourSelect.value}:${minSelect.value} ${ampmSelect.value}`;

    if (!taskText) {
        alert("Please enter a task name!");
        return;
    }

    const taskObj = {
        id: Date.now(),
        text: taskText,
        displayTime: selectedTime,
        targetTimestamp: getTimestamp(hourSelect.value, minSelect.value, ampmSelect.value),
        completed: false,
        notified: false
    };

    tasks.push(taskObj);
    renderTasks();
    input.value = ''; // Reset input
}

// Helper: Convert Picked Time to Timestamp
function getTimestamp(h, m, period) {
    let hours = parseInt(h);
    if (period === 'PM' && hours < 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    const target = new Date();
    target.setHours(hours, parseInt(m), 0, 0);

    // Agar time nikal chuka hai, toh kal ka set karo
    if (target < new Date()) {
        target.setDate(target.getDate() + 1);
    }
    return target.getTime();
}

// --- 4. Render UI ---
function renderTasks() {
    todoList.innerHTML = '';

    // Sorting tasks by time
    tasks.sort((a, b) => a.targetTimestamp - b.targetTimestamp);

    tasks.forEach(task => {
        const li = document.createElement('li');
        if (task.completed) li.classList.add('completed');

        li.innerHTML = `
            <div class="task-info">
                <strong>${task.text}</strong>
                <span class="task-time">⏰ ${task.displayTime}</span>
            </div>
            <button class="delete-btn" onclick="deleteTask(${task.id})">Remove</button>
        `;

        li.querySelector('.task-info').onclick = () => toggleComplete(task.id);
        todoList.appendChild(li);
    });
}

// --- 5. Task Actions ---
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    renderTasks();
}

function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        renderTasks();
    }
}

// --- 6. Reminder Notification Logic ---
function checkReminders(now) {
    const currentMs = now.getTime();

    tasks.forEach(task => {
        if (!task.completed && !task.notified && currentMs >= task.targetTimestamp) {
            // Screen Alert
            alert(`🔔 ALARM: ${task.text} (${task.displayTime})`);
            task.notified = true;
            renderTasks();
        }
    });
}

// Event Listeners
addBtn.addEventListener('click', addTask);
input.addEventListener('keypress', (e) => { if (e.key === 'Enter') addTask(); });