import { createElement } from "react";
import type { DesignModule } from "../types";
import { MyProfilePage } from "./pages/MyProfilePage";

const VariantA=()=>createElement(MyProfilePage,{variant:"a"});
const VariantB=()=>createElement(MyProfilePage,{variant:"b"});
export const myProfile:DesignModule={id:"my-profile",title:"My Profile",pages:[{id:"overview",title:"Professional Overview",variants:[{id:"a",title:"Design A · Original",component:VariantA},{id:"b",title:"Design B · Refined",component:VariantB}],defaultVariant:"b"}]};
