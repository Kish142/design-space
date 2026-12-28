import { useEffect, useId, useRef, useState } from "react";
import { ImagePlus, X, ImageIcon } from "lucide-react";
import { thumbnailMaxBytes, thumbnailMimeTypes, isProjectThumbnail } from "./additionalData";
import { sampleProjectThumbnail } from "./projectThumbnail.fixture";

export function ProjectThumbnailField({value,onChange}:{value:string;onChange:(value:string)=>void}){
 const id=useId();const [error,setError]=useState("");const reader=useRef<FileReader|null>(null);const latest=useRef(onChange);
 useEffect(()=>{latest.current=onChange;},[onChange]);
 useEffect(()=>()=>{reader.current?.abort();reader.current=null;},[]);
 function read(file:File){
  reader.current?.abort();setError("");
  if(!thumbnailMimeTypes.includes(file.type)||file.size>thumbnailMaxBytes){setError("Choose PNG, JPG, WebP or GIF up to 500 KB.");return;}
  const next=new FileReader();reader.current=next;
  next.onload=()=>{if(typeof next.result==="string"&&isProjectThumbnail(next.result)){
    const image=new Image();image.onload=()=>{if(reader.current===next)latest.current(next.result as string);};image.onerror=()=>{if(reader.current===next)setError("This file is not a valid image.");};image.src=next.result;
  }else setError("Invalid image file.");};
  next.onerror=()=>setError("Unable to read the image.");next.readAsDataURL(file);
 }
 return <div className="rk-field pb-project-upload" data-design-id="project-thumbnail-upload">
  <label htmlFor={id}>Project thumbnail <span>(Optional)</span></label>
  <div className="pb-project-upload-box">
   {value?<img src={value} alt="Project thumbnail preview"/>:<span className="pb-project-upload-placeholder"><ImagePlus size={23} aria-hidden="true"/></span>}
   <div><strong>{value?"Project thumbnail":"Upload a project thumbnail"}</strong><small>PNG, JPG, WebP or GIF · Up to 500 KB</small><div className="pb-project-upload-actions"><label className="pb-project-upload-button" htmlFor={id}>{value?"Replace image":"Choose image"}</label><input id={id} type="file" accept={thumbnailMimeTypes.join(",")} onChange={event=>{const file=event.target.files?.[0];event.target.value="";if(file)read(file);}}/>{value&&<button type="button" onClick={()=>{reader.current?.abort();reader.current=null;latest.current("");setError("");}}>Remove</button>}</div></div>
  </div>{error&&<small role="alert" className="rk-field-error">{error}</small>}
 </div>;
}

export function ProjectThumbnail({src,title}:{src?:string;title:string}){
 const dialog=useRef<HTMLDialogElement>(null);const titleId=useId();
 if(!src)return <div className="pb-project-thumb pb-project-thumb-fallback" aria-hidden="true"><img src={sampleProjectThumbnail} alt=""/></div>;
 return <>
  <button type="button" className="pb-project-thumb" onClick={()=>dialog.current?.showModal()} aria-label={"Preview image for "+title}><img src={src} alt={title+" thumbnail"}/><span><ImageIcon size={13} aria-hidden="true"/></span></button>
  <dialog ref={dialog} className="pb-project-image-dialog" aria-labelledby={titleId}><header><h3 id={titleId}>{title}</h3><button type="button" aria-label="Close image preview" onClick={()=>dialog.current?.close()}><X size={18}/></button></header><img src={src} alt={title+" project image"}/></dialog>
 </>;
}
