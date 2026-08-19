exports.id=606,exports.ids=[606],exports.modules={4898:(e,t,a)=>{Promise.resolve().then(a.t.bind(a,2994,23)),Promise.resolve().then(a.t.bind(a,6114,23)),Promise.resolve().then(a.t.bind(a,9727,23)),Promise.resolve().then(a.t.bind(a,9671,23)),Promise.resolve().then(a.t.bind(a,1868,23)),Promise.resolve().then(a.t.bind(a,4759,23))},1641:(e,t,a)=>{Promise.resolve().then(a.bind(a,8998))},8998:(e,t,a)=>{"use strict";a.d(t,{AppProvider:()=>o,q:()=>d});var n=a(326),s=a(7577),r=a(4480);let i=(0,s.createContext)(void 0),o=({children:e})=>{let[t,a]=(0,s.useState)("dark"),[o,d]=(0,s.useState)("chat"),[c,l]=(0,s.useState)(r.gd),[p,u]=(0,s.useState)(r.gd.files[0]),[m,h]=(0,s.useState)(null),[g,y]=(0,s.useState)([{id:"m1",sender:"assistant",text:`Welcome to **AI Code Assistant**! 🚀

I have parsed and indexed your codebase **"${r.gd.name}"** containing **${r.gd.stats.totalFiles} files** and **${r.gd.stats.totalLines} lines of code**.

You can ask me questions about authentication, API routes, security vulnerabilities, generate documentation, or create unit tests!`,timestamp:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),citations:[{filePath:"backend/app/main.py",startLine:1,endLine:48,snippet:"FastAPI core application entry point"},{filePath:"backend/app/auth.py",startLine:1,endLine:62,snippet:"JWT token generation & Bearer verification"}]}]),[_,f]=(0,s.useState)({id:"u1",name:"Alex Rivera",email:"alex@dev.io",avatarUrl:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",role:"Tech Lead"}),[k,v]=(0,s.useState)(!1),[b,S]=(0,s.useState)(!1),[C,x]=(0,s.useState)(!1);return(0,s.useEffect)(()=>{let e=e=>{(e.metaKey||e.ctrlKey)&&"k"===e.key&&(e.preventDefault(),S(e=>!e))};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[]),n.jsx(i.Provider,{value:{theme:t,toggleTheme:()=>{a(e=>"dark"===e?"light":"dark")},activeTab:o,setActiveTab:d,currentProject:c,setCurrentProject:l,selectedFile:p,setSelectedFile:u,chatMessages:g,addChatMessage:e=>{let t={...e,id:"msg_"+Date.now(),timestamp:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})};y(e=>[...e,t])},clearChat:()=>{y([])},user:_,setUser:f,isAuthModalOpen:k,setIsAuthModalOpen:v,isSearchModalOpen:b,setIsSearchModalOpen:S,isSettingsModalOpen:C,setIsSettingsModalOpen:x,jumpToCitation:(e,t)=>{let a=c.files.find(t=>t.path===e||t.name===e);a&&u(a),h({filePath:e,line:t}),d("code")},activeLineHighlight:m},children:n.jsx("div",{className:"dark"===t?"dark":"",children:e})})},d=()=>{let e=(0,s.useContext)(i);if(!e)throw Error("useApp must be used within an AppProvider");return e}},4480:(e,t,a)=>{"use strict";a.d(t,{_b:()=>s,gd:()=>n,qk:()=>r});let n={id:"proj_ai_assistant_demo",name:"AI Code Assistant SaaS",description:"Full-stack AI Software Engineering Workspace featuring FastAPI RAG backend and Next.js frontend.",uploadDate:"2026-08-11",files:[{id:"f1",name:"main.py",path:"backend/app/main.py",language:"python",sizeBytes:1840,lineCount:48,content:`from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from app.auth import get_current_user, create_jwt_token
from app.rag import query_codebase_rag
from pydantic import BaseModel

app = FastAPI(
    title="AI Code Assistant Core API",
    description="Engineered for full codebase understanding and RAG operations",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    prompt: str
    project_id: str
    top_k: int = 5

@app.get("/health")
def health_check():
    return {"status": "online", "rag_engine": "ChromaDB + SentenceTransformers"}

@app.post("/api/v1/chat")
async def chat_endpoint(request: QueryRequest, user: dict = Depends(get_current_user)):
    """
    RAG-augmented prompt query processor.
    Retrieves vector chunks and constructs context-aware LLM prompts.
    """
    if not request.prompt.strip():
        raise HTTPException(status_code=400, detail="Query prompt cannot be empty")
    
    rag_response = await query_codebase_rag(
        project_id=request.project_id,
        query=request.prompt,
        top_k=request.top_k
    )
    return {
        "user_id": user["id"],
        "answer": rag_response["answer"],
        "citations": rag_response["citations"]
    }
`},{id:"f2",name:"auth.py",path:"backend/app/auth.py",language:"python",sizeBytes:2420,lineCount:62,content:`import jwt
import datetime
from fastapi import HTTPException, Security, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

SECRET_KEY = "SUPER_SECRET_KEY_CHANGE_IN_PRODUCTION"
ALGORITHM = "HS256"
security = HTTPBearer()

def create_jwt_token(user_id: str, email: str) -> str:
    """
    Generates a signed JWT payload with a 24-hour expiration token.
    """
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24),
        "iat": datetime.datetime.utcnow()
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token

def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)):
    """
    Verifies Bearer token and returns authenticated user context.
    """
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return {"id": payload["sub"], "email": payload["email"]}
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="JWT token has expired"
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid JWT credentials"
        )
`},{id:"f3",name:"rag.py",path:"backend/app/rag.py",language:"python",sizeBytes:3100,lineCount:75,content:`import os
from typing import List, Dict, Any
from sentence_transformers import SentenceTransformer
import chromadb

# Initialize local embedding model and persistent vector client
embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
chroma_client = chromadb.Client()

async def query_codebase_rag(project_id: str, query: str, top_k: int = 5) -> Dict[str, Any]:
    """
    Embeds natural language user query and retrieves top K relevant code chunks.
    """
    collection = chroma_client.get_or_create_collection(name=f"proj_{project_id}")
    query_vector = embedding_model.encode(query).tolist()
    
    results = collection.query(
        query_embeddings=[query_vector],
        n_results=top_k
    )
    
    citations = []
    retrieved_chunks = []
    
    if results and "documents" in results:
        for idx, doc in enumerate(results["documents"][0]):
            meta = results["metadatas"][0][idx]
            retrieved_chunks.append(doc)
            citations.append({
                "filePath": meta.get("file_path", "unknown"),
                "startLine": meta.get("start_line", 1),
                "endLine": meta.get("end_line", 10),
                "snippet": doc[:120] + "..."
            })
            
    # Mock LLM Synthesis step
    formatted_answer = f"Based on the index in '{project_id}', the codebase implements your request with {len(citations)} relevant citations."
    
    return {
        "answer": formatted_answer,
        "citations": citations,
        "raw_chunks": retrieved_chunks
    }
`},{id:"f4",name:"useAuth.ts",path:"frontend/src/hooks/useAuth.ts",language:"typescript",sizeBytes:1540,lineCount:42,content:`import { useState, useEffect } from 'react';

export interface UserSession {
  token: string;
  email: string;
  id: string;
}

export function useAuth() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('jwt_auth_token');
    if (savedToken) {
      setSession({
        token: savedToken,
        email: 'dev@company.com',
        id: 'usr_8921'
      });
    }
    setLoading(false);
  }, []);

  const login = (token: string, email: string) => {
    localStorage.setItem('jwt_auth_token', token);
    setSession({ token, email, id: 'usr_' + Math.floor(Math.random() * 1000) });
  };

  const logout = () => {
    localStorage.removeItem('jwt_auth_token');
    setSession(null);
  };

  return { session, loading, login, logout };
}
`},{id:"f5",name:"ChatComponent.tsx",path:"frontend/src/components/ChatComponent.tsx",language:"typescript",sizeBytes:2850,lineCount:68,content:`import React, { useState } from 'react';
import { Send, Bot, User, Code } from 'lucide-react';

