import { useEffect, useState } from "react";
import {
  BookOpen, Bookmark, ChevronDown, CirclePlus, Clock3, Library, Search, SlidersHorizontal,
  Sparkles, X, MoreHorizontal, Pencil, Trash2, Check,
} from "lucide-react";

const genres = ["All books", "Fiction", "Non-fiction", "Fantasy", "Mystery", "Classics", "Science"];
const coverColors = ["cover-sage", "cover-coral", "cover-blue", "cover-plum", "cover-ochre", "cover-mint"];
const blankBook = { title: "", author: "", genre: "Fiction", year: "", isbn: "", status: "available" };
const statusNames = { available: "On the shelf", reading: "Currently reading", borrowed: "On loan" };

async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || "Could not complete the request.");
  }
  return response.status === 204 ? null : response.json();
}

function BookForm({ book, onClose, onSave }) {
  const [form, setForm] = useState(book || blankBook);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({ ...form, year: form.year ? Number(form.year) : null });
      onClose();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{book ? "MAKE AN EDIT" : "GROW YOUR COLLECTION"}</span>
            <h2 id="modal-title">{book ? "Edit this book" : "Add a new book"}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        <form className="book-form" onSubmit={submit}>
          <label>Book title<input name="title" value={form.title} onChange={update} placeholder="e.g. The Midnight Library" required maxLength={120} autoFocus /></label>
          <label>Author<input name="author" value={form.author} onChange={update} placeholder="e.g. Matt Haig" required maxLength={100} /></label>
          <div className="form-row">
            <label>Genre<select name="genre" value={form.genre} onChange={update}>{genres.slice(1).map((genre) => <option key={genre}>{genre}</option>)}</select></label>
            <label>Year published<input name="year" type="number" min="0" max="9999" value={form.year} onChange={update} placeholder="2024" /></label>
          </div>
          <label>ISBN <span className="optional">(optional)</span><input name="isbn" value={form.isbn} onChange={update} placeholder="978-..." maxLength={20} /></label>
          <label>Reading status<select name="status" value={form.status} onChange={update}><option value="available">On the shelf</option><option value="reading">Currently reading</option><option value="borrowed">On loan</option></select></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-dark" disabled={saving}>{saving ? "Saving..." : book ? "Save changes" : "Add to my library"}</button></div>
        </form>
      </section>
    </div>
  );
}

function BookCard({ book, index, onEdit, onDelete, onStatus }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <article className="book-card">
      <div className={`book-cover ${coverColors[index % coverColors.length]}`}>
        <div className="cover-topline"><span>THE READING ROOM</span><span>{String(index + 1).padStart(2, "0")}</span></div>
        <div className="cover-art"><span className="art-ring" /><span className="art-dot" /><span className="art-line" /></div>
        <div className="cover-title">{book.title}</div>
        <div className="cover-author">{book.author}</div>
        <div className="cover-bottom"><span>{book.genre}</span><span>{book.year || "—"}</span></div>
      </div>
      <div className="card-details">
        <div className="card-copy"><h3 title={book.title}>{book.title}</h3><p>{book.author}</p></div>
        <div className="card-actions">
          <span className={`status-dot status-${book.status}`} title={statusNames[book.status]} />
          <div className="menu-wrap">
            <button className="icon-button small" aria-label={`Actions for ${book.title}`} onClick={() => setMenuOpen(!menuOpen)}><MoreHorizontal size={19} /></button>
            {menuOpen && <div className="dropdown-menu">
              <button onClick={() => { onEdit(book); setMenuOpen(false); }}><Pencil size={14} /> Edit details</button>
              <button onClick={() => { onStatus(book); setMenuOpen(false); }}><Check size={14} /> Change status</button>
              <button className="danger-action" onClick={() => { onDelete(book); setMenuOpen(false); }}><Trash2 size={14} /> Remove book</button>
            </div>}
          </div>
        </div>
      </div>
      <div className="card-meta"><span>{book.genre}</span><span>{book.year || "Year unknown"}</span></div>
    </article>
  );
}

