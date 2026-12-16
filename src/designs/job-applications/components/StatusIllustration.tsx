import type { ApplicationFilter } from "../application.types";

export function StatusIllustration({status}:{status:ApplicationFilter|"outcomes"}){
 const platform=<><path className="ja-face-light" d="M10 87l65-37 62 34-65 37z"/><path className="ja-face-dark" d="M10 87v8l62 34v-8zM72 121l65-37v8l-65 37z"/></>;
 let illustration;
 switch(status){
  case "all":
   // Selected Option C: three architectural blocks on an isometric platform.
   illustration=<>{platform}
    <path className="ja-face-light" d="M24 57l24-14 24 14-24 14z"/><path className="ja-face-mid" d="M24 57v29l24 14V71z"/><path className="ja-face-dark" d="M48 71l24-14v29l-24 14z"/>
    <path className="ja-face-light" d="M52 36l24-14 24 14-24 14z"/><path className="ja-face-mid" d="M52 36v43l24 14V50z"/><path className="ja-face-dark" d="M76 50l24-14v43L76 93z"/>
    <path className="ja-face-light" d="M80 15L104 1l24 14-24 14z"/><path className="ja-face-mid" d="M80 15v60l24 14V29z"/><path className="ja-face-dark" d="M104 29l24-14v60l-24 14z"/></>;break;
  case "applied":
   illustration=<><path className="ja-face-dark" d="M28 84l48-27 50 26v11l-50 28-48-27z"/><path className="ja-face-mid" d="M76 111v11l50-28V83z"/><path className="ja-face-light" d="M28 84l48-27 50 26-50 28z"/><path className="ja-iso-line" d="M44 82l32-18m-21 24l31-18"/><path className="ja-iso-line" strokeDasharray="3 4" d="M53 80Q51 56 89 47"/><path className="ja-face-light" d="M19 39l108-28-38 79-15-32-55-19z"/><path className="ja-face-mid" d="M74 58l53-47-38 79z"/><path className="ja-face-dark" d="M74 58l-6 17 21 15z"/><path className="ja-iso-line" d="M19 39l49 36 6-17"/></>;break;
  case "shortlisted":
   illustration=<><path className="ja-face-dark" d="M23 96l51-29 58 25v9l-58 24-51-20z"/><path className="ja-face-light" d="M23 96l51-29 58 25-58 24z"/><path className="ja-face-mid" d="M74 116v9l58-24v-9z"/><path className="ja-face-dark" d="M35 24l16-9 62 30v67L51 82 35 91z"/><path className="ja-face-light" d="M51 15l62 30v67L51 82z"/><path className="ja-face-mid" d="M35 24l16-9v67l-16 9zM70 21l17 9v13l-17-8z"/><path className="ja-iso-highlight" d="M60 42l5 8 9-10m-14 19l5 8 9-10"/><path className="ja-iso-line" d="M82 48l23 11m-23 7l23 11m-45 2l8 4m14 3l22 11"/></>;break;
  case "interviewing":
   illustration=<><path className="ja-face-dark" d="M20 95l56-30 59 27v11L76 130 20 106z"/><path className="ja-face-light" d="M20 95l56-30 59 27-59 27z"/><path className="ja-face-mid" d="M31 28l14-9 78 35v62l-14 9-78-35z"/><path className="ja-face-light" d="M45 19l78 35v62L45 81z"/><path className="ja-face-dark" d="M31 28l14-9v62l-14 9z"/><path className="ja-face-mid" d="M45 19l78 35v16L45 35z"/><path className="ja-iso-highlight" d="M65 17v17m31-3v17"/><g fill="currentColor" fillOpacity=".29">{[[60,55],[77,63],[94,71],[110,78],[60,68],[77,76],[94,84],[110,91]].map(([cx,cy])=><circle key={cx+":"+cy} cx={cx} cy={cy} r="3"/>)}</g><path className="ja-iso-highlight" d="M96 83l5 7 9-13"/></>;break;
  case "offer":
   illustration=<><path className="ja-face-dark" d="M25 101l50-24 53 25v10l-53 23-50-24z"/><path className="ja-face-light" d="M25 101l50-24 53 25-53 23z"/><path className="ja-face-mid" d="M75 125v10l53-23v-10zM69 70l14 7v23l-14-7z"/><path className="ja-face-light" d="M83 77l9-5v23l-9 5zM45 23l43-14 30 16-43 15z"/><path className="ja-face-dark" d="M45 23l7 32 22 24 1-39z"/><path className="ja-face-mid" d="M75 40l43-15-9 32-17 15-18 7z"/><path className="ja-iso-highlight" d="M48 29Q25 18 34 43T56 55M115 30q22-5 12 19-8 13-18 8"/><path className="ja-face-light" d="M57 96l26-12 21 12-26 13z"/></>;break;
  case "outcomes":
   illustration=<>{platform}
    <path className="ja-face-mid" d="M22 32l10-6 45 22v63l-10 6-45-22z"/><path className="ja-face-light" d="M32 26l45 22v63L32 89z"/><path className="ja-iso-highlight" d="m42 55 8 9 14-13"/><path className="ja-iso-line" d="m43 76 22 11"/>
    <path className="ja-face-mid" d="M78 15l10-6 41 20v64l-10 6-41-20z"/><path className="ja-face-light" d="M88 9l41 20v64L88 73z"/><path className="ja-iso-highlight" d="m99 35 19 21m-19-8 19-13"/><path className="ja-iso-line" d="m99 65 18 9"/></>;break;
  default:
   illustration=<><path className="ja-face-dark" d="M24 96l51-29 57 25v10l-57 28-51-24z"/><path className="ja-face-light" d="M24 96l51-29 57 25-57 28z"/><path className="ja-face-mid" d="M75 120v10l57-28V92z"/><path className="ja-face-dark" d="M35 24l13-8 47 23 17 24v55L35 82z"/><path className="ja-face-light" d="M48 16l47 23 17 24v55L48 88z"/><path className="ja-face-mid" d="M95 39v18l17 6z"/><path className="ja-iso-line" d="M59 47l27 14m-27-2l27 14m-27-2l20 9"/><path className="ja-face-mid" d="M103 63l24 2 12 23-12 23-24-2-12-23z"/><path className="ja-iso-highlight" d="M106 78l19 20m-19-1l19-18"/></>;
 }
 return <svg className="ja-status-art" viewBox="0 0 140 125" aria-hidden="true">{illustration}</svg>;
}
