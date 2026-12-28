const GENRES = ['Fiction', 'Non-Fiction', 'Biography', 'Fantasy', 'History', 'Science', 'Technology', 'Other'];
const myLibrary = [
  new Book('Steve Jobs', 'Walter Isaacson', 310, true, 'Biography', 5),
  new Book('HTML5 Programming', 'Peter Lubbers, Brian Albers, and Frank Salim', 1120, false, 'Technology', 3)
];

// the constructor
function Book(title, author, pages, read, genre, rating) {
  this.id = crypto.randomUUID();
  this.title = title;
  this.author = author;
  this.pages = pages;
  this.read = read;
  this.genre = genre;
  this.rating = rating;
}

function addBookToLibrary(title, author, pages, read, genre, rating) {
  const newBook = new Book(title, author, pages, read, genre, rating);
  myLibrary.push(newBook);
}

function findBook(id) {
  return myLibrary.find((book) => book.id === id);
}

function updateBook(id, changes) {
  Object.assign(findBook(id), changes);
}

function removeBookFromLibrary(id) {
  const index = myLibrary.findIndex((book) => book.id === id);
  if (index !== -1) {
      myLibrary.splice(index, 1);
  }
}

function filterBooks(search, genre, minRating) {
  const text = search.trim().toLowerCase();

  return myLibrary.filter((book) => book.title.toLowerCase().includes(text) &&
      (genre === 'all' || book.genre === genre) && book.rating >= minRating
  );
}

function displayLibrary() {
  console.log(myLibrary);
  const libraryContainer = document.querySelector('.books');
  libraryContainer.innerHTML = '';

  myLibrary.forEach((book) => {
    const bookDiv = document.createElement('div');
    bookDiv.classList.add('book');
    bookDiv.setAttribute('book-id', book.id);
    bookDiv.innerHTML = `
      <div class="book__text">
          <h2></h2>
          <p class="book__details"></p>
          <p class="book__meta"></p>
      </div>

      <div class="book__links">
          <button type="button" class="book-action" data-action="edit" title="Edit book" aria-label="Edit book">
              <svg class="book-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z"/>
              </svg>
          </button>
          <button type="button" class="book-action" data-action="remove" title="Remove book" aria-label="Remove book">
              <img class="book-icon" src="./static/book-remove.svg" alt="">
          </button>
      </div>
    `;

    bookDiv.querySelector('h2').textContent = book.title;
    bookDiv.querySelector('.book__details').textContent = `By ${book.author}, ${book.pages} Pages, ${book.read ? 'Read!' : 'Not Read!'}`;
    bookDiv.querySelector('.book__meta').textContent = `${book.genre} · ${book.rating} stars`;
    libraryContainer.appendChild(bookDiv);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  displayLibrary();
  const dialog = document.querySelector('dialog');
  const showBtn = document.getElementsByClassName('add_book')[0];
  const closeBtn = document.getElementById('cancel-btn');
  
  showBtn.addEventListener('click', () => {
      dialog.showModal();
  });
  
  closeBtn.addEventListener('click', () => {
      dialog.close();
  });
  
  const form = document.getElementById('book-form');
  form.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = form.elements['title'].value;
      const author = form.elements['author'].value;
      const pages = form.elements['pages'].value;
      const read = form.elements['read-status'].value === 'read';
      addBookToLibrary(title, author, pages, read);
      displayLibrary();
      form.reset();
  });
});