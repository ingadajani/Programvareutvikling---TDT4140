import { useState } from "react";
import styles from "./SearchBar.module.css";

const SearchBar = ({ onSearch }) => {
  const [query, setQuery] = useState("");

  const handleChange = (e) => {
    setQuery(e.target.value);
    if (onSearch) {
      onSearch(e.target.value);
    }
  };

  return (
    <div className={styles.searchBar}>
      <img src="https://img.icons8.com/ios/50/000000/search.png" alt="Search" className={styles.searchIcon} />
      <input
        type="text"
        placeholder="Search for friends..."
        value={query}
        onChange={handleChange}
        className={styles.searchInput}
      />
    </div>
  );
};

export default SearchBar;