export const ChatComponent: React.FC = () => {
  const [messages, setMessages] = useState<Array<{ id: string; text: string; sender: 'user' | 'ai' }>>([
    { id: '1', text: 'Hello! I am your AI Code Assistant. Ask me anything about your project.', sender: 'ai' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now().toString(), text: input, sender: 'user' as const };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white rounded-xl p-4">
      <div className="flex-1 overflow-y-auto space-y-4">
        {messages.map((m) => (
          <div key={m.id} className={\`flex items-start gap-3 \${m.sender === 'user' ? 'justify-end' : ''}\`}>
            {m.sender === 'ai' && <Bot className="text-purple-400 w-6 h-6 mt-1" />}
            <div className={\`p-3 rounded-lg text-sm max-w-md \${m.sender === 'user' ? 'bg-blue-600' : 'bg-slate-800 border border-slate-700'}\`}>
              {m.text}
            </div>
            {m.sender === 'user' && <User className="text-blue-400 w-6 h-6 mt-1" />}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about the project..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-purple-500"
        />
        <button onClick={handleSend} className="bg-purple-600 hover:bg-purple-500 text-white p-2 rounded-lg transition">
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
`}],tree:[{id:"t_backend",name:"backend",path:"backend",type:"folder",children:[{id:"t_app",name:"app",path:"backend/app",type:"folder",children:[{id:"f1",name:"main.py",path:"backend/app/main.py",type:"file",language:"python",lineCount:48,sizeBytes:1840},{id:"f2",name:"auth.py",path:"backend/app/auth.py",type:"file",language:"python",lineCount:62,sizeBytes:2420},{id:"f3",name:"rag.py",path:"backend/app/rag.py",type:"file",language:"python",lineCount:75,sizeBytes:3100}]}]},{id:"t_frontend",name:"frontend",path:"frontend",type:"folder",children:[{id:"t_src",name:"src",path:"frontend/src",type:"folder",children:[{id:"t_hooks",name:"hooks",path:"frontend/src/hooks",type:"folder",children:[{id:"f4",name:"useAuth.ts",path:"frontend/src/hooks/useAuth.ts",type:"file",language:"typescript",lineCount:42,sizeBytes:1540}]},{id:"t_components",name:"components",path:"frontend/src/components",type:"folder",children:[{id:"f5",name:"ChatComponent.tsx",path:"frontend/src/components/ChatComponent.tsx",type:"file",language:"typescript",lineCount:68,sizeBytes:2850}]}]}]}],chunks:[{id:"chk_1",filePath:"backend/app/auth.py",startLine:7,endLine:20,content:`SECRET_KEY = "SUPER_SECRET_KEY_CHANGE_IN_PRODUCTION"
ALGORITHM = "HS256"

def create_jwt_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)`},{id:"chk_2",filePath:"backend/app/main.py",startLine:31,endLine:45,content:`@app.post("/api/v1/chat")
async def chat_endpoint(request: QueryRequest, user: dict = Depends(get_current_user)):
    rag_response = await query_codebase_rag(
        project_id=request.project_id,
        query=request.prompt
    )
    return rag_response`},{id:"chk_3",filePath:"frontend/src/hooks/useAuth.ts",startLine:12,endLine:25,content:`useEffect(() => {
  const savedToken = localStorage.getItem('jwt_auth_token');
  if (savedToken) {
    setSession({ token: savedToken, email: 'dev@company.com', id: 'usr_8921' });
  }
  setLoading(false);
}, []);`}],stats:{totalFiles:5,totalLines:295,totalChunks:14,languages:{python:60,typescript:40},frameworks:["FastAPI","React","ChromaDB","JWT"],healthScore:92}},s=[{id:"bug_1",filePath:"backend/app/auth.py",line:7,severity:"critical",category:"Security",title:"Hardcoded JWT Secret Key Detected",description:'The secret key "SUPER_SECRET_KEY_CHANGE_IN_PRODUCTION" is hardcoded in the source file, exposing tokens to potential forgery.',suggestedFix:'SECRET_KEY = os.getenv("JWT_SECRET_KEY", "fallback_production_secret_key")'},{id:"bug_2",filePath:"backend/app/main.py",line:16,severity:"warning",category:"Security",title:"Wildcard CORS Origin Allowed (*)",description:'CORS policy enables allow_origins=["*"], which can leak REST API endpoints to unauthorized third-party domains.',suggestedFix:'allow_origins=["https://app.yourdomain.com", "http://localhost:3000"]'},{id:"bug_3",filePath:"frontend/src/components/ChatComponent.tsx",line:15,severity:"info",category:"Performance",title:"Date.now() used as React Key",description:"Generating message keys via Date.now() may cause re-render collisions when multiple messages arrive quickly.",suggestedFix:"Use crypto.randomUUID() or incremental counter IDs for React list keys."}],r={overallScore:89,summary:"The codebase exhibits clean modular architecture with clear separation between FastAPI endpoints and Next.js frontend components. Hardcoded secrets and wildcard CORS policy should be resolved prior to production deployment.",metrics:[{category:"Architecture & Modularity",score:94,status:"excellent",details:"Clear layer separation, Pydantic schemas, and structured hooks."},{category:"Security & Auth",score:76,status:"warning",details:"Hardcoded secret key in auth.py and open CORS middleware."},{category:"Performance & RAG Retrieval",score:92,status:"excellent",details:"Vector chunking and Sentence Transformers embeddings configured properly."},{category:"Code Quality & Maintainability",score:90,status:"good",details:"Strong typing in TypeScript and clean Python docstrings."}],keyIssues:s,recommendations:["Migrate JWT secret keys to environment variables (.env)","Restrict CORS origins in FastAPI main.py to trusted frontend domains","Add automated unit testing suite for authentication and token validation","Implement rate-limiting middleware for /api/v1/chat endpoint"]}},7765:(e,t,a)=>{"use strict";a.r(t),a.d(t,{default:()=>o,metadata:()=>i});var n=a(9510);a(5023);var s=a(8570);let r=(0,s.createProxy)(String.raw`C:\Users\91934\OneDrive\Desktop\AI Code Assistant\src\context\AppContext.tsx#AppProvider`);(0,s.createProxy)(String.raw`C:\Users\91934\OneDrive\Desktop\AI Code Assistant\src\context\AppContext.tsx#useApp`);let i={title:"AI Code Assistant - Understand. Debug. Build.",description:"Enterprise AI Software Engineering Assistant inspired by Cursor AI and GitHub Copilot Chat."};function o({children:e}){return n.jsx("html",{lang:"en",className:"dark",children:n.jsx("body",{className:"bg-[#0B0F19] text-slate-100 antialiased min-h-screen",children:n.jsx(r,{children:e})})})}},5023:()=>{}};