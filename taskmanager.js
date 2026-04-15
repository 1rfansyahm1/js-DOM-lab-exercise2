// --- In-Memory State ---
let tasks = [];
let currentEditingTaskId = null; // Tracks if the modal is adding or editing

// --- DOM Elements ---
const totalCounter = document.getElementById('total-task-counter');
const priorityFilter = document.getElementById('filter-priority');
const taskModal = document.getElementById('task-modal');
const taskForm = document.getElementById('task-form');
const modalTitle = document.getElementById('modal-title');
const cancelBtn = document.getElementById('cancel-btn');
const columnIdInput = document.getElementById('task-column-id');

// --- Initialization & Modal Handling ---
const addTaskBtns = document.querySelectorAll('.add-task-btn');
addTaskBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        currentEditingTaskId = null;
        modalTitle.textContent = 'Create New Task';
        taskForm.reset();
        columnIdInput.value = btn.getAttribute('data-target-column');
        taskModal.style.display = 'flex';
    });
});

cancelBtn.addEventListener('click', () => {
    taskModal.style.display = 'none';
});

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title-input').value;
    const description = document.getElementById('task-desc-input').value;
    const priority = document.getElementById('task-priority-input').value;
    const dueDate = document.getElementById('task-date-input').value;

    if (currentEditingTaskId) {
        updateTask(currentEditingTaskId, { title, description, priority, dueDate });
    } else {
        const newTask = {
            id: Date.now().toString(),
            title,
            description,
            priority,
            dueDate,
            column: columnIdInput.value
        };
        addTask(newTask.column, newTask);
    }
    taskModal.style.display = 'none';
});


// --- DOM Manipulation: Core CRUD Operations ---

function createTaskCard(taskObj) {
    // 1. Main Card Container (<li>)
    const li = document.createElement('li');
    li.classList.add('task-card');
    li.setAttribute('data-id', taskObj.id);
    li.setAttribute('data-priority', taskObj.priority);

    // 2. Header Section
    const headerDiv = document.createElement('div');
    headerDiv.classList.add('task-header');

    const titleDiv = document.createElement('div');
    titleDiv.classList.add('task-title');
    titleDiv.setAttribute('data-action', 'inline-edit');
    titleDiv.setAttribute('data-id', taskObj.id);
    titleDiv.textContent = taskObj.title;

    const actionsDiv = document.createElement('div');
    actionsDiv.classList.add('task-actions');

    const editBtn = document.createElement('button');
    editBtn.classList.add('task-edit-btn');
    editBtn.setAttribute('data-action', 'edit');
    editBtn.setAttribute('data-id', taskObj.id);
    editBtn.textContent = 'Edit';

    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('task-delete-btn');
    deleteBtn.setAttribute('data-action', 'delete');
    deleteBtn.setAttribute('data-id', taskObj.id);
    deleteBtn.textContent = 'Del';

    // Assemble Header
    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);
    headerDiv.appendChild(titleDiv);
    headerDiv.appendChild(actionsDiv);

    // 3. Description Section
    const descDiv = document.createElement('div');
    descDiv.classList.add('task-desc');
    descDiv.textContent = taskObj.description;

    // 4. Meta Section (Priority & Date)
    const metaDiv = document.createElement('div');
    metaDiv.classList.add('task-meta');

    const badgeSpan = document.createElement('span');
    badgeSpan.classList.add('priority-badge');
    // Using string concatenation instead of template literals
    badgeSpan.classList.add('priority-' + taskObj.priority); 
    badgeSpan.textContent = taskObj.priority;

    const dateSpan = document.createElement('span');
    dateSpan.classList.add('task-date');
    if (taskObj.dueDate) {
        dateSpan.textContent = taskObj.dueDate;
    } else {
        dateSpan.textContent = 'No Date';
    }

    // Assemble Meta
    metaDiv.appendChild(badgeSpan);
    metaDiv.appendChild(dateSpan);

    // 5. Append all sections to the main <li>
    li.appendChild(headerDiv);
    li.appendChild(descDiv);
    li.appendChild(metaDiv);

    return li;
}

function addTask(columnId, taskObj) {
    tasks.push(taskObj);
    const card = createTaskCard(taskObj);
    const ul = document.querySelector(`#${columnId} .task-list`);
    ul.appendChild(card);
    updateCounter();
    applyFilter(); // Ensure new task obeys current filter
}

function deleteTask(taskId) {
    const card = document.querySelector(`.task-card[data-id="${taskId}"]`);
    if (card) {
        card.classList.add('fade-out'); // Trigger CSS animation
        
        // Wait for transition before removing from DOM
        setTimeout(() => {
            card.remove();
            tasks = tasks.filter(t => t.id !== taskId);
            updateCounter();
        }, 300);
    }
}

function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        currentEditingTaskId = taskId;
        modalTitle.textContent = 'Edit Task';
        document.getElementById('task-title-input').value = task.title;
        document.getElementById('task-desc-input').value = task.description;
        document.getElementById('task-priority-input').value = task.priority;
        document.getElementById('task-date-input').value = task.dueDate;
        taskModal.style.display = 'flex';
    }
}

