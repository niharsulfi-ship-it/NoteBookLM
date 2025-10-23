import React, { forwardRef, useEffect, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const PDFViewer = forwardRef(({ docId, filename }, ref) => {
  const [fileUrl, setFileUrl] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!docId) return;
    setFileUrl(`http://localhost:5178/file/${docId}`);
  }, [docId]);

  React.useImperativeHandle(ref, () => ({
    jumpToPage(p) { setPage(p); }
  }));

  return (
    <div>
      {fileUrl ? (
        <div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
            <div className="small">{filename}</div>
            <div className="controls">
              <button className="btn" onClick={()=>setPage(p=>Math.max(1,p-1))}>Prev</button>
              <div style={{width:8}}/>
              <button className="btn" onClick={()=>setPage(p=>p+1)}>Next</button>
            </div>
          </div>
          <div style={{background:'#071425',padding:12,borderRadius:8}}>
            <Document file={fileUrl} onLoadSuccess={({ numPages }) => setNumPages(numPages)}>
              <Page pageNumber={page} width={700} />
            </Document>
            <div className="small" style={{marginTop:8}}>Page {page}{numPages ? ` of ${numPages}` : ''}</div>
          </div>
        </div>
      ) : <div className="small">No document loaded</div>}
    </div>
  )
});

export default PDFViewer;