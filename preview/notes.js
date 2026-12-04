// Browser-only notes adapter; never changes educator-owned textbook data.
const note = document.querySelector('#concept-note');
const status = document.querySelector('#note-status');
const key = 'a-hapath:note:' + note.dataset.noteKey;
function saveNote(value) {
  try { localStorage.setItem(key, value); status.textContent = 'Saved on this browser'; }
  catch { status.textContent = 'Not saved · browser storage unavailable'; }
}
try { note.value = localStorage.getItem(key) ?? ''; }
catch { status.textContent = 'Browser storage unavailable'; }
note.addEventListener('input', () => saveNote(note.value));
let passage = '';
document.addEventListener('selectionchange', () => {
  const selection = window.getSelection();
  const region = document.querySelector('#concept-passage');
  if (selection && region?.contains(selection.anchorNode) && region.contains(selection.focusNode)) {
    passage = selection.toString().trim();
  }
});
document.querySelector('#use-selection')?.addEventListener('click', () => {
  const message = document.querySelector('#selection-status');
  if (!passage) { message.textContent = ' Select text in the concept first.'; return; }
  note.value += (note.value ? '\n\n' : '') + '“' + passage + '”\n';
  saveNote(note.value);
  document.querySelector('#ai-context').textContent = passage;
  message.textContent = ' Passage added to your notes.';
  note.focus();
});
