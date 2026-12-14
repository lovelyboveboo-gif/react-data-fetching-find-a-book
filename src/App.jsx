import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const SEARCH_URL = "https://openlibrary.org/search.json";
const DEBOUNCE_DELAY = 300; // milliseconds

function App() {
  const [searchText, setSearchText] = useState("");
  const [books, setBooks] = useState([]);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const query = searchText.trim();
    setIsError(false);

    if (!query) {
      setBooks([]);
      return;
    }

    const controller = new AbortController();

    // Debouncing: wait until the user stops typing before sending a request
    const timeoutId = setTimeout(async () => {
      try {
        const response = await axios.get(SEARCH_URL, {
          params: { q: query, limit: 10, fields: "key,title" },
          signal: controller.signal,
        });
        setBooks(response.data.docs);
      } catch (error) {
        // A cancelled request is not a real error
        if (axios.isCancel(error)) return;
        setBooks([]);
        setIsError(true);
      }
    }, DEBOUNCE_DELAY);

    // Runs when searchText changes again: cancel the pending timer and
    // any in-flight request, so old results never replace newer ones
    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchText]);

  return (
    <div className="App">
      <h1>Find a Book</h1>
      <input
        type="text"
        aria-label="Search for a book"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />
      {isError && <p>Something went wrong. Please try again.</p>}
      <ul>
        {books.map((book) => (
          <li key={book.key}>{book.title}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;
