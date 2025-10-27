# TaskMaster Pro - Advanced To-Do List Application

A feature-rich, highly optimized to-do list application with gamification, productivity tools, and beautiful UI/UX design.

## Features Overview

### Core Task Management
- **Create, Edit, Delete Tasks** - Full CRUD operations with smooth animations
- **Mark Complete/Incomplete** - Visual feedback with XP rewards
- **Priority Levels** - High, Medium, Low with color-coded visual indicators
- **Categories** - Work, Personal, Health, Shopping with custom colors
- **Due Dates & Times** - Set deadlines with overdue detection
- **Time Estimates** - Estimate task duration in minutes
- **Task Notes** - Add detailed descriptions to any task
- **Recurring Tasks** - Daily, Weekly, Monthly automatic task creation

### Advanced Features

#### Gamification System
- **XP Points** - Earn 10 XP per completed task
- **Level System** - Progress through levels (100 XP per level)
- **Streak Tracking** - Daily completion streaks to build habits
- **Visual Progress** - Real-time stats in header

#### Pomodoro Timer
- **Customizable Durations** - Set work and break periods
- **Visual Timer** - Circular progress indicator
- **Session Tracking** - Count completed pomodoro sessions
- **Earn Bonus XP** - 25 XP per completed work session
- **Browser Notifications** - Get notified when sessions complete

#### Analytics Dashboard
- **Completion Rate** - Track overall productivity
- **Priority Breakdown** - Visual progress bars by priority
- **Recent Activity** - See your latest completed tasks
- **Category Statistics** - Track tasks by category

#### Smart Filtering & Sorting
- **Views**
  - All Tasks
  - Today (tasks due today)
  - Upcoming (future tasks)
  - Overdue (past due tasks)
  - Completed tasks
- **Priority Filters** - Filter by High/Medium/Low priority
- **Category Filters** - View tasks by category
- **Real-time Search** - Search by title or notes
- **Multiple Sort Options**
  - By creation date
  - By priority level
  - By due date
  - Alphabetically

#### Focus Mode
- Shows only high-priority tasks and tasks due within 3 days
- Perfect for staying on track with what matters most
- Toggle on/off with one click or keyboard shortcut

#### Dark/Light Theme
- Beautiful dark mode with smooth transitions
- Persistent theme selection
- Optimized for eye comfort in any lighting

#### Drag & Drop Reordering
- Intuitive task reordering
- Visual feedback during drag
- Instantly save new order

#### Data Management
- **Auto-save** - Automatic saving every 30 seconds
- **Local Storage** - All data stored locally in browser
- **Export** - Download tasks as JSON backup
- **Import** - Restore from backup file
- **No Account Required** - 100% privacy-focused

## Keyboard Shortcuts

Master TaskMaster Pro with these power-user shortcuts:

