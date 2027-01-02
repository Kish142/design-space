import { createElement } from "react";
import type { DesignModule } from "../types";
import { ProfileChatPage } from "../page-ai/pages/ProfileChat";
import { MyProfilePage } from "./pages/MyProfilePage";
type ProfileProps = NonNullable<Parameters<typeof MyProfilePage>[0]>;

const VariantA=()=>createElement<ProfileProps>(MyProfilePage,{variant:"a"});
const VariantB=()=>createElement<ProfileProps>(MyProfilePage,{variant:"b"});
const VariantC=()=>createElement<ProfileProps>(MyProfilePage,{variant:"c"});
const VariantD=()=>createElement<ProfileProps>(MyProfilePage,{variant:"b",snapshotStyle:"pass"});
const VariantE=()=>createElement<ProfileProps>(MyProfilePage,{variant:"b",snapshotStyle:"band-tiles"});
const VariantF=()=>createElement<ProfileProps>(MyProfilePage,{variant:"b",snapshotStyle:"band-ticket"});
const VariantG=()=>createElement<ProfileProps>(MyProfilePage,{variant:"b",profileStyle:"forest"});
const VariantH=()=>createElement<ProfileProps>(MyProfilePage,{variant:"b",profileStyle:"forest",snapshotStyle:"band-ticket-clean"});
const VariantI=()=>createElement<ProfileProps>(MyProfilePage,{variant:"b",profileStyle:"forest",snapshotStyle:"band-ticket-mineral"});
const VariantJ=()=>createElement<ProfileProps>(MyProfilePage,{variant:"b",snapshotStyle:"refined-metrics"});
const VariantK=()=>createElement<ProfileProps>(MyProfilePage,{variant:"b",profileStyle:"forest",snapshotStyle:"refined-metrics"});
const VariantL=()=>createElement<ProfileProps>(MyProfilePage,{variant:"b",profileStyle:"forest",snapshotStyle:"refined-metrics",skillWorkflow:true});
export const myProfile:DesignModule={id:"my-profile",title:"My Profile",pages:[{id:"overview",title:"Professional Overview",variants:[{id:"a",title:"Design A · Original",component:VariantA},{id:"b",title:"Design B · Refined",component:VariantB},{id:"c",title:"Design C · Soft ivory",component:VariantC},{id:"d",title:"Design D · Job pass snapshot",component:VariantD},{id:"e",title:"Design E · Forest band tiles",component:VariantE},{id:"f",title:"Design F · Forest band ticket",component:VariantF},{id:"g",title:"Design G · Forest profile card",component:VariantG},{id:"h",title:"Design H · Forest card + forest ticket",component:VariantH},{id:"i",title:"Design I · Forest card + mineral ticket",component:VariantI},{id:"j",title:"Design J · Refined metric cards",component:VariantJ},{id:"k",title:"Design K · Forest profile + clean metric cards",component:VariantK},{id:"l",title:"Design L · Skills & learning hub",component:VariantL},{id:"m",title:"Design M · AI chat",component:ProfileChatPage}],defaultVariant:"b"}]};
