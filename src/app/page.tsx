"use client";

import { useEffect, useState, useCallback } from "react";
import type { Advocate, AdvocatesResponse } from "../types/advocate";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function Home() {
  const [advocates, setAdvocates] = useState<Advocate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const debouncedSearch = useDebounce(searchTerm, 300);
  const limit = 50;

  const fetchAdvocates = useCallback(
    async (search: string, currentPage: number) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          page: currentPage.toString(),
          limit: limit.toString(),
        });

        if (search.trim()) {
          params.append("search", search.trim());
        }

        const response = await fetch(`/api/advocates?${params.toString()}`);

        if (!response.ok) {
          throw new Error("Failed to fetch advocates");
        }

        const data: AdvocatesResponse = await response.json();
        setAdvocates(data.data || []);
        setTotal(data.total || 0);
        setTotalPages(Math.ceil((data.total || 0) / limit));
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        setAdvocates([]);
      } finally {
        setLoading(false);
      }
    },
    [limit]
  );

  useEffect(() => {
    fetchAdvocates(debouncedSearch, page);
  }, [debouncedSearch, page, fetchAdvocates]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const onClick = (): void => {
    setSearchTerm("");
    setPage(1);
  };

  const handlePageChange = (newPage: number): void => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main style={{ margin: "24px" }}>
      <h1>Solace Advocates</h1>
      <br />
      <br />
      <div>
        <p>Search</p>
        <p>
          Searching for: <span>{searchTerm}</span>
        </p>
        <input
          style={{ border: "1px solid black" }}
          onChange={onChange}
          value={searchTerm}
          placeholder="Search advocates..."
        />
        <button onClick={onClick}>Reset Search</button>
        {!loading && (
          <p>
            Showing {advocates.length} of {total} results
          </p>
        )}
      </div>
      <br />
      <br />
      {loading && <p>Loading advocates...</p>}
      {error && (
        <div style={{ color: "red" }}>
          <p>Error: {error}</p>
          <button onClick={() => fetchAdvocates(debouncedSearch, page)}>
            Retry
          </button>
        </div>
      )}
      {!loading && !error && advocates.length === 0 && (
        <p>No advocates found.</p>
      )}
      {!loading && !error && advocates.length > 0 && (
        <>
          <table>
            <thead>
              <tr>
                <th>First Name</th>
                <th>Last Name</th>
                <th>City</th>
                <th>Degree</th>
                <th>Specialties</th>
                <th>Years of Experience</th>
                <th>Phone Number</th>
              </tr>
            </thead>
            <tbody>
              {advocates.map((advocate, index) => {
                const key = advocate.id || `advocate-${index}`;
                return (
                  <tr key={key}>
                    <td>{advocate.firstName || ""}</td>
                    <td>{advocate.lastName || ""}</td>
                    <td>{advocate.city || ""}</td>
                    <td>{advocate.degree || ""}</td>
                    <td>
                      {Array.isArray(advocate.specialties)
                        ? advocate.specialties.map((s: string, idx: number) => (
                            <div key={idx}>{s}</div>
                          ))
                        : ""}
                    </td>
                    <td>{advocate.yearsOfExperience || 0}</td>
                    <td>{advocate.phoneNumber || ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {totalPages > 1 && (
            <div style={{ marginTop: "20px" }}>
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
              >
                Previous
              </button>
              <span style={{ margin: "0 10px" }}>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
