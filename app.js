// ===== TaskMaster Pro - Advanced To-Do List App =====

class TaskMaster {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.currentCategory = null;
        this.searchQuery = '';
        this.sortBy = 'created';
        this.focusMode = false;
        this.editingTaskId = null;

        // Gamification
        this.userStats = {
            xp: 0,
            level: 1,
            streak: 0,
            lastCompletionDate: null,
            totalCompleted: 0,
            pomodoroSessions: 0
        };

        // Pomodoro timer
        this.pomodoro = {
            isRunning: false,
            isPaused: false,
            timeLeft: 25 * 60, // 25 minutes in seconds
            totalTime: 25 * 60,
            type: 'work', // 'work' or 'break'
            workDuration: 25,
            breakDuration: 5,
            interval: null
        };

        this.init();
    }

    init() {
        this.loadData();
        this.cacheDOMElements();
        this.attachEventListeners();
        this.renderTasks();
        this.updateCounts();
        this.updateStats();
        this.startAutoSave();
        this.checkRecurringTasks();
        this.initKeyboardShortcuts();
    }

    cacheDOMElements() {
        // Input elements
        this.taskInput = document.getElementById('taskInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.categorySelect = document.getElementById('categorySelect');
        this.dueDateInput = document.getElementById('dueDateInput');
        this.dueTimeInput = document.getElementById('dueTimeInput');
        this.estimateInput = document.getElementById('estimateInput');

        // Filter elements
        this.searchInput = document.getElementById('searchInput');
        this.sortSelect = document.getElementById('sortSelect');
        this.filterButtons = document.querySelectorAll('[data-filter]');
        this.categoryButtons = document.querySelectorAll('[data-category]');

        // Display elements
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.viewTitle = document.getElementById('viewTitle');
        this.taskCountInfo = document.getElementById('taskCountInfo');

        // Header stats
        this.streakDisplay = document.getElementById('streak');
        this.xpDisplay = document.getElementById('xp');
        this.levelDisplay = document.getElementById('level');

        // Action buttons
        this.themeToggle = document.getElementById('themeToggle');
        this.exportBtn = document.getElementById('exportBtn');
        this.importBtn = document.getElementById('importBtn');
        this.importFileInput = document.getElementById('importFileInput');
        this.clearCompletedBtn = document.getElementById('clearCompletedBtn');
        this.focusModeBtn = document.getElementById('focusModeBtn');

        // Pomodoro elements
        this.pomodoroBtn = document.getElementById('pomodoroBtn');
        this.pomodoroModal = document.getElementById('pomodoroModal');
        this.timerDisplay = document.getElementById('timerDisplay');
        this.timerSession = document.getElementById('timerSession');
        this.timerProgress = document.getElementById('timerProgress');
        this.pomodoroStart = document.getElementById('pomodoroStart');
        this.pomodoroPause = document.getElementById('pomodoroPause');
        this.pomodoroReset = document.getElementById('pomodoroReset');
        this.workDurationInput = document.getElementById('workDuration');
        this.breakDurationInput = document.getElementById('breakDuration');
        this.sessionsCount = document.getElementById('sessionsCount');

        // Stats elements
        this.statsBtn = document.getElementById('statsBtn');
        this.statsModal = document.getElementById('statsModal');

        // Task edit modal
        this.taskModal = document.getElementById('taskModal');
    }

    attachEventListeners() {
        // Task creation
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // Search and filter
        this.searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.renderTasks();
        });

        this.sortSelect.addEventListener('change', (e) => {
            this.sortBy = e.target.value;
            this.renderTasks();
        });

        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentFilter = btn.dataset.filter;
                this.currentCategory = null;
                this.updateActiveFilter();
                this.renderTasks();
            });
        });

        this.categoryButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentCategory = btn.dataset.category;
                this.currentFilter = null;
                this.updateActiveFilter();
                this.renderTasks();
            });
        });

        // Actions
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        this.focusModeBtn.addEventListener('click', () => this.toggleFocusMode());

        // Theme
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Export/Import
        this.exportBtn.addEventListener('click', () => this.exportData());
        this.importBtn.addEventListener('click', () => this.importFileInput.click());
        this.importFileInput.addEventListener('change', (e) => this.importData(e));

        // Pomodoro
        this.pomodoroBtn.addEventListener('click', () => this.showPomodoroModal());
        this.pomodoroStart.addEventListener('click', () => this.startPomodoro());
        this.pomodoroPause.addEventListener('click', () => this.pausePomodoro());
        this.pomodoroReset.addEventListener('click', () => this.resetPomodoro());
        this.workDurationInput.addEventListener('change', (e) => {
            this.pomodoro.workDuration = parseInt(e.target.value);
            if (this.pomodoro.type === 'work' && !this.pomodoro.isRunning) {
                this.pomodoro.timeLeft = this.pomodoro.workDuration * 60;
                this.pomodoro.totalTime = this.pomodoro.workDuration * 60;
                this.updateTimerDisplay();
            }
        });
        this.breakDurationInput.addEventListener('change', (e) => {
            this.pomodoro.breakDuration = parseInt(e.target.value);
        });

        // Stats
        this.statsBtn.addEventListener('click', () => this.showStatsModal());

        // Modal close handlers
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.remove('show');
            });
        });

        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('show');
                }
            });
        });

        // Task edit modal
        document.getElementById('editRecurring').addEventListener('change', (e) => {
            document.getElementById('recurringOptions').style.display =
                e.target.checked ? 'block' : 'none';
        });

        document.getElementById('cancelEdit').addEventListener('click', () => {
            this.taskModal.classList.remove('show');
        });

        document.getElementById('saveEdit').addEventListener('click', () => {
            this.saveTaskEdit();
        });
    }

    initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ignore if user is typing in an input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            // Ctrl/Cmd + N: New task (focus input)
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                this.taskInput.focus();
            }

            // S: Show stats
            if (e.key === 's' || e.key === 'S') {
                e.preventDefault();
                this.showStatsModal();
            }

            // P: Show pomodoro
            if (e.key === 'p' || e.key === 'P') {
                e.preventDefault();
                this.showPomodoroModal();
            }

            // T: Toggle theme
            if (e.key === 't' || e.key === 'T') {
                e.preventDefault();
                this.toggleTheme();
            }

            // F: Focus mode
            if (e.key === 'f' || e.key === 'F') {
                e.preventDefault();
                this.toggleFocusMode();
            }

            // /: Focus search
            if (e.key === '/') {
                e.preventDefault();
                this.searchInput.focus();
            }
        });
    }

    addTask() {
        const title = this.taskInput.value.trim();
        if (!title) return;

        const task = {
            id: Date.now().toString(),
            title,
            completed: false,
            priority: this.prioritySelect.value,
            category: this.categorySelect.value,
            dueDate: this.dueDateInput.value,
            dueTime: this.dueTimeInput.value,
            estimate: this.estimateInput.value ? parseInt(this.estimateInput.value) : null,
            notes: '',
            recurring: false,
            recurringType: null,
            createdAt: new Date().toISOString(),
            completedAt: null
        };

        this.tasks.unshift(task);
        this.saveData();
        this.renderTasks();
        this.updateCounts();

        // Clear inputs
        this.taskInput.value = '';
        this.dueDateInput.value = '';
        this.dueTimeInput.value = '';
        this.estimateInput.value = '';
        this.taskInput.focus();

        // Show success animation
        this.showNotification('Task added successfully!', 'success');
    }

    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveData();
            this.renderTasks();
            this.updateCounts();
            this.showNotification('Task deleted', 'info');
        }
    }

    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;

        if (task.completed) {
            this.addXP(10);
            this.updateStreak();
            this.userStats.totalCompleted++;

            // Handle recurring tasks
            if (task.recurring) {
                this.createRecurringTask(task);
            }
        }

        this.saveData();
        this.renderTasks();
        this.updateCounts();
        this.updateStats();
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        this.editingTaskId = id;

        // Populate edit form
        document.getElementById('editTaskName').value = task.title;
        document.getElementById('editTaskNotes').value = task.notes || '';
        document.getElementById('editPriority').value = task.priority;
        document.getElementById('editCategory').value = task.category;
        document.getElementById('editDueDate').value = task.dueDate || '';
        document.getElementById('editDueTime').value = task.dueTime || '';
        document.getElementById('editEstimate').value = task.estimate || '';
        document.getElementById('editRecurring').checked = task.recurring;
        document.getElementById('editRecurringType').value = task.recurringType || 'daily';
        document.getElementById('recurringOptions').style.display =
            task.recurring ? 'block' : 'none';

        this.taskModal.classList.add('show');
    }

    saveTaskEdit() {
        if (!this.editingTaskId) return;

        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (!task) return;

        task.title = document.getElementById('editTaskName').value.trim();
        task.notes = document.getElementById('editTaskNotes').value.trim();
        task.priority = document.getElementById('editPriority').value;
        task.category = document.getElementById('editCategory').value;
        task.dueDate = document.getElementById('editDueDate').value;
        task.dueTime = document.getElementById('editDueTime').value;
        task.estimate = document.getElementById('editEstimate').value ?
            parseInt(document.getElementById('editEstimate').value) : null;
        task.recurring = document.getElementById('editRecurring').checked;
        task.recurringType = task.recurring ?
            document.getElementById('editRecurringType').value : null;

        this.saveData();
        this.renderTasks();
        this.updateCounts();
        this.taskModal.classList.remove('show');
        this.editingTaskId = null;
        this.showNotification('Task updated', 'success');
    }

    createRecurringTask(originalTask) {
        const newTask = {
            ...originalTask,
            id: Date.now().toString(),
            completed: false,
            completedAt: null,
            createdAt: new Date().toISOString()
        };

        // Calculate new due date
        if (newTask.dueDate) {
            const currentDue = new Date(newTask.dueDate);
            let newDue = new Date(currentDue);

            switch (newTask.recurringType) {
                case 'daily':
                    newDue.setDate(newDue.getDate() + 1);
                    break;
                case 'weekly':
                    newDue.setDate(newDue.getDate() + 7);
                    break;
                case 'monthly':
                    newDue.setMonth(newDue.getMonth() + 1);
                    break;
            }

            newTask.dueDate = newDue.toISOString().split('T')[0];
        }

        this.tasks.unshift(newTask);
        this.saveData();
    }

    clearCompleted() {
        const completedCount = this.tasks.filter(t => t.completed).length;
        if (completedCount === 0) {
            this.showNotification('No completed tasks to clear', 'info');
            return;
        }

        if (confirm(`Delete ${completedCount} completed task(s)?`)) {
            this.tasks = this.tasks.filter(t => !t.completed);
            this.saveData();
            this.renderTasks();
            this.updateCounts();
            this.showNotification(`${completedCount} task(s) cleared`, 'success');
        }
    }

    toggleFocusMode() {
        this.focusMode = !this.focusMode;
        this.focusModeBtn.classList.toggle('active');
        this.renderTasks();

        const message = this.focusMode ?
            'Focus Mode: Showing high priority & upcoming only' :
            'Focus Mode disabled';
        this.showNotification(message, 'info');
    }

    getFilteredTasks() {
        let filtered = [...this.tasks];

        // Apply search
        if (this.searchQuery) {
            filtered = filtered.filter(task =>
                task.title.toLowerCase().includes(this.searchQuery) ||
                (task.notes && task.notes.toLowerCase().includes(this.searchQuery))
            );
        }

        // Apply category filter
        if (this.currentCategory) {
            filtered = filtered.filter(task => task.category === this.currentCategory);
        }
        // Apply view filter
        else if (this.currentFilter) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            switch (this.currentFilter) {
                case 'today':
                    filtered = filtered.filter(task => {
                        if (!task.dueDate) return false;
                        const due = new Date(task.dueDate);
                        due.setHours(0, 0, 0, 0);
                        return due.getTime() === today.getTime() && !task.completed;
                    });
                    break;
                case 'upcoming':
                    filtered = filtered.filter(task => {
                        if (!task.dueDate || task.completed) return false;
                        const due = new Date(task.dueDate);
                        return due > today;
                    });
                    break;
                case 'overdue':
                    filtered = filtered.filter(task => {
                        if (!task.dueDate || task.completed) return false;
                        const due = new Date(task.dueDate);
                        due.setHours(0, 0, 0, 0);
                        return due < today;
                    });
                    break;
                case 'completed':
                    filtered = filtered.filter(task => task.completed);
                    break;
                case 'high':
                case 'medium':
                case 'low':
                    filtered = filtered.filter(task =>
                        task.priority === this.currentFilter && !task.completed
                    );
                    break;
            }
        }

        // Apply focus mode
        if (this.focusMode && !this.currentFilter) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            filtered = filtered.filter(task => {
                if (task.completed) return false;
                if (task.priority === 'high') return true;
                if (!task.dueDate) return false;

                const due = new Date(task.dueDate);
                const daysUntilDue = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
                return daysUntilDue <= 3;
            });
        }

        // Apply sorting
        filtered.sort((a, b) => {
            switch (this.sortBy) {
                case 'priority':
                    const priorityOrder = { high: 0, medium: 1, low: 2 };
                    return priorityOrder[a.priority] - priorityOrder[b.priority];
                case 'dueDate':
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate) - new Date(b.dueDate);
                case 'alphabetical':
                    return a.title.localeCompare(b.title);
                case 'created':
                default:
                    return new Date(b.createdAt) - new Date(a.createdAt);
            }
        });

        return filtered;
    }

    renderTasks() {
        const filtered = this.getFilteredTasks();

        if (filtered.length === 0) {
            this.taskList.innerHTML = '';
            this.emptyState.classList.add('show');
            this.taskCountInfo.textContent = '0 tasks';
            return;
        }

        this.emptyState.classList.remove('show');
        this.taskCountInfo.textContent = `${filtered.length} task${filtered.length !== 1 ? 's' : ''}`;

        this.taskList.innerHTML = filtered.map(task => this.createTaskHTML(task)).join('');

        // Attach event listeners to task items
        this.taskList.querySelectorAll('.task-item').forEach(item => {
            const id = item.dataset.id;

            // Checkbox
            item.querySelector('.task-checkbox').addEventListener('click', () => {
                this.toggleComplete(id);
            });

            // Edit button
            item.querySelector('.task-action-btn:not(.delete)').addEventListener('click', () => {
                this.editTask(id);
            });

            // Delete button
            item.querySelector('.task-action-btn.delete').addEventListener('click', () => {
                this.deleteTask(id);
            });

            // Drag and drop
            item.draggable = true;
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', id);
                item.classList.add('dragging');
            });

            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
            });

            item.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
            });

            item.addEventListener('drop', (e) => {
                e.preventDefault();
                const draggedId = e.dataTransfer.getData('text/plain');
                if (draggedId !== id) {
                    this.reorderTasks(draggedId, id);
                }
            });
        });
    }

    createTaskHTML(task) {
        const isOverdue = task.dueDate && !task.completed &&
            new Date(task.dueDate) < new Date().setHours(0, 0, 0, 0);

        let metaItems = [];

        if (task.dueDate) {
            const dueDate = new Date(task.dueDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            let dateText = dueDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            });

            if (task.dueTime) {
                dateText += ` at ${task.dueTime}`;
            }

            metaItems.push(`
                <span class="task-meta-item ${isOverdue ? 'overdue' : ''}">
                    📅 ${dateText}
                </span>
            `);
        }

        if (task.estimate) {
            metaItems.push(`
                <span class="task-meta-item">
                    ⏱️ ${task.estimate} min
                </span>
            `);
        }

        if (task.recurring) {
            metaItems.push(`
                <span class="task-meta-item">
                    🔄 ${task.recurringType}
                </span>
            `);
        }

        const notesHTML = task.notes ? `
            <div class="task-notes">${this.escapeHtml(task.notes)}</div>
        ` : '';

        return `
            <div class="task-item priority-${task.priority} ${task.completed ? 'completed' : ''}"
                 data-id="${task.id}">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}"></div>
                <div class="task-content">
                    <div class="task-header">
                        <div class="task-title">${this.escapeHtml(task.title)}</div>
                        <span class="task-category ${task.category}">${task.category}</span>
                    </div>
                    ${metaItems.length ? `
                        <div class="task-meta">
                            ${metaItems.join('')}
                        </div>
                    ` : ''}
                    ${notesHTML}
                </div>
                <div class="task-actions">
                    <button class="task-action-btn" title="Edit">✏️</button>
                    <button class="task-action-btn delete" title="Delete">🗑️</button>
                </div>
            </div>
        `;
    }

    reorderTasks(draggedId, targetId) {
        const draggedIndex = this.tasks.findIndex(t => t.id === draggedId);
        const targetIndex = this.tasks.findIndex(t => t.id === targetId);

        if (draggedIndex === -1 || targetIndex === -1) return;

        const [removed] = this.tasks.splice(draggedIndex, 1);
        this.tasks.splice(targetIndex, 0, removed);

        this.saveData();
        this.renderTasks();
    }

    updateCounts() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const counts = {
            all: this.tasks.filter(t => !t.completed).length,
            today: this.tasks.filter(t => {
                if (!t.dueDate || t.completed) return false;
                const due = new Date(t.dueDate);
                due.setHours(0, 0, 0, 0);
                return due.getTime() === today.getTime();
            }).length,
            upcoming: this.tasks.filter(t => {
                if (!t.dueDate || t.completed) return false;
                const due = new Date(t.dueDate);
                return due > today;
            }).length,
            overdue: this.tasks.filter(t => {
                if (!t.dueDate || t.completed) return false;
                const due = new Date(t.dueDate);
                due.setHours(0, 0, 0, 0);
                return due < today;
            }).length,
            completed: this.tasks.filter(t => t.completed).length,
            high: this.tasks.filter(t => t.priority === 'high' && !t.completed).length,
            medium: this.tasks.filter(t => t.priority === 'medium' && !t.completed).length,
            low: this.tasks.filter(t => t.priority === 'low' && !t.completed).length,
            work: this.tasks.filter(t => t.category === 'work' && !t.completed).length,
            personal: this.tasks.filter(t => t.category === 'personal' && !t.completed).length,
            health: this.tasks.filter(t => t.category === 'health' && !t.completed).length,
            shopping: this.tasks.filter(t => t.category === 'shopping' && !t.completed).length
        };

        Object.entries(counts).forEach(([key, value]) => {
            const el = document.getElementById(`count-${key}`);
            if (el) el.textContent = value;
        });
    }

    updateActiveFilter() {
        this.filterButtons.forEach(btn => btn.classList.remove('active'));
        this.categoryButtons.forEach(btn => btn.classList.remove('active'));

        if (this.currentFilter) {
            const btn = Array.from(this.filterButtons).find(
                b => b.dataset.filter === this.currentFilter
            );
            if (btn) {
                btn.classList.add('active');
                this.viewTitle.textContent = btn.textContent.trim().split('\n')[0].trim();
            }
        } else if (this.currentCategory) {
            const btn = Array.from(this.categoryButtons).find(
                b => b.dataset.category === this.currentCategory
            );
            if (btn) {
                btn.classList.add('active');
                this.viewTitle.textContent = this.currentCategory.charAt(0).toUpperCase() +
                    this.currentCategory.slice(1);
            }
        }
    }

    // ===== Gamification =====

    addXP(amount) {
        this.userStats.xp += amount;

        // Level up calculation
        const xpForNextLevel = this.userStats.level * 100;
        if (this.userStats.xp >= xpForNextLevel) {
            this.userStats.level++;
            this.showNotification(`🎉 Level Up! You're now level ${this.userStats.level}`, 'success');
            this.userStats.xp = 0;
        }

        this.xpDisplay.textContent = this.userStats.xp;
        this.levelDisplay.textContent = this.userStats.level;
        this.saveData();
    }

    updateStreak() {
        const today = new Date().toDateString();
        const lastCompletion = this.userStats.lastCompletionDate;

        if (!lastCompletion || lastCompletion !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);

            if (lastCompletion === yesterday.toDateString()) {
                this.userStats.streak++;
            } else if (lastCompletion !== today) {
                this.userStats.streak = 1;
            }

            this.userStats.lastCompletionDate = today;
            this.streakDisplay.textContent = this.userStats.streak;
            this.saveData();
        }
    }

    // ===== Pomodoro Timer =====

    showPomodoroModal() {
        this.pomodoroModal.classList.add('show');
        this.updateTimerDisplay();
        this.sessionsCount.textContent = this.userStats.pomodoroSessions;
    }

    startPomodoro() {
        if (this.pomodoro.isPaused) {
            this.pomodoro.isPaused = false;
        } else if (!this.pomodoro.isRunning) {
            this.pomodoro.isRunning = true;
        }

        this.pomodoroStart.style.display = 'none';
        this.pomodoroPause.style.display = 'inline-block';

        this.pomodoro.interval = setInterval(() => {
            if (this.pomodoro.timeLeft > 0) {
                this.pomodoro.timeLeft--;
                this.updateTimerDisplay();
            } else {
                this.pomodoroComplete();
            }
        }, 1000);
    }

    pausePomodoro() {
        this.pomodoro.isPaused = true;
        clearInterval(this.pomodoro.interval);
        this.pomodoroStart.style.display = 'inline-block';
        this.pomodoroPause.style.display = 'none';
    }

    resetPomodoro() {
        clearInterval(this.pomodoro.interval);
        this.pomodoro.isRunning = false;
        this.pomodoro.isPaused = false;
        this.pomodoro.timeLeft = this.pomodoro.type === 'work' ?
            this.pomodoro.workDuration * 60 :
            this.pomodoro.breakDuration * 60;
        this.pomodoro.totalTime = this.pomodoro.timeLeft;
        this.updateTimerDisplay();
        this.pomodoroStart.style.display = 'inline-block';
        this.pomodoroPause.style.display = 'none';
    }

    pomodoroComplete() {
        clearInterval(this.pomodoro.interval);

        if (this.pomodoro.type === 'work') {
            this.userStats.pomodoroSessions++;
            this.addXP(25);
            this.showNotification('🎉 Work session complete! Time for a break.', 'success');
            this.pomodoro.type = 'break';
            this.pomodoro.timeLeft = this.pomodoro.breakDuration * 60;
        } else {
            this.showNotification('Break time over! Ready for another session?', 'info');
            this.pomodoro.type = 'work';
            this.pomodoro.timeLeft = this.pomodoro.workDuration * 60;
        }

        this.pomodoro.totalTime = this.pomodoro.timeLeft;
        this.pomodoro.isRunning = false;
        this.updateTimerDisplay();
        this.sessionsCount.textContent = this.userStats.pomodoroSessions;
        this.pomodoroStart.style.display = 'inline-block';
        this.pomodoroPause.style.display = 'none';
        this.saveData();

        // Play notification sound (browser notification)
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('TaskMaster Pro', {
                body: this.pomodoro.type === 'work' ?
                    'Time to work!' :
                    'Work session complete!',
                icon: '✓'
            });
        }
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.pomodoro.timeLeft / 60);
        const seconds = this.pomodoro.timeLeft % 60;
        this.timerDisplay.textContent =
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        this.timerSession.textContent = this.pomodoro.type === 'work' ?
            'Work Session' : 'Break Time';

        // Update circular progress
        const progress = (this.pomodoro.timeLeft / this.pomodoro.totalTime);
        const circumference = 2 * Math.PI * 90;
        const offset = circumference * (1 - progress);
        this.timerProgress.style.strokeDashoffset = offset;
    }

    // ===== Statistics =====

    showStatsModal() {
        this.statsModal.classList.add('show');
        this.updateStatsModal();
    }

    updateStatsModal() {
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = this.tasks.filter(t => !t.completed).length;
        const total = this.tasks.length;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        document.getElementById('totalCompleted').textContent = completed;
        document.getElementById('totalPending').textContent = pending;
        document.getElementById('completionRate').textContent = `${completionRate}%`;
        document.getElementById('currentStreak').textContent = this.userStats.streak;

        // Priority stats
        const priorities = ['high', 'medium', 'low'];
        priorities.forEach(priority => {
            const total = this.tasks.filter(t => t.priority === priority).length;
            const completed = this.tasks.filter(t => t.priority === priority && t.completed).length;
            const percentage = total > 0 ? (completed / total) * 100 : 0;

            document.getElementById(`${priority}PriorityBar`).style.width = `${percentage}%`;
            document.getElementById(`${priority}PriorityCount`).textContent = `${completed}/${total}`;
        });

        // Recent activity
        const recent = this.tasks
            .filter(t => t.completedAt)
            .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
            .slice(0, 5);

        const activityList = document.getElementById('activityList');
        if (recent.length === 0) {
            activityList.innerHTML = '<p class="no-activity">No recent activity</p>';
        } else {
            activityList.innerHTML = recent.map(task => {
                const date = new Date(task.completedAt);
                const timeAgo = this.getTimeAgo(date);
                return `
                    <div style="padding: 0.75rem; background: var(--bg-secondary); border-radius: 8px; margin-bottom: 0.5rem;">
                        <div style="font-weight: 600; color: var(--text-primary);">${this.escapeHtml(task.title)}</div>
                        <div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.25rem;">
                            Completed ${timeAgo}
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    updateStats() {
        this.xpDisplay.textContent = this.userStats.xp;
        this.levelDisplay.textContent = this.userStats.level;
        this.streakDisplay.textContent = this.userStats.streak;
    }

    // ===== Theme =====

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);

        this.themeToggle.querySelector('.theme-icon').textContent =
            newTheme === 'dark' ? '☀️' : '🌙';
    }

    // ===== Data Management =====

    loadData() {
        const savedTasks = localStorage.getItem('tasks');
        const savedStats = localStorage.getItem('userStats');
        const savedTheme = localStorage.getItem('theme');

        if (savedTasks) {
            try {
                this.tasks = JSON.parse(savedTasks);
            } catch (e) {
                console.error('Error loading tasks:', e);
                this.tasks = [];
            }
        }

        if (savedStats) {
            try {
                this.userStats = { ...this.userStats, ...JSON.parse(savedStats) };
            } catch (e) {
                console.error('Error loading stats:', e);
            }
        }

        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
            if (this.themeToggle) {
                this.themeToggle.querySelector('.theme-icon').textContent =
                    savedTheme === 'dark' ? '☀️' : '🌙';
            }
        }
    }

    saveData() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
        localStorage.setItem('userStats', JSON.stringify(this.userStats));
    }

    startAutoSave() {
        setInterval(() => {
            this.saveData();
        }, 30000); // Auto-save every 30 seconds
    }

    exportData() {
        const data = {
            tasks: this.tasks,
            userStats: this.userStats,
            exportDate: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `taskmaster-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Data exported successfully!', 'success');
    }

    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);

                if (data.tasks) {
                    if (confirm('This will replace all current tasks. Continue?')) {
                        this.tasks = data.tasks;
                        if (data.userStats) {
                            this.userStats = { ...this.userStats, ...data.userStats };
                        }
                        this.saveData();
                        this.renderTasks();
                        this.updateCounts();
                        this.updateStats();
                        this.showNotification('Data imported successfully!', 'success');
                    }
                }
            } catch (err) {
                this.showNotification('Error importing data. Invalid file.', 'error');
                console.error('Import error:', err);
            }
        };
        reader.readAsText(file);

        // Reset file input
        event.target.value = '';
    }

    checkRecurringTasks() {
        // Check daily for recurring tasks that need to be created
        const today = new Date().toDateString();
        const lastCheck = localStorage.getItem('lastRecurringCheck');

        if (lastCheck !== today) {
            // Logic for creating recurring tasks would go here
            localStorage.setItem('lastRecurringCheck', today);
        }
    }

    // ===== Utility Functions =====

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);

        const intervals = {
            year: 31536000,
            month: 2592000,
            week: 604800,
            day: 86400,
            hour: 3600,
            minute: 60
        };

        for (const [name, secondsInInterval] of Object.entries(intervals)) {
            const interval = Math.floor(seconds / secondsInInterval);
            if (interval >= 1) {
                return `${interval} ${name}${interval !== 1 ? 's' : ''} ago`;
            }
        }

        return 'just now';
    }

    showNotification(message, type = 'info') {
        // Simple notification system
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: var(--bg-primary);
            color: var(--text-primary);
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: var(--shadow-xl);
            z-index: 10000;
            animation: slideIn 0.3s ease;
            border-left: 4px solid ${
                type === 'success' ? 'var(--success)' :
                type === 'error' ? 'var(--danger)' :
                'var(--info)'
            };
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize app
const app = new TaskMaster();

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}
