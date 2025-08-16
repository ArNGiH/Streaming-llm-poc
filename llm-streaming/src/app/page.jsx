'use client'
import { useState } from "react";

export default function Home() {
  const [message,setMessage]=useState("");
  const [response,setResponse]=useState("");
  const [loading,setLoading]=useState(false);
  const [streaming,setStreaming]=useState(false);
  const [streamResponse,setStreamResponse]=useState("");

  const handleChat=async()=>{
    setLoading(true);
    setResponse("");

    try {
      const res=await fetch("/api/chat",{
        method:"POST",
        headers: {
         "Content-Type": "application/json"
        },
        body:JSON.stringify({message})
      })

      const data=await res.json();
      setResponse(data.response)
      
    } catch (error) {
      setResponse("Failed to get your response");
      alert("nhi milega response");
      
    }
    finally{
      setLoading(false);
    }

  }

  const handleStreamChat=async()=>{
    setStreaming(true);
    setStreamResponse("");

    try {
      const res=await fetch("/api/chat-stream",{
        method:"POST",
         headers: {
         "Content-Type": "application/json"
        },
        body:JSON.stringify({message}),
      })

    const reader=  res.body.getReader();
    const decoder= new TextDecoder();

   
    while(1){
      const {done,value}=await reader.read();
      if(done){
        break;
      }
      const chunk=decoder.decode(value);
      const lines=chunk.split("\n");
      for(const line of lines){
        if(line.startsWith("data: ")){
          const data=JSON.parse(line.slice(6));
          setStreamResponse((prev)=>prev+data.content)
        }
      }

    }
      
    } catch (error) {
       setResponse("Failed to get your streaming response");
       alert('nhi horha stream ')
    }
    finally{
      setStreaming(false);
    }
  }
  return (
<div className="w-screen h-screen ">

    <h1 className="font-semibold text-white min-h-[20vh] w-full text-2xl text-center mt-4 items-center flex justify-center">LLM-Streaming</h1>

    <div className="p-2.5 rounded-md">
      <textarea
      value={message}
      onChange={(e)=>setMessage(e.target.value)}
      className="w-full mb-5 bg-white text-black min-h-[20vh] focus:outline-none p-3 font-normal text-[16px]"
      placeholder="Enter your message..."
      />
    </div>
    <div className="flex items-center justify-start  gap-5 p-3 mb-4">
      <button 
      className="px-[10px] py-[10px] rounded-lg cursor-pointer  bg-green-400 hover:bg-green-600 text-black"
      onClick={handleChat}>
        {loading?"Loading...":"Chat"}
      </button>

      <button 
      className="px-[10px] py-[10px] rounded-lg cursor-pointer bg-green-400 hover:bg-green-600 text-black"
      onClick={handleStreamChat}>
        {loading?"Loading...":"Stream-Chat"}
      </button>
    </div>
<div className="flex flex-row w-full">
    <div className="border border-[#ccc] p-2.5 whitespace-pre-wrap shadow-md min-h-[40vh] w-1/2 text-[24px] font-semibold">
      {response}
    </div>

     <div className="border border-[#ccc] p-2.5 whitespace-pre-wrap shadow-md min-h-[40vh] w-1/2 text-[24px] font-semibold">
      {streamResponse}
    </div>
    </div>
  </div>
  );
}
