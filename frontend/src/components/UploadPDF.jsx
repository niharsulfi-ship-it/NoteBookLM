import React, { useRef, useState } from 'react';
import axios from 'axios';

export default function UploadPDF({ onUploaded }) {
  const fileRef = useRef();
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState(null);

  const upload = async () => {
    const file = fileRef.current.files[0];
    if (!file) return alert('Select a PDF file first');
    const fd = new FormData();
    fd.append('pdf', file);
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5178/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setInfo(res.data);
      onUploaded(res.data.id, res.data.filename);
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div style={{display:'flex',gap:8}}>
        <input ref={fileRef} type="file" accept="application/pdf" />
        <button className="btn" onClick={upload} disabled={loading}>{loading? 'Uploading...':'Upload'}</button>
      </div>
      {info && <div style={{marginTop:8}} className="small">Uploaded: {info.filename} · Chunks: {info.chunksCount}</div>}
    </div>
  );
}