"use client";

import { useEffect, useState } from "react";
import type { Advocate } from "../types/advocate";

export default function Home() {
  const [advocates, setAdvocates] = useState<Advocate[]>([]);
  const [filteredAdvocates, setFilteredAdvocates] = useState<Advocate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchAdvocates = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch("/api/advocates");
        
        if (!response.ok) {
          throw new Error("Failed to fetch advocates");
        }
        
        const jsonResponse = await response.json();
        const data = jsonResponse.data || [];
        setAdvocates(data);
        setFilteredAdvocates(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        setAdvocates([]);
        setFilteredAdvocates([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAdvocates();
  }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const searchTerm = e.target.value;
    setSearchTerm(searchTerm);

    if (!searchTerm.trim()) {
      setFilteredAdvocates(advocates);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = advocates.filter((advocate: Advocate) => {
      if (!advocate) return false;
      
      return (
        advocate.firstName?.toLowerCase().includes(searchLower) ||
        advocate.lastName?.toLowerCase().includes(searchLower) ||
        advocate.city?.toLowerCase().includes(searchLower) ||
        advocate.degree?.toLowerCase().includes(searchLower) ||
        advocate.yearsOfExperience?.toString().includes(searchLower) ||
        advocate.phoneNumber?.toString().includes(searchLower) ||
        (Array.isArray(advocate.specialties) &&
          advocate.specialties.some((s) =>
            s?.toLowerCase().includes(searchLower)
          ))
      );
    });

    setFilteredAdvocates(filtered);
  };

  const onClick = (): void => {
    setSearchTerm("");
    setFilteredAdvocates(advocates);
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
      </div>
      <br />
      <br />
      {loading && <p>Loading advocates...</p>}
      {error && (
        <div style={{ color: "red" }}>
          <p>Error: {error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      )}
      {!loading && !error && filteredAdvocates.length === 0 && (
        <p>No advocates found.</p>
      )}
      {!loading && !error && filteredAdvocates.length > 0 && (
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
            {filteredAdvocates.map((advocate, index) => {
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
      )}
    </main>
  );
}
