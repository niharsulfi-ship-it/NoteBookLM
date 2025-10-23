import React, { useState, useRef } from 'react';
import axios from 'axios';
import UploadPDF from './components/UploadPDF';
import PDFViewer from './components/PDFViewer';
import ChatInterface from './components/ChatInterface';

export default function App(){
  const [docId, setDocId] = useState(null);
  const [filename, setFilename] = useState(null);
  const [uploaded, setUploaded] = useState(false);
  const viewerRef = useRef();

  return (
    <div className="app">
      <div className="panel left">
        <div className="topbar">
          <div className="logo">NotebookLM — Demo</div>
        </div>
        <UploadPDF onUploaded={(id, name)=>{ setDocId(id); setFilename(name); setUploaded(true); }} />
        <div className="pdfViewer" style={{marginTop:12}}>
          { uploaded ? <PDFViewer ref={viewerRef} docId={docId} filename={filename} /> : <div className="uploadBox"><p className="small">Upload a PDF to begin. This demo uses local fake AI responses and an in-memory vector store.</p></div> }
        </div>
      </div>

      <div className="panel right">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div>
            <div style={{fontWeight:700}}>Chat with your document</div>
            <div className="small">Ask questions and click citation buttons to jump to pages</div>
          </div>
          <div className="small">Local demo</div>
        </div>

        <div style={{height:12}} />

        <ChatInterface docId={docId} viewerRef={viewerRef} />
      </div>
    </div>
  )
}