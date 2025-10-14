/**
 * Level Up - Main Application Script
 * Handles note creation, editing, and deletion
 */

class NotesManager {
  constructor() {
    this.notes = this.loadNotes();
    this.notesGrid = document.getElementById('notesGrid');
    this.addNoteBtn = document.getElementById('addNoteBtn');
    
    this.init();
  }

  init() {
    this.addNoteBtn.addEventListener('click', () => this.createNote());
    this.renderNotes();
  }

  loadNotes() {
    const savedNotes = localStorage.getItem('levelup_notes');
    return savedNotes ? JSON.parse(savedNotes) : [];
  }

  saveNotes() {
    localStorage.setItem('levelup_notes', JSON.stringify(this.notes));
  }

  createNote() {
    const note = {
      id: Date.now(),
      content: ''
    };
    
    this.notes.unshift(note);
    this.saveNotes();
    this.renderNotes();
    
    const textarea = document.querySelector(`[data-id="${note.id}"] textarea`);
    if (textarea) textarea.focus();
  }

  updateNote(id, content) {
    const note = this.notes.find(n => n.id === id);
    if (note) {
      note.content = content;
      this.saveNotes();
    }
  }

  deleteNote(id) {
    this.notes = this.notes.filter(n => n.id !== id);
    this.saveNotes();
    this.renderNotes();
  }

  renderNotes() {
    this.notesGrid.innerHTML = '';
    
    if (this.notes.length === 0) {
      this.notesGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">
          <p>No tasks yet. Click "Add Task" to get started.</p>
        </div>
      `;
      return;
    }

    this.notes.forEach(note => {
      const noteCard = this.createNoteElement(note);
      this.notesGrid.appendChild(noteCard);
    });
  }

  createNoteElement(note) {
    const card = document.createElement('div');
    card.className = 'note-card';
    card.setAttribute('data-id', note.id);
    
    card.innerHTML = `
      <textarea 
        placeholder="Type your task here..."
        rows="4"
      >${note.content}</textarea>
      <div class="note-actions">
        <button class="btn-icon btn-delete" title="Delete task">Delete</button>
      </div>
    `;

    const textarea = card.querySelector('textarea');
    const deleteBtn = card.querySelector('.btn-delete');

    textarea.addEventListener('input', (e) => {
      this.updateNote(note.id, e.target.value);
    });

    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = e.target.selectionStart;
        const end = e.target.selectionEnd;
        e.target.value = e.target.value.substring(0, start) + '  ' + e.target.value.substring(end);
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }
    });

    deleteBtn.addEventListener('click', () => {
      if (confirm('Delete this task?')) {
        this.deleteNote(note.id);
      }
    });

    return card;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new NotesManager();
});