function updateTask(taskId, updatedData) {
    // 1. Update array state
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
        // Merge old data with new data
        tasks[taskIndex] = Object.assign({}, tasks[taskIndex], updatedData);
        const task = tasks[taskIndex];

        // 2. Refresh DOM elements directly
        const card = document.querySelector('.task-card[data-id="' + taskId + '"]');
        if (card) {
            card.setAttribute('data-priority', task.priority);
            
            const titleEl = card.querySelector('.task-title');
            if (titleEl) titleEl.textContent = task.title;
            
            const descEl = card.querySelector('.task-desc');
            if (descEl) descEl.textContent = task.description;
            
            const badgeEl = card.querySelector('.priority-badge');
            if (badgeEl) {
                badgeEl.textContent = task.priority;
                // Reset classes and apply new priority class without template literals
                badgeEl.className = 'priority-badge priority-' + task.priority;
            }
            
            const dateEl = card.querySelector('.task-date');
            if (dateEl) {
                if (task.dueDate) {
                    dateEl.textContent = task.dueDate;
                } else {
                    dateEl.textContent = 'No Date';
                }
            }

            applyFilter(); // Re-check visibility in case priority changed
        }
    }
}

function updateCounter() {
    totalCounter.textContent = tasks.length;
}


// --- Event Handling ---

// 1. Event Delegation & Inline Editing
const taskLists = document.querySelectorAll('.task-list');
taskLists.forEach(ul => {
    
    // Handle Edit & Delete Button Clicks
    ul.addEventListener('click', (e) => {
        const action = e.target.getAttribute('data-action');
        const taskId = e.target.getAttribute('data-id');

        if (action === 'delete') {
            deleteTask(taskId);
        } else if (action === 'edit') {
            editTask(taskId);
        }
    });

    // Handle Inline Edit (Double Click)
    ul.addEventListener('dblclick', (e) => {
        if (e.target.getAttribute('data-action') === 'inline-edit') {
            const taskId = e.target.getAttribute('data-id');
            const currentText = e.target.textContent;
            
            // Replace text with input element
            const input = document.createElement('input');
            input.type = 'text';
            input.value = currentText;
            input.classList.add('inline-edit-input');
            
            e.target.replaceWith(input);
            input.focus();

            // Function to commit the save
            const saveInlineEdit = () => {
                const newTitle = input.value.trim() || currentText;
                
                // Revert back to div
                const div = document.createElement('div');
                div.classList.add('task-title');
                div.setAttribute('data-action', 'inline-edit');
                div.setAttribute('data-id', taskId);
                div.textContent = newTitle;
                
                input.replaceWith(div);
                
                if (newTitle !== currentText) {
                    updateTask(taskId, { title: newTitle });
                }
            };

            // Commit on blur or Enter key
            input.addEventListener('blur', saveInlineEdit);
            input.addEventListener('keydown', (keyEvent) => {
                if (keyEvent.key === 'Enter') {
                    saveInlineEdit();
                }
            });
        }
    });
});

// 2. Priority Filter
priorityFilter.addEventListener('change', applyFilter);

function applyFilter() {
    const filterVal = priorityFilter.value;
    const allCards = document.querySelectorAll('.task-card');
    
    allCards.forEach(card => {
        const priority = card.getAttribute('data-priority');
        const shouldHide = filterVal !== 'all' && priority !== filterVal;
        card.classList.toggle('is-hidden', shouldHide);
    });
}

// 3. Clear Done (Dynamically Created & Injected)
const doneHeader = document.querySelector('#done .column-header');

if (doneHeader) {
    // Adjust header layout to fit the button alongside the title
    doneHeader.style.display = 'flex';
    doneHeader.style.justifyContent = 'space-between';
    doneHeader.style.alignItems = 'center';

    // Create the button using pure DOM methods
    const clearDoneBtn = document.createElement('button');
    clearDoneBtn.setAttribute('id', 'clear-done-btn');
    clearDoneBtn.textContent = 'Clear All';
    
    // Add some inline styles to match the theme cleanly
    clearDoneBtn.style.padding = '4px 8px';
    clearDoneBtn.style.fontSize = '0.8rem';
    clearDoneBtn.style.cursor = 'pointer';
    clearDoneBtn.style.border = '1px solid var(--color-accent)';
    clearDoneBtn.style.backgroundColor = 'transparent';
    clearDoneBtn.style.color = 'var(--color-accent)';
    clearDoneBtn.style.borderRadius = '4px';

    // Append it to the Done column header
    doneHeader.appendChild(clearDoneBtn);

    // Attach the staggered fade-out event listener
    clearDoneBtn.addEventListener('click', function() {
        const doneCards = document.querySelectorAll('#done .task-card');
        
        doneCards.forEach(function(card, index) {
            const taskId = card.getAttribute('data-id');
            // Stagger the calls to deleteTask by 100ms each
            setTimeout(function() {
                deleteTask(taskId);
            }, index * 100); 
        });
    });
}