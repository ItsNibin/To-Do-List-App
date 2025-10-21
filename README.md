# To-Do List App

A simple, secure, and responsive To-Do List application built with HTML, CSS, and JavaScript.

## Features

- Add new tasks
- Mark tasks as complete/incomplete
- Edit and delete tasks
- Filter tasks (All, Completed, Pending)
- Tasks persist in browser localStorage
- Input validation and error handling
- Security: input sanitization, localStorage integrity checks
- Responsive, clean UI

## Usage

1. Open `index.html` in your browser.
2. Add tasks using the input field and "Add" button.
3. Use checkboxes to mark tasks as complete.
4. Edit or delete tasks using the respective buttons.
5. Use filter buttons to view all, completed, or pending tasks.

## Code Structure

- `index.html`: Main HTML structure and SVG icons
- `styles.css`: Modern, responsive styling
- `app.js`: App logic, event handling, validation, and security

## Security

- All user input is sanitized to prevent XSS and unwanted characters.
- Data integrity is checked when loading from localStorage.
- No external dependencies or backend required.

## Accessibility

- ARIA labels for buttons and controls
- Keyboard support for adding tasks

## License

MIT
