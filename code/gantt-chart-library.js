(function (root, factory) {
  const library = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = library;
  } else {
    root.GanttChartLibrary = library;
  }
})(globalThis, function () {
  'use strict';

  const WORKING_DAYS = 20;

  function validateTasks(value) {
    if (!Array.isArray(value)) {
      throw new TypeError('The JSON document must contain an array of tasks.');
    }

    return value.map((task, index) => {
      if (!task || typeof task !== 'object' || Array.isArray(task)) {
        throw new TypeError(`Task ${index + 1} must be an object.`);
      }
      if (typeof task.name !== 'string' || !task.name.trim()) {
        throw new TypeError(`Task ${index + 1} must have a non-empty name.`);
      }
      if (task.phase !== undefined && typeof task.phase !== 'string') {
        throw new TypeError(`Task ${index + 1} phase must be a string.`);
      }
      if (!Number.isSafeInteger(task.start) || task.start < 1) {
        throw new RangeError(`Task ${index + 1} start must be a positive integer.`);
      }
      if (!Number.isSafeInteger(task.duration) || task.duration < 1) {
        throw new RangeError(`Task ${index + 1} duration must be a positive integer.`);
      }
      if (task.start + task.duration - 1 > WORKING_DAYS) {
        throw new RangeError(`Task ${index + 1} must fit within ${WORKING_DAYS} working days.`);
      }
      if (task.critical !== undefined && typeof task.critical !== 'boolean') {
        throw new TypeError(`Task ${index + 1} critical must be a boolean.`);
      }

      return {
        ...task,
        phase: task.phase || '',
        critical: task.critical === true
      };
    });
  }

  function parseTasks(json) {
    let value;
    try {
      value = JSON.parse(json);
    } catch (error) {
      throw new SyntaxError(`Invalid task JSON: ${error.message}`);
    }
    return validateTasks(value);
  }

  function stringifyTasks(tasks) {
    return JSON.stringify(validateTasks(tasks), null, 2);
  }

  function workingDate(monthValue, dayNumber) {
    const match = /^(\d{4})-(\d{2})$/.exec(monthValue);
    if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) {
      throw new RangeError('Month must use the YYYY-MM format.');
    }
    if (!Number.isSafeInteger(dayNumber) || dayNumber < 1) {
      throw new RangeError('Working day must be a positive integer.');
    }

    const date = new Date(0);
    date.setUTCFullYear(Number(match[1]), Number(match[2]) - 1, 1);
    date.setUTCDate(date.getUTCDate() + ((8 - date.getUTCDay()) % 7));
    let remaining = dayNumber - 1;
    while (remaining > 0) {
      date.setUTCDate(date.getUTCDate() + 1);
      if (date.getUTCDay() !== 0 && date.getUTCDay() !== 6) remaining--;
    }
    return date;
  }

  function formatDate(date) {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    });
  }

  function renderWorkingDays(container, monthValue, count = WORKING_DAYS) {
    const fragment = document.createDocumentFragment();
    for (let day = 1; day <= count; day++) {
      const date = workingDate(monthValue, day);
      const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getUTCDay()];
      const cell = document.createElement('div');
      cell.className = 'date' + (weekday === 'Mon' && day > 1 ? ' week-start' : '');
      cell.title = date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC'
      });
      cell.innerHTML = `${String(date.getUTCDate()).padStart(2, '0')}<small>${weekday}</small>`;
      fragment.appendChild(cell);
    }
    container.replaceChildren(fragment);
  }

  function bindDataControls({ fileInput, exportButton, status, getTasks, onImport }) {
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;

      try {
        const tasks = parseTasks(await file.text());
        onImport(tasks);
        status.textContent = `Imported ${tasks.length} task${tasks.length === 1 ? '' : 's'}.`;
      } catch (error) {
        status.textContent = `Import failed: ${error.message}`;
      } finally {
        fileInput.value = '';
      }
    });

    exportButton.addEventListener('click', () => {
      try {
        const blob = new Blob([stringifyTasks(getTasks())], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'gantt-tasks.json';
        document.body.appendChild(link);
        try {
          link.click();
        } finally {
          link.remove();
        }
        setTimeout(() => URL.revokeObjectURL(url), 0);
        status.textContent = 'Exported gantt-tasks.json.';
      } catch (error) {
        status.textContent = `Export failed: ${error.message}`;
      }
    });
  }

  return {
    WORKING_DAYS,
    validateTasks,
    parseTasks,
    stringifyTasks,
    workingDate,
    formatDate,
    renderWorkingDays,
    bindDataControls
  };
});
