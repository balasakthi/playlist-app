"use client";

import { useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");

  const handleUpdate = async () => {
    setStatus("Generating playlist...");
    try {
      const response = await fetch("/api/generate-m3u8", { method: "POST" });
      const data = await response.json();
      if (response.ok) {
        setStatus("Playlist updated successfully!");
        setDownloadUrl("/api/download-m3u8");
      } else {
        setStatus(`Error: ${data.error}`);
      }
    } catch (error) {
      setStatus(`Error: ${error}`);
    }
  };

  return (
    <div className="container">
      <main className="main">
        <h1 className="title">M3U8 Playlist Generator</h1>
        <p className="description">
          Click below to update and download the playlist.
        </p>
        <div className="buttonContainer">
          <button className="button" onClick={handleUpdate}>
            Update Playlist
          </button>
          {downloadUrl && (
            <a href={downloadUrl} download="streams.m3u8" className="button">
              Download Playlist
            </a>
          )}
        </div>
        <p className="status">{status}</p>
      </main>
    </div>
  );
}