function AddBookPage({ onCancel, onSave }) {
  const [form, setForm] = useState(blankBook);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({ ...form, year: form.year ? Number(form.year) : null });
    } catch (saveError) {
      setError(saveError.message);
      setSaving(false);
    }
  }

  return (
    <main className="main-content add-page">
      <header className="topbar">
        <button className="breadcrumb breadcrumb-button" onClick={onCancel}>MY SPACE <span>/</span> <strong>ADD A BOOK</strong></button>
        <div className="topbar-right"><span className="today-label"><Clock3 size={15} /> A good day to read</span><span className="avatar">R</span></div>
      </header>
      <section className="add-page-heading">
        <div><span className="eyebrow">GROW YOUR COLLECTION</span><h1>Add a new book<span className="heading-period">.</span></h1><p className="welcome-copy">Give the next great read a place on your shelf.</p></div>
      </section>
      <div className="add-layout">
        <form className="add-form" onSubmit={save}>
          <div className="form-section">
            <div className="form-section-heading"><span>01</span><div><h2>Book details</h2><p>The essentials readers will see in your library.</p></div></div>
            <div className="add-form-grid">
              <label className="field-full">Book title *<input name="title" value={form.title} onChange={update} placeholder="e.g. The Midnight Library" required maxLength={120} autoFocus /></label>
              <label>Author *<input name="author" value={form.author} onChange={update} placeholder="e.g. Matt Haig" required maxLength={100} /></label>
              <label>Genre *<select name="genre" value={form.genre} onChange={update}>{genres.slice(1).map((genre) => <option key={genre}>{genre}</option>)}</select></label>
              <label>Year published<input name="year" type="number" min="0" max="9999" value={form.year} onChange={update} placeholder="2024" /></label>
              <label>ISBN <span className="optional">(optional)</span><input name="isbn" value={form.isbn} onChange={update} placeholder="978-978-..." maxLength={20} /></label>
            </div>
          </div>
          <div className="form-section">
            <div className="form-section-heading"><span>02</span><div><h2>Reading status</h2><p>Choose where this book is in its journey.</p></div></div>
            <div className="status-options" role="radiogroup" aria-label="Reading status">
              {[
                ["available", "On the shelf", "Ready when you are"],
                ["reading", "Currently reading", "Open on your nightstand"],
                ["borrowed", "On loan", "Out in the world"],
              ].map(([value, label, description]) => (
                <label className={`status-option ${form.status === value ? "active" : ""}`} key={value}>
                  <input type="radio" name="status" value={value} checked={form.status === value} onChange={update} />
                  <span className={`status-option-dot status-${value}`} />
                  <span><strong>{label}</strong><small>{description}</small></span>
                  <Check className="status-check" size={15} />
                </label>
              ))}
            </div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="add-form-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancel</button><button className="button button-dark" disabled={saving}>{saving ? "Adding book..." : "Add to my library"}</button></div>
        </form>
        <aside className="book-preview" aria-label="Book cover preview">
          <span className="eyebrow">COVER PREVIEW</span>
          <div className="preview-cover">
            <div className="cover-topline"><span>THE READING ROOM</span><span>NEW</span></div>
            <div className="cover-art"><span className="art-ring" /><span className="art-dot" /><span className="art-line" /></div>
            <div className="cover-title">{form.title || "Your next great read"}</div>
            <div className="cover-author">{form.author || "Author name"}</div>
            <div className="cover-bottom"><span>{form.genre}</span><span>{form.year || "—"}</span></div>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function App() {
  const [books, setBooks] = useState([]);
  const [counts, setCounts] = useState({ total: 0, reading: 0, borrowed: 0 });
  const [view, setView] = useState(() => window.location.hash === "#/add" ? "add" : "library");
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All books");
  const [status, setStatus] = useState("");
  const [modalBook, setModalBook] = useState(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadSummary() {
    try {
      setCounts(await request("/api/books/summary"));
    } catch (summaryError) {
      setError(summaryError.message);
    }
  }

  async function loadBooks() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (genre !== "All books") params.set("genre", genre);
      if (status) params.set("status", status);
      setBooks(await request(`/api/books?${params}`));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadBooks, 250);
    return () => clearTimeout(timer);
  }, [search, genre, status]);

  useEffect(() => {
    loadSummary();
  }, []);

  useEffect(() => {
    function syncView() {
      setView(window.location.hash === "#/add" ? "add" : "library");
    }
    window.addEventListener("hashchange", syncView);
    return () => window.removeEventListener("hashchange", syncView);
  }, []);

  function openAddPage() {
    window.location.hash = "/add";
  }

  function closeAddPage() {
    window.location.hash = "";
  }

  async function saveBook(book) {
    if (modalBook?._id) {
      await request(`/api/books/${modalBook._id}`, { method: "PATCH", body: JSON.stringify(book) });
      setNotice("Book details updated.");
    } else {
      await request("/api/books", { method: "POST", body: JSON.stringify(book) });
      setNotice("A new book joined your library.");
      if (view === "add") closeAddPage();
    }
    await loadBooks();
    await loadSummary();
    window.setTimeout(() => setNotice(""), 3000);
  }

  async function removeBook(book) {
    if (!window.confirm(`Remove "${book.title}" from your library?`)) return;
    try {
      await request(`/api/books/${book._id}`, { method: "DELETE" });
      await loadBooks();
      await loadSummary();
      setNotice("Book removed from your library.");
      window.setTimeout(() => setNotice(""), 3000);
    } catch (removeError) {
      setError(removeError.message);
    }
  }

  async function cycleStatus(book) {
    const next = { available: "reading", reading: "borrowed", borrowed: "available" }[book.status];
    try {
      await request(`/api/books/${book._id}`, { method: "PATCH", body: JSON.stringify({ status: next }) });
      await loadBooks();
      await loadSummary();
      setNotice(`Marked as ${statusNames[next].toLowerCase()}.`);
      window.setTimeout(() => setNotice(""), 3000);
    } catch (statusError) {
      setError(statusError.message);
    }
  }

  const showingLabel = status ? statusNames[status] : genre === "All books" ? "your collection" : genre.toLowerCase();

  if (view === "add") {
    return <AddBookPage onCancel={closeAddPage} onSave={saveBook} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Reading Room home"><span className="brand-mark"><BookOpen size={20} strokeWidth={1.7} /></span><span>reading<span className="brand-light">room</span></span></a>
        <div className="side-label">YOUR SPACE</div>
        <button className={`nav-item ${!status ? "selected" : ""}`} onClick={() => setStatus("")}><Library size={18} /><span>My library</span><span className="nav-count">{counts.total}</span></button>
        <button className={`nav-item ${status === "reading" ? "selected" : ""}`} onClick={() => setStatus(status === "reading" ? "" : "reading")}><BookOpen size={18} /><span>Currently reading</span></button>
        <button className={`nav-item ${status === "borrowed" ? "selected" : ""}`} onClick={() => setStatus(status === "borrowed" ? "" : "borrowed")}><Bookmark size={18} /><span>On loan</span></button>
        <div className="side-divider" />
        <div className="side-label">A LITTLE INSPIRATION</div>
        <div className="reading-note"><span className="note-icon"><Sparkles size={16} /></span><p>“A room without books is like a body without a soul.”</p><span className="note-author">CICERO</span></div>
        <div className="sidebar-bottom"><span className="online-dot" /> Your personal reading nook</div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumb">MY SPACE <span>/</span> <strong>LIBRARY</strong></div><div className="topbar-right"><span className="today-label"><Clock3 size={15} /> A good day to read</span><span className="avatar">R</span></div></header>
        <section className="welcome-row">
          <div><span className="eyebrow">YOUR LITTLE CORNER OF THE WORLD</span><h1>My library<span className="heading-period">.</span></h1><p className="welcome-copy">Every book has a story. Keep yours close.</p></div>
          <button className="button button-dark add-button" onClick={openAddPage}><CirclePlus size={17} /> Add a book</button>
        </section>

        <section className="stats-row" aria-label="Library summary">
          <div className="stat-card"><span className="stat-icon stat-icon-green"><Library size={18} /></span><div><span className="stat-label">IN YOUR COLLECTION</span><strong>{counts.total}</strong><small>{counts.total === 1 ? "lovely read" : "lovely reads"}</small></div></div>
          <div className="stat-card"><span className="stat-icon stat-icon-peach"><BookOpen size={18} /></span><div><span className="stat-label">ON YOUR NIGHTSTAND</span><strong>{counts.reading}</strong><small>{counts.reading === 1 ? "currently reading" : "currently reading"}</small></div></div>
          <div className="stat-card"><span className="stat-icon stat-icon-blue"><Bookmark size={18} /></span><div><span className="stat-label">OUT EXPLORING</span><strong>{counts.borrowed}</strong><small>{counts.borrowed === 1 ? "on loan" : "on loan"}</small></div></div>
        </section>

        <section className="collection-section">
          <div className="collection-heading"><div><span className="eyebrow">A SHELF FULL OF POSSIBILITIES</span><h2>Books in {showingLabel}<span>.</span></h2></div><div className="collection-tools">
            <label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a book..." aria-label="Search books" />{search && <button aria-label="Clear search" onClick={() => setSearch("")}><X size={14} /></button>}</label>
            <button className={`filter-button ${status ? "filter-active" : ""}`} onClick={() => setStatus(status ? "" : "available")} aria-label="Toggle available books"><SlidersHorizontal size={16} /><span>Filter</span><ChevronDown size={14} /></button>
          </div></div>
          <div className="genre-list" aria-label="Filter by genre">{genres.map((item) => <button key={item} className={`genre-pill ${genre === item ? "active" : ""}`} onClick={() => setGenre(item)}>{item}</button>)}</div>

          {error && <div className="error-banner" role="alert">{error} <button onClick={loadBooks}>Try again</button></div>}
          {notice && <div className="notice-banner"><Check size={15} />{notice}</div>}
          {loading ? <div className="loading-state"><span className="spinner" />Finding your books...</div> : books.length ? <div className="book-grid">{books.map((book, index) => <BookCard key={book._id} book={book} index={index} onEdit={setModalBook} onDelete={removeBook} onStatus={cycleStatus} />)}</div> : (
            <div className="empty-state"><div className="empty-illustration"><BookOpen size={32} strokeWidth={1.25} /><span><Sparkles size={15} /></span></div><h3>{search || genre !== "All books" || status ? "No books found just yet" : "Your shelves are waiting"}</h3><p>{search || genre !== "All books" || status ? "Try another search or choose a different shelf." : "Start your collection with a book you love."}</p>{!search && genre === "All books" && <button className="button button-dark" onClick={openAddPage}><CirclePlus size={16} /> Add your first book</button>}</div>
          )}
        </section>
        <footer className="page-footer"><span>MADE FOR THE LOVE OF READING</span><span><span className="footer-spark">✳</span> One page at a time</span></footer>
      </main>
      {modalBook !== undefined && <BookForm key={modalBook?._id || "new"} book={modalBook} onClose={() => setModalBook(undefined)} onSave={saveBook} />}
    </div>
  );
}
