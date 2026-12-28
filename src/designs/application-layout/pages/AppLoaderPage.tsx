import { AppLoader } from "../../../design-system/components/AppLoader";
import { MyProfilePage } from "../../my-profile/pages/MyProfilePage";
import "./app-loader-page.css";

export function AppLoaderPage() {
  return (
    <div className="rk-app-loader-preview">
      <div className="rk-app-loader-preview-background" inert aria-hidden="true">
        <MyProfilePage variant="b" />
      </div>
      <AppLoader />
    </div>
  );
}