- **Ctrl/Cmd + N** - Focus on new task input
- **Enter** - Add new task (when input is focused)
- **/** - Focus on search
- **S** - Show statistics
- **P** - Show Pomodoro timer
- **T** - Toggle dark/light theme
- **F** - Toggle Focus Mode
- **?** - Show keyboard shortcuts (hint visible in corner)

## Quick Start

1. **Open** `index.html` in a modern web browser
2. **Add your first task** - Type in the input and press Enter
3. **Set priority and category** - Use the dropdowns before adding
4. **Add due dates** - Optional date/time for deadlines
5. **Mark complete** - Click the checkbox to complete tasks and earn XP

## User Interface Guide

### Header
- **Logo** - TaskMaster Pro branding
- **Stats Bar** - Streak, XP, and Level display
- **Action Buttons** - Quick access to Pomodoro, Stats, Theme, Export/Import

### Sidebar
- **Views** - Quick filters for task organization
- **Priority Filters** - See tasks by urgency
- **Category Filters** - Organize by life area
- **Focus Mode** - Distraction-free critical tasks

### Main Area
- **Task Input** - Add new tasks with all options
- **Quick Options** - Set priority, category, due date, time, and estimate
- **Toolbar** - Search and sort controls
- **Task List** - Scrollable list of all visible tasks

### Task Cards
Each task card shows:
- **Checkbox** - Mark complete/incomplete
- **Priority Indicator** - Colored left border
- **Title** - Main task description
- **Category Badge** - Color-coded category
- **Metadata** - Due date, time estimate, recurring indicator
- **Notes** - Expanded details (if added)
- **Actions** - Edit and Delete buttons (on hover)

## Technical Details

### Technologies Used
- **Vanilla JavaScript** - No frameworks, pure performance
- **Modern CSS3** - CSS Variables, Grid, Flexbox, Animations
- **HTML5** - Semantic markup, accessibility features
- **LocalStorage API** - Client-side data persistence
- **Notifications API** - Browser notifications for Pomodoro

### Performance Optimizations
- **Efficient DOM Manipulation** - Minimal reflows/repaints
- **Event Delegation** - Optimized event handling
- **Debounced Search** - Smooth real-time filtering
- **CSS Transitions** - GPU-accelerated animations
- **Lazy Rendering** - Efficient list rendering
- **Auto-save Throttling** - Prevent excessive writes

### Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Any modern browser with ES6+ support

### Responsive Design
- **Desktop First** - Optimized for productivity
- **Tablet Compatible** - Adapts to medium screens
- **Mobile Friendly** - Works on phones with adjusted layout

## Data Structure

Tasks are stored as JSON objects with the following schema:

```json
{
  "id": "1234567890",
  "title": "Task name",
  "completed": false,
  "priority": "high|medium|low",
  "category": "work|personal|health|shopping",
  "dueDate": "2025-10-27",
  "dueTime": "14:30",
  "estimate": 30,
  "notes": "Additional details",
  "recurring": false,
  "recurringType": "daily|weekly|monthly",
  "createdAt": "ISO date string",
  "completedAt": "ISO date string or null"
}
```

User stats are stored separately:
```json
{
  "xp": 150,
  "level": 2,
  "streak": 5,
  "lastCompletionDate": "2025-10-27",
  "totalCompleted": 42,
  "pomodoroSessions": 8
}
```

## Customization

### Adding New Categories
Edit the HTML in `index.html` - find the `#categoryList` section and add:
```html
<button class="sidebar-btn" data-category="yourcategory">
    <span class="category-color" style="background: #yourcolor;"></span>
    Your Category
    <span class="count" id="count-yourcategory">0</span>
</button>
```

Update the category select:
```html
<option value="yourcategory">Your Category</option>
```

Add CSS color in `styles.css`:
```css
.task-category.yourcategory { background: #yourcolor; }
```

### Changing XP Rewards
Edit `app.js` - find these values:
- Task completion: `this.addXP(10)` in `toggleComplete()`
- Pomodoro session: `this.addXP(25)` in `pomodoroComplete()`
- Level up calculation: `this.userStats.level * 100` in `addXP()`

### Customizing Pomodoro Defaults
In `app.js`, modify the `pomodoro` object initialization:
```javascript
this.pomodoro = {
    workDuration: 25,    // Change default work minutes
    breakDuration: 5,    // Change default break minutes
    // ...
};
```

## Tips for Maximum Productivity

1. **Start Each Day with Planning** - Review your "Today" view each morning
2. **Use Priority Wisely** - Reserve "High" for truly urgent tasks
3. **Set Realistic Estimates** - Help yourself plan better
4. **Leverage Focus Mode** - When overwhelmed, activate Focus Mode
5. **Build Streaks** - Complete at least one task daily to maintain your streak
6. **Use Pomodoro for Deep Work** - Focus sessions = more XP + better concentration
7. **Review Stats Weekly** - Check your completion rate and adjust habits
8. **Break Down Big Tasks** - Use notes for subtasks or create separate tasks
9. **Use Recurring Tasks** - Automate habit tracking
10. **Export Regularly** - Back up your data monthly

## Troubleshooting

### Tasks Not Saving
- Check browser's LocalStorage isn't full
- Ensure you're not in private/incognito mode
- Check browser console for errors

### Notifications Not Working
- Click "Allow" when browser asks for notification permission
- Check browser notification settings
- Ensure browser supports Notification API

### Theme Not Persisting
- Check LocalStorage is enabled
- Clear browser cache and try again

### Import Failed
- Ensure JSON file is valid
- Check file was exported from TaskMaster Pro
- Try opening file in text editor to verify format

## Privacy & Security

- **100% Local** - No data sent to any server
- **No Tracking** - Zero analytics or tracking scripts
- **No Account** - No login, no registration, no personal data collection
- **Open Source** - Full transparency in code
- **Your Data, Your Control** - Export/delete anytime

## Future Enhancement Ideas

- Subtasks/checklists within tasks
- Task templates for common workflows
- Calendar view integration
- Team collaboration features
- Cloud sync (optional)
- Mobile app version
- Custom themes/colors
- Eisenhower Matrix view
- Kanban board layout
- Task dependencies
- File attachments
- Voice input
- AI-powered task suggestions

## Credits

Built with modern web technologies and optimized for performance.

**Features:**
- Vanilla JavaScript for maximum performance
- CSS Grid & Flexbox for responsive layouts
- Inter font family for clean typography
- Smooth animations using CSS transitions
- LocalStorage for data persistence

## License

Free to use, modify, and distribute. Built as a demonstration of modern web development practices.

---

**TaskMaster Pro** - Master your tasks, master your time.
