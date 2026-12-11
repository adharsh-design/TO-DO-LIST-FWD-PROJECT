const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const listSummary = document.getElementById("listSummary");
const filterSelect = document.getElementById("filterSelect");
const emptyMessage = document.getElementById("emptyMessage");
const exportButton = document.getElementById("exportButton");

let tasks = [];

function makeTask(name, priority) {
    return {
        id: Date.now() + Math.floor(Math.random() * 1000),
        name: name,
        priority: priority,
        completed: false
    };
}

async function loadStarterTasks() {
    try {
        const response = await fetch("tasks.json");

        if (!response.ok) {
            throw new Error("Could not load the starter task file.");
        }

        const starterTasks = await response.json();
        tasks = starterTasks;
        showTasks();
    } catch (error) {
        console.log(error.message);
        emptyMessage.textContent = "Starter tasks could not be loaded. You can still add your own tasks.";
        emptyMessage.style.display = "block";
        updateCount();
    }
}

function showTasks() {
    taskList.innerHTML = "";

    const selectedFilter = filterSelect.value;
    let visibleTasks = tasks;

    if (selectedFilter === "pending") {
        visibleTasks = tasks.filter(function(task) {
            return task.completed === false;
        });
    } else if (selectedFilter === "completed") {
        visibleTasks = tasks.filter(function(task) {
            return task.completed === true;
        });
    }

    visibleTasks.forEach(function(task) {
        const item = document.createElement("li");
        item.className = "task-item";
        item.dataset.id = task.id;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task as complete");

        const details = document.createElement("div");

        const name = document.createElement("span");
        name.className = "task-name";
        if (task.completed) {
            name.classList.add("completed");
        }
        name.textContent = task.name;
        name.title = "Double-click to edit";

        const info = document.createElement("div");
        info.className = "task-info";

        const priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority + " priority";

        info.appendChild(priority);
        details.appendChild(name);
        details.appendChild(info);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "small-button";
        editButton.dataset.action = "edit";
        editButton.textContent = "Edit";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "small-button delete";
        deleteButton.dataset.action = "delete";
        deleteButton.textContent = "Delete";

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        item.appendChild(checkbox);
        item.appendChild(details);
        item.appendChild(actions);
        taskList.appendChild(item);
    });

    emptyMessage.style.display = visibleTasks.length === 0 ? "block" : "none";
    if (visibleTasks.length === 0) {
        emptyMessage.textContent = "Nothing to show in this filter.";
    }

    updateCount();
}

function updateCount() {
    const pendingCount = tasks.filter(function(task) {
        return task.completed === false;
    }).length;

    const totalCount = tasks.length;
    taskCount.textContent = pendingCount + (pendingCount === 1 ? " task left" : " tasks left");
    listSummary.textContent = totalCount + (totalCount === 1 ? " task in your list" : " tasks in your list");
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (taskName === "") {
        alert("Please enter a task name.");
        taskInput.focus();
        return;
    }

    tasks.unshift(makeTask(taskName, priorityInput.value));
    taskForm.reset();
    priorityInput.value = "medium";
    taskInput.focus();
    showTasks();
});

filterSelect.addEventListener("change", showTasks);

taskList.addEventListener("click", function(event) {
    const item = event.target.closest(".task-item");
    if (!item) {
        return;
    }

    const taskId = Number(item.dataset.id);
    const selectedTask = tasks.find(function(task) {
        return task.id === taskId;
    });

    if (!selectedTask) {
        return;
    }

    if (event.target.classList.contains("task-check")) {
        selectedTask.completed = event.target.checked;
        showTasks();
    }

    const action = event.target.dataset.action;

    if (action === "edit") {
        editTask(selectedTask);
    } else if (action === "delete") {
        const shouldDelete = confirm("Delete this task?");
        if (shouldDelete) {
            tasks = tasks.filter(function(task) {
                return task.id !== taskId;
            });
            showTasks();
        }
    }
});


taskList.addEventListener("dblclick", function(event) {
    if (!event.target.classList.contains("task-name")) {
        return;
    }

    const item = event.target.closest(".task-item");
    const taskId = Number(item.dataset.id);
    const selectedTask = tasks.find(function(task) {
        return task.id === taskId;
    });

    if (selectedTask) {
        editTask(selectedTask);
    }
});

function editTask(task) {
    const updatedName = prompt("Edit your task:", task.name);

    if (updatedName === null) {
        return;
    }

    if (updatedName.trim() === "") {
        alert("A task name cannot be empty.");
        return;
    }

    task.name = updatedName.trim();
    showTasks();
}

exportButton.addEventListener("click", function() {
    const jsonText = JSON.stringify(tasks, null, 4);
    const file = new Blob([jsonText], { type: "application/json" });
    const fileUrl = URL.createObjectURL(file);

    const downloadLink = document.createElement("a");
    downloadLink.href = fileUrl;
    downloadLink.download = "my-tasks.json";
    downloadLink.click();

    URL.revokeObjectURL(fileUrl);
});

loadStarterTasks();
