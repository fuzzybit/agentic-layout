const test = require('node:test');
const assert = require('node:assert/strict');
const GanttChartLibrary = require('./gantt-chart-library.js');

test('task JSON round-trips with validated schedule fields', () => {
  const tasks = [{ name: 'Design', phase: 'design', start: 2, duration: 3, critical: true }];
  const imported = GanttChartLibrary.parseTasks(GanttChartLibrary.stringifyTasks(tasks));

  assert.deepEqual(imported, tasks);
});

test('task JSON rejects invalid records and spans outside the timeline', () => {
  assert.throws(() => GanttChartLibrary.parseTasks('{'), /Invalid task JSON/);
  assert.throws(() => GanttChartLibrary.validateTasks({}), /array of tasks/);
  assert.throws(
    () => GanttChartLibrary.validateTasks([{ name: 'Too long', start: 20, duration: 2 }]),
    /fit within 20 working days/
  );
  assert.throws(
    () => GanttChartLibrary.validateTasks([{ name: 'Missing duration', start: 1 }]),
    /duration must be a positive integer/
  );
});

test('working dates start on the first Monday and skip weekends', () => {
  assert.equal(GanttChartLibrary.formatDate(GanttChartLibrary.workingDate('2026-10', 1)), 'Oct 5');
  assert.equal(GanttChartLibrary.formatDate(GanttChartLibrary.workingDate('2026-10', 20)), 'Oct 30');
  assert.equal(GanttChartLibrary.formatDate(GanttChartLibrary.workingDate('2026-11', 1)), 'Nov 2');
  assert.equal(GanttChartLibrary.formatDate(GanttChartLibrary.workingDate('2026-11', 20)), 'Nov 27');
});

test('workingDate rejects invalid month and day values', () => {
  assert.throws(() => GanttChartLibrary.workingDate('2026-13', 1), /YYYY-MM/);
  assert.throws(() => GanttChartLibrary.workingDate('2026-10', 0), /positive integer/);
});

test('file import applies validated tasks and reports invalid JSON', async () => {
  const listeners = {};
  const fileInput = {
    files: [{ text: async () => '[{"name":"Review","start":4,"duration":2}]' }],
    value: '',
    addEventListener(name, callback) { listeners[name] = callback; }
  };
  const exportButton = { addEventListener() {} };
  const status = { textContent: '' };
  let importedTasks;

  GanttChartLibrary.bindDataControls({
    fileInput,
    exportButton,
    status,
    getTasks: () => [],
    onImport(tasks) { importedTasks = tasks; }
  });

  await listeners.change();
  assert.equal(importedTasks[0].name, 'Review');
  assert.equal(status.textContent, 'Imported 1 task.');
  assert.equal(fileInput.value, '');

  fileInput.files = [{ text: async () => '{"not":"an array"}' }];
  await listeners.change();
  assert.match(status.textContent, /Import failed:.*array of tasks/);
});

test('export button downloads the current schedule as JSON', async () => {
  const originalDocument = global.document;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  const originalSetTimeout = global.setTimeout;
  const tasks = [{ name: 'Release', start: 18, duration: 2, critical: true }];
  const listeners = {};
  let exportedBlob;
  let revokedUrl;
  const link = { click() { this.clicked = true; }, remove() { this.removed = true; } };
  global.document = {
    body: { appendChild(element) { this.child = element; } },
    createElement() { return link; }
  };
  URL.createObjectURL = blob => { exportedBlob = blob; return 'blob:test'; };
  URL.revokeObjectURL = url => { revokedUrl = url; };
  global.setTimeout = callback => { callback(); };

  try {
    GanttChartLibrary.bindDataControls({
      fileInput: { addEventListener() {} },
      exportButton: { addEventListener(name, callback) { listeners[name] = callback; } },
      status: { textContent: '' },
      getTasks: () => tasks,
      onImport() {}
    });
    listeners.click();

    assert.equal(link.download, 'gantt-tasks.json');
    assert.equal(link.clicked, true);
    assert.equal(link.removed, true);
    assert.deepEqual(JSON.parse(await exportedBlob.text()), GanttChartLibrary.validateTasks(tasks));
    assert.equal(revokedUrl, 'blob:test');
  } finally {
    global.document = originalDocument;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    global.setTimeout = originalSetTimeout;
  }
});
