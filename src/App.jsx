import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [query, setQuery] = useState("react js");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query.trim()) {
      setBooks([]);
      setError("");
      return;
    }

    const controller = new AbortController();

    const fetchBooks = async () => {
      setLoading(true);
      setError("");
      try {
        // หากต้องการใช้ Google Books ให้เปลี่ยน URL บรรทัดล่างนี้กลับเป็น:
        // `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}`
        const response = await axios.get(
          `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );

        // สำหรับ Open Library ใช้ response.data.docs (ถ้า Google Books ใช้ response.data.items)
        const results = response.data.docs ? response.data.docs.slice(0, 10) : [];
        setBooks(results);
      } catch (err) {
        if (!axios.isCancel(err)) {
          console.error("Failed to fetch books:", err);
          setError("ไม่สามารถดึงข้อมูลได้: " + err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(fetchBooks, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="App" style={{ padding: "10px", textAlign: "left" }}>
      <h1>Find a Book</h1>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for a book..."
      />

      {loading && <p>กำลังค้นหา...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <ul>
        {books.map((book) => (
          // สำหรับ Open Library ใช้ book.key และ book.title
          // (ถ้า Google Books ใช้ book.id และ book.volumeInfo.title)
          <li key={book.key}>{book.title}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;