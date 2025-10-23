import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

export default function ChatInterface({ docId, viewerRef }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesRef = useRef();

  useEffect(()=> { if(messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight; }, [messages]);

  const send = async () => {
    if (!input.trim()) return;
    if (!docId) return alert('Upload a document first');
    const userMsg = { role: 'user', text: input };
    setMessages(m => [...m, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5178/ask', { id: docId, query: input });
      const aiMsg = { role: 'ai', text: res.data.answer, citations: res.data.citations || [] };
      setMessages(m => [...m, aiMsg]);
    } catch (err) {
      console.error(err);
      const aiMsg = { role: 'ai', text: 'Error: failed to get answer (backend down?)', citations: [] };
      setMessages(m => [...m, aiMsg]);
    } finally { setLoading(false); }
  };

  const clickCitation = (page) => {
    if (viewerRef && viewerRef.current && viewerRef.current.jumpToPage) {
      viewerRef.current.jumpToPage(page);
    } else {
      alert('PDF viewer not available');
    }
  };

  return (
    <div className="chatWindow">
      <div className="messages" ref={messagesRef}>
        {messages.map((m, i) => (
          <div key={i} className={m.role==='user' ? 'msg user' : 'msg ai'}>
            <div dangerouslySetInnerHTML={{__html: m.text.replace(/\n/g,'<br/>')}} />
            {m.citations && m.citations.length>0 && (
              <div style={{marginTop:8}}>
                {m.citations.map((p, idx) => (
                  <button key={idx} className="citationBtn" onClick={()=>clickCitation(p)}>Page {p}</button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="inputRow">
        <textarea value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about the document..." />
        <button className="btn" onClick={send} disabled={loading}>{loading? 'Thinking...':'Send'}</button>
      </div>
    </div>
  );
}