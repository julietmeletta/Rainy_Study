function createTask(list, content) {
    let item = document.createElement("li");
    item.classList.add("tasks");
    item.innerHTML =
        '<input type="checkbox" onclick="toggleTask(this)"> ' + content +
        '<input class="dueDate" type="date">'+'<h3 onclick="deleteTask(this)">🗑</h3>';
    list.appendChild(item);
    updateProgress();
}

function addTask() {
    let input = document.getElementById("taskInput");
    let taskText = input.value.trim();

    if (taskText === "") return;

    let list = document.getElementById("taskList");

    createTask(list, taskText);

    input.value = "";
}

function newFolder() {
    document.getElementById("folderNameInput").style.display = "inline-block";
    document.getElementById("folderNameInput").focus();
    document.getElementById("addFolder").style.display = "inline-block";
}

function addFolder() {
    let input = document.getElementById("folderNameInput");
    let folderName = input.value.trim();

    if (folderName === "") return;

    let folder = document.createElement("div");
    folder.classList.add("folders");

    let header = document.createElement("div");
    header.classList.add("folderHeader");

    let icon = document.createElement("span");
    icon.classList.add("folderIcon");
    icon.innerHTML = "&#128449;";

    let arrow = document.createElement("span");
    arrow.classList.add("folderArrow");
    arrow.innerHTML = "&#x23F7;";

    let name = document.createElement("span");
    name.classList.add("folderName");
    name.textContent = folderName;
    
    let trash = document.createElement("span");
    trash.classList.add("folderTrash");
    trash.textContent = "🗑";

    header.appendChild(arrow);
    header.appendChild(icon);
    header.appendChild(name);
    header.appendChild(trash);

    let folderList = document.createElement("ul");
    folderList.classList.add("folderList");

    let row = document.createElement("div");
    row.classList.add("folderAddRow");
    let rowInput = document.createElement("input");
    rowInput.placeholder = "Add a task...";
    let button = document.createElement("button");
    button.textContent = "Add";
    row.appendChild(rowInput);
    row.appendChild(button);

    function addTaskToFolder() {
        let taskText = rowInput.value.trim();
        if (taskText === "") return;
        createTask(folderList, taskText);
        rowInput.value = "";
    }

    folder.appendChild(header);
    folder.appendChild(folderList);
    folder.appendChild(row);

    document.getElementById("taskList").appendChild(folder);

    document.getElementById("folderNameInput").style.display = "none";
    document.getElementById("addFolder").style.display = "none";
    
    input.value = "";

    button.addEventListener("click", addTaskToFolder)

    trash.addEventListener("click", function(event) {
        event.stopPropagation();
        let count = folderList.children.length;
        if (count > 0) {
            if (!confirm("Delete folder and "+count+" task(s)?")) return;
        }
        folder.remove();
        updateProgress();
    });

    rowInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter") addTaskToFolder();
    });

    arrow.addEventListener("click", function() {
        folder.classList.toggle("collapsed");
        if (folder.classList.contains("collapsed")) {
            icon.innerHTML = "&#128448;";
            arrow.innerHTML = "&#x23F5;";
        } else {
            icon.innerHTML = "&#128449;";
            arrow.innerHTML = "&#x23F7;";
        }
    })
}

document.getElementById("taskInput")
.addEventListener("keydown", function(event) {
    if (event.key === "Enter") addTask();
});

document.getElementById("folderNameInput")
.addEventListener("keydown", function(event) {
    if (event.key === "Enter") addFolder();
});

let timeLeft = 25 * 60;
let timer = null;

function updateDisplay() {
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;

    document.getElementById("time").innerText =
        `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}

function startTimer() {
    if (timer) return;

    timer = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft <= 0) {
            clearInterval(timer);
            timer = null;
            alert("Study session done 🍵 Take a break!");
        }
    }, 1000);
}

function pauseTimer() {
    if (!timer) return;

    clearInterval(timer)
    timer = null;
}

function resetTimer() {
    clearInterval(timer);
    timer = null;
    timeLeft = 25 * 60;
    updateDisplay();
}

updateDisplay();

function updateProgress() {
    let tasks = document.querySelectorAll(".tasks");
    let checked = document.querySelectorAll(".tasks input[type='checkbox']:checked");

    let percent = tasks.length ? (checked.length / tasks.length) * 100 : 0;

    document.getElementById("progressFill").style.width = percent + "%";
}

function deleteTask(element) {
    element.parentElement.remove();
    updateProgress();
}

let completedHeader = document.getElementById("completedFolder").querySelector(".folderHeader");
let completedArrow = document.getElementById("completedFolder").querySelector(".folderArrow");
let completedIcon = document.getElementById("completedFolder").querySelector(".folderIcon");
completedArrow.addEventListener("click", function() {
    document.getElementById("completedFolder").classList.toggle("collapsed");
        if (document.getElementById("completedFolder").classList.contains("collapsed")) {
            completedIcon.innerHTML = "&#128448;";
            completedArrow.innerHTML = "&#x23F5;";
        } else {
            completedIcon.innerHTML = "&#128449;";
            completedArrow.innerHTML = "&#x23F7;";
        }
});

completedFolder.querySelector(".folderTrash").addEventListener("click", function(event) {
    event.stopPropagation();
    let count = document.getElementById("completedList").children.length;
    if (count > 0) {
        if (!confirm("Delete folder and "+count+" task(s)? This is permanent!")) return;
    }
    completedFolder.remove();
    updateProgress(); 
});

function slideIn(task, oldTop) {
    let newTop = task.getBoundingClientRect().top;

    if (task.offsetHeight === 0) return;

    let distance = oldTop - newTop;

    task.style.transition = "none";
    task.style.transform = `translateY(${distance}px)`;

    task.offsetHeight;

    task.style.transition = "transform 0.5s ease";
    task.style.transform = "";

    task.addEventListener("transitionend", function() {
        task.style.transition = "";
    }, { once: true });
}

function toggleTask(checkbox) {
    let task = checkbox.parentElement;
    let list = document.getElementById("completedList");

    if (checkbox.checked && list != null) {
        let oldTop = task.getBoundingClientRect().top;
        task.originalList = task.parentElement;
        list.appendChild(task);
        slideIn(task, oldTop);
    } else if (list != null) {
        if (list.contains(task)) {
            let oldTop = task.getBoundingClientRect().top;
            let destination = document.getElementById("taskList");
            if (task.originalList && task.originalList.isConnected) {
                destination = task.originalList;
            }
            destination.appendChild(task);
            slideIn(task, oldTop);
        }
    }
    updateProgress();
}

updateProgress();