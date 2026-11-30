# Progress backups

Your quiz attempts, answers, flags and theme are stored by the browser in `localStorage` (`snapPortal.v1`). They are **not** inside any file in this workspace, so clearing browser data or switching browsers loses them.

## Save a copy

1. Open `../index.html` in your browser.
2. Click **⬇ Export** in the bottom-left sidebar.
3. The browser downloads `snap-progress-YYYY-MM-DD.json`.
4. Move that file into this folder (`Exam_Portal/progress/`).

Keep one file per date if you want a history of backups. The JSON contains every mock/practice attempt, every saved answer and flag, and the export timestamp.

## Restore a copy

1. Click **⬆ Import** in the sidebar and choose a JSON file from this folder.
2. Import **merges** with the current browser data — attempts, answers and flags already present are kept, and only new attempts are added. Nothing is deleted.
3. To fully replace current progress, click **Reset progress** first, then import.

## Notes

- Export/import works entirely offline; no data leaves your machine.
- If you use more than one browser (e.g. Brave and Safari), each has its own progress — export in one and import in the other to sync them.
- The file is plain JSON; you can open it in any text editor to inspect your attempt history.
