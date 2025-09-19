document.addEventListener('DOMContentLoaded', function() {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const showAllBtn = document.getElementById('showAllBtn');
    const showCompletedBtn = document.getElementById('showCompletedBtn');
    const showHighPriorityBtn = document.getElementById('showHighPriorityBtn');
    const priorityOptions = document.querySelector('.priority-options');
    const showCategoryBtn = document.getElementById('showCategoryBtn');
    const categoryOptions = document.querySelector('.category-options');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let draggedItem = null;

    function renderTasks() {
        taskList.innerHTML = '';
        tasks.forEach((task, index) => {
            const listItem = document.createElement('li');
            listItem.dataset.category = task.category;
            listItem.dataset.priority = task.priority;
            listItem.dataset.dueDate = task.dueDate;
            listItem.dataset.index = index;

            listItem.innerHTML = `
                <input type="checkbox" class="task-completed" ${task.completed ? 'checked' : ''}>
                <span class="task-text ${task.completed ? 'completed' : ''}">${task.taskText}</span>
                <span class="task-category">Category: ${task.category}</span>
                <span class="task-priority">Priority: ${task.priority}</span>
                <span class="task-due-date">Due Date: ${task.dueDate}</span>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
                <button class="complete-btn" style="display: ${task.completed ? 'none' : 'inline-block'}">Complete</button>
                ${task.completed ? '<button class="perm-delete-btn">Permanently Delete</button>' : ''}
            `;

            listItem.draggable = true;
            listItem.addEventListener('dragstart', dragStart);
            listItem.addEventListener('dragover', dragOver);
            listItem.addEventListener('drop', drop);

            const deleteBtn = listItem.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', function() {
                tasks.splice(index, 1);
                updateLocalStorage();
                renderTasks();
            });

            const editBtn = listItem.querySelector('.edit-btn');
            editBtn.addEventListener('click', function() {
                const taskTextSpan = listItem.querySelector('.task-text');
                const taskCategorySpan = listItem.querySelector('.task-category');
                const taskPrioritySpan = listItem.querySelector('.task-priority');
                const taskDueDateSpan = listItem.querySelector('.task-due-date');

                const currentTaskText = taskTextSpan.textContent;
                const currentCategory = listItem.dataset.category;
                const currentPriority = listItem.dataset.priority;
                const currentDueDate = listItem.dataset.dueDate;

                const newTaskText = prompt('Edit task:', currentTaskText);
                const newCategory = prompt('Edit category:', currentCategory);
                const newPriority = prompt('Edit priority:', currentPriority);
                const newDueDate = prompt('Edit due date:', currentDueDate);

                if (newTaskText !== null && newTaskText !== '') {
                    taskTextSpan.textContent = newTaskText;
                    tasks[index].taskText = newTaskText;
                }
                if (newCategory !== null && newCategory !== '') {
                    taskCategorySpan.textContent = 'Category: ' + newCategory;
                    listItem.dataset.category = newCategory;
                    tasks[index].category = newCategory;
                }
                if (newPriority !== null && newPriority !== '') {
                    taskPrioritySpan.textContent = 'Priority: ' + newPriority;
                    listItem.dataset.priority = newPriority;
                    tasks[index].priority = newPriority;
                }
                if (newDueDate !== null && newDueDate !== '') {
                    taskDueDateSpan.textContent = 'Due Date: ' + newDueDate;
                    listItem.dataset.dueDate = newDueDate;
                    tasks[index].dueDate = newDueDate;
                }
                updateLocalStorage();
            });

            const completeBtn = listItem.querySelector('.complete-btn');
            if (completeBtn) {
                completeBtn.addEventListener('click', function() {
                    const taskTextSpan = listItem.querySelector('.task-text');
                    taskTextSpan.classList.toggle('completed');
                    task.completed = !task.completed;
                    updateLocalStorage();
                    renderTasks();
                });
            }

            const permDeleteBtn = listItem.querySelector('.perm-delete-btn');
            if (permDeleteBtn) {
                permDeleteBtn.addEventListener('click', function() {
                    tasks.splice(index, 1);
                    updateLocalStorage();
                    renderTasks();
                });
            }

            taskList.appendChild(listItem);
        });
    }

    function filterTasks(filterType) {
        renderTasks(); // Re-render all tasks first
        const listItems = taskList.querySelectorAll('li');
        listItems.forEach(listItem => {
            let display = 'none';
            switch (filterType) {
                case 'all':
                    display = 'flex';
                    break;
                case 'completed':
                    if (listItem.querySelector('.task-text').classList.contains('completed')) {
                        display = 'flex';
                    }
                    break;
                case 'high':
                case 'medium':
                case 'low':
                    if (listItem.dataset.priority === filterType) {
                        display = 'flex';
                    }
                    break;
                 case 'work':
                 case 'personal':
                 case 'other':
                     if (listItem.dataset.category === filterType) {
                         display = 'flex';
                     }
                     break;
                default:
                    display = 'flex';
            }
            listItem.style.display = display;
        });
    }

    document.addEventListener('click', function(event) {
        if (!event.target.closest('.priority-filter')) {
            priorityOptions.style.display = 'none';
        }
        if (!event.target.closest('.category-filter')) {
            categoryOptions.style.display = 'none';
        }
    });

    function updateLocalStorage() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function dragStart(event) {
        draggedItem = event.target;
        event.dataTransfer.effectAllowed = 'move';
    }

    function dragOver(event) {
        event.preventDefault();
    }

    function drop(event) {
        event.preventDefault();
        const dropTarget = event.target.closest('li');
        if (dropTarget && draggedItem !== dropTarget) {
            const draggedIndex = parseInt(draggedItem.dataset.index);
            const dropIndex = parseInt(dropTarget.dataset.index);

            const temp = tasks[draggedIndex];
            tasks[draggedIndex] = tasks[dropIndex];
            tasks[dropIndex] = temp;

            updateLocalStorage();
            renderTasks();
        }
    }

    addTaskBtn.addEventListener('click', function() {
        const taskText = taskInput.value.trim();
        if (taskText !== '') {
            const category = document.getElementById('categoryInput').value;
            const priority = document.getElementById('priorityInput').value;
            const dueDate = document.getElementById('dueDateInput').value;

            tasks.push({
                taskText: taskText,
                category: category,
                priority: priority,
                dueDate: dueDate,
                completed: false
            });
            updateLocalStorage();
            renderTasks();
            taskInput.value = '';
        }
    });

    showAllBtn.addEventListener('click', function() {
        filterTasks('all');
    });

    showCompletedBtn.addEventListener('click', function() {
        filterTasks('completed');
    });

     showHighPriorityBtn.addEventListener('click', function(event) {
        priorityOptions.style.display = priorityOptions.style.display === 'block' ? 'none' : 'block';
        event.stopPropagation();
    });

    priorityOptions.addEventListener('click', function(event) {
        const filter = event.target.dataset.filter;
        filterTasks(filter);
        priorityOptions.style.display = 'none';
    });

    showCategoryBtn.addEventListener('click', function(event) {
        categoryOptions.style.display = categoryOptions.style.display === 'block' ? 'none' : 'block';
        event.stopPropagation();
    });

    categoryOptions.addEventListener('click', function(event) {
        const filter = event.target.dataset.filter;
        filterTasks(filter);
        categoryOptions.style.display = 'none';
    });

    renderTasks();
});
