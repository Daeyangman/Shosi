"use client";
import { useEffect, useRef } from "react";
import { EXTRACT_SRC } from "@/lib/bookmarklet.generated";

export function Bookmarklet() {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const code = `(function(){${EXTRACT_SRC}\nvar d=shoshiExtract(document,location.href);d.reviews=d.reviews.slice(0,60);var b=new TextEncoder().encode(JSON.stringify(d)),s="";for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);window.open(${JSON.stringify(location.origin)}+"/check#d="+btoa(s).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,""),"_blank","noopener");})()`;
    // React는 javascript: 링크를 막아서 DOM에 직접 넣는다(사용자가 북마크로 끌어 쓰는 용도).
    ref.current?.setAttribute("href", "javascript:" + encodeURIComponent(code));
  }, []);
  return <a ref={ref} className="btn btn-tag" style={{ cursor: "grab" }} onClick={(e) => { e.preventDefault(); alert("북마크바로 끌어다 놓아 주세요."); }}>쇼시로 검사</a>;
}
